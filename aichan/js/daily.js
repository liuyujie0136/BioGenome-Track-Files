/* ============================================================
   daily.js —— 日常模式场景列表渲染
   场景数据来自 scene_api.js 注册的 DAILY_SCENES（可扩展）
   ============================================================ */
window.renderDailyList = function () {
  const S = GameState.get();
  const list = document.getElementById("daily-scene-list");
  const hint = document.getElementById("daily-progress-hint");

  const scenes = window.DAILY_SCENES;
  hint.textContent = scenes.length
    ? `已体验 ${S.progress.dailyDone.length} / ${scenes.length}`
    : "剧情包为空";

  if (scenes.length === 0) {
    list.innerHTML = `<div class="scene-section">尚未注册任何场景（请检查 scene_api 与剧情数据文件）</div>`;
    return;
  }

  /* 按分组排序渲染 */
  const order = window.SECTION_ORDER || [];
  const sorted = [...scenes].sort((a, b) => {
    const ia = order.indexOf(a.section); const ib = order.indexOf(b.section);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });

  let html = "";
  let lastSection = "";
  sorted.forEach(sc => {
    if (sc.section !== lastSection) {
      html += `<div class="scene-section">— ${sc.section} —</div>`;
      lastSection = sc.section;
    }
    const done = S.progress.dailyDone.includes(sc.id);
    const plays = S.progress.dailyPlays[sc.id] || 0;
    const unlocked = typeof sc.unlock === "function" ? !!sc.unlock(S, GameState) : true;
    const vCount = sc.variants ? Object.keys(sc.variants).length : 0;
    const castText = (sc.cast || []).map(c => window.CHAR_LABEL_SHORT[c]).join("·");
    html += `
      <button class="scene-card ${unlocked ? "" : "locked"}" data-scene="${sc.id}" data-type="daily">
        <div class="sc-icon">${unlocked ? (sc.icon || "💬") : "🔒"}</div>
        <div class="sc-main">
          <div class="sc-name">${sc.name}${vCount > 1 ? ` <small style="color:var(--text-dim);font-weight:400">· ${vCount}种展开</small>` : ""}</div>
          <div class="sc-desc">${unlocked ? sc.desc : (sc.hint || "尚未解锁")}</div>
          <div class="sc-cast">在场：${castText}${done ? ` · 已体验${plays}次` : ""}</div>
        </div>
        <div class="sc-state ${done ? "done" : ""}">${unlocked ? (done ? "✔" : "NEW") : ""}</div>
      </button>`;
  });
  list.innerHTML = html;

  list.querySelectorAll(".scene-card").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.scene;
      const scene = DAILY_SCENES.find(s => s.id === id);
      if (!scene) return;
      const unlocked = typeof scene.unlock === "function" ? !!scene.unlock(GameState.get(), GameState) : true;
      if (!unlocked) {
        window.showToast(scene.hint || "条件未满足，继续相处吧");
        return;
      }
      if (window.DialogEngine) window.DialogEngine.start(scene, "daily");
    });
  });
};
