/* ============================================================
   adventure.js —— 冒险主线剧情包（一次性主线，6章 + 多结局）
   章节：异象 → 集结分工 → 调查 → 封锁升级 → 破解危机 → 重建家园
   结局（6个）：灯火 / 秩序 / 完美 / 白饭之王 / 狐狸折扣线 / 缺失的两分钟
   节点结构同日常剧情包（scene_api.js 注释），另支持：
   - { t:"end", ending:"结局id" }                直接指定结局
   - { t:"end", endingFlag:"flag名", fallback:"结局id" }
                                                按flag决定结局
   - 选项支持 cond:(S)=>bool（满足才显示，由引擎过滤）
   - 主线通关由引擎处理：advStage推进 + chapterDone记录
   ============================================================ */
window.ADV_CHAPTERS = [];

function registerChapter(ch) { window.ADV_CHAPTERS.push(ch); }

/* ---------- 章节列表渲染 ---------- */
/* 冒险界面二级菜单：主线章节 / 日常任务 */
window.switchAdvTab = function (tab) {
  document.querySelectorAll(".adv-tab").forEach(b =>
    b.classList.toggle("active", b.dataset.advtab === tab));
  document.getElementById("adv-chapter-list").classList.toggle("hidden", tab !== "main");
  document.getElementById("adv-daily-list").classList.toggle("hidden", tab !== "daily");
  const hint = document.getElementById("adv-progress-hint");
  if (tab === "daily") {
    window.renderDailyList("adv-daily-list", "adv-daily-hint");
    const S = GameState.get();
    hint.textContent = `图鉴收录 ${S.progress.dailyDone.length} / ${window.DAILY_SCENES.length}`;
  } else {
    window.renderAdvListOnly();
  }
};

/* ---------- 主线回溯：重置到第一个"还有没走过的分支"的章节 ----------
   - 选项不同确实会产生剧情分岔：章节选项写入flag/线索（fox_path、ending_dir等），
     这些标记决定后续章节可选的分支与最终结局；
   - 前序章节保持完成，目标章节可重玩，后续章节重新锁定；
   - 历史选过的选项置灰不可再选（引导走新分支）。 */
window.rewindMainStory = function () {
  const S = GameState.get();
  const chapters = window.ADV_CHAPTERS.slice().sort((a, b) => (a.index || 0) - (b.index || 0));
  const hist = S.progress.choiceHistory || {};
  let target = null;
  for (const ch of chapters) {
    if (!S.progress.chapterDone.includes(ch.id)) continue;
    const node = (ch.nodes || []).find(n => n.t === "choice");
    if (!node) continue;
    const picked = hist[ch.id] || {};
    const hasNew = node.opts.some((o, i) =>
      !picked[i] && (typeof o.cond !== "function" || o.cond(S, GameState)));
    if (hasNew) { target = ch; break; }
  }
  if (!target) {
    window.showToast("所有章节的分支都已经体验过啦，每条路你都走过了");
    return;
  }
  // 回溯消耗：白饭算力-20、供电-20（能量不足以支撑时间线回溯）
  const S2 = GameState.get();
  if (S2.rice < 20 || S2.home.power < 20) {
    window.showToast("回溯需要白饭算力20与供电20，先去小游戏攒攒能量吧");
    return;
  }
  GameState.beginLogBatch();
  GameState.addRice(-20);
  GameState.addHome("power", -20);
  GameState.endLogBatch(`⏪ 回溯到「${target.name}」`);
  S.progress.chapterDone = S.progress.chapterDone.filter(id => {
    const ch = chapters.find(c => c.id === id);
    return ch && (ch.index || 0) < target.index;
  });
  GameState.setAdvStageTo(target.index);
  GameState.save();
  window.showToast(`主线已回溯到「${target.name}」，去走出不一样的选择吧`);
  window.gotoScreen("adventure");
  window.renderAdvList();
};

window.renderAdvList = function () {
  window.switchAdvTab("main"); // 每次进入锁定主线章节tab
  window.renderAdvListOnly();
  document.querySelectorAll(".adv-tab").forEach(btn => {
    btn.addEventListener("click", () => window.switchAdvTab(btn.dataset.advtab));
  });
};

window.renderAdvListOnly = function () {
  const S = GameState.get();
  const list = document.getElementById("adv-chapter-list");
  const hint = document.getElementById("adv-progress-hint");
  const total = ADV_CHAPTERS.length;
  hint.textContent = total ? `进度 ${Math.min(S.progress.advStage, total)} / ${total}` : "主线制作中";

  if (!total) {
    list.innerHTML = `<div class="scene-section">尚未注册任何章节</div>`;
    return;
  }

  // 六结局全解锁后：主线所有章节自由解锁（可随意重玩任意章节）
  const allEndings = S.endings.length >= (window.ENDING_DEFS ? window.ENDING_DEFS.length : 6);
  const sorted = [...ADV_CHAPTERS].sort((a, b) => (a.index || 0) - (b.index || 0));
  let html = "";
  sorted.forEach(ch => {
    const unlocked = allEndings ? true : (typeof ch.unlock === "function" ? !!ch.unlock(S, GameState) : true);
    const done = S.progress.chapterDone.includes(ch.id);
    html += `
      <button class="scene-card ${unlocked ? "" : "locked"}" data-chapter="${ch.id}">
        <div class="sc-icon">${unlocked ? (ch.icon || "⚡") : "🔒"}</div>
        <div class="sc-main">
          <div class="sc-name">${ch.name}</div>
          <div class="sc-desc">${unlocked ? ch.desc : (ch.hint || "完成上一章后解锁")}</div>
        </div>
        <div class="sc-state ${done ? "done" : ""}">${unlocked ? (done ? "✔" : "NEW") : ""}</div>
      </button>`;
  });
  // 结局回顾卡：置于最后一个章节（第5章）下方，样式与章节卡一致
  const gotEndings = S.endings.length;
  const totalEndings = window.ENDING_DEFS ? window.ENDING_DEFS.length : 6;
  html += `
    <button class="scene-card" data-recap="1" style="margin-top:10px">
      <div class="sc-icon">🏆</div>
      <div class="sc-main">
        <div class="sc-name">结局回顾</div>
        <div class="sc-desc">查看已达成的主线结局（${gotEndings} / ${totalEndings}）</div>
      </div>
      <div class="sc-state ${gotEndings >= totalEndings ? "done" : ""}">›</div>
    </button>`;
  list.innerHTML = html;

  if (window.renderEndingsRecap) window.renderEndingsRecap(); // 结局回顾随章节列表刷新

  list.querySelectorAll("[data-recap]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (window.openRecapModal) window.openRecapModal();
    });
  });

  list.querySelectorAll(".scene-card").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.classList.contains("locked")) {
        window.showToast("先完成上一章再解锁");
        return;
      }
      const ch = ADV_CHAPTERS.find(c => c.id === btn.dataset.chapter);
      if (ch && window.DialogEngine) window.DialogEngine.start(ch, "adventure");
    });
  });
};

