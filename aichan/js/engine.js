/* ============================================================
   engine.js —— 对话引擎
   功能：打字机效果、多人对话演出（立绘+头像高亮）、
   变体随机抽取（避免连续重复）、选项条件过滤(cond)、
   fx状态联动（信任/白饭/线索/封锁/家园/标记，带toast反馈）、
   event_slot随机事件插播、end结局判定与结局界面跳转。
   节点类型见 scene_api.js 与 adventure.js 头部注释。
   ============================================================ */
window.DialogEngine = (function () {
  "use strict";

  /* hex → rgba 字符串（预计算光晕色，避免color-mix参与filter过渡引发离散跳变） */
  function hexToRgba(hex, alpha) {
    if (typeof hex !== "string") return null;
    const m = hex.trim().match(/^#([0-9a-f]{6}|[0-9a-f]{3})$/i);
    if (!m) return null;
    let h = m[1];
    if (h.length === 3) h = h.split("").map(c => c + c).join("");
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  const TYPE_SPEED = 26;      // 打字速度 ms/字
  const AUTO_DELAY = 1500;    // Auto模式停顿

  let ctx = null;             // 当前播放上下文
  let typing = false;         // 是否正在打字
  let typeTimer = null;       // 打字定时器
  let autoTimer = null;       // Auto定时器
  let autoMode = false;
  let fullText = "";          // 当前完整文本（点击跳过用）
  let waiting = false;        // 文本显示完毕，等待点击继续

  /* ---------- 工具 ---------- */
  const $ = id => document.getElementById(id);

  function stopTimers() {
    clearInterval(typeTimer); typeTimer = null;
    clearTimeout(autoTimer); autoTimer = null;
  }

  /* 全员全身立绘舞台：按场景cast排布，说话者最前+高亮+名牌 */
  function buildPortraits(cast) {
    const row = $("portrait-row");
    const ids = (cast || []).filter(id => window.CHARS[id]);
    row.innerHTML = ids.map((id, i) => {
      const c = window.CHARS[id];
      const soft = hexToRgba(c.hl, 0.4) || `color-mix(in srgb, ${c.hl} 40%, transparent)`;
      return `<div class="p-slot ${i % 2 ? "far" : "near"}" data-cid="${id}" data-name="${c.name}" style="--cc:${c.hl}; --cc-text:${c.hlText}; --cc-soft:${soft}"><img src="${c.portrait}" alt="${c.name}"></div>`;
    }).join("");
    // 图片加载完成后按容器边界动态排布；再监听窗口尺寸变化
    row.querySelectorAll("img").forEach(img => {
      if (img.complete) return;
      img.addEventListener("load", layoutPortraits, { once: true });
    });
    layoutPortraits();
    watchRowSize();
  }

  /* 动态排布：
     - 讲话人立绘 = 基准高度(0.84×展示区高)，非讲话人 = 讲话人的60%
     - gap = min(0, (W-Σw)/(n-1))：可重叠、无正间隙；放得下时整体居中
     - 首尾贴边不越界；展示区变矮（选项出现）时由 ResizeObserver 自动重排
     - 高度随说话人实时变化：每次高亮切换后重新计算 */
  function layoutPortraits() {
    const row = $("portrait-row");
    if (!row) return;
    const W = row.clientWidth;
    const H = row.clientHeight;
    if (!W || !H) return;
    const slots = [...row.querySelectorAll(".p-slot")];
    const n = slots.length;
    if (n === 0) return;
    const ratioOf = slot => {
      const img = slot.querySelector("img");
      return (img.naturalWidth && img.naturalHeight)
        ? img.naturalWidth / img.naturalHeight
        : 0.558; // 立绘默认比例，防未加载
    };
    const BASE = 0.84 * H;                 // 讲话人基准高度（与原"近层"一致）
    const heights = slots.map(slot =>
      slot.classList.contains("speaking") ? BASE : BASE * 0.6);
    const widths = slots.map((slot, i) => heights[i] * ratioOf(slot));
    const totalW = widths.reduce((a, b) => a + b, 0);
    // gap 最大为 0：总宽不足容器时整体居中（成员间零间隙），超出时均匀负gap重叠
    let x;
    if (n === 1) {
      x = (W - widths[0]) / 2;
    } else {
      const gap = Math.min(0, (W - totalW) / (n - 1));
      if (gap === 0) x = (W - totalW) / 2;   // 零间隙时整簇居中，两侧留白但不越界
      else x = 0;                            // 超出时首位贴左、末位贴右
      slots.forEach((slot, i) => {
        slot.style.left = x + "px";
        x += widths[i] + gap;
      });
    }
    slots.forEach((slot, i) => {
      if (n === 1) slot.style.left = x + "px";
      slot.style.position = "absolute";
      slot.style.bottom = "0";
      slot.style.height = heights[i] + "px";
      slot.style.transform = "none";
      slot.style.margin = "0";
    });
  }
  /* 展示区尺寸变化（选项出现/收起、转屏）时自动重排 */
  let layoutObserver = null;
  function watchRowSize() {
    const row = $("portrait-row");
    if (!row) return;
    if (layoutObserver) layoutObserver.disconnect();
    layoutObserver = new ResizeObserver(() => layoutPortraits());
    layoutObserver.observe(row);
  }
  window.addEventListener("resize", layoutPortraits);

  function highlightCast(speakerId) {
    // 立绘舞台：说话者提到最顶层并高亮；旁白时保留上一说话人的高亮与高度
    document.querySelectorAll("#portrait-row .p-slot").forEach(slot => {
      const speaking = speakerId
        ? slot.dataset.cid === speakerId
        : slot.classList.contains("speaking"); // 无新说话人→维持现状
      slot.classList.toggle("speaking", speaking);
      slot.style.zIndex = speaking ? "30" : "1";
    });
    // 底部小头像条同步高亮
    document.querySelectorAll("#cast-strip img").forEach(img => {
      img.classList.toggle("speaking", !!speakerId && img.dataset.cid === speakerId);
    });
    layoutPortraits(); // 高度实时随说话人变化
  }

  function updateStatus() {
    const S = GameState.get();
    const lockNames = ["自由行动", "区域限制", "信号封锁", "行动封锁"];
    const box = $("dialog-status");
    box.innerHTML =
      `<span>🍚 ${S.rice}</span>` +
      `<span>🚧 ${lockNames[S.lockLevel]}</span>` +
      (S.clues.length ? `<span>🔍 ${S.clues.length}条线索</span>` : "");
  }

  /* fx效果应用 + toast反馈 */
  function applyFx(fx) {
    if (!fx) return;
    const S = GameState.get();
    const msgs = [];
    if (fx.tr) {
      for (const cid in fx.tr) {
        const old = S.trust[cid] || 0;
        GameState.addTrust(cid, fx.tr[cid]);
        const d = (S.trust[cid]) - old;
        if (d !== 0) msgs.push(`${window.CHAR_LABEL_SHORT[cid] || cid}信任${d > 0 ? "+" : ""}${d}`);
      }
    }
    if (fx.tr_all) {
      for (const cid of window.CHAR_ORDER) GameState.addTrust(cid, fx.tr_all);
      msgs.push(`全员信任${fx.tr_all > 0 ? "+" : ""}${fx.tr_all}`);
    }
    if (fx.rice) {
      GameState.addRice(fx.rice);
      msgs.push(`白饭算力${fx.rice > 0 ? "+" : ""}${fx.rice}`);
    }
    if (fx.clue) {
      if (!S.clues.includes(fx.clue)) {
        GameState.addClue(fx.clue);
        const def = GameState.CLUE_DEFS.find(d => d.id === fx.clue);
        msgs.push(`🔍 获得线索「${def ? def.name : fx.clue}」`);
      }
    }
    if (fx.lock) {
      const old = S.lockLevel;
      GameState.setLock(S.lockLevel + fx.lock);
      if (S.lockLevel !== old) msgs.push(`封锁等级 ${old} → ${S.lockLevel}`);
    }
    if (fx.home) {
      for (const hk in fx.home) {
        GameState.addHome(hk, fx.home[hk]);
        if (fx.home[hk] !== 0) msgs.push(`${hk}${fx.home[hk] > 0 ? "+" : ""}${fx.home[hk]}`);
      }
    }
    if (fx.flag) {
      for (const fk in fx.flag) GameState.setFlag(fk, fx.flag[fk]);
    }
    GameState.save();
    updateStatus();
    if (msgs.length) window.showToast(msgs.join("，"));
  }

  /* ---------- 打字机 ---------- */
  function typeText(node) {
    const el = $("dialog-text");
    const cls = node.t === "narr" ? "narr" : (node.t === "sys" ? "sys" : "");
    el.innerHTML = cls ? `<span class="${cls}"></span>` : "";
    const target = cls ? el.firstChild : el;
    fullText = node.s || "";
    typing = true; waiting = false;
    $("dialog-next-hint").classList.add("hidden");
    let i = 0;
    stopTimers();
    typeTimer = setInterval(() => {
      i++;
      target.textContent = fullText.slice(0, i);
      if (i >= fullText.length) {
        clearInterval(typeTimer); typeTimer = null;
        typing = false; waiting = true;
        $("dialog-next-hint").classList.remove("hidden");
        if (autoMode) autoTimer = setTimeout(() => { if (waiting) advance(); }, AUTO_DELAY);
      }
    }, TYPE_SPEED);
  }

  /* ---------- 渲染各类型节点 ---------- */
  function renderNode(n) {
    const S = GameState.get();

    if (n.t === "say") {
      const ch = window.CHARS[n.w];
      $("speaker-name").textContent = ch ? ch.name : "";
      // 名牌文字色：浅色高亮的角色（GPT/Kimi）用名牌文字色，其余用名牌背景色
      if (ch) $("speaker-name").style.setProperty("--sp-color", ch.nameColor || ch.hl);
      highlightCast(n.w);
      typeText(n);
      return;
    }

    if (n.t === "narr" || n.t === "sys") {
      if (!n.s) { advance(); return; }
      $("speaker-name").textContent = n.t === "sys" ? "⚠ 系统" : "";
      // 旁白/系统提示时标签恢复中性色，不跟随上一个角色
      $("speaker-name").style.setProperty("--sp-color", n.t === "sys" ? "#8a6a3c" : "#5a7196");
      highlightCast(null);
      typeText(n);
      return;
    }

    if (n.t === "event_slot") {
      const pool = window.RANDOM_EVENTS.filter(ev => {
        if (ctx.playedEvents.includes(ev.id)) return false;
        if (typeof ev.cond === "function" && !ev.cond(S, GameState)) return false;
        return true;
      });
      if (pool.length === 0) { advance(); return; }
      const totalW = pool.reduce((a, b) => a + (b.weight || 10), 0);
      let r = Math.random() * totalW;
      const ev = pool.find(e => (r -= (e.weight || 10)) <= 0) || pool[0];
      ctx.playedEvents.push(ev.id);
      // 插播：将事件节点插入当前位置
      ctx.queue.splice(ctx.idx, 0, ...ev.nodes.map(x => Object.assign({}, x)));
      advance();
      return;
    }

    if (n.t === "choice") {
      $("speaker-name").textContent = "";
      $("dialog-next-hint").classList.add("hidden");
      const list = $("choice-list");
      list.innerHTML = "";
      const opts = (n.opts || []).filter(o => typeof o.cond !== "function" || o.cond(S, GameState));
      if (opts.length === 0) { advance(); return; }
      opts.forEach((o, oi) => {
        const btn = document.createElement("button");
        btn.className = "choice-btn";
        btn.innerHTML = o.label; // 奖励不显示在按钮上，选择后以toast反馈（惊喜感）
        btn.addEventListener("click", () => {
          stopTimers();
          list.innerHTML = "";
          applyFx(o.fx);
          if (o.reply && o.reply.length) {
            ctx.queue.splice(ctx.idx, 0, ...o.reply.map(x => Object.assign({}, x)));
          }
          advance();
        });
        list.appendChild(btn);
      });
      waiting = false; typing = false;
      return;
    }

    if (n.t === "goto") {
      // 跳转到指定key节点（若场景提供 nodesMap）
      const target = ctx.nodesMap && ctx.nodesMap[n.target];
      if (target) ctx.queue.splice(ctx.idx, 0, ...target.map(x => Object.assign({}, x)));
      advance();
      return;
    }

    if (n.t === "end") {
      ctx.endNode = n;
      finish();
      return;
    }

    advance();
  }

  /* ---------- 播放控制 ---------- */
  function advance() {
    if (!ctx) return;
    const n = ctx.queue[ctx.idx];
    ctx.idx++;
    if (!n) return finish();
    renderNode(n);
  }

  /* 点击推进：打字中→直接完成；等待中→下一节点 */
  function onTap() {
    if (!ctx) return;
    if (typing) {
      clearInterval(typeTimer); typeTimer = null;
      // 立即显示全部文本
      const el = $("dialog-text");
      const cls = el.firstChild && el.firstChild.className;
      if (cls) el.firstChild.textContent = fullText;
      else el.textContent = fullText;
      typing = false; waiting = true;
      $("dialog-next-hint").classList.remove("hidden");
      if (autoMode) autoTimer = setTimeout(() => { if (waiting) advance(); }, AUTO_DELAY);
      return;
    }
    if (waiting) {
      waiting = false;
      advance();
    }
  }

  /* ---------- 结束 ---------- */
  function finish() {
    const c = ctx;
    ctx = null;
    stopTimers();
    const endNode = (c && c.endNode) || {};
    // 进度结算
    // daily=今日来客（计入图鉴）；daily_manual=日常任务入口手动游玩（仅体验，不计入）
    if (c.type === "daily") GameState.markDailyDone(c.scene.id);
    if (c.type === "adventure") {
      GameState.markChapterDone(c.scene.id);
      GameState.setAdvStage((c.scene.index || 0) + 1);
    }
    // 场景自带结算钩子（今日生活任务的奖励在此发放）
    if (typeof c.scene.onEnd === "function") {
      try { c.scene.onEnd(); } catch (e) { console.warn("[onEnd]", e.message, e.stack); }
    }
    GameState.save();
    // 结局判定
    let ending = endNode.ending || null;
    if (!ending && endNode.endingFlag) {
      ending = GameState.getFlag(endNode.endingFlag, null) || endNode.fallback || null;
    }
    if (ending) {
      const first = GameState.unlockEnding(ending);
      window.showEnding(ending, first);
    } else {
      window.gotoScreen(c.type === "adventure" ? "adventure" : (c.type === "daily_manual" ? "adventure" : "home"));
    }
  }

  /* ---------- 入口 ---------- */
  function start(scene, type) {
    if (!scene) return;
    const S = GameState.get();
    let nodes = scene.nodes;
    if (scene.variants) {
      const key = GameState.pickVariant(scene.id, Object.keys(scene.variants));
      nodes = scene.variants[key];
    }
    if (!nodes || !nodes.length) { window.showToast("该场景暂无剧情数据"); return; }

    ctx = {
      scene, type,
      queue: nodes.map(x => Object.assign({}, x)),
      idx: 0,
      playedEvents: [],
      endNode: null
    };

    // 舞台布置
    const bg = $("dialog-bg");
    bg.className = "dialog-bg" + (scene.bg ? " " + scene.bg : "");
    $("dialog-scene-name").textContent = scene.name || "";
    const strip = $("cast-strip");
    strip.innerHTML = (scene.cast || []).map(id => {
      const c = window.CHARS[id];
      return c ? `<img src="${c.icon || c.avatar}" data-cid="${id}" style="--cc:${c.hl || c.color}" alt="${c.name}">` : "";
    }).join("");
    $("choice-list").innerHTML = ""; // 清除上一场对话遗留的选项
    gotoScreen("dialog");
    // 先显示对话框（保证容器有宽度），再构建并排布立绘
    buildPortraits(scene.cast);
    highlightCast(null);
    updateStatus();
    advance();
  }

  function exit() {
    ctx = null;
    stopTimers();
    $("choice-list").innerHTML = ""; // 中途退出时清除未使用的选项
    gotoScreen("home");
  }

  function toggleAuto() {
    autoMode = !autoMode;
    $("btn-dialog-auto").style.opacity = autoMode ? "1" : "";
    $("btn-dialog-auto").style.background = autoMode ? "var(--accent)" : "";
    if (autoMode && waiting) autoTimer = setTimeout(() => { if (waiting) advance(); }, AUTO_DELAY);
  }

  /* ---------- 事件绑定 ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    // 点击对话框或舞台推进
    $("dialog-box").addEventListener("click", onTap);
    $("dialog-stage").addEventListener("click", onTap);
    // 退出与Auto
    $("btn-dialog-exit").addEventListener("click", () => {
      if (ctx && confirm("离开将失去本次未保存的对话进度，确定吗？")) exit();
      else if (!ctx) gotoScreen("home");
    });
    $("btn-dialog-auto").addEventListener("click", toggleAuto);
  });

  return { start, exit, onTap };
})();
