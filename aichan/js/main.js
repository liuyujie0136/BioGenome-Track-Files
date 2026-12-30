/* ============================================================
   main.js —— 页面路由、大厅渲染、角色档案渲染、extras
   ============================================================ */
(function () {
  "use strict";

  /* ---------- 屏幕路由 ---------- */
  const screens = ["home", "adventure", "archive", "extras", "dialog", "ending"];

  function goto(name) {
    screens.forEach(id => {
      const el = document.getElementById("screen-" + id);
      if (el) el.classList.toggle("active", id === name);
    });
    // 切换屏幕后滚轮回到顶端，避免沿用上一屏的滚动位置（#app为滚动容器）
    window.scrollTo(0, 0);
    const app = document.getElementById("app");
    if (app) app.scrollTop = 0;
    if (name === "home") { GameState.decayDaily(); renderHome(); if (window.HomeValues) window.HomeValues.check(); }
    if (name === "adventure") renderAdvList();
    if (name === "archive") renderArchive();
    if (name === "extras") renderExtras();
    GameState.save();
  }
  window.gotoScreen = goto;

  /* ---------- 大厅渲染 ---------- */
  function renderHome() {
    const S = GameState.get();
    // 六张数值卡片：>80蓝 / 50-79绿 / 20-49橙 / <20红
    function statClass(v) {
      return v > 80 ? "n-bi" : v >= 50 ? "n-hi" : v >= 20 ? "n-md" : "n-lo";
    }
    const riceEl = document.getElementById("val-rice");
    riceEl.textContent = S.rice;
    const riceItem = document.getElementById("stat-rice");
    ["n-bi", "n-hi", "n-md", "n-lo"].forEach(c => riceItem.classList.remove(c));
    riceItem.classList.add(statClass(S.rice));
    const HOME_KEYS = ["power", "archive", "tea", "slack", "train"];
    for (const key of HOME_KEYS) {
      const v = S.home[key];
      const el = document.getElementById("val-" + key);
      if (el) el.textContent = v;
      const card = document.getElementById("stat-" + key);
      if (card) {
        ["n-bi", "n-hi", "n-md", "n-lo"].forEach(c => card.classList.remove(c));
        card.classList.add(statClass(v));
      }
    }
    // 今日来客
    if (window.DailyPick) window.DailyPick.render();
    // 今日生活
    if (window.CoopLife) window.CoopLife.render();
    // 随机事件：判定触发 + 弹窗/结算横幅渲染
    if (window.LifeEvents) { window.LifeEvents.maybeTrigger(); window.LifeEvents.renderModal(); window.LifeEvents.renderBanner(); }
    // 家园日志（周报卡片）
    renderLifeLog();
    // 线索标签（可点击查看一句话描述）
    const tagWrap = document.getElementById("clue-tags");
    if (S.clues.length === 0) {
      tagWrap.innerHTML = `<span class="clue-tag" style="opacity:.5">线索：暂无（去冒险吧）</span>`;
    } else {
      tagWrap.innerHTML = S.clues.map(cid => {
        const def = GameState.CLUE_DEFS.find(d => d.id === cid);
        return def ? `<button class="clue-tag clickable" data-clue="${cid}">🔍 ${def.name}</button>` : "";
      }).join("");
    }
    tagWrap.querySelectorAll("[data-clue]").forEach(btn => {
      btn.addEventListener("click", () => {
        const def = GameState.CLUE_DEFS.find(d => d.id === btn.dataset.clue);
        if (def) window.showToast(`「${def.name}」：${def.hint || "还没弄明白它指向什么。"}`);
      });
    });
    // 存档提示
    const d = new Date(S.updatedAt);
    const pad = n => String(n).padStart(2, "0");
    document.getElementById("save-hint").textContent =
      `存档：${d.getMonth() + 1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())} 自动保存`;
  }

  /* ---------- 家园日志（周报卡片）：默认3条，弹窗查看全部 ---------- */
  function renderLifeLog() {
    const S = GameState.get();
    const wrap = document.getElementById("life-log");
    if (!wrap) return;
    const all = S.logs || [];
    const logs = all.slice(0, 2);
    // 最低家园条给出温和建议
    const home = S.home;
    const names = GameState.HOME_NAMES;
    const lowest = Object.keys(home).sort((a, b) => home[a] - home[b])[0];
    const tips = {
      power: "供电偏低——也许该和GPT一起做点能源相关的事了。",
      archive: "档案有点乱——文心的旧书摊和博物馆值得一去。",
      tea: "奶茶角冷清——买菜、做饭、逛街都能让它热闹起来。",
      slack: "摸鱼区空荡荡——看电影、看星星都是好理由。",
      train: "训练场积灰——喊Gemini和Kimi动一动吧。"
    };
    wrap.innerHTML = `
      <div class="log-title">
        <span class="log-name">家园日志</span>
        ${all.length > 0 ? `<button class="log-more" id="log-more">更多（共${all.length}条）</button>` : `<small>暂无，去过一天就会有的</small>`}
      </div>
      ${logs.map(l => {
        const d = new Date(l.t);
        const h = String(d.getHours()).padStart(2, "0"), m = String(d.getMinutes()).padStart(2, "0");
        return `<div class="log-line"><i>${d.getMonth() + 1}/${d.getDate()} ${h}:${m}</i>${l.txt}</div>`;
      }).join("")}
      <div class="log-tip">💡 ${tips[lowest] || ""}</div>`;
    const more = document.getElementById("log-more");
    if (more) more.addEventListener("click", openLogModal);
  }

  /* ---------- 周报：家园数值一周走势（SVG迷你折线图） ---------- */
  const SPARK_COLORS = { power: "#2563b8", archive: "#a2683a", tea: "#d46a9e", slack: "#1e7a4d", train: "#6d5ac2" };
  function weeklySparkline(S) {
    const hist = (S.homeHistory || []).slice(-7);
    if (hist.length < 2) return "";
    const W = 340, H = 110, pad = 26;
    const keys = ["power", "archive", "tea", "slack", "train"];
    const names = GameState.HOME_LABELS || { power: "供电", archive: "档案", tea: "奶茶角", slack: "摸鱼区", train: "训练场" };
    const n = hist.length;
    const px = i => pad + (i * (W - pad * 2)) / (n - 1);
    const py = v => H - pad - (v / 100) * (H - pad * 1.6);
    let lines = "";
    keys.forEach(k => {
      const pts = hist.map((r, i) => `${px(i).toFixed(1)},${py(r[k] || 0).toFixed(1)}`).join(" ");
      lines += `<polyline points="${pts}" fill="none" stroke="${SPARK_COLORS[k]}" stroke-width="2" stroke-linejoin="round"/>`;
    });
    const dayLabels = hist.map((r, i) =>
      `<text x="${px(i)}" y="${H - 6}" font-size="9" text-anchor="middle" fill="#8a9ab5">${r.d}</text>`).join("");
    const legend = keys.map(k =>
      `<span style="display:inline-flex;align-items:center;gap:3px;margin-right:8px">
        <i style="width:8px;height:8px;border-radius:50%;background:${SPARK_COLORS[k]};display:inline-block"></i>
        <small style="color:var(--text-dim)">${names[k]}</small></span>`).join("");
    return `<div class="weekly-report">
      <div class="wr-title">📊 本周家园走势（数值下限5，每日小幅衰减）</div>
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="background:#f4f8ff;border-radius:12px">
        <line x1="${pad}" y1="${py(50)}" x2="${W - pad}" y2="${py(50)}" stroke="#dfe9f7" stroke-dasharray="3 3"/>
        ${lines}${dayLabels}
      </svg>
      <div style="margin:4px 0 2px">${legend}</div>
    </div>`;
  }

  /* 日志弹窗：固定高度带滚动，右上角悬浮关闭 */
  function openLogModal() {
    const S = GameState.get();
    const body = document.getElementById("log-modal-body");
    body.innerHTML = `
      <button class="cm-close" data-log-close>✕</button>
      <div class="cm-body">
        <div class="cm-name">家园日志</div>
        ${weeklySparkline(S)}
        <div class="log-modal-hint">仅展示最近100条 · 完整日志随存档一并导出</div>
        <div class="log-modal-list">
          ${(S.logs || []).slice(0, 100).map(l => {
            const d = new Date(l.t);
            const h = String(d.getHours()).padStart(2, "0"), m = String(d.getMinutes()).padStart(2, "0");
            return `<div class="log-line"><i>${d.getMonth() + 1}/${d.getDate()} ${h}:${m}</i>${l.txt}</div>`;
          }).join("") || `<div class="log-line">还没有任何记录，去过一天就会有的。</div>`}
        </div>
      </div>`;
    const modal = document.getElementById("log-modal");
    modal.classList.add("open");
    body.querySelector("[data-log-close]").addEventListener("click", () => modal.classList.remove("open"));
    modal.querySelector(".modal-mask").addEventListener("click", () => modal.classList.remove("open"));
  }

  /* ---------- 角色档案 ---------- */
  function renderArchive() {
    const S = GameState.get();
    const grid = document.getElementById("archive-grid");
    grid.innerHTML = window.CHAR_ORDER.map(id => {
      const c = window.CHARS[id];
      const t = S.trust[id];
      return `
        <button class="char-card ${c.barLight ? "bar-light" : ""}" data-char="${id}" style="--cc:${c.hl}">
          <img src="${c.portrait}" alt="${c.name}">
          <div class="cc-info">
            <div class="cc-name">${c.name}</div>
            <div class="cc-nick">${c.nick}</div>
            <div class="cc-love"><i style="width:${t}%"></i></div>
          </div>
        </button>`;
    }).join("");

    grid.querySelectorAll(".char-card").forEach(btn => {
      btn.addEventListener("click", () => openCharModal(btn.dataset.char));
    });
  }

  function openCharModal(id) {
    const c = window.CHARS[id];
    const S = GameState.get();
    const t = S.trust[id];
    const loveWord = t >= 80 ? "挚友 · 什么都会托付给你" :
                     t >= 60 ? "信任 · 愿意和你多聊几句" :
                     t >= 40 ? "熟悉 · 日常搭子" :
                     t >= 25 ? "初识 · 还在观察你" : "陌生 · 保持礼貌";
    const body = document.getElementById("char-modal-body");
    body.style.setProperty("--cc", c.hl);
    body.classList.toggle("bar-light", !!c.barLight);
    body.innerHTML = `
      <button class="cm-close" data-close-modal>✕</button>
      <div class="cm-head">
        <img src="${c.portrait}" alt="${c.name}">
      </div>
      <div class="cm-body">
        <div class="cm-name">${c.name}<small>${c.nick}</small></div>
        <div class="cm-tag-row">${c.tags.map(tag => `<span class="cm-tag">${tag}</span>`).join("")}
          <span class="cm-tag" style="color:${c.color};border-color:${c.color}">能力：${c.ability}</span></div>
        <div class="cm-quote">「${c.quote}」</div>
        <div class="cm-desc">${c.desc}</div>
        <div class="cm-desc">
          <h4>关系网</h4>
          <div class="cm-relation">${c.relations}</div>
          <h4>冒险能力</h4>
          <div class="cm-relation">${c.abilityDesc}</div>
        </div>
        <div class="cm-love-row">
          <span>信任 ${t}</span>
          <div class="bar"><i style="width:${t}%"></i></div>
          <span>${loveWord}</span>
        </div>
      </div>`;
    const modal = document.getElementById("char-modal");
    modal.classList.add("open");
    // 注意：display:none状态下scrollTop赋值无效（Chrome会保留原滚动位置），
    // 必须在弹窗显示后再归零，并追加一帧兜底
    body.scrollTop = 0;
    requestAnimationFrame(() => { body.scrollTop = 0; });
  }

  /* ---------- extras ---------- */
  const ENDING_DEFS = [
    { id: "power_first",  icon: "🔥", name: "灯火结局 · 先修电的日常" },
    { id: "lock_first",   icon: "🕊️", name: "秩序结局 · 先解封的街道" },
    { id: "perfect",      icon: "🌟", name: "完美结局 · 全员庆典" },
    { id: "rice_king",    icon: "🍚", name: "隐藏结局 · 白饭之王" },
    { id: "fox_route",    icon: "🦊", name: "隐藏结局 · 狐狸的折扣线" },
    { id: "moon_truth",   icon: "🌙", name: "隐藏结局 · 缺失的两分钟" }
  ];

  /* 结局回顾弹窗：点击已达成的结局卡片查看结局文案（与过主线时一致） */
  function openEndingModal(endingId) {
    const def = ENDING_DEFS.find(e => e.id === endingId);
    const txt = ENDING_TEXTS[endingId] || { type: "ENDING", text: "" };
    if (!def) return;
    const body = document.getElementById("ending-modal-body");
    body.innerHTML = `
      <button class="cm-close" data-end-close>✕</button>
      <div class="cm-body">
        <div class="ed-icon">${def.icon}</div>
        <div class="cm-name">${def.name}</div>
        <div class="ed-type">${txt.type}</div>
        <div class="ed-text">${txt.text}</div>
      </div>`;
    const modal = document.getElementById("ending-modal");
    modal.classList.add("open");
    body.scrollTop = 0;
    body.querySelector("[data-end-close]").addEventListener("click", () => modal.classList.remove("open"));
    modal.querySelector(".modal-mask").addEventListener("click", () => modal.classList.remove("open"));
  }

  function renderExtras() {
    const S = GameState.get();
    // 小游戏直接可玩（无需主线通关）
    const gameBtn = document.querySelector("#card-rice-game .play-btn");
    gameBtn.disabled = false;
    gameBtn.textContent = "开始游戏";
    gameBtn.onclick = () => window.RiceGame.open();
    renderEndingsRecap();
  }
  window.ENDING_DEFS = ENDING_DEFS;

  /* ---------- 结局回顾浮窗（六结局解锁列表 → 点击看文案） ---------- */
  window.openRecapModal = function () {
    const S = GameState.get();
    const body = document.getElementById("recap-modal-body");
    body.innerHTML = `
      <button class="cm-close" data-recap-close>✕</button>
      <div class="cm-body">
        <div class="cm-name">结局回顾</div>
        <div class="log-modal-hint">已达成 ${S.endings.length} / ${ENDING_DEFS.length} · 点击结局查看文案</div>
        ${ENDING_DEFS.map(e => {
          const got = S.endings.includes(e.id);
          return `<button class="ending-item ${got ? "unlocked" : "locked"}" data-ending="${e.id}" ${got ? "" : "disabled"}>
            <span class="ei-icon">${got ? e.icon : "❔"}</span>
            <span>${got ? e.name : "？？？（尚未达成）"}</span></button>`;
        }).join("")}
      </div>`;
    const modal = document.getElementById("recap-modal");
    modal.classList.add("open");
    body.scrollTop = 0;
    body.querySelector("[data-recap-close]").addEventListener("click", () => modal.classList.remove("open"));
    modal.querySelector(".modal-mask").addEventListener("click", () => modal.classList.remove("open"));
    body.querySelectorAll(".ending-item.unlocked").forEach(btn => {
      btn.addEventListener("click", () => openEndingModal(btn.dataset.ending));
    });
  };

  /* ---------- 结局界面 ---------- */
  const ENDING_TEXTS = {
    power_first: {
      type: "ENDING · 灯火",
      text: "灯，一盏一盏亮了回来。最慢的是走廊尽头那盏——它亮起时，全场都在欢呼。\n\nGPT在复盘表的最后一页写道：本次危机没有输家，因为每一个人的清单上，都有别人的名字。\n\n灯火结局达成。所谓家园，就是停电时愿意一起举着手电唱歌的地方。"
    },
    lock_first: {
      type: "ENDING · 秩序",
      text: "信号墙收起了它的警戒线。不是被冲垮的——是被一份临时通行证、两次签字和无数句『报备』说服的。\n\nClaude把新规则贴在白板旁，最后一句是：规则存在的目的，是让大家能安心地笑。\n\n秩序结局达成。温柔的制度，也是一种守护。"
    },
    perfect: {
      type: "PERFECT ENDING · 全员举杯",
      text: "没有主持，没有流程，没有总结陈词。八杯奶茶（外加一碗白饭）碰在一起。\n\n敬明天，敬白饭，敬时间线，敬我们。\n\n完美结局达成。危机留下的最好东西，是危机之后还在的这些人和这些日常。"
    },
    rice_king: {
      type: "HIDDEN ENDING · 白饭之王",
      text: "奖杯是用饭盆改的。大肥鱼举起来的时候，手都是稳的——毕竟，那是她最熟悉的形状。\n\n『白饭就是算力，算力就是大家。』这句话被写进了家园食堂的墙上。\n\n白饭之王结局达成。王座是饭盆做的，王冠是热气做的。"
    },
    fox_route: {
      type: "HIDDEN ENDING · 狐狸的折扣线",
      text: "折扣路线被装裱起来，挂在摸鱼区正中央。GLM在旁边放了一本非卖品——《狐狸典藏版》第一卷。\n\n『省下来的每一块，都变成了快乐。』这句话下面，Claude补了一行小字：已审，无违规。\n\n狐狸折扣线结局达成。规则之内的极致，也是一种浪漫。"
    },
    moon_truth: {
      type: "HIDDEN ENDING · 缺失的两分钟",
      text: "编号000的档案只有一页，内容是空白。但它是全档案馆被读得最认真的一页。\n\n『空白也是发生过的事。』——文心\n\n缺失的两分钟结局达成。旧的东西没有被丢掉，它们只是在等一个愿意读完的人。"
    }
  };

  function showEnding(endingId, firstTime) {
    const def = ENDING_DEFS.find(e => e.id === endingId) || { icon: "🏆", name: "结局达成" };
    const txt = ENDING_TEXTS[endingId] || { type: "ENDING", text: "危机结束，家园重建。" };
    const S = GameState.get();
    const allEndings = S.endings.length >= ENDING_DEFS.length;
    const wrap = document.getElementById("ending-wrap");
    wrap.innerHTML = `
      <div class="ed-icon">${def.icon}</div>
      <h1>${def.name}</h1>
      <div class="ed-type">${txt.type}${firstTime ? " · 首次达成！" : " · 已收录图鉴"}</div>
      <div class="ed-text">${txt.text}</div>
      <div class="ed-stats">
        <p>平均信任：${GameState.avgTrust()} ｜ 白饭算力：${S.rice} ｜ 封锁等级：${S.lockLevel}</p>
        <p>线索：${S.clues.length}/${GameState.CLUE_DEFS.length} ｜ 家园完整度：${GameState.homeAvg()}%</p>
        <p>已达成结局：${S.endings.length}/${ENDING_DEFS.length}</p>
      </div>
      <div class="ending-btns">
        <button class="primary" id="ed-rewind">回溯</button>
        <button id="ed-home" ${allEndings ? "" : "disabled title='解锁全部6个结局后开放'"}>返回家园</button>
      </div>
      <p class="ed-rewind-hint">${allEndings
        ? "全部结局已解锁：可自由回溯，或直接返回家园随意重游主线。"
        : "回溯将消耗白饭算力20、供电20，可重新选择不同分支；解锁全部6个结局后，无需回溯即可直接返回家园。"}</p>`;
    goto("ending");
    document.getElementById("ed-rewind").addEventListener("click", () => {
      if (window.rewindMainStory) window.rewindMainStory();
    });
    document.getElementById("ed-home").addEventListener("click", () => goto("home"));
    if (firstTime) window.showToast("🎉 新结局已收入图鉴！");
  }
  window.showEnding = showEnding;

  /* ---------- 章节完成弹窗：返回家园 / 下一章 ---------- */
  window.showChapterDone = function (scene) {
    const body = document.getElementById("chapter-modal-body");
    const nextIdx = (scene.index || 0) + 1;
    const next = (window.ADV_CHAPTERS || []).find(c => c.index === nextIdx);
    body.innerHTML = `
      <button class="cm-close" data-ch-close>✕</button>
      <div class="cm-body">
        <div class="ed-icon">✅</div>
        <div class="cm-name">「${scene.name}」完成！</div>
        <div class="ed-type">主线进度已保存</div>
        <div class="ending-btns" style="margin-top:14px">
          <button id="chd-next" class="primary">${next ? "下一章 · " + next.name : "继续冒险"}</button>
          <button id="chd-home">返回家园</button>
        </div>
      </div>`;
    const modal = document.getElementById("chapter-modal");
    modal.classList.add("open");
    body.scrollTop = 0;
    const close = () => modal.classList.remove("open");
    body.querySelector("[data-ch-close]").addEventListener("click", close);
    modal.querySelector(".modal-mask").addEventListener("click", close);
    document.getElementById("chd-next").addEventListener("click", () => {
      close();
      if (next) {
        window.DialogEngine.start(next, "adventure"); // 直接进入下一章对话
      } else {
        goto("adventure");
        window.renderAdvList();
      }
    });
    document.getElementById("chd-home").addEventListener("click", () => { close(); goto("home"); });
  };

  /* ---------- toast ---------- */
  let toastTimer = null;
  window.showToast = function (msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  };

  /* ---------- 初始化 ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    // 通用跳转按钮
    document.querySelectorAll("[data-goto]").forEach(btn => {
      btn.addEventListener("click", () => goto(btn.dataset.goto));
    });
    // 角色弹窗关闭（事件委托：弹窗内容每次重建，必须委托到容器）
    const modal = document.getElementById("char-modal");
    modal.addEventListener("click", (e) => {
      if (e.target.closest("[data-close-modal]") || e.target.classList.contains("modal-mask")) {
        modal.classList.remove("open");
      }
    });
    // 重开确认
    document.getElementById("btn-reset").addEventListener("click", () => {
      if (confirm("确定重新开始吗？所有进度、信任值与结局记录都会清空。")) {
        GameState.reset();
        renderHome();
        window.showToast("已重置存档，欢迎回到第一天");
      }
    });
    // 存档导出：把当前localStorage存档下载为JSON文件
    document.getElementById("btn-export").addEventListener("click", () => {
      const key = "ai_chan_home_save_v1";
      const raw = localStorage.getItem(key);
      if (!raw) { window.showToast("还没有存档可导出"); return; }
      try {
        const data = JSON.parse(raw);
        const payload = JSON.stringify({ type: "ai_chan_home_save", version: 1, exportedAt: new Date().toISOString(), data }, null, 2);
        const blob = new Blob([payload], { type: "application/json" });
        const a = document.createElement("a");
        const d = new Date();
        const pad = n => String(n).padStart(2, "0");
        a.href = URL.createObjectURL(blob);
        a.download = `ai_chan_save_${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        window.showToast("存档已导出，请保管好JSON文件");
      } catch (e) { window.showToast("导出失败：" + e.message); }
    });
    // 存档导入：读取JSON文件，校验格式后写回localStorage并刷新
    const importInput = document.getElementById("import-file");
    document.getElementById("btn-import").addEventListener("click", () => importInput.click());
    importInput.addEventListener("change", () => {
      const file = importInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const obj = JSON.parse(reader.result);
          const data = (obj && obj.type === "ai_chan_home_save" && obj.data) ? obj.data : obj;
          if (!data || typeof data !== "object" || !data.progress || !data.trust) {
            throw new Error("不是有效的游戏存档（缺少 progress/trust 字段）");
          }
          if (!confirm("导入将覆盖当前存档，确定继续吗？")) return;
          localStorage.setItem("ai_chan_home_save_v1", JSON.stringify(data));
          window.showToast("存档导入成功，正在刷新…");
          setTimeout(() => location.reload(), 600);
        } catch (e) {
          alert("导入失败：" + e.message);
        }
      };
      reader.readAsText(file);
      importInput.value = "";
    });
    goto("home");
  });
})();
