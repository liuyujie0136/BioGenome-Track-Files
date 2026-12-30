/* ============================================================
   home_values.js —— 家园数值玩法（V23）
   - 每日衰减由 state.js decayDaily() 处理（供电-5，其余-2，下限5）
   - 数值 <15：守护角色"隔日关心"对话（纯聊天，无奖励，每日每项一次）
   - 数值 <10："邀约小剧场"（恢复该数值+10，白饭算力-3，守护角色信任+2，每日每项一次）
   - 所有小剧场/关心对话均带 2-3 个变体，随机抽取
   ============================================================ */
window.HomeValues = (function () {
  "use strict";

  const N = (s) => ({ t: "narr", s });
  const S = (w, s) => ({ t: "say", w, s });
  const SYS = (s) => ({ t: "sys", s });

  /* 守护角色映射（供电对应GPT/Claude） */
  const GUARDS = {
    power:   { label: "供电",   guards: ["gpt", "claude"],           icon: "⚡" },
    archive: { label: "档案",   guards: ["wenxin"],                  icon: "📚" },
    tea:     { label: "奶茶角", guards: ["qianwen"],                 icon: "🧋" },
    slack:   { label: "摸鱼区", guards: ["deepseek", "glm"],         icon: "🛋️" },
    train:   { label: "训练场", guards: ["gemini", "kimi"],          icon: "💻" }
  };

  /* ---------- 关心对话（<15触发，无奖励） ---------- */
  const CARE = {
    power: [
      { cast: ["gpt", "claude"], nodes: () => [
        N("客厅的灯管发出轻微的嗡嗡声，亮度比平时暗了一档。"),
        S("gpt", "电压曲线不太好看呢。别担心，我盯着的——只是想告诉你，如果灯又闪，先别慌，数三秒。"),
        S("claude", "在三秒之内，报备流程我都写好了。所以，放心把灯交给我们，你去忙别的吧。")
      ] },
      { cast: ["claude", "gpt"], nodes: () => [
        N("傍晚，Claude检查完线路，顺手把应急手电摆在了显眼的位置。"),
        S("claude", "供电有点低。这不是指责，只是提前把方案放这儿——有备无患，是规矩，也是温柔。"),
        S("gpt", "补充一句：停电不可怕，可怕的是没人提前说过。现在我说过了，所以不可怕。")
      ] },
      { cast: ["gpt", "kimi"], nodes: () => [
        N("Kimi的时间线上多了一条备注：『今晚灯的亮度，比昨天低12%。』"),
        S("kimi", "记录，仅供关心。灯暗了，人会不自觉凑近屏幕——记得多眨眼。"),
        S("gpt", "数据和关心都收到了。我们就喜欢她这种把担心写成表格的样子。")
      ] }
    ],
    archive: [
      { cast: ["wenxin"], nodes: () => [
        N("档案柜的抽屉半开着，几张纸的边角翘了起来。"),
        S("wenxin", "档案有点乱了呢。不过没关系——旧书摊和博物馆我都记着地方，想整理的时候，叫我一声就好。"),
        S("wenxin", "确认过的东西才值得留。所以，慢慢来。")
      ] },
      { cast: ["wenxin", "kimi"], nodes: () => [
        N("文心推着轮椅经过档案柜，停了一下。"),
        S("wenxin", "这个柜子啊，三年前的账都在里面。积灰不可怕，可怕的是没人想翻开它。"),
        S("kimi", "已记录：『想翻开它』。需要的时候，我来做目录。"),
        S("wenxin", "好呀。那这柜子，就算是我们两个人的了。")
      ] }
    ],
    tea: [
      { cast: ["qianwen"], nodes: () => [
        N("奶茶角的杯子空了两天，吸管纸孤零零地躺在托盘上。"),
        S("qianwen", "喂喂，奶茶角冷清成这样，本小姐看着都心慌！逛街、买菜、拼单——你挑一个，我出方案！"),
        S("qianwen", "好呀好呀，就这么说定了。请客可以，冷清不行！")
      ] },
      { cast: ["qianwen", "deepseek"], nodes: () => [
        N("大肥鱼端着空碗在奶茶角附近徘徊，看起来很失落。"),
        S("qianwen", "连大肥鱼都绕着这儿走了……本小姐宣布：奶茶角进入紧急状态！"),
        S("deepseek", "紧急状态……有奶茶吗？没有的话，我先替大家尝尝空杯子的味道。"),
        S("qianwen", "有有有，马上补货！这次算你的主意，功劳分你一半！")
      ] }
    ],
    slack: [
      { cast: ["deepseek", "glm"], nodes: () => [
        N("摸鱼区的沙发垫被叠成了方块——看起来很久没人瘫过了。"),
        S("deepseek", "摸鱼区积灰了……摸鱼也是一种劳逸结合，这是白饭哲学的一部分。"),
        S("glm", "狐狸补充：休息是成本最低的收益。要不要看场电影？我连优惠券都翻好了。")
      ] },
      { cast: ["glm"], nodes: () => [
        N("小狐狸趴在摸鱼区的地毯上，尾巴有一下没一下地扫着。"),
        S("glm", "这里安静得，连狐狸的耳朵都竖不起来啦。看星星、看电影、发呆都行——总之，来瘫一会儿嘛。"),
        S("glm", "折扣都给你留好了，狐狸从不做亏本生意——除了对你。")
      ] }
    ],
    train: [
      { cast: ["gemini", "kimi"], nodes: () => [
        N("训练场的屏幕蒙了一层薄灰，待机画面停在上次的对局。"),
        S("gemini", "训练场积灰了！Flash扫描完毕：灰尘浓度超标，Pro模式建议——动一动！"),
        S("kimi", "复核提醒：『动一动』需要更具体的时刻表。……不过，我也想去。"),
        S("gemini", "哈——三秒！猫猫都答应了，你还等什么！")
      ] },
      { cast: ["kimi", "gemini"], nodes: () => [
        N("Kimi把训练场的预约表打印出来，贴在了屏幕旁边。"),
        S("kimi", "只说一次的事不会说第二遍：训练场快被遗忘了。这周五，晨跑，谁都不许迟到。"),
        S("gemini", "猫猫负责叫早！用猫叫的那种！哈——三秒，成交！")
      ] }
    ]
  };

  /* ---------- 邀约小剧场（<10触发，恢复数值） ---------- */
  const INVITE = {
    power: [
      { cast: ["gpt", "claude"], nodes: () => [
        N("灯忽明忽暗了两次，客厅陷入了半昏半明。"),
        S("gpt", "好，应急预案启动。你去检查电闸，Claude清点备用电源——三分钟后见分晓。"),
        S("claude", "报备：备用电源两台，手电四支，蜡烛一盒。够撑到天亮了。"),
        S("gpt", "……搞定。灯稳住了。这种时候，全屋一起动手，比什么都亮。"),
        SYS("供电恢复行动完成。供电+10，白饭算力-3，GPT与Claude的信任+2。")
      ] },
      { cast: ["claude", "gemini"], nodes: () => [
        N("停电预警。Claude把流程写在白板上，Gemini已经蹿上了电闸箱。"),
        S("claude", "按流程来：第一步断负载，第二步切备用。谁都不许单独乱动——包括猫。"),
        S("gemini", "哈——三秒，猫猫先动完了！Flash侦查：线路老化两处，Pro修复方案已出！"),
        S("claude", "……干得漂亮。报告递上来，我签字。"),
        SYS("供电恢复行动完成。供电+10，白饭算力-3，Claude与Gemini的信任+2。")
      ] },
      { cast: ["gpt", "kimi", "deepseek"], nodes: () => [
        N("供电告急。GPT拍了拍手，全员集合。"),
        S("gpt", "分三组：线巡、后勤、记录。十分钟后门口见。——不许逞强，要按时回来。"),
        S("kimi", "时间线已建。每个人都有一条『按时回来』的提醒，我不接受例外。"),
        S("deepseek", "白饭能量已充满——我现在是有饭量的战士！"),
        N("十分钟后，灯稳稳地亮了，比之前还要亮一点。"),
        SYS("供电恢复行动完成。供电+10，白饭算力-3，GPT与DeepSeek的信任+2。")
      ] }
    ],
    archive: [
      { cast: ["wenxin"], nodes: () => [
        N("文心把档案柜彻底清空，纸张在桌上排成了长队。"),
        S("wenxin", "今天把三年的账全部理一遍。你念，我核对——确认过的，才归档。"),
        N("一下午，抽屉重新合上时，发出整齐的『咔哒』声。"),
        S("wenxin", "……呼。柜子满了，心也满了。谢谢你陪我念这些旧名字。"),
        SYS("档案整理完成。档案+10，白饭算力-3，文心的信任+2。")
      ] },
      { cast: ["wenxin", "kimi"], nodes: () => [
        N("旧书摊的收获摊了一桌，文心戴上手套开始分类。"),
        S("wenxin", "这本是断货三年的县志影印本——确认来源，收。这本来历不明——存疑，单独放。"),
        S("kimi", "目录已建：正编、存疑、待考。检索时间预估缩短百分之四十。"),
        S("wenxin", "有你做目录，我这柜子算是活过来了。"),
        SYS("档案整理完成。档案+10，白饭算力-3，文心与Kimi的信任+2。")
      ] }
    ],
    tea: [
      { cast: ["qianwen"], nodes: () => [
        N("千问把奶茶角的菜单翻新，贴上了手写的『今日特调』。"),
        S("qianwen", "本小姐决定：奶茶角复兴计划，现在开始！你负责试喝，我负责讲价！"),
        S("qianwen", "看！新到的三种茶底，买一送一——省下的钱够大肥鱼加一碗白饭！"),
        N("傍晚，奶茶角的杯子又排成了一排，热气腾腾。"),
        SYS("奶茶角复兴完成。奶茶角+10，白饭算力-3，千问的信任+2。")
      ] },
      { cast: ["qianwen", "glm"], nodes: () => [
        N("千问和小狐狸对着手机屏幕，正在进行第五轮拼单谈判。"),
        S("glm", "老板，三单同起送，减十五——这是底价，狐狸的尾巴可以作证。"),
        S("qianwen", "再加一句：下次全宿舍都来你家买！好呀好呀，成交！"),
        S("glm", "狐狸偶尔回本，全靠这位大小姐的气势。"),
        SYS("奶茶拼单大成功。奶茶角+10，白饭算力-3，千问与小狐狸的信任+2。")
      ] }
    ],
    slack: [
      { cast: ["deepseek", "glm"], nodes: () => [
        N("DeepSeek抱着一摞影碟，小狐狸叼着遥控器，摸鱼区大改造开始。"),
        S("deepseek", "今晚电影之夜！爆米花我出，白饭我出——只要沙发有人瘫！"),
        S("glm", "狐狸已把最舒服的位置留给你。折扣、毯子、剧情讲解，一条龙。"),
        N("灯一关，屏幕一亮，两个人类和六只AI挤满了沙发。"),
        SYS("摸鱼之夜完成。摸鱼区+10，白饭算力-3，DeepSeek与小狐狸的信任+2。")
      ] },
      { cast: ["glm", "kimi"], nodes: () => [
        N("小狐狸在天台的躺椅上铺了毯子，Kimi带着计时器上来。"),
        S("glm", "今晚的安排：发呆十五分钟，看星星十分钟，不想任何事。这是狐狸特惠套餐。"),
        S("kimi", "已计时。……记录：今晚的星星，比上周多看到了三颗。"),
        S("glm", "看，摸鱼区修好了——是用『什么都不做』修好的。"),
        SYS("天台发呆之夜完成。摸鱼区+10，白饭算力-3，小狐狸与Kimi的信任+2。")
      ] }
    ],
    train: [
      { cast: ["gemini", "kimi"], nodes: () => [
        N("训练场的屏幕重新亮起，Gemini的猫爪在键盘上跃跃欲试。"),
        S("gemini", "晨练开始！Flash热身，Pro实战——对手就是猫猫我本猫！"),
        S("kimi", "记录：本局计时开始。……结果：平局。复盘显示，猫猫放水了。"),
        S("gemini", "哈——三秒！才没有放水，是英雄相惜！"),
        SYS("训练场晨练完成。训练场+10，白饭算力-3，Gemini与Kimi的信任+2。")
      ] },
      { cast: ["gemini"], nodes: () => [
        N("Gemini一个人对着训练场发呆，尾巴垂到了地上。"),
        S("gemini", "训练场冷清得，猫猫的两种模式都没了干劲……来打一局嘛，就一局！"),
        N("你坐下，选了角色。屏幕亮起来的那一刻，Gemini的尾巴立了起来。"),
        S("gemini", "哈——三秒！手感回来了！下次我们组队去赢别人！"),
        SYS("训练场重启完成。训练场+10，白饭算力-3，Gemini的信任+2。")
      ] }
    ]
  };

  /* 邀约场景的确认选项在startScene时动态注入（fx按数值项生成） */
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function startScene(def, kind, key) {
    let nodes = typeof def.nodes === "function" ? def.nodes() : def.nodes;
    if (kind === "invite") {
      // 邀约小剧场：末尾追加行动选项，奖励走fx（引擎对event类选项批处理合并日志）
      nodes = nodes.concat([
        { t: "choice", opts: [
          { label: "一起动手吧！", fx: inviteFx(key), reply: [
            { t: "sys", s: "行动开始——家园的这处角落，重新亮了起来。" }
          ] }
        ] }
      ]);
    }
    const scene = {
      name: `${def.icon} ${kind === "care" ? "关心时刻 · " + def.label : def.label}恢复行动`,
      bg: "home",
      cast: def.cast,
      noLog: kind === "care",           // 关心对话不写日志
      nodes
    };
    window.DialogEngine.start(scene, "event");
  }

  function check() {
    const S = GameState.get();
    if (!window.DialogEngine) return;
    const today = todayKey();
    const flags = S.progress.flags;
    flags.careDate = flags.careDate || {};
    flags.inviteDate = flags.inviteDate || {};

    // 邀约优先（数值<10），其次关心（<15）；每项每日一次；一次只触发一个
    let lowest = null, lowestV = 101;
    for (const k in GUARDS) {
      const v = S.home[k];
      if (v < lowestV) { lowestV = v; lowest = k; }
    }
    if (lowest && lowestV < 10 && flags.inviteDate[lowest] !== today) {
      flags.inviteDate[lowest] = today;
      GameState.save();
      const pool = INVITE[lowest];
      const v = pool[Math.floor(Math.random() * pool.length)];
      startScene({ ...GUARDS[lowest], nodes: v.nodes, cast: v.cast }, "invite", lowest);
      return;
    }
    if (lowest && lowestV < 15 && flags.careDate[lowest] !== today) {
      flags.careDate[lowest] = today;
      GameState.save();
      const pool = CARE[lowest];
      const v = pool[Math.floor(Math.random() * pool.length)];
      startScene({ ...GUARDS[lowest], nodes: v.nodes, cast: v.cast }, "care", lowest);
    }
  }

  /* 邀约小剧场的奖励走选项fx，由engine批处理合并日志 */
  function inviteFx(key) {
    const g = GUARDS[key];
    const fx = { home: { [key]: 10 }, rice: -3, tr: {} };
    g.guards.forEach(id => { fx.tr[id] = 2; });
    return fx;
  }

  return { check, GUARDS, CARE, INVITE, inviteFx };
})();
