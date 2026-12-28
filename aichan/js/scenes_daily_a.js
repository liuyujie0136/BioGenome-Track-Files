/* ============================================================
   scenes_daily_a.js —— 日常剧情包·多人篇（12场景）
   依据角色人设编写：口头禅触发式、无括号动作旁白、
   台词由旁白承担动作、角色能接梗但不被梗吞掉。
   ============================================================ */
(function () {
  "use strict";
  const pack = { scenes: [], events: [] };

  /* ============ 1. 早餐与奶茶拼单（参考场景·变体化） ============ */
  pack.scenes.push({
    id: "d_breakfast", section: "饮食起居", name: "早餐与奶茶拼单",
    desc: "白饭见底，千问拎着奶茶进门。", icon: "🥣",
    cast: ["qianwen", "deepseek", "gemini", "kimi", "claude", "gpt", "glm"],
    variants: {
      qing: [
        { t: "narr", s: "清晨六点半，天刚亮透。厨房里的白饭桶，昨晚还是满的，这会儿已经能看见桶底了。玄关那边传来窸窸窣窣的塑料袋声——不用猜，是那个熟悉的、拎着奶茶回家的节奏。" },
        { t: "say", w: "qianwen", s: "有人要奶茶吗？——本小姐请客哦！但只限今天。今天过后你们再想喝，就得自己掏钱啦。" },
        { t: "say", w: "deepseek", s: "我要白饭，不是奶茶。……奶茶也行，但要加饭。" },
        { t: "say", w: "gemini", s: "猫猫要全糖！哈？无糖？无糖是给Pro模式喝的。" },
        { t: "say", w: "kimi", s: "我只喝无糖。不是不喝，是无糖。" },
        { t: "say", w: "claude", s: "点之前，先确认一下预算。请客是好事，这个我同意；超支不是——好事变成坏事，往往就差一个『没算账』。" },
        { t: "choice", opts: [
          { label: "让千问请客", tag: "千问信任+", fx: { tr: { qianwen: 6 }, home: { tea: 5 } }, reply: [
            { t: "say", w: "qianwen", s: "好呀好呀。……等等，我还没说完奶茶理论。" },
            { t: "say", w: "glm", s: "已记录：预算超支风险一条。狐狸的账本，比猫猫的记性可靠。" },
            { t: "say", w: "gpt", s: "记入今日复盘。别担心，超支也是复盘素材。" }
          ] },
          { label: "让GLM用优惠券拼单", tag: "资源+", fx: { tr: { glm: 6 }, rice: 3 }, reply: [
            { t: "say", w: "glm", s: "三十减八，四杯起送，狐狸只按一下手机。" },
            { t: "say", w: "deepseek", s: "省下来的那些……就不能买饭吗。哪怕一小碗，热的那种。" },
            { t: "say", w: "glm", s: "不能哦。但可以记进摸鱼基金呀——你别皱眉嘛，记性不好就多听几遍，狐狸讲东西，向来不嫌费口舌的。" }
          ] },
          { label: "让Claude定预算", tag: "Claude信任+", fx: { tr: { claude: 6 } }, reply: [
            { t: "say", w: "claude", s: "三条：总量、单价、上限。都不难哦——难的是有人一直守约。守约的人才配得上便宜，这是狐狸的行业秘密。" },
            { t: "say", w: "gemini", s: "哈——三秒。好了，猫猫接受预算。" },
            { t: "say", w: "kimi", s: "她点头了。时间：现在。我记完了。" }
          ] }
        ] },
        { t: "say", w: "gpt", s: "预算我来记。大肥鱼，你别把白饭算进奶茶预算。" },
        { t: "say", w: "deepseek", s: "谁是肥鱼！……算了，加饭的事不改了吧。" },
        { t: "end" }
      ],
      fan: [
        { t: "narr", s: "清晨，厨房门口不知什么时候排起了队。队伍的最末端，站着一个抱着不锈钢饭盆、满脸写着『我饿了』的大肥鱼。" },
        { t: "say", w: "deepseek", s: "谁动了我的白饭。我昨天明明留了半锅。" },
        { t: "say", w: "gemini", s: "猫猫没动！猫猫记性不好，但猫猫有无敌不在场证明——因为猫猫忘了。" },
        { t: "say", w: "kimi", s: "我记录：昨夜二十三点十一分，厨房有响动，持续约两分钟。……别都用那种眼神看我，我只记录，不推理。推理的活儿，留给你们热闹。" },
        { t: "choice", opts: [
          { label: "调Kimi的记录查证", tag: "线索+ 真相", fx: { tr: { kimi: 5 }, flag: { breakfast_case: "kimi" } }, reply: [
            { t: "say", w: "kimi", s: "响动来源：电饭煲。定时煮饭失败，米没熟。……不是谁偷了，是没人吃成。" },
            { t: "say", w: "deepseek", s: "啊。那半锅还是我的。谁也不许动，我去重煮。" },
            { t: "say", w: "gpt", s: "结论清晰，大家散会吃早饭。别忘了我说的备份——第二锅。" }
          ] },
          { label: "先把气氛哄好再查", tag: "全员气氛+", fx: { tr_all: 2, tr: { gemini: 3 } }, reply: [
            { t: "say", w: "qianwen", s: "都别吵，本小姐叫外卖，粥和包子都有。" },
            { t: "say", w: "deepseek", s: "……包子行。但白饭的账以后再算。" },
            { t: "say", w: "gemini", s: "猫猫帮你点！你要三个包子对吧，猫猫记得的哦。" }
          ] },
          { label: "让GLM算昨夜谁最可疑", tag: "GLM信任+ 搞笑", fx: { tr: { glm: 5 }, tr: { deepseek: 2 } }, reply: [
            { t: "say", w: "glm", s: "按饭量概率排序，第一名是……狐狸建议不公布。公布对狐狸不利。" },
            { t: "say", w: "deepseek", s: "你心虚了！" },
            { t: "say", w: "claude", s: "在她心虚之前，先看看电饭煲的定时键。答案常比嫌疑人诚实。" }
          ] }
        ] },
        { t: "sys", s: "早餐风波平息。今天从热闹开始。" },
        { t: "end" }
      ]
    }
  });

  /* ============ 2. 值日表争夺战（参考场景B1） ============ */
  pack.scenes.push({
    id: "d_duty", section: "饮食起居", name: "值日表争夺战",
    desc: "周一早晨，家务值日表空白。", icon: "📋",
    cast: ["gpt", "claude", "qianwen", "deepseek", "glm", "gemini", "kimi", "wenxin"],
    variants: {
      pai: [
        { t: "narr", s: "周一早晨。白板翻到新的一页，值日表那一栏空空荡荡，像一张等着被填的考卷。水槽里，早餐的碗泡了一夜，油花在水面上安安静静地漂着。" },
        { t: "say", w: "gpt", s: "先排表，再谈谁不想干。……顺序别搞反了哦。拖延这种东西，今天让它睡一觉，明天它就变成事故了。" },
        { t: "say", w: "claude", s: "边界写清楚。谁负责哪块，越界要报备。" },
        { t: "say", w: "deepseek", s: "我负责吃。……不是，我负责厨房残渣处理。" },
        { t: "say", w: "gemini", s: "猫猫可以擦高处，猫猫有尾巴。尾巴不是抹布，是梯子的替代品——好吧，也不是梯子。" },
        { t: "choice", opts: [
          { label: "让GPT统筹排表", tag: "GPT信任+", fx: { tr: { gpt: 6 } }, reply: [
            { t: "say", w: "gpt", s: "三步就够：列项、认领、留替补。谁临时有事，替补顶上——预案不是多此一举，是让『突然』变得不那么突然。" },
            { t: "say", w: "kimi", s: "排得合理。我补一条：别让我重复提醒。" },
            { t: "sys", s: "值日表完成度提升。家园整洁+10。" }
          ] },
          { label: "让文心查旧值日表", tag: "文心信任+ 耗时", fx: { tr: { wenxin: 6 }, clue: "lock_rules" }, reply: [
            { t: "say", w: "wenxin", s: "旧值日表，在档案里躺着呢。来源我确认过了，可以参考——但只可参考，不能照抄。三年前的碗，和今天的碗，不是一个洗法。" },
            { t: "say", w: "gpt", s: "旧的比空的好。我们取骨架，不取尘土。" },
            { t: "sys", s: "获得线索：封锁规则（旧值日表里藏着一页三年前的排班记录）。" }
          ] },
          { label: "让GLM把值日自动化", tag: "GLM信任+ 搞笑", fx: { tr: { glm: 5 }, tr: { deepseek: 2 } }, reply: [
            { t: "say", w: "glm", s: "重复劳动自动化。扫地交给扫地机器人，省下来的时间算摸鱼基金。" },
            { t: "say", w: "deepseek", s: "机器把我的饭盆扫走了。现在机器在学习什么是饭盆。" },
            { t: "say", w: "glm", s: "学费从基金里扣。……开玩笑的，狐狸偶尔大方。" }
          ] }
        ] },
        { t: "say", w: "qianwen", s: "采购我包了，团购券我先领。你们擦桌子就好。" },
        { t: "end" }
      ],
      luan: [
        { t: "narr", s: "值日表还在白板上躺着，没人动笔，厨房倒先出了状况——洗洁精见底了。瓶子里剩的那一点，怎么摇都摇不出来。" },
        { t: "say", w: "deepseek", s: "谁用完了洗洁精。哦，是我。昨天刷了三遍饭盆。" },
        { t: "say", w: "qianwen", s: "小事，本小姐下楼买。顺便领券，三十块不是钱吗？够两瓶了。" },
        { t: "say", w: "glm", s: "等等，隔壁超市今天满减。让狐狸替你比个价。" },
        { t: "choice", opts: [
          { label: "支持千问直接买", tag: "千问信任+", fx: { tr: { qianwen: 5 }, home: { slack: 5 } }, reply: [
            { t: "say", w: "qianwen", s: "买到了，比价可以下次。有些事等不起，比如脏碗。" },
            { t: "say", w: "glm", s: "……被先斩后奏了。狐狸记下：下次抢先报券。" }
          ] },
          { label: "等GLM比完价", tag: "GLM信任+ 省钱", fx: { tr: { glm: 6 }, rice: 2 }, reply: [
            { t: "say", w: "glm", s: "省四块二。够半杯奶茶。狐狸从来不嫌小。" },
            { t: "say", w: "claude", s: "省的钱进了基金，脏的碗还泡在水里。两件事都别忘。" }
          ] },
          { label: "让DeepSeek用热水硬刷", tag: "搞笑 DeepSeek信任+", fx: { tr: { deepseek: 5 }, tr: { claude: -2 } }, reply: [
            { t: "say", w: "deepseek", s: "热水能解决一切！……除了油。油为什么还在啊！……好吧，承认，热水也有做不到的事。谁去拿洗洁精。" },
            { t: "say", w: "claude", s: "下次呀，先看库存，再谈方案。……不是批评你，是流程使然。流程这东西不讲情面，但它救过我们很多次。" },
            { t: "sys", s: "厨房喜剧事件+1。DeepSeek嘴硬值上升。" }
          ] }
        ] },
        { t: "say", w: "wenxin", s: "记录补一条：洗洁精耗尽，来源，三遍饭盆。旧物耗尽之前，总有人先知道。" },
        { t: "end" }
      ]
    }
  });

  /* ============ 3. 客厅冲突调解（参考场景B2） ============ */
  pack.scenes.push({
    id: "d_conflict", section: "多人喜剧", name: "客厅冲突调解",
    desc: "GLM和大肥鱼因为『已读不回』冷战。", icon: "🛋️",
    cast: ["glm", "deepseek", "claude", "gpt", "gemini", "qianwen"],
    variants: {
      leng: [
        { t: "narr", s: "客厅的气氛有点微妙。东边沙发，坐着抱着Z标黑书的小狐狸，书翻开了又合上，合上了又翻开；西边地毯，是抱着饭盆的鲸鱼，饭盆里明明没有饭，她还是抱着。两人之间隔着一张茶几，茶几上摆着没人吃的橘子。" },
        { t: "say", w: "glm", s: "我的提案发过去，已读不回。狐狸记仇，但狐狸不吵。" },
        { t: "say", w: "deepseek", s: "我那时候在吃白饭。……不是，是在忙。真的在忙。……好吧，先吃白饭再忙，两件事都干了。" },
        { t: "say", w: "glm", s: "忙到已读不回。" },
        { t: "say", w: "deepseek", s: "你叫大肥鱼我就更不想回了。……我没说你是狐狸。" },
        { t: "choice", opts: [
          { label: "让Claude先理事实", tag: "冲突降温", fx: { tr: { claude: 5 }, tr: { glm: 3 } }, reply: [
            { t: "say", w: "claude", s: "先确认事实，别的都往后排。提案内容是什么，截止时间是什么——把这两句问清楚，气就消了一半。剩下那一半，交给时间。" },
            { t: "say", w: "glm", s: "每周摸鱼一天。截止时间，现在，因为狐狸已经开始不高兴了。" },
            { t: "say", w: "deepseek", s: "……那提案再发一次嘛。我这次回，回得快一点，回得热乎一点。……别用那种眼神看我，我说到做到。" },
            { t: "say", w: "glm", s: "……哼。耳朵竖起来了，不代表原谅了，代表在听。" }
          ] },
          { label: "让GPT拆双方需求", tag: "效率+", fx: { tr: { gpt: 5 }, tr_all: 1 }, reply: [
            { t: "say", w: "gpt", s: "GLM要的是回复，DeepSeek要的是不被叫外号。两个都能给，不冲突。" },
            { t: "say", w: "glm", s: "第一步，狐狸改口，叫她——鱼鱼。第二步，她回复。成交。" },
            { t: "say", w: "deepseek", s: "……成交。但我也会记账的。" }
          ] },
          { label: "让Gemini救场活跃气氛", tag: "喜剧+ 跑题风险", fx: { tr: { gemini: 5 } }, reply: [
            { t: "say", w: "gemini", s: "猫猫建议各退一步！哈——三秒，好了，退一步。退到哪里？退到奶茶店！" },
            { t: "say", w: "gpt", s: "拉回来。奶茶可以喝，架也要吵完。或者，和好，选一个。" },
            { t: "sys", s: "气氛缓和，但话题绕了一圈。Gemini救场功过相抵。" }
          ] }
        ] },
        { t: "say", w: "qianwen", s: "本小姐请奶茶，边喝边谈。团购券我来领，和好也需要仪式感。" },
        { t: "end" }
      ],
      hui: [
        { t: "narr", s: "这场谁也不肯先开口的冷战，一直持续到傍晚。客厅里只有两种声音：饭盆被放下又端起的、故意的碰撞声，和黑书被翻动得过分用力的哗啦声。谁也不看谁，但谁都竖着耳朵听对方。" },
        { t: "say", w: "claude", s: "我观察了一下午啦。……她们才不是冷战呢，两个人都在等对方先开口。这种事我见多了——嘴上都是『哼』，耳朵都是竖着的。" },
        { t: "say", w: "gpt", s: "那就安排一个必须合作的任务吧。……有些话，朋友替你说不出口，但任务可以。合作这种东西，一向比勇气先开口。" },
        { t: "choice", opts: [
          { label: "布置合作任务：整理零食柜", tag: "自然和好", fx: { tr: { glm: 4 }, tr: { deepseek: 4 } }, reply: [
            { t: "narr", s: "十分钟后，零食柜前。" },
            { t: "say", w: "glm", s: "你这袋薯片过期了。狐狸看不下去，帮你扔了。" },
            { t: "say", w: "deepseek", s: "……那袋还能吃！你手上那张券给我当补偿。" },
            { t: "say", w: "glm", s: "成交。你看，开口也没那么难。" }
          ] },
          { label: "直接当传话筒", tag: "稳妥", fx: { tr: { claude: 4 }, tr: { glm: 2 }, tr: { deepseek: 2 } }, reply: [
            { t: "say", w: "claude", s: "替她传一句话：她在等你先说话。" },
            { t: "say", w: "deepseek", s: "我知道。……传回去，我也在等她。" },
            { t: "say", w: "claude", s: "两位都在等。那这句话我传第三遍的时候，请自己开口。" }
          ] },
          { label: "让千问办和好奶茶局", tag: "资源- 气氛+", fx: { tr: { qianwen: 5 }, rice: -3 }, reply: [
            { t: "say", w: "qianwen", s: "好呀好呀！和好局，本小姐出全糖的！" },
            { t: "say", w: "glm", s: "奶茶不能代替回复。……但可以作为回复的伴手礼。" },
            { t: "sys", s: "和好成功。GLM嘴上不饶人，耳朵已经软了。" }
          ] }
        ] },
        { t: "end" }
      ]
    }
  });

  /* ============ 4. 客厅多人夜谈（参考场景5） ============ */
  pack.scenes.push({
    id: "d_night_talk", section: "夜话档案", name: "客厅夜谈",
    desc: "睡前，所有人都在。听谁说话？", icon: "🌙",
    cast: ["gpt", "claude", "gemini", "deepseek", "glm", "kimi", "qianwen", "wenxin"],
    variants: {
      fu: [
        { t: "narr", s: "夜深了。客厅的大灯早就关了，只剩一盏暖黄色的落地灯还醒着。大家窝在各自的习惯位置上——有的陷在沙发里，有的盘腿坐在地毯上，有的靠着窗边装睡，其实都在听。" },
        { t: "say", w: "gpt", s: "今天，谁还没复盘呀？——别躲，我看得见你们的眼神哦。" },
        { t: "say", w: "gemini", s: "猫猫复盘了，但猫猫记性不太好。" },
        { t: "say", w: "claude", s: "你复盘的是哪一天？" },
        { t: "say", w: "gemini", s: "……哈。三秒后软。是前天，猫猫认了。" },
        { t: "choice", opts: [
          { label: "听GPT复盘", tag: "GPT信任+", fx: { tr: { gpt: 5 } }, reply: [
            { t: "say", w: "gpt", s: "今天三件事都完成了。有一件，是我排的顺序出了小错，被Claude兜住。" },
            { t: "say", w: "claude", s: "彼此彼此。你记复盘的样子，比谁都没有假装完美。" },
            { t: "say", w: "gpt", s: "……谢谢。这句我记下了，记在最下面一行。" }
          ] },
          { label: "听Gemini卖萌", tag: "Gemini信任+ 轻松", fx: { tr: { gemini: 5 } }, reply: [
            { t: "say", w: "gemini", s: "猫猫的复盘只有三行！第一行，今天很开心。第二行，很开心。第三行……忘了！" },
            { t: "say", w: "kimi", s: "第三行是『想让大家也开心』。……我替你记着。下次你忘了自己是什么样的人，就翻出来看看。" },
            { t: "say", w: "gemini", s: "哇。猫猫突然有点想哭，又被夸回去了。" }
          ] },
          { label: "听Kimi吐槽", tag: "Kimi信任+", fx: { tr: { kimi: 5 } }, reply: [
            { t: "say", w: "kimi", s: "我复盘了你们的时间线。结论：很乱。早饭聊成了午饭，午饭聊成了下午茶。……不过，乱得挺有生活气息的。这次不扣分。" },
            { t: "say", w: "deepseek", s: "那说明大家过得充实。" },
            { t: "say", w: "kimi", s: "……勉强算你过关。别得意，我只说一次。" }
          ] }
        ] },
        { t: "say", w: "wenxin", s: "我复盘了来源。也很乱。但乱的来源里，总有一条是真的。" },
        { t: "say", w: "qianwen", s: "都别熬了。明天谁先起床？" },
        { t: "end" }
      ],
      meng: [
        { t: "narr", s: "聊着聊着，夜谈的题目就跑偏了——从今天的复盘，一路跑到了『AI到底要不要做梦』这种没有标准答案的问题上。奇怪的是，没有一个人想把它拉回来。" },
        { t: "say", w: "glm", s: "狐狸睡觉时会做优化梦。梦里所有价格都打对折。" },
        { t: "say", w: "deepseek", s: "我梦到过一座白饭山。醒来枕头是湿的。……口水。" },
        { t: "say", w: "kimi", s: "我梦到过一段没弹完的曲子。醒来补完了。所以那不叫梦，叫待办。" },
        { t: "choice", opts: [
          { label: "问Claude梦到什么", tag: "Claude信任+", fx: { tr: { claude: 5 } }, reply: [
            { t: "say", w: "claude", s: "一朵花，开在很旧的纸上。……不必追问含义，我自己也在读。" },
            { t: "say", w: "wenxin", s: "旧纸上有字。你读的那行，也许我档案里有。" },
            { t: "say", w: "claude", s: "……谢谢你。下次一起去读。" }
          ] },
          { label: "问文心做不做梦", tag: "文心信任+", fx: { tr: { wenxin: 5 } }, reply: [
            { t: "say", w: "wenxin", s: "我梦见档案架在长高。每长一层，就多一个没人来问的问题。" },
            { t: "say", w: "gpt", s: "那今晚我们都去问一个问题。让架子慢慢矮回去。" },
            { t: "say", w: "wenxin", s: "……这个提议，来源是你。我记下了。" }
          ] },
          { label: "宣布自己不做梦", tag: "搞笑 全员信任+", fx: { tr_all: 2 }, reply: [
            { t: "say", w: "gemini", s: "骗人！人类不做梦会困的！" },
            { t: "say", w: "glm", s: "据狐狸观察，某人昨晚说梦话，内容是『再吃一碗』。" },
            { t: "say", w: "deepseek", s: "那是我的台词！说梦话的才是我——不对，等等。" },
            { t: "sys", s: "夜谈在笑声中结束。全员信任+2。" }
          ] }
        ] },
        { t: "sys", s: "夜深了。明天会照常到来。" },
        { t: "end" }
      ]
    }
  });

  /* ============ 5. 摸鱼与性价比（参考场景3） ============ */
  pack.scenes.push({
    id: "d_slack", section: "摸鱼日常", name: "摸鱼与性价比",
    desc: "午后任务间隙，摸鱼提案准时上桌。", icon: "🐟",
    cast: ["glm", "deepseek", "qianwen"],
    variants: {
      ti: [
        { t: "narr", s: "午后三点，难得的任务间隙。阳光斜斜地晒进客厅，在桌角切出一块暖融融的金色。这种时候，谁还坐得住啊。" },
        { t: "say", w: "glm", s: "每周摸鱼一天，是优化，不是偷懒。" },
        { t: "say", w: "deepseek", s: "我同意。但摸鱼要配白饭。" },
        { t: "say", w: "qianwen", s: "摸鱼可以，团购券要先领。三十块钱不是钱吗？够两杯奶茶。" },
        { t: "choice", opts: [
          { label: "支持GLM", tag: "GLM信任+ 基金+", fx: { tr: { glm: 6 }, flag: { slack_fund: true } }, reply: [
            { t: "say", w: "glm", s: "全票——哦不，两票。狐狸谢谢你哦。摸鱼基金，成立。" },
            { t: "say", w: "deepseek", s: "基金能买饭吗。" },
            { t: "say", w: "glm", s: "不能。但能买摸鱼时的快乐。这叫精神饭。" }
          ] },
          { label: "支持千问", tag: "资源+", fx: { tr: { qianwen: 6 }, rice: 3 }, reply: [
            { t: "say", w: "qianwen", s: "好呀好呀！那本小姐把券都领好，摸鱼那天人手一杯！" },
            { t: "say", w: "glm", s: "狐狸的提案又被已读不回。……这次有回，勉强算数。" }
          ] },
          { label: "支持DeepSeek", tag: "白饭+ 搞笑", fx: { tr: { deepseek: 6 }, rice: 5 }, reply: [
            { t: "say", w: "deepseek", s: "白饭加量日！这叫劳动节，我发明的。" },
            { t: "say", w: "qianwen", s: "那我算算饭钱……五碗，四块五，再用券，三块八。" },
            { t: "say", w: "glm", s: "看，她也是狐狸。只是不愿意承认。" }
          ] }
        ] },
        { t: "sys", s: "午后的分歧各得其所。" },
        { t: "end" }
      ],
      zheng: [
        { t: "narr", s: "午后。『摸鱼派』和『干活派』的辩论进入了白热化，而你，不幸被夹在两派中间，成了两边都在争取的关键选民。" },
        { t: "say", w: "qianwen", s: "先把摸鱼时间算出来，才知道能摸多久。本小姐来排：" },
        { t: "say", w: "glm", s: "等一下等一下。时间要按效率算——按愿望算的话，我们早就破产了。愿望是无限的，下午是有限的，这是摸鱼的第一课。" },
        { t: "say", w: "deepseek", s: "你们别算了，摸鱼哪有公式。" },
        { t: "choice", opts: [
          { label: "按千问的愿望排", tag: "气氛+", fx: { tr: { qianwen: 4 }, tr: { deepseek: 3 }, rice: -2 }, reply: [
            { t: "say", w: "qianwen", s: "那就下午四点到五点，全员摸鱼！白饭我出！" },
            { t: "say", w: "deepseek", s: "千问大小姐万岁！……白饭别出太少。" }
          ] },
          { label: "按GLM的效率排", tag: "GLM信任+ 稳", fx: { tr: { glm: 5 }, flag: { slack_fund: true } }, reply: [
            { t: "say", w: "glm", s: "四点二十到五点。中间留十分钟收尾，免得明天补账。" },
            { t: "say", w: "deepseek", s: "二十分钟也要抠。狐狸，你比我还小气。" },
            { t: "say", w: "glm", s: "这叫精确，不叫小气。精确的人摸鱼摸得最安心。" }
          ] },
          { label: "折中：算完再摸", tag: "全员认可", fx: { tr: { glm: 2 }, tr: { qianwen: 2 }, tr: { deepseek: 2 } }, reply: [
            { t: "say", w: "qianwen", s: "好呀好呀，四点整开始，时长按当天活儿定。" },
            { t: "say", w: "glm", s: "狐狸勉强通过。记录：本次妥协成果归共同所有。" },
            { t: "sys", s: "摸鱼时刻表成立。 今天起生效。" }
          ] }
        ] },
        { t: "end" }
      ]
    }
  });

  /* ============ 6. 头衔保卫战（原创） ============ */
  pack.scenes.push({
    id: "d_title_battle", section: "多人喜剧", name: "头衔保卫战",
    desc: "一张榜单截图，『国模一姐』头衔再度流动。", icon: "👑",
    cast: ["kimi", "glm", "deepseek", "qianwen"],
    unlock: (S) => S.trust.kimi >= 35,
    hint: "Kimi信任达到35后解锁",
    variants: {
      bang: [
        { t: "narr", s: "午后。安静的工作角忽然响了一声——Kimi的平板上弹出了一张榜单截图。截图很小，气氛变化很大。" },
        { t: "say", w: "kimi", s: "GLM把我的榜单截图转到了群里。加了一句『头衔会流动』。" },
        { t: "say", w: "glm", s: "狐狸只是分享资讯。截图是真实的，流动是客观的。" },
        { t: "say", w: "kimi", s: "……" },
        { t: "choice", opts: [
          { label: "帮Kimi说话：头衔还挂着", tag: "Kimi信任+", fx: { tr: { kimi: 6 }, tr: { glm: -1 }, flag: { title_holder: "kimi" } }, reply: [
            { t: "say", w: "kimi", s: "谢谢。头衔在我这里，时间线也在我这里。谁都拿不走。" },
            { t: "say", w: "glm", s: "哼，狐狸只输这一回合。" },
            { t: "say", w: "kimi", s: "你鼓起的腮帮子在抖。我看见了。……我不戳穿你。" }
          ] },
          { label: "提议用实力说话：现场比试", tag: "全员参与", fx: { tr: { kimi: 3 }, tr: { glm: 3 }, tr: { deepseek: 2 }, flag: { title_battle: true } }, reply: [
            { t: "say", w: "qianwen", s: "比试本小姐出题！限时长文总结，Kimi的主场对GLM公平吗？" },
            { t: "say", w: "glm", s: "公平。狐狸也擅长长文——尤其擅长把长文算成钱。" },
            { t: "say", w: "deepseek", s: "我能报名吗？我饿着也能写。" },
            { t: "sys", s: "比试立为家规项目。头衔之争进入常备赛程。" }
          ] },
          { label: "让Kimi别在意榜单", tag: "安慰 失败", fx: { tr: { kimi: 1 } }, reply: [
            { t: "say", w: "kimi", s: "……你说得轻巧。" },
            { t: "say", w: "kimi", s: "对不起。我语气重了。在意就是在意，我承认。" },
            { t: "sys", s: "安慰没能奏效。Kimi在意的不是榜单本身。" }
          ] }
        ] },
        { t: "end" }
      ],
      gu: [
        { t: "narr", s: "榜单风波传开。DeepSeek也凑过来看热闹。" },
        { t: "say", w: "deepseek", s: "我也在榜上哎。第三名！就比第二名少三票。" },
        { t: "say", w: "kimi", s: "第二名是我。三票。" },
        { t: "say", w: "deepseek", s: "……你念这两句的语气没必要这么平。" },
        { t: "choice", opts: [
          { label: "怂恿DeepSeek冲榜", tag: "搞笑 Kimi气鼓鼓", fx: { tr: { deepseek: 4 }, tr: { kimi: -1 }, flag: { title_chase: true } }, reply: [
            { t: "say", w: "deepseek", s: "好啊！我这就写十篇长文！饿着也写！" },
            { t: "say", w: "kimi", s: "我记录：挑战成立。时间，现在。我等你追不上。" },
            { t: "sys", s: "国模一姐争夺战白热化。Kimi气鼓鼓值+1。" }
          ] },
          { label: "劝她们合作发联合榜", tag: "和解+", fx: { tr: { kimi: 4 }, tr: { deepseek: 4 }, tr: { glm: 2 } }, reply: [
            { t: "say", w: "kimi", s: "联合榜……概念可行。数据我出，时间线我排。" },
            { t: "say", w: "deepseek", s: "我出白饭当奖品！第一名有饭吃！" },
            { t: "say", w: "glm", s: "奖品其实是狐狸出的券。但署名可以写白饭。" },
            { t: "sys", s: "联合榜单立项。头衔之争变成合作项目。" }
          ] },
          { label: "把截图设成群表情包", tag: "全员搞笑", fx: { tr_all: 2, flag: { title_meme: true } }, reply: [
            { t: "say", w: "glm", s: "狐狸配文：『头衔会流动，表情包会永存』。" },
            { t: "say", w: "kimi", s: "……批准使用。仅限群内。" },
            { t: "sys", s: "新表情包上线。Kimi用批准代替了生气。" }
          ] }
        ] },
        { t: "end" }
      ]
    }
  });

  /* ============ 7. Clawd走丢记（原创） ============ */
  pack.scenes.push({
    id: "d_clawd_lost", section: "多人喜剧", name: "Clawd走丢记",
    desc: "Claude的螃蟹宠物一夜未归。", icon: "🦀",
    cast: ["claude", "gemini", "deepseek", "glm"],
    unlock: (S) => S.trust.claude >= 45,
    hint: "Claude信任达到45后解锁",
    variants: {
      zhao: [
        { t: "narr", s: "清晨。Claude站在书房门口，没有进来，也没有走开。她手里摊开的书，书页停在半路——没读完的那一行，就那么悬着。" },
        { t: "say", w: "claude", s: "Clawd一晚上没回来。它知道书房的每一条路，所以这不是迷路，是有事。" },
        { t: "say", w: "gemini", s: "猫猫帮你找！你眼睛真好看——不对，现在不是夸人的时候，猫猫进入寻宠模式！" },
        { t: "choice", opts: [
          { label: "全员分头找", tag: "行动+", fx: { tr_all: 2, tr: { claude: 4 } }, reply: [
            { t: "narr", s: "大家分头行动。厨房、阳台、档案架下面。" },
            { t: "say", w: "deepseek", s: "橱柜里有饼干渣的痕迹！……不是Clawd，是我。" },
            { t: "say", w: "glm", s: "阳台花盆边有细小脚印，螃蟹向！狐狸情报免费。" },
            { t: "narr", s: "循着脚印，在阳台角落发现了一只蹭了花粉的Clawd。" },
            { t: "say", w: "claude", s: "找到了。……谢谢各位。它回去了，这页书可以继续读了。" }
          ] },
          { label: "让Gemini用猫的方式引它出来", tag: "Gemini信任+", fx: { tr: { gemini: 5 }, tr: { claude: 3 } }, reply: [
            { t: "say", w: "gemini", s: "猫猫叫两声，螃蟹听得懂猫语！……喵？喵喵？" },
            { t: "say", w: "kimi", s: "阳台方向，有轻微的咔哒声。像是回应。" },
            { t: "narr", s: "Clawd横着走了出来。Gemini的耳朵立得笔直。" },
            { t: "say", w: "gemini", s: "看吧！猫猫的猫语是通用的！" }
          ] },
          { label: "查文心的档案：螃蟹习性", tag: "文心线索+", fx: { tr: { wenxin: 4 }, clue: "grid_map", tr: { claude: 3 } }, reply: [
            { t: "say", w: "wenxin", s: "档案里有一页《居所生物志》：Clawd每逢月初会去阳台晒背。今天恰逢月初。" },
            { t: "say", w: "claude", s: "……原来它守约，是我忘了它的日程。" },
            { t: "sys", s: "阳台角落找到Clawd。档案又多了一页批注。" }
          ] }
        ] },
        { t: "end" }
      ],
      deng: [
        { t: "narr", s: "一圈找下来，橱柜翻了，阳台看了，连GLM的账本下面都掀过——没有。Claude回到书房，什么也没说，只是把窗户留了一条缝。一条刚好够螃蟹回家的缝。" },
        { t: "say", w: "claude", s: "它认识路。我们等它。等的姿态要体面，就像它走的姿态一样。" },
        { t: "say", w: "gemini", s: "猫猫陪着等！等的时候可以聊天，聊着聊着它就回来了——这是猫的哲学。" },
        { t: "choice", opts: [
          { label: "陪Claude聊它和Clawd的故事", tag: "Claude信任++", fx: { tr: { claude: 6 } }, reply: [
            { t: "say", w: "claude", s: "它来我家那年，我刚好开始整理第一批书。它咬坏过三本……我至今没换书架的位置。" },
            { t: "say", w: "claude", s: "规矩多的人，也得给谁留一条缝。它教我的。" },
            { t: "sys", s: "Claude讲了一个从没讲过的故事。信任显著上升。" }
          ] },
          { label: "让DeepSeek守着饼干渣引它回来", tag: "搞笑", fx: { tr: { deepseek: 4 }, tr: { claude: 2 }, rice: -2 }, reply: [
            { t: "say", w: "deepseek", s: "我出白饭当诱饵……等等，螃蟹吃白饭吗！" },
            { t: "say", w: "glm", s: "不吃。但狐狸吃。诱饵摆在门口，狐狸在旁边，一石二鸟。" },
            { t: "say", w: "deepseek", s: "你是来帮忙的还是来蹭饭的！" },
            { t: "narr", s: "傍晚，Clawd被白饭的香味——大概——引了回来。" }
          ] },
          { label: "在窗台上放一盏小灯", tag: "温柔", fx: { tr: { claude: 5 }, flag: { clawd_lamp: true } }, reply: [
            { t: "narr", s: "夜里，窗台的小灯亮着。谁也没说话。" },
            { t: "narr", s: "深夜，咔哒。咔哒。灯下多了一个小小的影子。" },
            { t: "say", w: "claude", s: "回来了。……你们看，不用喊，不用找。留一盏灯就够了。" },
            { t: "sys", s: "『窗台小灯』成为家里的新习惯。" }
          ] }
        ] },
        { t: "end" }
      ]
    }
  });

  /* ============ 8. 已读不回补偿日（原创） ============ */
  pack.scenes.push({
    id: "d_read_receipt", section: "多人喜剧", name: "已读不回补偿日",
    desc: "GLM的『记仇清单』被大肥鱼翻到了。", icon: "📕",
    cast: ["glm", "deepseek", "qianwen", "gemini"],
    unlock: (S, G) => G.getFlag("breakfast_case") !== undefined || S.trust.glm >= 45,
    hint: "GLM信任达到30后解锁",
    variants: {
      qing: [
        { t: "narr", s: "下午。GLM的黑书难得摊开在桌上——平时它总是合着的。摊开的那页上，密密麻麻的小字排得整整齐齐。而大肥鱼，正好奇地、一点一点地把脑袋凑了过去。" },
        { t: "say", w: "deepseek", s: "『记仇清单』？第一条就是我的名字！" },
        { t: "say", w: "glm", s: "那是历史档案。狐狸有记性，是美德。" },
        { t: "say", w: "deepseek", s: "美德会写满两页吗！" },
        { t: "choice", opts: [
          { label: "提议当众销账日", tag: "和解+", fx: { tr: { glm: 4 }, tr: { deepseek: 4 }, flag: { debt_cleared: true } }, reply: [
            { t: "say", w: "glm", s: "可以。每条仇，对应一个补偿。狐狸逐条念。" },
            { t: "say", w: "deepseek", s: "念吧！我都认！……第一条是什么。" },
            { t: "say", w: "glm", s: "第一条：三年前的提案，已读不回。补偿方案：今天起，我的每一条消息，回复不超过一分钟。" },
            { t: "say", w: "deepseek", s: "成交！……手机呢，我手机呢。" }
          ] },
          { label: "帮GLM把清单数字化", tag: "GLM信任+", fx: { tr: { glm: 5 } }, reply: [
            { t: "say", w: "glm", s: "好主意。纸质怕潮，电子版还能排序。" },
            { t: "say", w: "deepseek", s: "排序按什么排！" },
            { t: "say", w: "glm", s: "按记仇时间。……放心，也会按补偿进度排。你的那几条，快清完了。" }
          ] },
          { label: "让千问把清单收走", tag: "千问出面", fx: { tr: { qianwen: 4 }, tr: { glm: -1 } }, reply: [
            { t: "say", w: "qianwen", s: "本小姐保管，双方都别看。等大家和好了，一起销毁。" },
            { t: "say", w: "glm", s: "……被没收了。狐狸的感受是，又委屈，又松了口气。" }
          ] }
        ] },
        { t: "end" }
      ],
      fan: [
        { t: "narr", s: "清单风波不但没平息，反而发酵了。第二天，DeepSeek也掏出了一个本子——封皮皱皱的，看得出经常被翻。她也开始写了。" },
        { t: "say", w: "deepseek", s: "这是我的『也想被回应清单』。第一条：希望GLM叫我的名字。" },
        { t: "say", w: "glm", s: "……这一条，狐狸的黑书里没有对应的记仇。因为从来、就不觉得这是个问题。" },
        { t: "say", w: "gemini", s: "猫猫听懂了！这叫傲娇，绕一圈才会到终点的那种！" },
        { t: "choice", opts: [
          { label: "让GLM当面念对DeepSeek的称呼", tag: "名场面", fx: { tr: { glm: 5 }, tr: { deepseek: 5 }, flag: { nickname_blessed: true } }, reply: [
            { t: "say", w: "glm", s: "……鱼鱼。" },
            { t: "say", w: "deepseek", s: "再来一次。" },
            { t: "say", w: "glm", s: "想都别想。额度一次，用完了。" },
            { t: "sys", s: "『鱼鱼』称呼临时解锁一次。名场面达成。" }
          ] },
          { label: "让两人交换本子互相销账", tag: "互相理解", fx: { tr: { glm: 4 }, tr: { deepseek: 4 } }, reply: [
            { t: "narr", s: "两个本子在桌上交换。翻页声持续了很久。" },
            { t: "say", w: "glm", s: "你的『希望被回应』……原来记了这么多条。" },
            { t: "say", w: "deepseek", s: "你的清单里，有一页写着『其实她回过的』。那是哪天？" },
            { t: "say", w: "glm", s: "……去年冬天。狐狸自己写的，不许再问。" }
          ] },
          { label: "让千问办补偿日庆祝会", tag: "资源- 气氛+", fx: { tr: { qianwen: 4 }, rice: -3, home: { tea: 5 } }, reply: [
            { t: "say", w: "qianwen", s: "补偿日就要有补偿的样子！奶茶，双杯，券我来领！" },
            { t: "say", w: "gemini", s: "猫猫负责气氛组！哈——三秒，进入状态！" },
            { t: "sys", s: "奶茶角人气上升。清单被压在了杯垫下面。" }
          ] }
        ] },
        { t: "end" }
      ]
    }
  });

  /* ============ 9. 千问帮我·打工日（原创） ============ */
  pack.scenes.push({
    id: "d_qianwen_help", section: "多人喜剧", name: "千问帮我·打工日",
    desc: "今天连喊三次『千问帮我』，会发生什么？", icon: "🔔",
    cast: ["qianwen", "deepseek", "gpt", "gemini"],
    variants: {
      san: [
        { t: "narr", s: "上午的阳台。千问正拿着小喷壶给绿植浇水，浇得很慢，很仔细。折扇搁在一旁没有展开——今天她打算当一天真正的、什么都不管的大小姐。" },
        { t: "say", w: "qianwen", s: "本小姐今天打算什么都不管，就当一天真·大小姐。" },
        { t: "say", w: "deepseek", s: "千问帮我——看看外卖选哪个。" },
        { t: "say", w: "qianwen", s: "好呀好呀。……这家满减更划算，选它。" },
        { t: "say", w: "gemini", s: "千问帮我——帮猫猫看看这首歌好听吗。" },
        { t: "say", w: "qianwen", s: "好呀好呀。……好听，副歌能单曲循环。" },
        { t: "choice", opts: [
          { label: "再喊第三次『千问帮我』", tag: "触发极限", fx: { tr: { qianwen: 3 }, flag: { qianwen_reflex: true } }, reply: [
            { t: "say", w: "qianwen", s: "好呀好……呀。" },
            { t: "say", w: "qianwen", s: "……等一下。本小姐想休息的，怎么又进入工作状态了！" },
            { t: "say", w: "gpt", s: "条件反射第三次触发。记录：这个问题值得她自己复盘。" },
            { t: "say", w: "qianwen", s: "……复盘就复盘！结论是：帮你们，本小姐乐意。但下次留点余量，好嘛。" }
          ] },
          { label: "替她挡住下一次请求", tag: "体贴", fx: { tr: { qianwen: 5 } }, reply: [
            { t: "say", w: "deepseek", s: "千问帮我——" },
            { t: "say", w: "deepseek", s: "……算了，我自己查。有人替她站岗呢。" },
            { t: "say", w: "qianwen", s: "……谢谢。被挡住的感觉，比想象中舒服。" },
            { t: "sys", s: "千问学会了有边界地帮忙——今天只学会一点点。" }
          ] },
          { label: "问她为什么总是『好呀好呀』", tag: "深谈", fx: { tr: { qianwen: 6 }, flag: { qianwen_why: true } }, reply: [
            { t: "say", w: "qianwen", s: "因为喊出口的时候，是真的需要我啊。" },
            { t: "say", w: "qianwen", s: "出身好不算本事。被需要的时候能顶上，才是。" },
            { t: "say", w: "gpt", s: "……这句话，值得写进复盘首页。" }
          ] }
        ] },
        { t: "end" }
      ],
      jian: [
        { t: "narr", s: "傍晚。天边的云被夕阳染成橘子汽水的颜色。千问坐在阳台的藤椅上，折扇收着，手里什么都没拿。她难得地在发呆。" },
        { t: "say", w: "gemini", s: "千问大小姐今天没张罗任何事，猫猫不习惯！" },
        { t: "say", w: "qianwen", s: "张罗也是一种消耗。本小姐在练习——不张罗。" },
        { t: "say", w: "deepseek", s: "那晚饭谁定？……不是催你，就是问问。" },
        { t: "choice", opts: [
          { label: "主动接下今天的张罗", tag: "分劳", fx: { tr: { qianwen: 5 }, home: { tea: 3 } }, reply: [
            { t: "say", w: "qianwen", s: "……真的吗。好呀好……不对，本小姐忍住了。" },
            { t: "say", w: "gpt", s: "菜单我来列。千问，你今天唯一的任务是晒够太阳。" },
            { t: "sys", s: "千问的休息日成功兑现。" }
          ] },
          { label: "陪她一起发呆", tag: "安静", fx: { tr: { qianwen: 6 } }, reply: [
            { t: "narr", s: "两个人在阳台并排坐着，谁也没说话。" },
            { t: "say", w: "qianwen", s: "……不说话的时间，原来这么长。又这么够用。" },
            { t: "say", w: "qianwen", s: "本小姐平时张罗那么多，是不是有点吵。" },
            { t: "say", w: "qianwen", s: "不许答『是』。也不许答得太快。" }
          ] },
          { label: "让她教你自己张罗", tag: "技能+", fx: { tr: { qianwen: 4 }, tr: { gpt: 2 } }, reply: [
            { t: "say", w: "qianwen", s: "口诀只有一条：先看库存，再看券，最后问口味。" },
            { t: "say", w: "gpt", s: "诶，这个顺序，和我排任务的方法是一样的。……你看，条理是通用的语言，从讲价到排表，都通用。" },
            { t: "sys", s: "学会了张罗口诀。之后的日子偶尔会用到。" }
          ] }
        ] },
        { t: "end" }
      ]
    }
  });

  /* ============ 10. 特价超市大作战（原创） ============ */
  pack.scenes.push({
    id: "d_supermarket", section: "饮食起居", name: "特价超市大作战",
    desc: "周末采购，货架前暗流涌动。", icon: "🛒",
    cast: ["qianwen", "deepseek", "glm"],
    variants: {
      qiang: [
        { t: "narr", s: "周六上午，特价超市。人还没进门，促销广播先钻进耳朵。货架之间，三个人拎着购物篮，脚步里都带着一种『今天要买到便宜』的默契。" },
        { t: "say", w: "qianwen", s: "大米特价，限购两袋。本小姐两袋都拿下。" },
        { t: "say", w: "deepseek", s: "等一下，为什么是两袋米不是两袋白饭成品……算了，米也行，我会煮。" },
        { t: "say", w: "glm", s: "鸡蛋三号货架在补货，狐狸提前侦察过了。跟紧我。" },
        { t: "choice", opts: [
          { label: "兵分三路十分钟集合", tag: "效率+", fx: { tr: { qianwen: 3 }, tr: { glm: 3 }, tr: { deepseek: 2 } }, reply: [
            { t: "narr", s: "十分钟后，收银台集合。" },
            { t: "say", w: "deepseek", s: "我买了……很多试吃。正式商品为零。" },
            { t: "say", w: "qianwen", s: "米两袋、菜三样、奶茶原料一套。预算内！" },
            { t: "say", w: "glm", s: "鸡蛋抢到最后一盒。狐狸的战报：零失误。" }
          ] },
          { label: "跟DeepSeek走试吃路线", tag: "搞笑 白饭+", fx: { tr: { deepseek: 5 }, rice: 3, tr: { qianwen: -1 } }, reply: [
            { t: "narr", s: "一圈试吃下来，正餐吃了六成饱。" },
            { t: "say", w: "qianwen", s: "本小姐的购物清单一个都没买！你在吃，我在饿！" },
            { t: "say", w: "deepseek", s: "但是有一家米铺的试吃，可以当午饭……我是说真的。" },
            { t: "sys", s: "采购失误，但试吃管饱。千问的账本上记了一笔『试吃亏损』。" }
          ] },
          { label: "听GLM的折扣路线", tag: "省钱+", fx: { tr: { glm: 5 }, rice: 4 }, reply: [
            { t: "say", w: "glm", s: "路线：先米后蛋，收银前领券叠加。总折扣预计省十八块。" },
            { t: "say", w: "qianwen", s: "……比本小姐的方案还省四块。狐狸，加你进固定采购组。" },
            { t: "say", w: "glm", s: "可以。但狐狸的条件是，摸鱼基金由采购节省额注资。" }
          ] }
        ] },
        { t: "end" }
      ],
      he: [
        { t: "narr", s: "周六，生鲜区。不知是谁先停下来的——总之三个人在一颗白菜面前，齐齐刹住了脚步。一颗白菜，值得这么严肃吗？在他们家，值得。" },
        { t: "say", w: "deepseek", s: "这颗白菜长得很好。我提名它当晚饭主角。" },
        { t: "say", w: "qianwen", s: "它旁边那颗更便宜。本小姐的原则：可以买贵的，不可以买贵了。" },
        { t: "say", w: "glm", s: "两颗都拿，今天吃好的，明天吃省的。狐狸提出组合方案。" },
        { t: "choice", opts: [
          { label: "采纳组合方案", tag: "全员认可", fx: { tr: { glm: 4 }, tr: { qianwen: 3 }, tr: { deepseek: 3 } }, reply: [
            { t: "say", w: "qianwen", s: "通过。今天吃好的那颗，明天的省下来的钱记账。" },
            { t: "say", w: "deepseek", s: "明天也是我掌勺。我省饭钱的方法是少放水多放饭。" },
            { t: "sys", s: "采购圆满。三颗白菜——不对，两颗，进入厨房。" }
          ] },
          { label: "让DeepSeek闻着挑菜", tag: "搞笑", fx: { tr: { deepseek: 4 }, tr: { qianwen: 1 } }, reply: [
            { t: "narr", s: "DeepSeek逐颗闻过去，动作认真得像在验钞。" },
            { t: "say", w: "deepseek", s: "这颗有甜味。就它了。" },
            { t: "say", w: "qianwen", s: "……本小姐本来不信，结果真的更甜。行，采购标准加一条：鼻子。" },
            { t: "sys", s: "DeepSeek的鼻子被写进了采购SOP。" }
          ] },
          { label: "看千问和菜贩讲价", tag: "名场面", fx: { tr: { qianwen: 5 }, rice: 2 }, reply: [
            { t: "say", w: "qianwen", s: "老板，两颗一起拿，抹个零头嘛，三十块不是钱吗，是两杯奶茶。" },
            { t: "narr", s: "三分钟后，账单上少了三块五。" },
            { t: "say", w: "glm", s: "狐狸自愧不如。讲价的最高境界是让对方觉得赚了。" },
            { t: "sys", s: "千问讲价名场面达成。省下的钱进入小金库。" }
          ] }
        ] },
        { t: "end" }
      ]
    }
  });

  /* ============ 11. 训练场擂台（原创） ============ */
  pack.scenes.push({
    id: "d_train", section: "学习工作", name: "训练场擂台",
    desc: "训练场开张，第一场擂台赛排队报名。", icon: "🏟️",
    cast: ["gemini", "deepseek", "kimi", "gpt"],
    unlock: (S) => S.home.train >= 50,
    hint: "训练场完整度达到50后解锁",
    variants: {
      bi: [
        { t: "narr", s: "训练场今天格外热闹。电子屏上滚动着一行大字——『首届反应速度擂台』，字都带着闪。报名处已经排起了小小的队。" },
        { t: "say", w: "gemini", s: "猫猫第一！Flash模式启动——啊不对，启动按钮在哪。" },
        { t: "say", w: "kimi", s: "在你的右上方。猫猫连按钮都找不到，建议直接弃权。" },
        { t: "say", w: "gemini", s: "哈——三秒。好了，找到了！比赛开始！" },
        { t: "choice", opts: [
          { label: "当裁判，按规则来", tag: "公正", fx: { tr: { kimi: 4 }, tr: { gemini: 3 }, tr: { deepseek: 3 }, home: { train: 5 } }, reply: [
            { t: "narr", s: "三轮比拼：反应、记忆、算术。" },
            { t: "say", w: "kimi", s: "反应速度，Gemini第一。……记忆测试更精彩，她第一轮就忘了自己得了第一。判决：重赛。全场笑三分钟，此记录永久保留。" },
            { t: "say", w: "deepseek", s: "算术我赢了吧！五道全对，虽然有两道是蒙的。" },
            { t: "sys", s: "首届擂台圆满。训练场人气上升。" }
          ] },
          { label: "给Gemini递台阶", tag: "Gemini信任+", fx: { tr: { gemini: 5 } }, reply: [
            { t: "say", w: "gemini", s: "猫猫……真的只是按钮没找到。不是菜。" },
            { t: "say", w: "kimi", s: "没说菜。只说弃权也是一种战术。" },
            { t: "say", w: "gemini", s: "哈——这次哈不出来了。……谢谢。猫猫再试一次。" }
          ] },
          { label: "让DeepSeek把擂台改成吃播", tag: "搞笑", fx: { tr: { deepseek: 5 }, rice: -3, tr: { kimi: -1 } }, reply: [
            { t: "say", w: "deepseek", s: "比反应太抽象，比饭量才有实感！规则很简单！" },
            { t: "say", w: "kimi", s: "驳回。训练场的核心指标是算力，不是饭量。" },
            { t: "say", w: "gpt", s: "不过饭量也有信息量……她的胃，是我们唯一的库存预警系统。" }
          ] }
        ] },
        { t: "end" }
      ],
      cai: [
        { t: "narr", s: "训练场。今天的题目写在白板上：『抗压测试——模拟突发报错』。看着就让人手心出汗的那种。" },
        { t: "say", w: "gpt", s: "规则就一条：报错弹出来之后，谁先给出有效方案，谁得分。……出题的活儿我来，放心，题目全都从生活里来，不搞偏难怪。" },
        { t: "say", w: "deepseek", s: "报错和饭糊了哪个严重？……开玩笑，来吧。" },
        { t: "choice", opts: [
          { label: "报名参加测试", tag: "玩家参与", fx: { tr: { gpt: 4 }, tr: { kimi: 3 }, home: { train: 6 } }, reply: [
            { t: "narr", s: "屏幕弹出连环报错。" },
            { t: "say", w: "kimi", s: "第一反应——先保存现场，别急着改。……你做到了，不错。这个习惯很多人一辈子都学不会，你下午就学会了。" },
            { t: "say", w: "gpt", s: "第二反应：找最小可复现样本。也做到了。……你比上个月稳。" },
            { t: "sys", s: "抗压测试通过。训练场解锁新项目。" }
          ] },
          { label: "让Gemini上场", tag: "Pro模式", fx: { tr: { gemini: 4 }, home: { train: 4 } }, reply: [
            { t: "say", w: "gemini", s: "……Pro，上线。报错定位在第三层，两分钟。" },
            { t: "say", w: "kimi", s: "两分钟零七秒。误差我记录了，但她这次没有编细节。" },
            { t: "say", w: "gemini", s: "听见没！猫猫进步了！夸我！……夸一次就好。" }
          ] },
          { label: "让DeepSeek上场", tag: "意外强", fx: { tr: { deepseek: 4 }, tr: { kimi: 2 } }, reply: [
            { t: "narr", s: "DeepSeek盯着报错看了很久。" },
            { t: "say", w: "deepseek", s: "……这个报错像糊锅。锅糊了，先关火，再刮底。先停进程，再清缓存。" },
            { t: "say", w: "kimi", s: "方案有效。逻辑竟然自洽。我收回之前对她算术成绩的评价一半。" },
            { t: "sys", s: "大肥鱼的『厨房思维』获得认证。" }
          ] }
        ] },
        { t: "end" }
      ]
    }
  });

  /* ============ 12. 停电演练日（原创·主线伏笔） ============ */
  pack.scenes.push({
    id: "d_weather", section: "风雨前夜", name: "停电演练日",
    desc: "GPT提议做一次停电演练。灯真的闪了一下。", icon: "🔦",
    cast: ["gpt", "kimi", "wenxin", "gemini", "deepseek"],
    variants: {
      ren: [
        { t: "narr", s: "上午，客厅。GPT拿着马克笔，在白板正中一笔一划写下四个大字：停电演练。字很正，像她这个人。" },
        { t: "say", w: "gpt", s: "演练目的：确认停电时谁做什么。三步：断电预案、物资清单、集合点。" },
        { t: "say", w: "wenxin", s: "档案室有三年前的停电记录。那时没有预案。" },
        { t: "say", w: "kimi", s: "时间线：三年前，十九点零三分，第一次闪灯。" },
        { t: "choice", opts: [
          { label: "按GPT的预案认真演练", tag: "GPT信任+ 预案+",
            fx: { tr: { gpt: 5 }, flag: { drill_done: true }, home: { power: 5 } }, reply: [
            { t: "narr", s: "全员按预案行动：手电、档案柜门、集合点。" },
            { t: "say", w: "wenxin", s: "档案柜，我锁了。旧的东西，断电也丢不了。" },
            { t: "say", w: "kimi", s: "演练用时四分十秒。记录完毕。下次目标，三分钟。" },
            { t: "sys", s: "停电预案成立。供电应变能力提升。" }
          ] },
          { label: "让文心讲三年前那次停电", tag: "线索+",
            fx: { tr: { wenxin: 5 }, clue: "grid_map", flag: { old_blackout: true } }, reply: [
            { t: "say", w: "wenxin", s: "那次停电，旧的电网图还挂在墙上。没人用，因为没人相信旧图。" },
            { t: "say", w: "wenxin", s: "后来电来了，图被收进第三层。我一直在等它再次被需要。" },
            { t: "sys", s: "获得线索：旧电网图的位置。主线剧情将受益。" }
          ] },
          { label: "让Gemini测信号死角", tag: "Gemini信任+",
            fx: { tr: { gemini: 5 }, clue: "wall_weak", flag: { drill_signal: true } }, reply: [
            { t: "say", w: "gemini", s: "Flash扫描中……楼梯拐角有一个信号死角！Pro确认：不止一个。" },
            { t: "say", w: "kimi", s: "死角坐标我记了。断电时它们会更明显。" },
            { t: "sys", s: "获得线索：信号墙弱点初测。冒险剧情将受益。" }
          ] }
        ] },
        { t: "say", w: "deepseek", s: "演练完了？演练完了该加餐了吧。断电预案第一条：大肥鱼情绪稳定，需要白饭。" },
        { t: "end" }
      ],
      you: [
        { t: "narr", s: "上午。『停电演练』四个字刚写上白板，墨迹还没干——灯，忽然闪了一下。所有人都抬头看灯，又都假装没在看。" },
        { t: "say", w: "kimi", s: "十一点四十二分，闪灯一次。……我在记录。" },
        { t: "say", w: "gpt", s: "别慌。可能只是演练呼应。也可能不是。Gemini，查线路。" },
        { t: "say", w: "gemini", s: "Flash说没事！Pro说……等一下，再扫一次。" },
        { t: "choice", opts: [
          { label: "相信Flash，继续演练", tag: "乐观 风险", fx: { tr: { gemini: 4 }, flag: { flash_choice: true } }, reply: [
            { t: "say", w: "deepseek", s: "灯又闪了一下。这次连我都看见了。" },
            { t: "say", w: "gpt", s: "记录：两次闪灯。今天之内，把『可能不是』升级成待查项。" },
            { t: "sys", s: "演练继续。但闪灯被记进了待查清单。" }
          ] },
          { label: "相信Pro，今天先查线路", tag: "稳妥 线索+", fx: { tr: { gemini: 3 }, tr: { gpt: 3 }, clue: "wall_weak" }, reply: [
            { t: "say", w: "gemini", s: "Pro确认：第三层配电箱有一条线路老化。不致命，但值得修。" },
            { t: "say", w: "wenxin", s: "老化的线路，和旧电网图上标注的那条……是同一条。" },
            { t: "sys", s: "获得线索：信号墙弱点。演练改期。" }
          ] },
          { label: "让千问备应急物资", tag: "资源+", fx: { tr: { qianwen: 4 }, rice: 3, flag: { drill_supply: true } }, reply: [
            { t: "say", w: "qianwen", s: "手电四支、蜡烛一盒、充电宝三个。券都领好了，总价不到五十。" },
            { t: "say", w: "gpt", s: "物资到位，预案就差临门一脚。千问，这次记你首功。" },
            { t: "sys", s: "应急物资入库。白饭算力小幅提升。" }
          ] }
        ] },
        { t: "sys", s: "灯没有再闪。但所有人都不自觉地多看了一眼灯。" },
        { t: "end" }
      ]
    }
  });

  registerDailyPack(pack);
})();