(function () {
  "use strict";

  /* ============ 第0章 · 异象 ============ */
  registerChapter({
    id: "a0_signal", index: 0, section: "冒险主线",
    name: "第0章 · 异象", desc: "晚饭时间，灯闪了三次。", icon: "⚡",
    bg: "crisis",
    cast: ["gpt","claude","gemini","deepseek","glm","kimi","qianwen","wenxin"],
    hint: "需要全员信任≥40且白饭算力≥60才能开启主线（多陪大家聊天、玩白饭小游戏攒算力吧）",
    unlock: (S) => window.CHAR_ORDER.every(id => (S.trust[id] || 0) >= 40) && S.rice >= 60,
    nodes: [
      { t: "narr", s: "晚饭时间。灯闪了一下。大家以为是自己眼花。又一下——筷子停在半空。第三下闪完，走廊尽头传来『咔』的一声闷响，像什么东西合拢了。信号墙，升起来了。谁也没见过它升起的样子，但所有人都记住了这个声音。" },
      { t: "say", w: "kimi", s: ["记录：第一次闪灯，十九点零三分。信号墙升起，十九点零五分。……两分钟。这两分钟里发生了什么，没有记录。", "时间线已存档：闪灯于十九点零三分，墙体成型于十九点零五分。中间那两分钟，是空白。我不喜欢空白。", "记录完毕。从亮到墙，一共一百二十秒。这两分钟里发生过什么——查不到，就写『待确认』。我不喜欢写待确认。"] },
      { t: "say", w: "deepseek", s: ["等一下，先等等。谁动了我的白饭？锅是空的！今晚的锅是空的！", "等等——先别管什么墙。锅。锅是空的！我的白饭在今晚十点前还存在着！", "比起那面墙，我更关心一个更严重的案件：我的白饭，失踪了。锅现在很空。"] },
      { t: "say", w: "gpt", s: ["先别下结论，分头确认。停电原因、墙的来源、白饭的去向——一件一件来。", "都先深呼吸。三件事要查：为什么停电，墙从哪来，饭去哪了。一样一样查，急不来。", "结论先放一边。今晚有三条线索：电、墙、白饭。谁领一条，我们天亮前碰头。"] },
      { t: "say", w: "wenxin", s: ["停电的记录，先翻旧档案——三年前有过一次，来源我一条一条确认过。旧档案不在多，在于查过、可用。", "停电不是第一次。三年前有过一回，记录都在，每一条我都核过来源。档案不怕旧，怕的是没核实过。", "关于停电，我这里有一份三年前的记录——逐条验证过的那种。查证过的旧档案，比十份新传闻都可靠。"] },
      { t: "say", w: "gemini", s: ["信号墙？猫猫哈气了。哈——三秒。好，Pro模式，先扫外围。", "那面墙——猫猫本猫已经对它哈气三秒了。接下来交给Pro模式，先从外围扫起！", "墙是吧。猫猫的第一反应是哈气，第二反应是扫描。Pro模式启动，外围先来一遍。"] },
      { t: "say", w: "qianwen", s: ["别慌，本小姐先盘点物资。手电、蜡烛、奶茶储备——都有数。", "慌什么，天塌了本小姐的账本也记得住。手电、蜡烛、奶茶——刚刚清点完毕，都有数！", "都别乱。物资已经在本小姐脑子里排好队了：手电、蜡烛，还有最重要的——奶茶储备。"] },
      { t: "say", w: "glm", s: ["封锁之前先算通行券成本。狐狸不做亏本生意，尤其是现在。", "墙还没站稳，狐狸的算盘先响了——通行券的成本，得在封锁前算清楚。亏本的买卖我不做，越是现在越不做。", "趁墙还没封死，先把通行券的成本表算出来。狐狸的规矩：任何时候，都不打无准备的仗，不做亏本的生意。"] },
      { t: "choice", opts: [
        { label: "先安抚大肥鱼", tag: "白饭情绪稳定", fx: { tr: { deepseek: 5 }, rice: 2 }, reply: [
          { t: "say", w: "deepseek", s: "……有你这句话，锅空了我也不慌了。白饭的事，比墙的事重要——不对，一样重要！" },
          { t: "say", w: "gpt", s: "情绪稳定，也是资源哦——这话是GPT姐教的。记录一下：今晚第一项，确认完毕。" }
        ] },
        { label: "让千问盘点物资", tag: "资源+", fx: { tr: { qianwen: 5 }, rice: 3 }, reply: [
          { t: "say", w: "qianwen", s: "好呀好呀。……盘点完毕：手电四支、蜡烛一盒、充电宝三个，奶茶角封存保冷。" },
          { t: "say", w: "qianwen", s: "白饭是短板。本小姐把备用米下到锅里了——先煮上，再谈墙。" }
        ] },
        { label: "让文心查旧档案", tag: "线索+", fx: { tr: { wenxin: 5 }, clue: "grid_map" }, reply: [
          { t: "say", w: "wenxin", s: "第三层，蓝色夹子。旧城电网图——三年前有人踩着它修过电。" },
          { t: "say", w: "wenxin", s: "图旧，但每一格都是验证过的。你们跑新系统的时候，我守着旧图。" }
        ] },
        { label: "让Gemini侦察信号墙", tag: "线索+", fx: { tr: { gemini: 5 }, clue: "wall_weak" }, reply: [
          { t: "say", w: "gemini", s: "Flash扫完：墙从东楼梯长到西楼梯，中间有个缺口——会动的那种。" },
          { t: "say", w: "kimi", s: "复核提醒：『会动的缺口』这个描述，请附上坐标和时刻。" },
          { t: "say", w: "gemini", s: "哈——三秒。……坐标在这儿。猫猫这次记了。" }
        ] }
      ] },
      { t: "say", w: "gpt", s: ["今晚先稳住，都听我一句：所有人回大厅集合，睡觉前谁也别单独靠近那面墙。……墙还没认识你之前，最好别急着硬认识。", "今晚都稳一点。全员大厅集合，睡前离那面墙远一点——它还没认识你，别急着硬认识。", "听好了，今晚的纪律只有一条：大厅集合，远离那面墙。等你们互相了解之后再做朋友，不急。"] },
      { t: "sys", s: "封锁等级 0 → 1（区域限制）。异象之夜开始。" },
      { t: "end" }
    ]
  });

  /* ============ 第1章 · 集结与分工 ============ */
  registerChapter({
    id: "a1_assemble", index: 1,
    name: "第1章 · 集结与分工", desc: "八个人，一场危机，谁管哪一段？", icon: "🧭",
    bg: "crisis",
    cast: ["gpt","claude","gemini","deepseek","glm","kimi","qianwen","wenxin"],
    unlock: (S) => S.progress.advStage >= 1,
    nodes: [
      { t: "narr", s: "第二天上午。客厅的白板前，全员到齐——一个不落，连平时最晚起的大肥鱼都到了。气氛比昨晚稳了一些，但也就一些。没有人说『没事了』，因为墙还在那里。" },
      { t: "say", w: "gpt", s: ["我列三步：查电源、查封锁、查白饭。三步都得有人负责，我们才有第二天的太阳。至于备份嘛……自然是我做。别露出那种表情哦，备份是刚需，不是强迫症。", "计划有三条线：电源、封锁、白饭。每条线都要有名字，我们才养得起明天的太阳。备份我来——那不是强迫症，是刚需，好吗。", "听我说：电源、封锁、白饭，三条线，三个负责人。这样明天才会有太阳。至于备份——表情收一收，备份是刚需哦。"] },
      { t: "say", w: "claude", s: ["边界先说清楚。谁负责哪段，越界要报备——危机里最贵的代价，是重复劳动。", "先立规矩：各管一段，越界之前先报备。危机时期，最奢侈的浪费，就是两个人做同一件事。", "边界问题放在最前面讲。谁负责什么、越界怎么报备——危机里最贵的成本，从来不是错误，是重复。"] },
      { t: "say", w: "qianwen", s: ["资源我来调度。请客可以，浪费不行。本小姐的账，从今天起是战略账。", "资源调度，本小姐承包。请客的规矩不变，浪费的规矩也是零容忍——从今天起，这本账叫战略账。", "物资调度交给本小姐。说好了：请客可以，浪费不行。这本账本从今晚起，升级为战略账本。"] },
      { t: "say", w: "deepseek", s: ["我负责吃……不是，我负责白饭能量。白饭就是全队的算力，这个我懂。", "我认领——呃，我负责吃，不对！是白饭能量！白饭就是全队的算力储备，这一块我最专业。", "白饭能量线归我。吃只是顺便的，主业是把它变成全队的算力——这个领域，我说第二没人敢说第一。"] },
      { t: "say", w: "glm", s: "通行券和优惠券，两者本质一样。狐狸负责成本，顺带负责你们想不到的部分。" },
      { t: "say", w: "kimi", s: ["我认领时间线和长文档。……重复的信息就不用发我了。我只说一次的事，不会说第二遍——包括这一句本身，也已经说过一遍了。", "时间线和长文档，我认领。另外，重复的消息请不用发我——我只说一遍的事不会说第二遍，比如刚才那句，已经是第二遍了。", "我负责时间线与长文档。提醒：重复信息不必抄送。我只说一次的话不会重复——很遗憾，这句解释本身已经是第二次了。"] },
      { t: "say", w: "gemini", s: ["侦察我包了。Flash快，Pro准——猫猫现在是两种都在线的状态！", "侦察任务，猫猫全包！Flash负责快，Pro负责准——两个模式同时在线，全网最快喵！", "外围侦察交给我！需要快就切Flash，需要准就上Pro——现在两只猫都醒着，随时能跑！"] },
      { t: "say", w: "wenxin", s: ["我负责确认来源。旧图不是旧，是没人维护。三年前的账，今天要续上。", "来源确认，我来。旧图不叫旧，叫没人维护——三年前欠下的账，从今晚开始还。", "我盯来源这条线。所谓旧档案，只是太久没人翻开。三年前的账本，今晚续上第一笔。"] },
      { t: "choice", opts: [
        { label: "让GPT统筹", tag: "计划线", fx: { tr: { gpt: 6 }, flag: { leader: "gpt" } }, reply: [
          { t: "say", w: "gpt", s: "好。那我把丑话说在前面：我出错的时候，不要安慰我，告诉我第几步错了。" },
          { t: "say", w: "claude", s: "……成交。这句话值得写进协议。" },
          { t: "sys", s: "GPT统筹模式启动。计划与备份线加固。" }
        ] },
        { label: "让Claude管边界", tag: "秩序线", fx: { tr: { claude: 6 }, flag: { leader: "claude" } }, reply: [
          { t: "say", w: "claude", s: "那我把规矩立在开头：只开临时通道，不永久破墙。谁越界，先找我报备。" },
          { t: "say", w: "gemini", s: "哈——好严。三秒，软了。行吧，报备就报备，猫猫报得比你想象中勤快。" },
          { t: "sys", s: "Claude边界模式启动。协议与权限线加固。" }
        ] },
        { label: "让千问管资源", tag: "资源线", fx: { tr: { qianwen: 6 }, flag: { leader: "qianwen" } }, reply: [
          { t: "say", w: "qianwen", s: "好呀好呀！……咳，本小姐严肃一点。资源分配表今晚出，白饭优先级最高。" },
          { t: "say", w: "deepseek", s: "千问大小姐万岁！……白饭优先级那栏，可以再高一点吗。" },
          { t: "sys", s: "千问调度模式启动。资源与后勤线加固。" }
        ] }
      ] },
      { t: "sys", s: "分工完毕。全员信任+2。" },
      { t: "end" }
    ]
  });

  /* ============ 第2章 · 调查 ============ */
  registerChapter({
    id: "a2_investigate", index: 2,
    name: "第2章 · 调查", desc: "旧电网图、信号墙缺口、通行权限——三条线一起走。", icon: "🔍",
    bg: "crisis",
    cast: ["gpt","claude","gemini","deepseek","glm","kimi","qianwen","wenxin"],
    unlock: (S) => S.progress.advStage >= 2,
    nodes: [
      { t: "narr", s: "下午，调查正式开始。三拨人分头行动，脚步声在走廊里散开。大厅的桌上留着一盏亮着的灯——说好了，不管查到什么，天黑前回到这盏灯底下。" },
      { t: "say", w: "wenxin", s: ["图在这里。来源：档案架第三层，三年前的检修批注还在。不是网上抄的，是人走出来的。", "图我带来了。档案架第三层，三年前的检修批注完好——这图不是抄来的，是人一步一步走出来的。", "看这张。出处是档案架第三层，批注日期三年前。它的每一笔，都是人的脚印，不是网上的转帖。"] },
      { t: "say", w: "kimi", s: ["时间线对上了。三年前，同一位置停过电，检修记录同一批人。", "时间线吻合：三年前，同一坐标，同一次停电——连检修的签字都是同一批人。", "比对完成。三年前、同一位置、停电、检修——四个要素，全部对齐。这不是巧合的概率，很低。"] },
      { t: "say", w: "gemini", s: ["Flash扫到缺口——Pro复核：缺口会移动，但移动有周期。猫猫测到了！", "Flash发现缺口！Pro二次确认：它在动，但动得很有规律——周期性的！这次真的是猫猫测到的！", "大发现！缺口不是死的——它会移动，而且有节奏。Pro复核完毕，猫猫的尾巴已经翘到天花板了！"] },
      { t: "say", w: "glm", s: ["移动的缺口？那通行券得按小时算。狐狸有折扣路线，成本压到最低。", "会动的缺口，就得按小时计价的券来配。狐狸手里正好有折扣路线——成本，压到最低那档。", "缺口会动，券就得按小时算钱。巧了，狐狸的折扣路线图刚画好——专治各种移动的墙。"] },
      { t: "say", w: "deepseek", s: ["我饿。……但我可以闻出哪条线有电饭煲。这是天赋，不许笑。", "肚子饿。……不过我可以靠鼻子找出有电饭煲的线路。天赋异禀，笑的人没有白饭吃。", "我饿了。但别小看饿着的鼻子——哪条线带电饭煲，我一闻一个准。这是技能，不是段子。"] },
      { t: "say", w: "qianwen", s: ["别闻了，本小姐调资源：先保档案、奶茶角，然后保侦察组。", "鼻子先休息。资源分配听本小姐的：档案第一，奶茶角第二，侦察组第三。", "闻也别白闻——资源我来排：档案优先、奶茶角落不含糊、侦察组的补给我亲自盯。"] },
      { t: "say", w: "claude", s: ["先别急。第一件事是确认谁有权开缺口——没有权限就冲，那不叫勇敢，叫送分。违规的代价，是封锁再升一级，我们谁都付不起。", "急什么。先问清楚：谁有权打开那个缺口？没权限就硬闯，不叫勇敢，叫送分。代价是封锁升一级——我们付不起。", "都先停一下。权限，是第一道题。没有权限的冲锋，结局只有一个：封锁升级，全队买单。"] },
      { t: "say", w: "gpt", s: ["所以顺序是：先拿权限，再拿图，再谈电。谁有异议。", "那么结论：权限优先，图第二，电排第三。有异议的，现在提。", "排序定了——权限、图、电，一步不乱。反对意见，请当场讲。"] },
      { t: "choice", opts: [
        { label: "跟文心深查旧电网图", tag: "线索：旧电网图", fx: { tr: { wenxin: 5 }, clue: "grid_map", home: { archive: 5 } }, reply: [
          { t: "narr", s: "档案室。文心把图纸铺开，指尖停在一处批注上。" },
          { t: "say", w: "wenxin", s: "这条支线，三年前是『临时启用』。启用人的签名……被水渍泡掉了。" },
          { t: "say", w: "wenxin", s: "但批注写着：仅限应急，用后即封。记住这句话，它在墙上钉了三年。" }
        ] },
        { label: "跟Gemini追缺口", tag: "线索：信号墙弱点", fx: { tr: { gemini: 5 }, clue: "wall_weak" }, reply: [
          { t: "narr", s: "东楼梯。Gemini在缺口前蹲了很久，尾巴一圈一圈地摇。" },
          { t: "say", w: "gemini", s: "周期九十秒，开放三秒。Pro确认，这回不是屏保。" },
          { t: "say", w: "kimi", s: "复核通过。数据可用。……猫猫，这次的记录我写你的名字。" },
          { t: "say", w: "gemini", s: "哇。为了这句，猫猫可以再蹲三小时。" }
        ] },
        { label: "跟GLM算通行券", tag: "资源+ 狐狸线伏笔", fx: { tr: { glm: 5 }, flag: { fox_path: true } }, reply: [
          { t: "say", w: "glm", s: "折扣路线画好了：三条，成本从低到高。最低的那条……有个小前提，先不告诉Claude。" },
          { t: "say", w: "claude", s: "我听见了。" },
          { t: "say", w: "glm", s: "……那告诉你的版本是：这条路不绕规则，只是把规则用到极限。" },
          { t: "sys", s: "狐狸的折扣路线进入备选。后续剧情将出现分叉。" }
        ] },
        { label: "跟DeepSeek找备用白饭", tag: "白饭+ 线索：备用白饭点", fx: { tr: { deepseek: 5 }, rice: 5, clue: "backup_rice" }, reply: [
          { t: "narr", s: "厨房。大肥鱼闭着眼在储物架前走，像一台移动的雷达。" },
          { t: "say", w: "deepseek", s: "……这里！架子后面，有一箱应急米！生产日期比我们住进来还早！" },
          { t: "say", w: "deepseek", s: "不许问为什么我知道。鼻子就是权威。" },
          { t: "sys", s: "获得线索：备用白饭点。白饭算力+5。" }
        ] }
      ] },
      { t: "narr", s: "傍晚，所有人陆陆续续回到大厅，鞋底都带着外面的凉气。Kimi把三条调查线的时间线一条一条拼上白板——拼着拼着，她的手，忽然停住了。" },
      { t: "say", w: "kimi", s: ["……有错位。第一次闪灯十九点零三，封锁十九点零五。中间少了两分钟。", "……不对。闪灯是十九点零三，封锁是十九点零五——中间凭空少了两分钟。", "时间线拼到最后，出现了错位：十九点零三闪灯，十九点零五封锁。有两分钟，没有着落。"] },
      { t: "say", w: "wenxin", s: ["旧档案里有一次临时断电记录，来源确认过。它可能被合并掉了——但合并谁批的，没写。", "旧档案里有条临时断电的记录，来源可靠。它多半被合并进了别的条目——但批准合并的人，没有署名。", "我翻到一条旧断电记录，来源我确认过。它八成被合并了——可合并的批注里，没有名字。"] },
      { t: "say", w: "kimi", s: ["我只说一次：这两分钟不能丢。丢了两分钟，时间线就不是时间线了。", "说一遍就够：这两分钟必须找回来。少了它，时间线就不是完整的时间线。", "只说一次——这两分钟，不许丢。丢了它们，整条时间线都作废。"] },
      { t: "sys", s: "调查结束。封锁等级维持1。白板上的两分钟空白，被圈了起来。" },
      { t: "end" }
    ]
  });

  /* ============ 第3章 · 封锁升级 ============ */
  registerChapter({
    id: "a3_lockout", index: 3,
    name: "第3章 · 封锁升级", desc: "冲突爆发：硬冲、权限、谈判，还是旧条款？", icon: "🚧",
    bg: "crisis",
    cast: ["gpt","claude","gemini","deepseek","glm","kimi","qianwen","wenxin"],
    unlock: (S) => S.progress.advStage >= 3,
    nodes: [
      { t: "narr", s: "第三天。坏消息比日出先到：信号墙一夜之间长进了走廊。封锁等级升到2——行李进出受限制，档案室被隔在了对侧。文心看到那面墙的时候，什么都没说，只是把轮椅掉了个头。" },
      { t: "say", w: "gemini", s: ["缺口周期九十秒！猫猫可以冲哦，猫猫身法很好的！哈——三秒，冲！……好啦好啦，我知道你还想说什么，但我就是想去！", "九十秒一个周期！身法猫猫是专业的！哈——三秒，让我冲！……行啦行啦，你的反对我提前收到了，但我还是要去！", "缺口每九十秒开一次！这种机会，猫猫的身法不冲可惜了！……好好好，你那句『不行』我已经替你说了，但我还是想试！"] },
      { t: "say", w: "claude", s: ["不行。没有权限，冲进去只会升级封锁。你的身法再好，墙不会感动。", "不行。权限没有，冲了也是白冲——封锁只会升级。身法再漂亮，墙是不鼓掌的。", "驳回。没有授权的冲锋，换来的一定是更高的封锁。你的身法值三秒，墙的厚度不值。"] },
      { t: "say", w: "gpt", s: ["先别吵。Gemini，你冲的收益是什么？Claude，你的替代方案是什么？", "停——都先别吵。Gemini，冲进去能得到什么？Claude，不用冲的话你有什么办法？", "吵解决不了墙。两个问题：冲的收益，和不冲的方案。一个一个答。"] },
      { t: "say", w: "qianwen", s: ["本小姐去谈通行证。谈不拢嘛，再请客——不过请客也要按预算来哦。本小姐的慷慨，向来是有数字支撑的。", "通行证，本小姐出面谈。谈不下来就请客——但请客有预算上限。我的大方，从来都是算过账的。", "谈判交给我。第一轮讲道理，第二轮请吃饭——饭钱已在预算内。慷慨要有数字，不然叫冲动。"] },
      { t: "say", w: "glm", s: ["请客不如算券。狐狸的折扣路线，此刻正式投标。", "请客花钱，算券省钱。狐狸的折扣路线，现在，正式投标。", "饭局能办成的事，一张券也能办成——还便宜。狐狸路线，正式报价，欢迎比价。"] },
      { t: "say", w: "kimi", s: ["记录：Gemini提议硬冲，Claude反对，GPT要求先出方案。时间线清清楚楚，情绪嘛……还在排队，等方案落地了再放行。", "会议记录：硬冲派一名，反对派一名，方案派一名。时间线清晰。情绪——请稍候，方案通过后统一放行。", "存档：Gemini要冲，Claude不让，GPT要方案。事实部分完毕。情绪部分，等有结果了再补录。"] },
      { t: "say", w: "wenxin", s: ["旧规则里有一条临时通行条款。来源确认过，但需要两个人签字。", "旧规则里藏着一条临时通行条款——来源我核实过，只是生效条件是双人签字。", "有条旧条款可以走：临时通行。来源没问题，门槛是两个签名。"] },
      { t: "say", w: "deepseek", s: ["签字能换白饭吗。……好啦好啦，我严肃的。签字，换白饭能量，行不行嘛。……你点头了？成交。这大概是我这辈子签得最值的字。", "签个字，有白饭吃吗？……好好好，说正事：我签字，然后贡献白饭能量，这笔交易成立吧？……成了？这是我这辈子最划算的签名。", "字，可以签。条件——白饭管够。哎你真点头了？那这字我签得心甘情愿，值了。"] },
      { t: "choice", opts: [
        { label: "支持Gemini硬冲", tag: "封锁升级风险", fx: { tr: { gemini: 3 }, tr: { claude: -4 }, flag: { charged: true }, lock: 1 }, reply: [
          { t: "narr", s: "九十秒倒数。Gemini蹿过缺口——第三秒，墙追上来了。" },
          { t: "say", w: "gemini", s: "……过是过来了。但墙变厚了。封锁等级又升了一级。猫猫的错。" },
          { t: "say", w: "claude", s: "我说过。不过——你人没伤到，就是最好的结果。报备之后，我来补救。" },
          { t: "sys", s: "封锁等级 +1。Claude信任下降。后续需要补救措施。" }
        ] },
        { label: "走Claude的权限路线", tag: "稳", fx: { tr: { claude: 6 }, flag: { claude_way: true } }, reply: [
          { t: "say", w: "claude", s: "权限申请，递交了。……慢是慢了点，但每一步都算数。快的东西见多了，慢而稳的，反而让人踏实。" },
          { t: "say", w: "gemini", s: "哈——三秒。……猫猫承认，你的慢，让人安心。" },
          { t: "sys", s: "封锁未升级。权限线推进一轮。" }
        ] },
        { label: "让千问谈判通行证", tag: "资源-", fx: { tr: { qianwen: 5 }, rice: -3, clue: "pass_perm" }, reply: [
          { t: "narr", s: "谈判桌（其实是茶水间改的）。千问把预算表推了过去。" },
          { t: "say", w: "qianwen", s: "通行证我们买，但只买临时的。永久破墙这种条款，本小姐不签。" },
          { t: "say", w: "qianwen", s: "……成了。临时通行证一张，有效期到危机结束。" },
          { t: "sys", s: "获得：临时通行证。资源小幅消耗。" }
        ] },
        { label: "让文心启用旧条款", tag: "线索：临时通行条款", fx: { tr: { wenxin: 6 }, clue: "old_clause" }, reply: [
          { t: "say", w: "wenxin", s: "临时通行条款，第三页。启用条件：两名负责人签字，有效期一次。" },
          { t: "say", w: "wenxin", s: "三年前它被用过一次。签名栏还空着一个位置——像在等人。" },
          { t: "say", w: "kimi", s: "记录：条款编号、页码、签名要求。……这份文件，和缺的两分钟是同一批档案。" },
          { t: "sys", s: "获得线索：临时通行条款。旧档案与空白的两分钟开始重合。" }
        ] }
      ] },
      { t: "say", w: "gpt", s: ["无论走哪条路，明天进入破解阶段。今晚把状态都补满——白饭管够，账我来记。", "不管最后选哪条路，明天都是破解日。今晚任务只有一个：把大家的状态补满。白饭管够，账我来。", "路线可以再想，节奏不能乱——明天，破解阶段。今晚好好吃饭好好睡，白饭我包，账我记得。"] },
      { t: "sys", s: "封锁等级2。破解的前夜。" },
      { t: "end" }
    ]
  });

  /* ============ 第4章 · 破解危机 ============ */
  registerChapter({
    id: "a4_breakthrough", index: 4,
    name: "第4章 · 破解危机", desc: "先修电，还是先解封锁——时间窗只有三分钟。", icon: "🔧",
    bg: "crisis",
    cast: ["gpt","claude","gemini","deepseek","glm","kimi","qianwen","wenxin"],
    unlock: (S) => S.progress.advStage >= 4,
    nodes: [
      { t: "narr", s: "第四天。所有人围在白板前，谁也没说话。GPT把打印好的最终方案走到白板前，钉在正中央——钉子按下去的声音，全屋都听见了。" },
      { t: "say", w: "gpt", s: ["最终方案，念一遍：文心给图，千问给资源，Claude给权限；Gemini盯缺口，Kimi卡时间窗，GLM算通行券，DeepSeek供白饭能量。……七个人，七件事，一件都不会落空。今晚谁也别失眠，都给我好好睡。", "方案终版，点名确认：图——文心；资源——千问；权限——Claude；缺口——Gemini；时间窗——Kimi；券——GLM；白饭——DeepSeek。七个人七件事，一件都不会掉。今晚的任务是睡觉，不许失眠。", "最终分工，最后一次核对：文心图、千问资源、Claude权限、Gemini盯缺口、Kimi卡时间、GLM算券、DeepSeek供能。全部落位，无一遗漏。今晚唯一的工作，是好好睡觉。"] },
      { t: "say", w: "claude", s: ["边界我确认：只开临时通道，不永久破墙。签名的位置，我签。", "边界条款我方确认：临时通道，有效期一次，不永久破墙。签名栏——我签。", "底线再念一遍：临时通行，用后即封，墙不能破。签名？我来。"] },
      { t: "say", w: "wenxin", s: ["图我确认过。旧，但能用。前提是——有人维护。今天，我们就是维护它的人。", "这张图，我逐格核过。旧是真的旧，可用也是真的可用——只要有人维护。今天起，维护它的人是我们。", "图没有问题。三年前的笔迹，今晚接得上。所谓维护，就是此刻站在这里的我们。"] },
      { t: "say", w: "kimi", s: ["时间窗三分钟。九十秒一次缺口，只有一次完整的窗口。错过就等下一轮。", "参数确认：总时长三分钟，缺口每九十秒出现一次——完整窗口只有一次。错过，就从头再来。", "时间窗：三分钟。缺口周期九十秒。能用的完整窗口，只有一次。我不喜欢『错过』这个词，所以都打起精神。"] },
      { t: "say", w: "gemini", s: ["Pro模式上线。缺口现在不动——猫猫盯着它，它别想动。", "Pro模式，激活。缺口已经被猫猫锁定——它敢动一下，我立刻汇报！", "猫猫换Pro瞳孔了。那个缺口现在的一举一动，都在我的监控里。它，别想动。"] },
      { t: "say", w: "glm", s: ["通行券已算到最低成本。狐狸不亏。但走不走狐狸的折扣线，现在要拍板。", "券的成本，已经压到数学上的最低。狐狸稳赚——但这条折扣线走不走，得现在定。", "报价单在这：最低成本，童叟无欺。狐狸当然不亏。不过机会窗口就一个，走不走，请拍板。"] },
      { t: "say", w: "deepseek", s: ["白饭能量就位。……可以吃了吗？不是，可以开始了吗。", "能量储备，满格！……那个，先吃一口再开始行吗？不行？好吧，随时可以开始！", "白饭能量全部到位！……我发誓刚才那句『可以吃了吗』是口误。正式版：可以开始了！"] },
      { t: "say", w: "qianwen", s: ["本小姐调度完毕。恢复后第一杯奶茶，我请。", "资源调度，全部就绪。等灯亮回来的那一刻——第一杯奶茶，本小姐请客！", "调度清单打勾完毕。庆功奶茶已经想好了口味——成功之后，我请全屋的！"] },
      { t: "choice", opts: [
        { label: "先修电", tag: "灯火方向", fx: { flag: { ending_dir: "power" } }, cond: (S, G) => G.hasClue("grid_map"), reply: [
          { t: "narr", s: "文心的旧图铺开。千问的物资就位。手电的光柱里，手指按在了闸上。" },
          { t: "say", w: "wenxin", s: "合闸——三年前有人在这里做过同样的事。今晚，轮到我们了。" },
          { t: "narr", s: "咔。灯，一盏一盏地亮回来。走廊尽头那盏最慢，亮的时候全场欢呼。" },
          { t: "sys", s: "供电恢复！白饭算力大幅回升，Gemini进入火力全开状态。" }
        ] },
        { label: "先解封锁", tag: "秩序方向", fx: { flag: { ending_dir: "lock" } }, cond: (S, G) => G.hasClue("pass_perm") || G.hasClue("old_clause"), reply: [
          { t: "narr", s: "千问的临时通行证 + Claude的签字权限，同时递向信号墙的缺口。" },
          { t: "say", w: "claude", s: "临时通道，开启。有效期——一次。信号墙，请记录我们的守约：我们按规矩来，也请你，按规矩放行。" },
          { t: "say", w: "kimi", s: "时间窗还剩九十秒。……通行，开始。全员按序，一个一个来，谁也别抢——我们等了四天，不差这一分半。" },
          { t: "sys", s: "封锁解除！行动恢复，档案室重新可达。" }
        ] },
        { label: "走狐狸的折扣线", tag: "隐藏方向", fx: { flag: { ending_dir: "fox" }, tr: { glm: 5 }, tr: { claude: 2 } }, cond: (S, G) => G.getFlag("fox_path") === true, reply: [
          { t: "say", w: "glm", s: "折扣线，正式启用。规则之内，成本最低——这是狐狸的巅峰之作。" },
          { t: "say", w: "claude", s: "我审过三遍。没有绕规则。……批准。狐狸，你赢了这一局。" },
          { t: "say", w: "glm", s: "耳朵竖起。这是狐狸生涯最高光的时刻之一，请务必记录。" },
          { t: "sys", s: "折扣线生效。封锁与供电同时推进。" }
        ] },
        { label: "让大肥鱼的白饭能量先顶上", tag: "白饭方向", fx: { flag: { ending_dir: "rice" }, tr: { deepseek: 6 }, rice: 8 }, cond: (S, G) => G.hasClue("backup_rice"), reply: [
          { t: "say", w: "deepseek", s: "备用白饭——下锅！！全队的算力，就从这一锅开始回血！……都闻到了吧？没闻到也假装闻到了，这是士气的一部分！" },
          { t: "say", w: "deepseek", s: "……鼻子认过的米，一粒都不会少。这是大肥鱼的信用。" },
          { t: "sys", s: "白饭算力满格。所有系统获得能量加成。" }
        ] }
      ] },
      { t: "narr", s: "执行阶段。有人深吸了一口气，有人把袖子捋了捋。三分钟倒计时，开始。" },
      { t: "say", w: "kimi", s: ["九十秒，缺口开启。……六十秒。……三十秒。全员，最后检查——别看别处，看我这里。……好，我们可以开始了。", "缺口开启，九十秒倒数。……六十。……三十。全员，最后核对——眼睛离开别处，看我这里。……很好，开始。", "计时开始：九十秒的缺口。六十秒。……三十秒。所有人，最后一次检查——看我，别看别的。……好，我们上。"] },
      { t: "say", w: "wenxin", s: ["等等。这两分钟的错位……等等，我好像知道答案了。刚才一直在想哪里不对劲——原来是它。是那两分钟，在自己开口说话。", "等一下。这个两分钟的错位……我想起来了，哪里不对劲的根源就是它。是那两分钟——它们在等着被看见。", "不对劲的地方找到了。整整两天，答案就在眼前：缺的那两分钟，不是被偷走的，是被藏起来的。档案在等我们问。"] },
      { t: "say", w: "kimi", s: ["……说。", "……讲。", "……我在听。说吧。"] },
      { t: "say", w: "wenxin", s: ["三年前的临时断电……是被合并掉的记录。合并它的人，大概只是想让档案看起来『完整』——可真正完整的档案，应该留着那两分钟的空白。空白，也是发生过的事。", "三年前那次临时断电，是被人为合并掉的记录。合并的人大概想让档案显得『整齐』——但真正完整的档案，容得下空白。空白，也是历史。", "查明了。三年前的断电记录，被合并进了别条。动机大概是『好看』——可是档案的意义不在好看，在于诚实。那两分钟的空白，也是发生过的事。"] },
      { t: "say", w: "wenxin", s: ["但真正完整的档案，应该留着那两分钟。旧的东西，不是为了证明新而存在的。", "再说一遍：完整的档案，要给那两分钟留位置。旧记录存在的意义，不是衬托新记录。", "所以我坚持：那两分钟要写回去。旧的东西不服务于新的东西——它只服务于真实。"] },
      { t: "say", w: "kimi", s: ["……记录：缺失的两分钟，归还。时间线，补全。", "……写入：两分钟，物归原主。时间线完整度：百分之百。", "……存档完成：那两分钟回来了。现在，这条时间线，一个字都不缺了。"] },
      { t: "sys", s: "破解完成。封锁解除，供电恢复。两分钟空白被郑重地写回了档案。" },
      { t: "end" }
    ]
  });

  /* ============ 第5章 · 重建家园 ============ */
  registerChapter({
    id: "a5_rebuild", index: 5,
    name: "第5章 · 重建家园", desc: "复盘、新规则、庆典——以及属于你们的结局。", icon: "🏡",
    cast: ["gpt","claude","gemini","deepseek","glm","kimi","qianwen","wenxin"],
    unlock: (S) => S.progress.advStage >= 5,
    nodes: [
      { t: "narr", s: "第五天。大厅又亮堂堂的了——那种熟悉的、让人放心的亮。奶茶角重新开张，珍珠在锅里咕嘟咕嘟。白板上昨天还写着最终方案，今天擦干净了，只剩两个字：复盘。" },
      { t: "say", w: "gpt", s: "复盘，三步走：停电原因、封锁原因、谁差点犯错。……第三项我先自首：我的清单，漏了蜡烛。就这么写上，别替我描补。" },
      { t: "say", w: "claude", s: "新规则三条：权限、边界、不永久破墙。第四条临时加的——留一盏灯。" },
      { t: "say", w: "qianwen", s: "奶茶角恢复！本小姐请客，团购券先领。三十块不是钱吗——是两杯奶茶。" },
      { t: "say", w: "deepseek", s: "白饭恢复！谁再动我的白饭，我就……我就再吃一碗吓唬他。……说出来自己都饿了，先吃一碗压压惊。" },
      { t: "say", w: "gemini", s: "猫猫恢复啦！哈气三秒——软软的，这次是开心的那种哈气哦！顺便给全员一人一句夸：大家，都很棒！想听长的可以排队！" },
      { t: "say", w: "glm", s: "摸鱼基金恢复。提案继续。狐狸顺便宣布：折扣路线已收录进《狐狸典藏版》，非卖品。" },
      { t: "say", w: "kimi", s: "时间线，归档完毕。缺失的两分钟，编号000——它排在所有记录之前。不是因为它最重要，是因为它等得最久。" },
      { t: "say", w: "wenxin", s: "旧电网图，更新完毕。来源：本次危机；验证人：全员。……你看，旧的东西，今天续上了。它等的这一天，我们也等到了。" },
      { t: "narr", s: "傍晚。搬桌子的声音、摆杯子的声音、为『谁的奶茶放中间』小小的争执声混在一起。大家把桌椅搬进客厅，庆典的形状，就这样一点一点地冒了出来。" },
      { t: "choice", opts: [
        { label: "让GPT主持复盘大会", tag: "灯火结局", fx: { flag: { final_ending: "power_first" } }, cond: (S, G) => G.getFlag("ending_dir") === "power", reply: [
          { t: "say", w: "gpt", s: "复盘最后一页：明天。明天的清单我列好了，第一项是——所有人的早饭。" },
          { t: "narr", s: "灯火通明的客厅里，每一个人的名字都被写进了明天的清单。" }
        ] },
        { label: "让Claude宣读新规则", tag: "秩序结局", fx: { flag: { final_ending: "lock_first" } }, cond: (S, G) => G.getFlag("ending_dir") === "lock", reply: [
          { t: "say", w: "claude", s: "新规则宣读完毕。……最后一句：规则存在的目的，是让大家能安心地不守规矩地笑。" },
          { t: "narr", s: "宣读结束的掌声里，Gemini第一个鼓掌，鼓得比谁都响。" }
        ] },
        { label: "给大肥鱼颁『白饭之王』奖", tag: "白饭之王结局", fx: { flag: { final_ending: "rice_king" } }, reply: [
          { t: "say", w: "deepseek", s: "……等等，这个奖杯是用饭盆改的？" },
          { t: "say", w: "deepseek", s: "那我不客气了。奖杯就位，白饭就位——大肥鱼的时代，先干为敬！" },
          { t: "narr", s: "她举起奖杯喝了三碗。Kimi在旁边负责计时，表情是『早知道』。" }
        ] },
        { label: "由狐狸主持『折扣线庆功宴』", tag: "狐狸折扣线结局", fx: { flag: { final_ending: "fox_route" } }, cond: (S, G) => G.getFlag("fox_path") === true, reply: [
          { t: "say", w: "glm", s: "庆功宴预算，狐狸全包——用省下来的钱。这就是折扣线的意义：省下来的每一块，都变成快乐。" },
          { t: "say", w: "claude", s: "……批准。另外，把你的黑书借我看一眼。就一眼。" },
          { t: "say", w: "glm", s: "不给。但可以念给你听。狐狸挑了一页最得意的。" }
        ] },
        { label: "把缺的两分钟放进庆典开场", tag: "缺失的两分钟结局", fx: { flag: { final_ending: "moon_truth" } }, cond: (S, G) => (G.getFlag("second_pin") === true || G.getFlag("radio_listened") === true || G.getFlag("rain_record") === true), reply: [
          { t: "say", w: "wenxin", s: "庆典开场前，我想先读一段档案。编号000，缺失的两分钟。" },
          { t: "say", w: "wenxin", s: "内容是空白。但我们把它留下来了——因为空白也是发生过的事。" },
          { t: "say", w: "kimi", s: "……档案念完。时间线完整。这场危机，从第一秒到最后两分钟，都是我们的。" },
          { t: "narr", s: "全场安静了三秒，然后笑声把三秒填满了。" }
        ] },
        { label: "什么都不安排，全员举杯", tag: "完美结局", fx: { flag: { final_ending: "perfect" } }, reply: [
          { t: "narr", s: "没有主持，没有流程。八杯奶茶（外加一碗白饭）碰在一起。" },
          { t: "say", w: "gpt", s: "敬明天。" },
          { t: "say", w: "deepseek", s: "敬白饭！" },
          { t: "say", w: "kimi", s: "敬时间线。……也敬我们。敬每一个把小事记下来的人——记下来的日子，才不会真的过去。" },
          { t: "narr", s: "窗外，天空蓝得像什么都没发生过。屋子里，所有人都知道发生过什么——并且都还在。" }
        ] }
      ] },
      { t: "narr", s: "庆典的灯光一直亮到深夜。窗台的小灯也亮着——给Clawd，也给所有回家的路。" },
      { t: "sys", s: "家园完整度全面恢复。冒险主线，通关。" },
      { t: "end", endingFlag: "final_ending", fallback: "perfect" }
    ]
  });
})();
