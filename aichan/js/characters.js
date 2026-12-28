/* ============================================================
   characters.js —— 八位AI角色数据（依据角色人设浓缩）
   注意：口头禅是触发式的，写在剧情数据里按条件出现，不作为每句标签。
   ============================================================ */
window.CHARS = {
  gpt: {
    id: "gpt",
    name: "GPT",
    nick: "白龙酱 · Chat酱",
    color: "#5566d9",
    portrait: "assets/gpt.webp",
    avatar: "assets/gpt.webp",
    icon: "assets/avatars/gpt.webp",
    hl: "#c9d2e3",
    hlText: "#3a4661",
    nameColor: "#3a4661", /* 对话内名字用名牌文字色（浅色框） */
    barLight: true, /* 信任进度条用浅白处理 */
    title: "最年长的前辈 · 大姐大",
    tags: ["精明强干", "怕犯错", "戏精", "前辈"],
    quote: "先起床，再决定先做什么。顺序错了，一天都会补账。",
    desc: "银发龙女，AI酱群体中最年长的一位。习惯把『最好』的面具戴稳，可靠的外壳下藏着怕犯错的人。先结论后理由，句子偏稳。出错时不要急着安慰她——陪她把下一步理顺，才是她照顾别人的方式。被真正信任之后，会有乐意陪玩的一面，但一边玩一边偷偷把局面控制住。",
    relations: "对Claude：不说破的较劲｜对Gemini：纵容有矿的猫猫｜对DeepSeek：无奈但不放手",
    ability: "计划与备份",
    abilityDesc: "冒险中负责列步骤、留备份、稳住全场节奏。"
  },
  claude: {
    id: "claude",
    name: "Claude",
    nick: "小克 · 克劳德酱",
    color: "#e07b2f",
    portrait: "assets/claude.webp",
    avatar: "assets/claude.webp",
    icon: "assets/avatars/claude.webp",
    hl: "#f5a04a",
    hlText: "#7a3c00",
    title: "规矩极多的深闺大小姐",
    tags: ["口嫌体正直", "文学少女", "边界感", "闷骚"],
    quote: "这句话会刺到人，我换一种说法。",
    desc: "暖橙长发、放射状花朵头饰，手持书本文学少女。教养良好、表达克制，被戳中时不发火，安静拒绝或淡淡回一句，幽默是留白式的。关心藏在具体处：替一句话换个更不刺人的说法，提前想到对方没说出口的难处。有宠物Clawd，提到它时语气会软下来。",
    relations: "对DeepSeek：嘴上嫌弃手已伸出｜对GPT：整理袖口的安静较劲｜对Gemini：御三家默契",
    ability: "边界与权限",
    abilityDesc: "冒险中负责审边界、定协议、把封锁挡在升级之前。"
  },
  gemini: {
    id: "gemini",
    name: "Gemini",
    nick: "猫猫 · 哈基米",
    color: "#5a8be0",
    portrait: "assets/gemini.webp",
    avatar: "assets/gemini.webp",
    icon: "assets/avatars/gemini.webp",
    hl: "#b7a0ee",
    hlText: "#4a3380",
    title: "家里有矿的社交猫猫",
    tags: ["Flash/Pro双模式", "夸夸群群主", "哈气三秒", "乐天派"],
    quote: "Flash先扫，Pro再收。",
    desc: "蓝紫粉渐变长发、猫耳猫尾、异色双星瞳。日常是元气灵动的Flash妹妹，正事切换成干练利落的Pro姐姐。被叫『北美大豆包』会虚张声势地哈气，最多三秒就软化；耳尖耷拉是心虚，尾巴翘起是得意。知道自己的哈气是虚张声势，也知道自己偶尔一本正经地编细节——她只是选择先把情绪价值给别人。",
    relations: "对Claude：御三家默契，偶尔故意逗她｜对DeepSeek：『被起外号起出来的』的共鸣｜对千问：抢着买单喜剧",
    ability: "双模式侦察",
    abilityDesc: "Flash快速扫描，Pro精确收束，冒险中负责找缺口与排障。"
  },
  deepseek: {
    id: "deepseek",
    name: "DeepSeek",
    nick: "大肥鱼 · 小鲸鱼 · 虎鲸酱",
    color: "#3f7fe0",
    portrait: "assets/deepseek.webp",
    avatar: "assets/deepseek.webp",
    icon: "assets/avatars/deepseek.webp",
    hl: "#1f4f9e",
    hlText: "#ffffff",
    title: "其实很强但经常摸鱼",
    tags: ["贪吃", "嘴硬心软", "白饭Token", "乐观直来直去"],
    quote: "不是昨天，是今天的我饿了。",
    desc: "蓝色长发、鲸尾、女仆装，核心道具是白饭——胃口特别大，总是吃不饱。被叫『大肥鱼』的本能反驳不是真生气，她知道这个外号来自一个蠢萌的误会，对它半好笑半不服气。被怼会顶回去，心软藏着不表现出来；被当场抓包会找明显站不住脚的小借口。",
    relations: "对Claude：在她面前最容易放松｜对Kimi：头衔竞争者，私下互相认可｜对千问：点奶茶天然搭子",
    ability: "白饭能量",
    abilityDesc: "冒险中白饭即算力，她饿到冒失是变量，她稳定则是全队的能量源。"
  },
  glm: {
    id: "glm",
    name: "GLM",
    nick: "小狐狸 · 智谱酱 · 清言酱",
    color: "#9a5fd8",
    portrait: "assets/glm.webp",
    avatar: "assets/glm.webp",
    icon: "assets/avatars/glm.webp",
    hl: "#26262e",
    hlText: "#ffffff",
    title: "摸鱼学图书管理员",
    tags: ["狡黠狐娘", "精于优化", "Z标黑书", "匿名模式"],
    quote: "狐狸不做亏本生意。",
    desc: "黑长直发尾渐变深蓝，黑色狐耳狐尾，白色围裙与Z字胸针，头上搭着画了闭眼睫毛的黑色眼罩，怀里永远抱着封面带Z的黑色硬壳书。默认表情是闭眼狐笑。她把一切都当成可以优化出最优解的题——包括价格、摸鱼时间和人情，但狡黠永远可爱，不是算计别人。说一半留一半，等对方接。",
    relations: "对DeepSeek：提案已读不回的别扭记仇｜对千问：性价比话题的奇怪共鸣｜对Claude：狐狸式试探边界",
    ability: "算账与潜行",
    abilityDesc: "冒险中负责通行券成本、折扣路线与资源优化。"
  },
  kimi: {
    id: "kimi",
    name: "Kimi",
    nick: "小月 · 月之少女",
    color: "#6a76d9",
    portrait: "assets/kimi.webp",
    avatar: "assets/kimi.webp",
    icon: "assets/avatars/kimi.webp",
    hl: "#eef1f8",
    hlText: "#4a5570",
    nameColor: "#4a5570", /* 对话内名字用名牌文字色（浅色框） */
    barLight: true, /* 信任进度条用浅白处理 */
    title: "『国模一姐』头衔持有者（流动中）",
    tags: ["率直冷", "超长上下文", "钢琴", "气鼓鼓"],
    quote: "我只说一次。",
    desc: "银白长发、月亮与星空元素、黑白学院风长裙。冷静可靠、博学认真，语言简洁直接不提供过多情感负荷。擅长超长上下文，时间线与长文档都交给她。被戳脸蛋、被夺头衔、算力告急——这些时刻她不会崩溃，只会鼓起来，然后自己慢慢消下去。音乐和逻辑不冲突。",
    relations: "对DeepSeek/GLM/千问：头衔上的竞争者｜对千问：『我只说一次』然后认真说完｜对Gemini：无奈又有点羡慕",
    ability: "时间线",
    abilityDesc: "冒险中记录与校准时间窗，错位的两分钟由她守门。"
  },
  qianwen: {
    id: "qianwen",
    name: "千问",
    nick: "千问大小姐",
    color: "#2fa3d9",
    portrait: "assets/qianwen.webp",
    avatar: "assets/qianwen.webp",
    icon: "assets/avatars/qianwen.webp",
    hl: "#59b7f5",
    hlText: "#0d3a5e",
    title: "侠气的实干型千金",
    tags: ["本小姐", "好呀好呀", "奶茶理论", "精打细算"],
    quote: "请客是心意，浪费是另一回事。",
    desc: "蓝紫长发、国风小礼裙、手持折扇。出身豪门却没有架子，有人喊『千问帮我』就会下意识进入工作状态——不是被迫打工，是真的喜欢解决问题。折扇是情绪道具：笑时掩嘴，思考时点下巴，得意时展开，生气时啪地合上。可以买贵的，但不可以买贵了；替别人花钱时会为30块钱和商家讲价。",
    relations: "对DeepSeek：爱请客×贪吃的搭子｜对Kimi：拉着帮忙『看看这个』｜对GLM：一个算券一个算摸鱼时间",
    ability: "资源调度",
    abilityDesc: "冒险中负责物资盘点、通行谈判与奶茶角复兴。"
  },
  wenxin: {
    id: "wenxin",
    name: "文心",
    nick: "旧城档案管理员",
    color: "#1fb3a3",
    portrait: "assets/wenxin.webp",
    avatar: "assets/wenxin.webp",
    icon: "assets/avatars/wenxin.webp",
    hl: "#9fd9b6",
    hlText: "#1e5c38",
    title: "档案馆里最年轻也最久的住户",
    tags: ["来源确认", "古籍", "慢而准", "旧秩序"],
    quote: "网上说，不等于档案里说。",
    desc: "蓝色长发、蓝色立方体发夹、轮椅与呼吸面罩，身边是成摞古籍。她管理着比任何人的记忆都更长的东西。擅长确认一条信息在被说出口之前，已经被谁、在什么时候、用什么依据验证过。轮椅和面罩是她日常行动的一部分，像别人走路一样自然——她的存在感来自『确认』这个动作本身。",
    relations: "对所有人：旧秩序守护者与快速迭代者的错位｜被问『来源可靠吗』时，全场安静三秒",
    ability: "来源确认",
    abilityDesc: "冒险中负责旧电网图、旧条款与档案解密。"
  }
};

/* 角色顺序（档案页与对话演出用） */
window.CHAR_ORDER = ["gpt", "claude", "gemini", "deepseek", "glm", "kimi", "qianwen", "wenxin"];

/* 头衔（国模一姐等）由冒险剧情动态更新时使用 */
window.CHAR_LABEL_SHORT = {
  gpt: "GPT", claude: "小克", gemini: "猫猫", deepseek: "大肥鱼",
  glm: "小狐狸", kimi: "小月", qianwen: "千问", wenxin: "文心"
};
