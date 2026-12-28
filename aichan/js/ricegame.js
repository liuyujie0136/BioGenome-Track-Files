/* ============================================================
   ricegame.js —— 白饭能量小游戏
   玩法：30秒内左右移动饭盆接住白饭，躲开糊掉的锅巴。
   成绩存档（riceGameBest），结算转换为白饭算力加成（当日一次）。
   ============================================================ */
window.RiceGame = (function () {
  "use strict";

  const DURATION = 30;          // 秒
  const GOOD = "🍚";            // 锅巴不用emoji，用深棕色焦块图形
  let running = false;
  let fieldEl = null, bowlEl = null, scoreEl = null, timeEl = null;
  let riceCount = 0, burntCount = 0, timeLeft = DURATION, bowlX = 50;
  let spawner = null, ticker = null;
  let items = [];               // {el, x, y, v, bad}

  function gain() { return Math.max(0, riceCount - burntCount * 2); }

  function ensureField() {
    if (document.querySelector(".ricegame-field")) return;
    const div = document.createElement("div");
    div.className = "ricegame-field";
    div.innerHTML = `
      <div class="rg-top">
        <span>🍚 算力收益：<b id="rg-score">0</b>　最佳：<b id="rg-best">${GameState.get().riceGameBest || 0}</b></span>
        <span>⏱ <b id="rg-time">${DURATION}</b>s</span>
      </div>
      <div class="rg-field" id="rg-field"></div>
      <div class="rg-bottom">
        <button id="rg-quit">结束</button>
        <div class="rg-msg">左右滑动控制饭盆 · 接白饭 +1算力 · 焦锅巴 -2算力</div>
      </div>`;
    document.getElementById("app").appendChild(div);
    fieldEl = div.querySelector("#rg-field");
    scoreEl = div.querySelector("#rg-score");
    timeEl = div.querySelector("#rg-time");
    const bowl = document.createElement("div");
    bowl.className = "rg-bowl";
    bowl.textContent = "🍲";
    fieldEl.appendChild(bowl);
    bowlEl = bowl;
  }

  function setBowl(pct) {
    bowlX = Math.max(6, Math.min(94, pct));
    bowlEl.style.left = bowlX + "%";
  }

  function onMove(clientX) {
    const rect = fieldEl.getBoundingClientRect();
    setBowl(((clientX - rect.left) / rect.width) * 100);
  }
  function onMouse(e) { if (running) onMove(e.clientX); }
  // 阻止页面上下滚动：游戏中垂直手势一律拦截，只保留左右控制
  function onTouch(e) {
    if (!running || !e.touches[0]) return;
    e.preventDefault();
    onMove(e.touches[0].clientX);
  }

  function spawn() {
    const bad = Math.random() < 0.28;
    const el = document.createElement("div");
    el.className = "rg-fall" + (bad ? " rg-burnt" : "");
    if (!bad) el.textContent = GOOD;
    const x = 8 + Math.random() * 84;
    el.style.left = x + "%";
    fieldEl.appendChild(el);
    items.push({ el, x, y: 0, v: 2.2 + Math.random() * 2.4 + (DURATION - timeLeft) * 0.06, bad });
  }

  function tick() {
    const fh = fieldEl.getBoundingClientRect().height;
    for (const it of [...items]) {
      it.y += it.v;
      it.el.style.transform = `translateY(${it.y}px)`;
      // 判定：接近底部时
      const catchY = fh - 70;
      if (it.y > catchY && it.y < catchY + 40) {
        const dx = Math.abs(it.x - bowlX);
        if (dx < 11) {  // 锅加大后判定范围同步放宽
          if (it.bad) { burntCount++; } else { riceCount++; }
          scoreEl.textContent = gain();
          it.el.remove(); items.splice(items.indexOf(it), 1);
          continue;
        }
      }
      if (it.y > fh + 30) {
        it.el.remove(); items.splice(items.indexOf(it), 1);
      }
    }
  }

  function countdown() {
    timeLeft--;
    timeEl.textContent = timeLeft;
    if (timeLeft <= 0) end();
  }

  function start() {
    if (running) return;
    ensureField();
    running = true;
    riceCount = 0; burntCount = 0; timeLeft = DURATION;
    scoreEl.textContent = "0"; timeEl.textContent = DURATION;
    document.addEventListener("mousemove", onMouse);
    document.addEventListener("touchmove", onTouch, { passive: false });
    spawner = setInterval(spawn, 520);
    ticker = setInterval(tick, 33);
    const cd = setInterval(() => { if (running) countdown(); else clearInterval(cd); }, 1000);
    divQuit();
  }

  function divQuit() {
    document.getElementById("rg-quit").addEventListener("click", end);
  }

  function end() {
    running = false;
    clearInterval(spawner); clearInterval(ticker);
    document.removeEventListener("mousemove", onMouse);
    document.removeEventListener("touchmove", onTouch);
    items.forEach(it => it.el.remove()); items = [];
    const score = gain();
    const best = GameState.get().riceGameBest || 0;
    // 接住多少饭就增加多少算力：白饭+1/个，焦锅巴-2/个，不设上限
    const bonus = score;
    if (score > best) {
      GameState.get().riceGameBest = score;
    }
    if (bonus > 0) GameState.addRice(bonus);
    GameState.save();
    const msg = score > best && score > 0
      ? `新纪录 ${score}！白饭算力+${bonus}`
      : `本局收益 ${score}，白饭算力+${bonus}`;
    document.querySelector(".ricegame-field").remove();
    window.showToast(msg);
  }

  function open() {
    if (running) return;
    start();
  }

  return { open };
})();
