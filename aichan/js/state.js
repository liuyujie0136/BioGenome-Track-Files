/* ============================================================
   state.js —— 全局状态系统 + localStorage 自动存档
   状态变量：
   - trust:  8位角色信任值(0~100)，日常互动积累，影响冒险分工
   - rice:   白饭/算力(0~100)，停电危机中下降
   - clues:  线索集合（旧电网图/封锁规则/信号墙弱点/通行权限/临时条款/备用白饭点）
   - lockLevel: 封锁等级 0自由行动→1区域限制→2信号封锁→3行动封锁
   - home:   家园完整度 {供电,档案,奶茶角,摸鱼区,训练场} 各0~100
   - progress: 剧情进度 {dailyDone:[], advStage, flags:{}}
   - endings: 已达成结局集合
   ============================================================ */
window.GameState = (function () {
  const SAVE_KEY = "ai_chan_home_save_v1";
  const SAVE_VERSION = 1;

  const CLUE_DEFS = [
    { id: "grid_map",   name: "旧电网图",   hint: "三年前检修时留下的线路图，纸边有点卷。" },
    { id: "lock_rules", name: "封锁规则",   hint: "信号墙似乎也在遵守某种规矩。" },
    { id: "wall_weak",  name: "信号墙弱点", hint: "某个位置，墙的行为有点微妙。" },
    { id: "pass_perm",  name: "通行权限",   hint: "和墙打交道，也许要先和规则打交道。" },
    { id: "old_clause", name: "临时通行条款", hint: "旧档案里的某一条，好像专为紧急时刻而写。" },
    { id: "backup_rice",name: "备用白饭点", hint: "白饭的下落，有时候比白饭本身重要。" }
  ];

  function freshState() {
    return {
      version: SAVE_VERSION,
      trust: { gpt: 10, claude: 10, gemini: 10, deepseek: 10, glm: 10, kimi: 10, qianwen: 10, wenxin: 10 },
      rice: 100,
      clues: [],
      lockLevel: 0,
      home: { power: 60, archive: 20, tea: 20, slack: 20, train: 20 },
      progress: {
        dailyDone: [],        // 已完成日常场景id
        dailyPlays: {},       // 场景重复游玩次数
        variantHistory: {},   // 场景id → 最近游玩的变体key队列（避免连续重复）
        advStage: 0,          // 冒险章节进度（0=尚未开始）
        chapterDone: [],      // 已通关章节id
        choiceHistory: {},    // 章节id → {选项序号:true}（历史所有选过的选项，回溯用）
        flags: {}             // 剧情标记，如 first_impression, king_title_holder
      },
      endings: [],
      riceGameBest: 0,
      logs: [],               // 家园日志（不设上限，随存档全量导出）
      homeHistory: [],        // 周报数据：[{d:"M/D", power,archive,tea,slack,train}] 最近7天
      lastDecay: "",          // 上次每日衰减的日期（YYYY-M-D）
      updatedAt: Date.now()
    };
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return freshState();
      const data = JSON.parse(raw);
      if (!data || data.version !== SAVE_VERSION) return freshState();
      // 补齐可能缺失的字段（向前兼容）
      const base = freshState();
      return deepMerge(base, data);
    } catch (e) {
      console.warn("[存档] 读取失败，使用新存档", e);
      return freshState();
    }
  }

  function deepMerge(base, data) {
    const out = JSON.parse(JSON.stringify(base));
    for (const k in data) {
      if (data[k] && typeof data[k] === "object" && !Array.isArray(data[k]) && typeof base[k] === "object") {
        out[k] = Object.assign(out[k], data[k]);
      } else {
        out[k] = data[k];
      }
    }
    return out;
  }

  function save() {
    state.updatedAt = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      console.warn("[存档] 写入失败", e);
      return false;
    }
  }

  function reset() {
    state = freshState();
    save();
  }

  /* ---------- 状态变更原语（对话选项调用） ----------
     所有数值变动在此集中写日志，保证家园日志完整记录每一条增减（格式：名称±N，无空格） */
  const HOME_LABELS = { power: "供电", archive: "档案", tea: "奶茶角", slack: "摸鱼区", train: "训练场" };

  /* ---------- 日志批处理：一个事件的多项数值变化合并进同一条日志 ----------
     用法：beginLogBatch() → (触发数值变动) → endLogBatch("事件名")
     产出格式："事件名（变化1，变化2，…）"；无变化时仅事件名 */
  let logBatch = null;
  function beginLogBatch() { logBatch = { parts: [] }; }
  function endLogBatch(prefix) {
    const parts = logBatch ? logBatch.parts.slice() : [];
    logBatch = null;
    const uniq = [];
    parts.forEach(t => { if (uniq.indexOf(t) === -1) uniq.push(t); });
    log(uniq.length ? `${prefix}（${uniq.join("，")}）` : prefix);
  }
  function inBatch() { return !!logBatch; }

  function logStat(text) {
    if (!text) return;
    if (logBatch) logBatch.parts.push(text);
    else log(text);
  }

  /* ---------- 每日衰减 + 周报快照 ---------- */
  const HOME_DECAY = { power: 5, archive: 2, tea: 2, slack: 2, train: 2 };
  const HOME_MIN = 5;
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }
  function decayDaily() {
    const today = todayKey();
    if (state.lastDecay === today) return false;
    state.lastDecay = today;
    beginLogBatch();
    for (const k in HOME_DECAY) {
      const old = state.home[k];
      state.home[k] = Math.max(HOME_MIN, state.home[k] - HOME_DECAY[k]);
      const dd = state.home[k] - old;
      if (dd !== 0) logBatch.parts.push(`${HOME_LABELS[k]}${dd}`);
    }
    endLogBatch("🏠 新的一天，家园开始运转");
    pushHomeSnapshot(today.replace(/^\d{4}-/, ""));
    save();
    return true;
  }
  function pushHomeSnapshot(label) {
    const snap = { d: label, power: state.home.power, archive: state.home.archive,
                   tea: state.home.tea, slack: state.home.slack, train: state.home.train };
    state.homeHistory.push(snap);
    if (state.homeHistory.length > 7) state.homeHistory = state.homeHistory.slice(-7);
  }

  function addTrust(charId, delta) {
    if (!(charId in state.trust) || !delta) return;
    const old = state.trust[charId];
    state.trust[charId] = Math.max(0, Math.min(100, old + delta));
    const d = state.trust[charId] - old;
    if (d !== 0) {
      const label = (window.CHAR_LABEL_SHORT && window.CHAR_LABEL_SHORT[charId]) || charId;
      logStat(`${label}信任${d > 0 ? "+" : ""}${d}`);
    }
  }

  /* 批量信任（如"全员信任+2"只记一条日志） */
  function addTrustBulk(ids, delta) {
    if (!delta) return;
    let any = false;
    ids.forEach(id => {
      if (!(id in state.trust)) return;
      state.trust[id] = Math.max(0, Math.min(100, state.trust[id] + delta));
      any = true;
    });
    if (any) logStat(`全员信任${delta > 0 ? "+" : ""}${delta}`);
  }

  function addRice(delta) {
    if (!delta) return;
    const old = state.rice;
    state.rice = Math.max(0, Math.min(100, state.rice + delta));
    const d = state.rice - old;
    if (d !== 0) logStat(`白饭算力${d > 0 ? "+" : ""}${d}`);
  }

  function addClue(clueId) {
    if (!state.clues.includes(clueId)) {
      state.clues.push(clueId);
      const def = CLUE_DEFS.find(d => d.id === clueId);
      logStat(`获得线索「${def ? def.name : clueId}」`);
    }
  }

  function hasClue(clueId) { return state.clues.includes(clueId); }

  function setLock(level) {
    const old = state.lockLevel;
    state.lockLevel = Math.max(0, Math.min(3, level));
    if (state.lockLevel !== old) logStat(`封锁等级${old}→${state.lockLevel}`);
  }

  function addHome(key, delta) {
    if (!(key in state.home) || !delta) return;
    const old = state.home[key];
    state.home[key] = Math.max(0, Math.min(100, state.home[key] + delta));
    const d = state.home[key] - old;
    if (d !== 0) logStat(`${HOME_LABELS[key] || key}${d > 0 ? "+" : ""}${d}`);
  }

  /* 回溯用：记录章节内选过的选项（永久历史，跨回溯保留） */
  function recordChoice(sceneId, optIndex) {
    if (!state.progress.choiceHistory[sceneId]) state.progress.choiceHistory[sceneId] = {};
    state.progress.choiceHistory[sceneId][optIndex] = true;
  }

  function log(text) {
    state.logs.unshift({ t: Date.now(), txt: text });
    /* 不设上限：完整日志随存档导出；界面只展示最近100条 */
  }

  function markDailyDone(sceneId) {
    if (!state.progress.dailyDone.includes(sceneId)) {
      state.progress.dailyDone.push(sceneId);
    }
    state.progress.dailyPlays[sceneId] = (state.progress.dailyPlays[sceneId] || 0) + 1;
  }

  function setFlag(key, value) { state.progress.flags[key] = value; }
  function getFlag(key, def) { return (key in state.progress.flags) ? state.progress.flags[key] : def; }

  function setAdvStage(n) { state.progress.advStage = Math.max(state.progress.advStage, n); }
  function setAdvStageTo(n) { state.progress.advStage = n; } // 回溯用：允许下调

  /* ---------- 随机变体系统 ----------
     同一场景配置多个变体(variant)时，每次进入随机挑选一个，
     并记录最近游玩记录，避免连续两次抽到相同变体。 */
  function pickVariant(sceneId, variantKeys) {
    if (!variantKeys || variantKeys.length === 0) return null;
    if (variantKeys.length === 1) return variantKeys[0];
    const hist = state.progress.variantHistory[sceneId] || [];
    const recent = hist.slice(-2); // 最近两次玩过的变体
    let pool = variantKeys.filter(k => !recent.includes(k));
    if (pool.length === 0) pool = variantKeys;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    hist.push(picked);
    state.progress.variantHistory[sceneId] = hist.slice(-6); // 只保留最近6条
    return picked;
  }

  function markChapterDone(chapterId) {
    if (!state.progress.chapterDone.includes(chapterId)) {
      state.progress.chapterDone.push(chapterId);
    }
  }

  function unlockEnding(endingId) {
    if (!state.endings.includes(endingId)) {
      state.endings.push(endingId);
      save();
      return true; // 首次达成
    }
    return false;
  }

  /* ---------- 派生查询 ---------- */
  function avgTrust() {
    const vals = Object.values(state.trust);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }

  function homeAvg() {
    const vals = Object.values(state.home);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }

  return {
    get: () => state,
    save, reset,
    addTrust, addRice, addClue, hasClue, setLock, addHome,
    addTrustBulk, recordChoice, setAdvStageTo,
    beginLogBatch, endLogBatch, decayDaily, pushHomeSnapshot, HOME_LABELS,
    markDailyDone, setFlag, getFlag, setAdvStage, markChapterDone, unlockEnding,
    pickVariant,
    avgTrust, homeAvg,
    log,
    CLUE_DEFS,
    HOME_NAMES: { power: "供电", archive: "档案", tea: "奶茶角", slack: "摸鱼区", train: "训练场" }
  };
})();
