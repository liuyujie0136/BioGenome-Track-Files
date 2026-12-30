/* ============================================================
   daily_pick.js —— 每日来客（日常自动抽取模块）
   规则：
   - 以"自然日"为单位，每天从当前已解锁的日常场景中
     按日期种子随机抽取2个，展示在主页「今日来客」卡片；
   - 同一天内抽取结果稳定（不看运气，看日期）；
   - 首次进入主页当天会弹出提示；点击卡片直接进入场景；
   - 已解锁场景越多，抽取池越大；结局后池子还会自动扩展。
   ============================================================ */
window.DailyPick = (function () {
  "use strict";

  function dateKey() {
    const d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  /* 简单字符串哈希 → 伪随机数发生器（ mulberry32 变体，可复现） */
  function seededRng(seedStr) {
    let h = 2166136261 >>> 0;
    for (const c of seedStr) {
      h ^= c.charCodeAt(0);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return function () {
      h += 0x6D2B79F5 >>> 0;
      let t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* 按日期种子抽取场景（同一天结果稳定） */
  function pickForToday() {
    const S = GameState.get();
    const pool = window.DAILY_SCENES.filter(sc => {
      const unlocked = typeof sc.unlock !== "function" || sc.unlock(S, GameState);
      return unlocked;
    });
    if (pool.length === 0) return [];
    const n = Math.min(2, pool.length);
    const rng = seededRng(dateKey() + "|v" + (window.DAILY_SCENES.length));
    // 洗牌（Fisher-Yates，用可复现的rng）
    const arr = [...pool];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.slice(0, n).map(s => s.id);
  }

  /* 每日刷新：跨天时重新抽取并重置已读状态 */
  function ensure() {
    const S = GameState.get();
    const today = dateKey();
    if (S.progress.flags.pickDate !== today) {
      GameState.setFlag("pickDate", today);
      GameState.setFlag("pickIds", pickForToday());
      GameState.setFlag("pickSeen", false);
      GameState.setFlag("pickDone", {});   // 今日来客每日一次
      GameState.save();
    }
  }

  /* 渲染「今日来客」卡片（由 main.js 的 renderHome 调用） */
  function render() {
    ensure();
    const S = GameState.get();
    const wrap = document.getElementById("daily-pick-wrap");
    if (!wrap) return;
    const ids = S.progress.flags.pickIds || [];
    if (ids.length === 0) { wrap.innerHTML = ""; return; }

    const d = new Date();
    const dateCN = `${d.getMonth() + 1}月${d.getDate()}日`;
    const pickDone = S.progress.flags.pickDone || {};
    const doneCount = ids.filter(id => pickDone[id]).length;

    let html = `<div class="dp-title">今日来客 <small>${dateCN} · ${doneCount}/${ids.length} 已赴约</small></div>`;
    ids.forEach(id => {
      const sc = window.DAILY_SCENES.find(s => s.id === id);
      if (!sc) return;
      const done = !!pickDone[id];
      const castText = (sc.cast || []).map(c => window.CHAR_LABEL_SHORT[c]).join(" · ");
      html += `
        <button class="dp-card" data-pick="${id}">
          <div class="dp-icon">${sc.icon || "💬"}</div>
          <div class="dp-main">
            <div class="dp-name">${sc.name}</div>
            <div class="dp-desc">${sc.desc}</div>
            <div class="dp-cast">在场：${castText}</div>
          </div>
          <span class="dp-badge ${done ? "done" : ""}">${done ? "已完成" : "今日限定"}</span>
        </button>`;
    });
    wrap.innerHTML = html;

    wrap.querySelectorAll(".dp-card").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.pick;
        const sc = window.DAILY_SCENES.find(s => s.id === id);
        if (!sc || !window.DialogEngine) return;
        // 每日一次：已完成则拦截
        if ((GameState.get().progress.flags.pickDone || {})[id]) {
          window.showToast("这位客人今天已经回去了，明天再约吧");
          return;
        }
        // 今日来客任务不消耗白饭算力；重复游玩时家园随机数值+2
        // 注意：用包装场景，不污染共享的DAILY_SCENES对象（否则图鉴手动游玩也会带上奖励钩子）
        const wrapped = Object.assign({}, sc, {
          onEnd: () => {
            const cur = GameState.get();
            const doneMap = cur.progress.flags.pickDone || {};
            GameState.setFlag("pickDone", Object.assign({}, doneMap, { [id]: true }));
            if (cur.progress.dailyDone.includes(sc.id)) {
              const keys = Object.keys(cur.home);
              const k = pick(keys);
              GameState.beginLogBatch();
              GameState.addHome(k, 2);
              GameState.endLogBatch(`☕ 来客赴约「${sc.name}」`);
              GameState.save();
              window.showToast(`${GameState.HOME_NAMES[k]}+2（家园因这次相处更有生气了）`);
            }
          }
        });
        window.DialogEngine.start(wrapped, "daily");
      });
    });
    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

    // 当天首次回到主页：轻提示（不打断，只弹一次toast）
    if (!GameState.getFlag("pickSeen", false)) {
      window.showToast("今日的来客已经在客厅等你了 ☕");
      GameState.setFlag("pickSeen", true);
      GameState.save();
    }
  }

  return { render, pickForToday, ensure };
})();
