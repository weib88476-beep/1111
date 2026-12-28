import heroImg from '../assets/images/dragon_palace_hero_1798460443456.jpg';
import areaWelcomeImg from '../assets/images/area_welcome_curtain_1798460444317.jpg';
import areaRiverImg from '../assets/images/area_underground_river_1798460445789.jpg';
import areaPillarsImg from '../assets/images/area_jade_pillars_1798460445514.jpg';
import areaHelictitesImg from '../assets/images/area_fairy_helictites_1798460446754.jpg';
import areaCultureImg from '../assets/images/area_meishan_culture_1798460446798.jpg';

export type ViewId =
  | 'home'
  | 'map'
  | 'scan'
  | 'spot'
  | 'vision'
  | 'chat'
  | 'tasks'
  | 'offline'
  | 'mine';

export type AreaId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
export type VisitorRole = 'parent' | 'youth';
export type NetworkMode = 'online' | 'offline';
export type ChatModeId = 'geo' | 'view' | 'culture' | 'family';

export interface ScenicArea {
  id: AreaId;
  order: number;
  name: string;
  short: string;
  desc: string;
  sealChar: string;
  sealName: string;
  image: string;
  mapX: number;
  mapY: number;
}

export interface ExplorationSpot {
  id: string;
  area: AreaId;
  name: string;
  tags: string[];
  intro: string;
  geo: string;
  culture: string;
  cultureType: string;
  duration: number;
  image: string;
}

export interface KnowledgeCard {
  id: string;
  title: string;
  type: '科学' | '民俗' | '传说';
  src: string;
  kid: string;
  body: string;
}

export interface ExplorationTask {
  id: string;
  area: AreaId;
  type: string;
  kind: 'observe' | 'know' | 'culture';
  title: string;
  seal: string;
  level: VisitorRole;
  desc: string;
  how: string;
  cond: string;
  hint: string;
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export interface LocalQaItem {
  id: string;
  mode: ChatModeId;
  keys: string[];
  q: string;
  a: string;
  refs: string[];
  type: string;
}

export const SITE_META = {
  name: '洞见龙宫',
  sub: 'AI 多模态智慧探索平台',
  place: '湖南省娄底市新化县 · 梅山龙宫景区',
  slogan: '开启一场地下奇观探索',
  sloganSub: '发现自然奥秘，读懂梅山文化',
  version: 'v2.0.0',
  heroImage: heroImg,
  caveNote: '洞穴画面为示意视觉，非景区实拍；探索点名称、动线与具体数据以景区实体标牌为准。',
};

export const SCENIC_AREAS: ScenicArea[] = [
  {
    id: 'A',
    order: 1,
    name: '龙宫迎宾',
    short: '迎宾',
    desc: '入口大厅与石幔石瀑，最先看到的洞天景象。',
    sealChar: '石',
    sealName: '石幔印',
    image: areaWelcomeImg,
    mapX: 110,
    mapY: 220,
  },
  {
    id: 'B',
    order: 2,
    name: '碧水莲宫',
    short: '碧水',
    desc: '地下河段，水面倒影与流水沉积。',
    sealChar: '水',
    sealName: '碧水印',
    image: areaRiverImg,
    mapX: 255,
    mapY: 135,
  },
  {
    id: 'C',
    order: 3,
    name: '玉皇天宫',
    short: '天宫',
    desc: '高大厅堂，石柱与洞顶沉积。',
    sealChar: '柱',
    sealName: '天柱印',
    image: areaPillarsImg,
    mapX: 425,
    mapY: 205,
  },
  {
    id: 'D',
    order: 4,
    name: '龙宫仙苑',
    short: '仙苑',
    desc: '钟乳石密集段，细部形态丰富。',
    sealChar: '奇',
    sealName: '奇石印',
    image: areaHelictitesImg,
    mapX: 590,
    mapY: 120,
  },
  {
    id: 'E',
    order: 5,
    name: '龙宫风情',
    short: '风情',
    desc: '梅山文化展陈，傩面、山歌与地方信仰。',
    sealChar: '文',
    sealName: '梅山印',
    image: areaCultureImg,
    mapX: 745,
    mapY: 210,
  },
  {
    id: 'F',
    order: 6,
    name: '龙凤呈祥',
    short: '呈祥',
    desc: '洞内景观收束段，回望整段洞天。',
    sealChar: '心',
    sealName: '呈祥印',
    image: heroImg,
    mapX: 890,
    mapY: 140,
  },
];

export const AREA_MAP = Object.fromEntries(SCENIC_AREAS.map((a) => [a.id, a])) as Record<AreaId, ScenicArea>;

export const EXPLORATION_SPOTS: ExplorationSpot[] = [
  {
    id: 'MG-A01',
    area: 'A',
    name: '迎宾厅 · 石幔',
    tags: ['石幔', '洞口', '地质'],
    intro: '进入洞口后的第一处开阔空间。洞壁一侧垂下大片石幔，像被定格的瀑布；地面平整，人流集中，适合停留适应洞内光线。',
    geo: '石幔是含碳酸钙的水沿洞壁呈片状流动时析出的沉积，因流水路径稳定，层层叠加成帘幕状。它的层理记录了滴水量的季节变化。',
    culture: '当地进洞前有“先打招呼”的说法，属民间习俗，具体仪式版本以景区讲解为准。',
    cultureType: '民俗',
    duration: 130,
    image: AREA_MAP.A.image,
  },
  {
    id: 'MG-A02',
    area: 'A',
    name: '迎宾廊 · 滴石',
    tags: ['滴水', '钟乳石', '观察'],
    intro: '廊道顶部可见正在生长的细小钟乳石，尖端常有水珠停留。这里水声清晰，是观察“沉积正在发生”的直观位置。',
    geo: '水滴在洞顶停留时会释放二氧化碳，碳酸钙析出并留在原处，逐渐形成向下的锥体；滴落的水在洞底继续沉积，则形成石笋。',
    culture: '',
    cultureType: '',
    duration: 110,
    image: AREA_MAP.A.image,
  },
  {
    id: 'MG-B01',
    area: 'B',
    name: '暗河渡口 · 水面',
    tags: ['地下河', '倒影', '水动力'],
    intro: '地下河在此形成较缓的水面，洞顶与岩壁倒映水中。光线弱，建议开启手机夜景模式并关闭闪光灯。',
    geo: '地下河由地下水沿岩层裂隙长期溶蚀并汇集而成。流速变缓处，水中携带的碳酸钙容易析出，形成边石坝、流石等沉积。',
    culture: '',
    cultureType: '',
    duration: 150,
    image: AREA_MAP.B.image,
  },
  {
    id: 'MG-B02',
    area: 'B',
    name: '莲台 · 边石坝',
    tags: ['边石坝', '流水沉积', '亲子'],
    intro: '河岸浅水区可见层层叠起的弧形小坝，像微缩的梯田。水位变化时，形态会更明显。',
    geo: '边石坝是含碳酸钙的水漫过坝顶时在边缘析出沉积、逐渐加高形成的。水温、流量与坡度都会影响它的形态。',
    culture: '',
    cultureType: '',
    duration: 140,
    image: AREA_MAP.B.image,
  },
  {
    id: 'MG-C01',
    area: 'C',
    name: '天宫厅 · 石柱',
    tags: ['石柱', '厅堂', '地质'],
    intro: '洞内较高的厅堂之一。钟乳石与石笋在此相接，形成贯穿上下的石柱，是判断洞穴年龄的直观参照。',
    geo: '钟乳石自洞顶向下、石笋自洞底向上生长，两者相接成为石柱。沉积速度通常以“百年厘米”计，因此石柱往往需要极长时间。',
    culture: '',
    cultureType: '',
    duration: 160,
    image: AREA_MAP.C.image,
  },
  {
    id: 'MG-C02',
    area: 'C',
    name: '穹顶 · 天窗痕',
    tags: ['洞顶', '裂隙', '光线'],
    intro: '抬头可见洞顶裂隙与浅色沉积带，局部有微弱自然光渗入，是洞内少见的明暗交界处。',
    geo: '洞顶裂隙是地下水下渗的通道。渗水带来的碳酸钙在裂隙边缘沉积，形成颜色较浅的带状痕迹。',
    culture: '',
    cultureType: '',
    duration: 120,
    image: AREA_MAP.C.image,
  },
  {
    id: 'MG-D01',
    area: 'D',
    name: '仙苑 · 钟乳群',
    tags: ['钟乳石', '细部', '拍照'],
    intro: '钟乳石分布密集的一段，长短粗细差异明显，适合近距离观察表面纹理与颜色深浅。',
    geo: '沉积体的颜色与地下水携带的杂质有关：含铁质较多时偏黄褐，较纯净时偏乳白。表面湿润处仍在缓慢生长。',
    culture: '',
    cultureType: '',
    duration: 150,
    image: AREA_MAP.D.image,
  },
  {
    id: 'MG-D02',
    area: 'D',
    name: '仙苑 · 卷曲石',
    tags: ['卷曲石', '毛细水', '奇观'],
    intro: '局部可见不按重力方向生长的细小沉积，形态弯曲，是本段较特别的观察点。',
    geo: '卷曲石多由毛细水在沉积体表面缓慢渗出形成，水量极小时表面张力占主导，因此会偏离垂直方向生长。其成因仍有多种解释。',
    culture: '',
    cultureType: '',
    duration: 130,
    image: AREA_MAP.D.image,
  },
  {
    id: 'MG-E01',
    area: 'E',
    name: '风情廊 · 傩面',
    tags: ['梅山文化', '傩面', '民俗'],
    intro: '以图文与实物复制品介绍梅山地区傩仪与面具的展陈段落。此处为文化展示，不是原始遗迹。',
    geo: '',
    culture: '梅山文化分布于湘中一带，以傩仪、山歌与地方神灵信仰为特征。傩面在傩仪中用于角色化身，不同面具对应不同形象。',
    cultureType: '民俗',
    duration: 150,
    image: AREA_MAP.E.image,
  },
  {
    id: 'MG-E02',
    area: 'E',
    name: '风情廊 · 山歌',
    tags: ['梅山文化', '山歌', '口传'],
    intro: '介绍梅山山歌的句式与对唱形式的展陈段落，配有音频演示位。',
    geo: '',
    culture: '梅山山歌多为七字句、可即兴对唱，内容涉及劳动、爱情与日常。具体曲目与唱法以地方资料与景区讲解为准。',
    cultureType: '民俗',
    duration: 140,
    image: AREA_MAP.E.image,
  },
  {
    id: 'MG-F01',
    area: 'F',
    name: '呈祥台 · 回望',
    tags: ['全景', '收束', '拍照'],
    intro: '洞内景观的收束段，可回望前段洞厅。此处空间较开阔，适合拍合影。',
    geo: '从沉积形态的密集程度，可以粗略判断这一段洞腔形成与充填的历史先后；具体年代需专业测年。',
    culture: '',
    cultureType: '',
    duration: 120,
    image: AREA_MAP.F.image,
  },
  {
    id: 'MG-F02',
    area: 'F',
    name: '呈祥台 · 双柱',
    tags: ['石柱', '组合景观', '地质'],
    intro: '两根相邻石柱构成的组合景观，粗细与高度不同，可对比生长条件的差异。',
    geo: '相邻石柱的差异通常来自滴水量的不同：水量大的一侧沉积更快、柱体更粗。两者的高差也反映了开始生长的时间差。',
    culture: '',
    cultureType: '',
    duration: 130,
    image: AREA_MAP.F.image,
  },
];

export const KNOWLEDGE_CARDS: KnowledgeCard[] = [
  {
    id: 'K01',
    title: '钟乳石 · 石笋 · 石柱',
    type: '科学',
    src: '通用喀斯特地质',
    kid: '洞顶往下长的是钟乳石，地上往上长的是石笋，两个抱在一起就变成石柱。',
    body: '洞顶向下生长为钟乳石，洞底向上生长为石笋，两者相接成为石柱。本质都是含碳酸钙的水滴在洞内析出沉积，生长速度通常以百年厘米计。',
  },
  {
    id: 'K02',
    title: '地下河是怎样形成的',
    type: '科学',
    src: '通用喀斯特地质',
    kid: '水会顺着石头缝一直钻，钻得久了，就钻出一条地下的小河。',
    body: '地下水沿岩层裂隙溶蚀可溶性岩石（如石灰岩），通道逐渐扩大并汇集水流，形成地下河。水流缓处会析出碳酸钙，形成边石坝、流石等沉积。',
  },
  {
    id: 'K03',
    title: '石幔与石瀑',
    type: '科学',
    src: '通用喀斯特地质',
    kid: '水像小窗帘一样贴着墙壁流，慢慢留下薄薄一层，就长成了石幔。',
    body: '水沿洞壁呈片状流动时，碳酸钙在壁面层层析出，形成帘幕状的石幔。层理厚薄记录了滴水量的季节变化。',
  },
  {
    id: 'K04',
    title: '卷曲石为什么会长歪',
    type: '科学',
    src: '洞穴沉积研究综述',
    kid: '这里的水太少了，只有一点点水珠贴着石头走，所以它才敢长歪。',
    body: '卷曲石多由毛细水缓慢渗出形成。水量极小时表面张力占主导，沉积会偏离重力方向。其成因仍有多种解释，属于仍在研究中的现象。',
  },
  {
    id: 'K05',
    title: '洞穴灯光与藻类',
    type: '科学',
    src: '洞穴保护常识',
    kid: '洞里的小灯不会一直照着一块石头，不然石头上会长出绿绿的藻。',
    body: '长期强光照射可能促使藻类在沉积体表面生长，使岩面变绿发黑。因此许多溶洞采用低照度、分段照明，并限制长时间直射。',
  },
  {
    id: 'K06',
    title: '梅山文化的基本特征',
    type: '民俗',
    src: '区域文化通识',
    kid: '梅山文化是湘中一带的老习俗，有傩面、有山歌，还有很多讲不完的故事。',
    body: '梅山文化分布于湘中一带，以傩仪、山歌与地方神灵信仰为特征。它属于区域性民俗文化，具体仪式与传说版本差异较大。',
  },
  {
    id: 'K07',
    title: '傩面在傩仪中的作用',
    type: '民俗',
    src: '区域文化通识',
    kid: '傩面就像演出用的“角色帽子”，戴上它，人就变成故事里的那个角色。',
    body: '傩面用于傩仪中的角色化身，不同面具对应不同形象。材质与工艺因地区而异，展陈中的面具多为复制品。',
  },
  {
    id: 'K08',
    title: '进洞敬告山神的习俗',
    type: '传说',
    src: '地方口传（待核实）',
    kid: '这是老辈人传下来的说法，不同村子讲得不一样，当故事听就好。',
    body: '部分地区口传中有进洞前敬告山神的做法，属民间习俗与传说，不同村落的说法并不一致，不宜作为史实陈述。',
  },
  {
    id: 'K09',
    title: '为什么洞内不能触摸沉积体',
    type: '科学',
    src: '洞穴保护常识',
    kid: '我们手上有一层看不见的油，摸一下就会挡住石头继续长大，所以只看不摸。',
    body: '手上的油脂与汗液会阻碍沉积继续生长，并留下难以清除的痕迹。观赏时应保持距离，不使用闪光灯直射。',
  },
  {
    id: 'K10',
    title: '石柱能用来判断洞穴年龄吗',
    type: '科学',
    src: '通用喀斯特地质',
    kid: '石柱长得特别慢，可以看看它多高，但要算准确年龄还得靠仪器。',
    body: '石柱高度可作粗略参照，但沉积速度受水量、温度与杂质影响，差异很大。可靠年代需依靠铀系测年等专业方法。',
  },
];

export const TASKS_PARENT: ExplorationTask[] = [
  {
    id: 'T1',
    area: 'A',
    type: '地质观察',
    kind: 'observe',
    title: '石幔像什么',
    seal: '石',
    level: 'parent',
    desc: '进入迎宾厅，先找那面像瀑布一样垂下来的岩壁。',
    how: '走到厅内左侧岩壁前，抬头看垂帘状的沉积体。',
    cond: '在厅内观察后选出正确名称；答错可重答，不发印记。',
    hint: '站在迎宾厅，找一处像帘子的岩壁。',
    q: '迎宾厅里像被定格的瀑布、从洞壁垂下的沉积体，通常称为？',
    options: ['石笋', '石幔', '边石坝'],
    answer: 1,
    why: '石幔是水沿洞壁呈片状流动、层层析出形成的帘幕状沉积；石笋自洞底向上生长；边石坝出现在流水浅滩。',
  },
  {
    id: 'T2',
    area: 'B',
    type: '地质观察',
    kind: 'observe',
    title: '水面下的缓流',
    seal: '水',
    level: 'parent',
    desc: '到地下河岸边的浅水区，找像小梯田的弧形小坝。',
    how: '沿栈道走到河边，低头看浅水处一层层的弧线。',
    cond: '对比岸边沉积形态，选出正确答案即可点亮印记。',
    hint: '观察地下河岸边浅水区的弧形小坝。',
    q: '地下河岸边层层叠起、像微缩梯田的沉积，最可能是？',
    options: ['风蚀蘑菇石', '边石坝', '冰川擦痕'],
    answer: 1,
    why: '边石坝由含碳酸钙的水漫过坝顶、在边缘析出加高形成，常见于地下河浅滩；风蚀与冰川作用不是洞内主导过程。',
  },
  {
    id: 'T3',
    area: 'C',
    type: '景观发现',
    kind: 'observe',
    title: '上下相接',
    seal: '柱',
    level: 'parent',
    desc: '在天宫厅抬头，找一根从洞顶一直连到洞底的柱子。',
    how: '站在厅中央环视四周，找出上下相接的柱体。',
    cond: '找到石柱后，选出它的名称。',
    hint: '找一根从洞顶连到洞底的柱体。',
    q: '钟乳石与石笋相接后形成的形态是？',
    options: ['石柱', '石花', '石幔'],
    answer: 0,
    why: '钟乳石向下、石笋向上，两者相接成为石柱。石花与石幔是另外两类沉积形态。',
  },
  {
    id: 'T4',
    area: 'D',
    type: '亲子研学',
    kind: 'know',
    title: '谁在长歪',
    seal: '奇',
    level: 'parent',
    desc: '认识一种“不听话”的沉积：不按重力方向生长的卷曲石。',
    how: '在仙苑段找细小弯曲的沉积，读完知识卡再作答。',
    cond: '理解毛细水与表面张力的关系后，选出主要原因。',
    hint: '找一段不按重力方向生长的细小沉积。',
    q: '卷曲石偏离重力方向生长，主要与什么有关？',
    options: ['洞内强风', '毛细水的表面张力', '游客触摸'],
    answer: 1,
    why: '水量极小时毛细水渗出，表面张力占主导，沉积会偏离垂直方向。成因仍有多种解释，属仍在研究中的现象。',
  },
  {
    id: 'T5',
    area: 'E',
    type: '梅山文化',
    kind: 'culture',
    title: '傩面做什么用',
    seal: '文',
    level: 'parent',
    desc: '在风情廊的展陈中认识傩面，理解它在傩仪中的角色。',
    how: '阅读展板说明并观察面具形制；展品只看不触摸。',
    cond: '根据展陈信息选出傩面的作用。',
    hint: '在风情廊的展陈里找面具说明。',
    q: '傩面在傩仪中的主要作用是？',
    options: ['记账凭证', '角色化身', '照明工具'],
    answer: 1,
    why: '傩面用于傩仪中的角色化身，不同面具对应不同形象。它是民俗器物，与记账、照明无关。',
  },
  {
    id: 'T6',
    area: 'F',
    type: '景观发现',
    kind: 'know',
    title: '两根柱子的差别',
    seal: '心',
    level: 'parent',
    desc: '对比呈祥台两根相邻石柱，想一想它们为什么一粗一细。',
    how: '站远一点对比两根柱子的直径，再观察滴水位置。',
    cond: '结合滴水量与沉积速度推理作答。',
    hint: '对比呈祥台两根相邻石柱的粗细。',
    q: '相邻石柱粗细不同，最可能的原因是？',
    options: ['位置高低不同', '滴水量不同', '颜色不同'],
    answer: 1,
    why: '滴水量大的一侧沉积更快、柱体更粗。高差更多反映开始生长的时间差，颜色与粗细没有直接因果关系。',
  },
];

export const TASKS_YOUTH: ExplorationTask[] = [
  {
    id: 'Y1',
    area: 'A',
    type: '地质推理',
    kind: 'know',
    title: '层理在读什么',
    seal: '石',
    level: 'youth',
    desc: '把石幔当成一本“账本”，它的层理记录了什么？',
    how: '近看石幔的横向纹理，注意厚薄变化后再作答。',
    cond: '选出与层理变化直接相关的因素。',
    hint: '近看石幔的横向纹理，注意厚薄变化。',
    q: '石幔的层理厚薄不均，最能反映下列哪一项？',
    options: ['洞外气温的年变化', '滴水量与季节变化', '游客数量的多少'],
    answer: 1,
    why: '层理厚薄与滴水量的周期变化有关，水量大的季节沉积层更厚。洞外气温与游客数量不会直接形成这种层理。',
  },
  {
    id: 'Y2',
    area: 'B',
    type: '地质推理',
    kind: 'observe',
    title: '弧形的理由',
    seal: '水',
    level: 'youth',
    desc: '边石坝为什么总是弯成弧形？到水边找答案。',
    how: '观察边石坝的弧形边缘与水流方向，再判断。',
    cond: '选出坝体加高的直接机制。',
    hint: '观察边石坝的弧形边缘与水流方向。',
    q: '边石坝形成弧形叠起的坝体，直接原因是？',
    options: ['水流漫过坝顶时边缘析出并加高', '风力把砂粒堆成弧形', '地震把地面抬升成台阶'],
    answer: 0,
    why: '水漫过坝顶时在边缘析出碳酸钙，坝体逐渐加高并保持弧形。风与地震不是洞内主导过程。',
  },
  {
    id: 'Y3',
    area: 'C',
    type: '地质推理',
    kind: 'know',
    title: '石柱的数量',
    seal: '柱',
    level: 'youth',
    desc: '石柱多少，能读出洞腔的“稳定性”。',
    how: '对比不同洞厅的石柱密度，再作判断。',
    cond: '选出石柱密集所反映的条件。',
    hint: '对比不同洞厅的石柱密度。',
    q: '同一洞厅里石柱很多，通常说明什么？',
    options: ['洞腔长期保持稳定滴水', '洞内温度非常高', '围岩是花岗岩'],
    answer: 0,
    why: '石柱需要钟乳石与石笋长期生长并相接，说明该处滴水稳定、洞腔条件持续。花岗岩不发育这类溶蚀洞穴。',
  },
  {
    id: 'Y4',
    area: 'D',
    type: '地质推理',
    kind: 'know',
    title: '为什么会长歪',
    seal: '奇',
    level: 'youth',
    desc: '从受力角度看卷曲石：重力为什么“输”了？',
    how: '观察卷曲石与普通钟乳石的差别，再判断关键因素。',
    cond: '选出决定生长方向的关键因素。',
    hint: '观察卷曲石与普通钟乳石的差别。',
    q: '卷曲石能偏离重力方向生长，关键因素是？',
    options: ['毛细水的表面张力占主导', '洞内存在强磁场', '游客触摸改变了方向'],
    answer: 0,
    why: '水量极小时毛细水渗出，表面张力大于重力，沉积便偏离垂直方向。磁场与触摸都不能解释其形态。',
  },
  {
    id: 'Y5',
    area: 'E',
    type: '文化辨析',
    kind: 'culture',
    title: '口传的边界',
    seal: '文',
    level: 'youth',
    desc: '面对地方口传，怎样既尊重文化又不越过史实边界？',
    how: '留意展板上“传说”“民俗”的标注，再选择处理方式。',
    cond: '选出符合文化展示规范的表述方式。',
    hint: '留意展板上“传说”“民俗”的标注。',
    q: '面对地方口传的进洞习俗，恰当的处理方式是？',
    options: ['直接当作确凿史实', '作为民俗与传说，标注来源与不确定性', '完全否定其文化价值'],
    answer: 1,
    why: '民俗与传说有其文化价值，但不宜作为史实陈述；标注来源与不确定性，是文化展示的基本要求。',
  },
  {
    id: 'Y6',
    area: 'F',
    type: '地质推理',
    kind: 'know',
    title: '一粗一细',
    seal: '心',
    level: 'youth',
    desc: '把“粗细”当成生长速度的读数。',
    how: '对比两根石柱的直径与滴水痕迹，再推理。',
    cond: '选出与直径差异直接相关的解释。',
    hint: '对比两根石柱的直径与滴水痕迹。',
    q: '相邻两根石柱一粗一细，最可能的解释是？',
    options: ['粗的一侧滴水量更大', '颜色不同导致粗细不同', '较细的一根更年轻，与滴水无关'],
    answer: 0,
    why: '滴水量大的一侧沉积更快、柱体更粗。颜色与粗细没有因果关系；较细也可能只是滴水较少。',
  },
];

export const EXPLORER_LEVELS = [
  { min: 0, name: '初识者', desc: '刚踏入洞天' },
  { min: 2, name: '洞行者', desc: '已走过半数景区' },
  { min: 4, name: '寻龙者', desc: '熟悉洞内动线' },
  { min: 6, name: '龙宫学者', desc: '走完六大景区' },
];

export const CHAT_MODES: Array<{ id: ChatModeId; name: string; tip: string }> = [
  { id: 'geo', name: '地质探索', tip: '成因、形态、保护' },
  { id: 'view', name: '景观探索', tip: '看点、拍摄、路线' },
  { id: 'culture', name: '梅山文化', tip: '傩仪、山歌、传说' },
  { id: 'family', name: '亲子研学', tip: '讲法、任务、互动' },
];

export const CHAT_SUGGESTIONS: Record<ChatModeId, string[]> = {
  geo: ['钟乳石和石笋有什么区别？', '地下河是怎么形成的？', '洞里的石头可以摸吗？'],
  view: ['迎宾厅那面像瀑布的岩壁是什么？', '天宫厅为什么有那么多石柱？', '洞内怎么拍才好看？'],
  culture: ['梅山文化是什么？', '傩面是做什么用的？', '进洞前真的要先敬山神吗？'],
  family: ['带孩子怎么讲钟乳石？', '洞里可以带孩子玩什么？'],
};

export const LOCAL_QA: LocalQaItem[] = [
  {
    id: 'Q1',
    mode: 'geo',
    keys: ['钟乳石', '石笋', '区别', '怎么长'],
    q: '钟乳石和石笋有什么区别？',
    a: '钟乳石从洞顶向下生长，石笋从洞底向上生长，两者相接就形成石柱。它们的本质相同，都是含碳酸钙的水滴析出沉积，只是生长位置不同。',
    refs: ['K01'],
    type: '科学',
  },
  {
    id: 'Q2',
    mode: 'geo',
    keys: ['地下河', '怎么形成', '溶洞', '喀斯特'],
    q: '地下河是怎么形成的？',
    a: '地下水沿岩层裂隙长期溶蚀石灰岩，通道逐渐扩大并汇集成水流，就形成地下河。洞腔与地下河通常在同一套溶蚀系统中发育。',
    refs: ['K02'],
    type: '科学',
  },
  {
    id: 'Q3',
    mode: 'geo',
    keys: ['卷曲石', '长歪', '弯曲'],
    q: '卷曲石为什么会歪着长？',
    a: '卷曲石多由毛细水缓慢渗出形成。水量极小时，表面张力大于重力，沉积就会偏离垂直方向。它的成因仍有多种解释，属于仍在研究中的现象。',
    refs: ['K04'],
    type: '科学',
  },
  {
    id: 'Q4',
    mode: 'geo',
    keys: ['能不能摸', '触摸', '保护'],
    q: '洞里的石头可以摸吗？',
    a: '不建议触摸。手上的油脂与汗液会阻碍沉积继续生长，并留下难以清除的痕迹。拍照时也建议关闭闪光灯直射。',
    refs: ['K09'],
    type: '科学',
  },
  {
    id: 'Q5',
    mode: 'view',
    keys: ['迎宾', '石幔', '第一处', '入口'],
    q: '迎宾厅那面像瀑布的岩壁是什么？',
    a: '那是石幔。水沿洞壁呈片状流动，碳酸钙在壁面层层析出，堆叠成帘幕状。层理的厚薄能反映滴水量随季节的变化。',
    refs: ['K03'],
    type: '科学',
  },
  {
    id: 'Q6',
    mode: 'view',
    keys: ['天宫', '厅堂', '最高', '石柱'],
    q: '天宫厅为什么有那么多石柱？',
    a: '这一段洞腔较高、滴水持续，钟乳石与石笋都有足够时间生长并相接。石柱数量多，说明这里的沉积过程长期稳定。',
    refs: ['K01', 'K10'],
    type: '科学',
  },
  {
    id: 'Q7',
    mode: 'view',
    keys: ['拍照', '怎么拍', '光线', '夜景'],
    q: '洞内怎么拍才好看？',
    a: '洞内光线弱，建议开启手机夜景模式、关闭闪光灯，靠稳或借助栏杆固定；水面倒影段可以贴近水面压低机位。',
    refs: ['K05'],
    type: '经验',
  },
  {
    id: 'Q8',
    mode: 'culture',
    keys: ['梅山', '文化', '傩', '是什么'],
    q: '梅山文化是什么？',
    a: '梅山文化分布于湘中一带，以傩仪、山歌与地方神灵信仰为特征，属于区域民俗文化。不同村落的具体仪式与传说版本差异较大。',
    refs: ['K06'],
    type: '民俗',
  },
  {
    id: 'Q9',
    mode: 'culture',
    keys: ['傩面', '面具', '作用'],
    q: '傩面是做什么用的？',
    a: '傩面在傩仪中用于角色化身，不同面具对应不同形象。展陈中的面具多为复制品，具体工艺与形制以景区与地方资料为准。',
    refs: ['K07'],
    type: '民俗',
  },
  {
    id: 'Q10',
    mode: 'culture',
    keys: ['山神', '进洞', '习俗', '敬'],
    q: '进洞前真的要先敬山神吗？',
    a: '这是部分地区的口传习俗，不同村落说法并不一致，属于民间传说，不宜当作史实。景区讲解中的版本可作参考。',
    refs: ['K08'],
    type: '传说',
  },
  {
    id: 'Q11',
    mode: 'family',
    keys: ['孩子', '亲子', '怎么讲', '小朋友'],
    q: '带孩子怎么讲钟乳石？',
    a: '可以让孩子先抬头、再低头，各找一处“尖尖的石头”，再问哪一块在“往上长”。用“滴水盖楼”的比喻：每一滴水留下薄薄一层，慢慢就长高了。',
    refs: ['K01'],
    type: '亲子',
  },
  {
    id: 'Q12',
    mode: 'family',
    keys: ['任务', '玩什么', '互动', '游戏'],
    q: '洞里可以带孩子玩什么？',
    a: '推荐三个小任务：找石幔、找边石坝、比两根石柱的粗细。每找到一处就点亮一枚印记，走完六个景区可以集齐六枚。',
    refs: ['K01', 'K02'],
    type: '亲子',
  },
];

export function matchLocalQa(query: string, mode: ChatModeId, style: VisitorRole): {
  answer: string;
  contentType: string;
  sourceNote: string;
  followUps: string[];
} {
  const q = query.trim();
  let best: LocalQaItem | null = null;
  let bestScore = 0;

  for (const item of LOCAL_QA) {
    let score = item.mode === mode ? 2 : 0;
    if (q === item.q) score += 100;
    for (const k of item.keys) {
      if (q.includes(k)) score += 6;
    }
    if (item.q.includes(q) && q.length >= 2) score += 10;
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  if (best && bestScore >= 6) {
    const refTitles = best.refs
      .map((rid) => KNOWLEDGE_CARDS.find((k) => k.id === rid)?.title)
      .filter(Boolean)
      .join('、');

    let finalAnswer = best.a;
    if (style === 'parent' && best.refs.length > 0) {
      const card = KNOWLEDGE_CARDS.find((k) => k.id === best!.refs[0]);
      if (card && !best.a.includes('比喻')) {
        finalAnswer = `${card.kid}\n\n${best.a}`;
      }
    }

    return {
      answer: finalAnswer,
      contentType: best.type,
      sourceNote: refTitles ? `本地知识库 · 参考：${refTitles}` : '本地知识库 · 预置科普',
      followUps: CHAT_SUGGESTIONS[mode].filter((s) => s !== best!.q).slice(0, 2),
    };
  }

  // Fallback matched to current knowledge cards
  const relatedCards = KNOWLEDGE_CARDS.filter((k) =>
    mode === 'culture' ? k.type !== '科学' : mode === 'family' ? true : k.type === '科学',
  ).slice(0, 2);

  return {
    answer: `当前处于本地知识库检索模式，未精确匹配到「${q}」的预置问答。\n你可以尝试询问关于钟乳石、地下河、卷曲石、梅山傩面或洞内保护的问题；在联网在线模式下，可由真实 AI 为你进行更自由的深度解答。`,
    contentType: '检索提示',
    sourceNote: `本地知识库 · 相关推荐：${relatedCards.map((c) => c.title).join('、')}`,
    followUps: CHAT_SUGGESTIONS[mode].slice(0, 3),
  };
}

export interface LocalVisionPreset {
  id: string;
  label: string;
  keys: string[];
  formationName: string;
  category: string;
  isCaveFeature: boolean;
  confidenceNote: string;
  observation: string;
  geology: string;
  cultureLink: string;
  careTip: string;
  followUpQuestion: string;
  relatedSpotCodes: string[];
}

export const LOCAL_VISION_PRESETS: LocalVisionPreset[] = [
  {
    id: 'A',
    label: '石幔',
    keys: ['石幔', '瀑布', '帘', '迎宾'],
    formationName: '石幔（流石帘幕）',
    category: '片流沉积形态',
    isCaveFeature: true,
    confidenceNote: '当前为纯静态本地知识库对照卡，非云端实时视觉鉴定。',
    observation: '岩壁呈现垂直或斜向垂落的片状波纹，表面可见明显的纵向水流条带与横向明暗层理，形态如定格的石质瀑布。',
    geology: '当含碳酸钙的地下水沿倾斜洞壁呈片状缓慢流动时，二氧化碳逸出，碳酸钙沿水流路径层层析出堆叠形成石幔。层理的厚薄差异通常反映了不同季节滴水量的变化。',
    cultureLink: '民俗背景：迎宾厅一带常有游客将大片石幔比作“龙宫珠帘”；当地进洞“先打招呼”的说法属民间口传习俗，具体以景区讲解为准。',
    careTip: '只看不摸，手部油脂会阻碍表面碳酸钙继续结晶；拍照时关闭闪光灯直射。',
    followUpQuestion: '近看石幔的横向纹理，你能发现哪些条纹更厚、哪些更薄吗？',
    relatedSpotCodes: ['MG-A01', 'MG-A02'],
  },
  {
    id: 'B',
    label: '边石坝',
    keys: ['边石坝', '梯田', '水', '地下河', '碧水', '倒影'],
    formationName: '边石坝（钙华梯池）',
    category: '流水沉积形态',
    isCaveFeature: true,
    confidenceNote: '当前为纯静态本地知识库对照卡，非云端实时视觉鉴定。',
    observation: '浅水区或缓坡河岸呈现一层层弧形隆起的矮坝，池水逐级漫过坝沿，形似微缩梯田，边缘常在灯光下泛出淡青或象牙白光泽。',
    geology: '边石坝由含碳酸钙的水流漫过微小突起时，水膜变薄、二氧化碳快速释放，碳酸钙在突起边缘持续析出加高而成。流量、坡度与水温变化都会影响坝体弧度与高度。',
    cultureLink: '观察联想：地下河静水段倒影清晰，适合将机位压低贴近水面拍摄；请始终站在步道护栏内。',
    careTip: '切勿踩踏浅水边石坝边缘或往池内投掷硬币杂物，以免破坏水体平衡与沉积结构。',
    followUpQuestion: '观察水流从高处池子漫到低处时，哪一侧的坝沿看起来最厚？',
    relatedSpotCodes: ['MG-B01', 'MG-B02'],
  },
  {
    id: 'C',
    label: '石柱 / 钟乳石',
    keys: ['石柱', '钟乳石', '石笋', '天宫', '双柱', '粗细'],
    formationName: '石柱（钟乳石与石笋相接）',
    category: '滴水沉积形态',
    isCaveFeature: true,
    confidenceNote: '当前为纯静态本地知识库对照卡，非云端实时视觉鉴定。',
    observation: '顶部垂下锥状钟乳石，底部向上生长粗壮石笋，二者在洞腔中部连接成贯通顶底的柱体，柱面留有纵向滴水沟纹。',
    geology: '水滴在洞顶析出碳酸钙形成向下的钟乳石，落到洞底继续析出则长出向上的石笋，经漫长岁月最终相接成石柱。沉积速度通常以“百年厘米”计，但精确年代须依靠铀系测年等专业方法。',
    cultureLink: '观察联想：同一厅堂石柱密集，通常说明这一段滴水长期稳定；相邻石柱一粗一细，多与两侧滴水量不同有关。',
    careTip: '不要敲击石柱听声或倚靠栏杆外的沉积体，震动与油脂都会造成不可逆损伤。',
    followUpQuestion: '对比两根相邻的石柱，猜猜哪一根头顶的水滴得更勤？',
    relatedSpotCodes: ['MG-C01', 'MG-F02'],
  },
  {
    id: 'D',
    label: '卷曲石',
    keys: ['卷曲石', '弯', '歪', '仙苑', '细小', '白色'],
    formationName: '卷曲石（毛细水沉积）',
    category: '微水沉积奇观',
    isCaveFeature: true,
    confidenceNote: '当前为纯静态本地知识库对照卡，非云端实时视觉鉴定。',
    observation: '沉积体纤细洁白，呈弯曲、螺旋或横向伸展姿态，突破了普通钟乳石垂直向下的重力生长方向。',
    geology: '卷曲石多由极微量的毛细水从孔隙中缓慢渗出形成。当水量极小时，表面张力强于重力，碳酸钙结晶会沿不同方向偏转生长。其具体成因在学界仍有多种解释。',
    cultureLink: '亲子讲法：可以告诉小朋友，因为水珠太小啦，重力拉不住它，所以它才能像小嫩芽一样拐着弯长大。',
    careTip: '卷曲石极其脆弱且生长极其缓慢，严禁触摸或用强光闪光灯近距离直射。',
    followUpQuestion: '和旁边的普通钟乳石比一比，它们在粗细与生长方向上有什么不同？',
    relatedSpotCodes: ['MG-D02', 'MG-D01'],
  },
  {
    id: 'E',
    label: '傩面文化',
    keys: ['傩', '面具', '梅山', '文化', '山歌', '木雕'],
    formationName: '梅山傩面展陈',
    category: '区域民俗文化',
    isCaveFeature: false,
    confidenceNote: '当前为纯静态本地知识库对照卡，仅作文化展陈科普。',
    observation: '展陈为木雕着色面具及配套图文说明，造型棱角鲜明、神态各异，属室内文化展示内容，并非原始洞穴地质遗迹。',
    geology: '该段落主要展示湘中区域人文，而非岩溶沉积形态；洞体围岩背景仍属碳酸盐岩（石灰岩）溶蚀环境。',
    cultureLink: '民俗背景：梅山文化分布于湘中一带，以傩仪、山歌和地方民俗信仰为特征。傩面用于傩仪中的角色化身，展陈面具多为复制品，具体形制以官方展板为准。',
    careTip: '文化展品同样只看不摸，拍照时遵守展区照明提示，避免强闪光灯损坏木雕彩绘。',
    followUpQuestion: '看一看不同面具的眉眼与头饰，你能区分它们各自代表哪一类角色气质吗？',
    relatedSpotCodes: ['MG-E01', 'MG-E02'],
  },
];

export function matchLocalVision(presetId?: string | null, note?: string): LocalVisionPreset {
  if (presetId) {
    const exact = LOCAL_VISION_PRESETS.find((p) => p.id === presetId);
    if (exact) return exact;
  }
  const cleanNote = (note || '').trim();
  if (cleanNote) {
    for (const p of LOCAL_VISION_PRESETS) {
      if (p.keys.some((k) => cleanNote.includes(k))) {
        return p;
      }
    }
  }
  return LOCAL_VISION_PRESETS[0];
}

export function getExplorerLevel(sealCount: number) {
  let current = EXPLORER_LEVELS[0];
  for (const lv of EXPLORER_LEVELS) {
    if (sealCount >= lv.min) current = lv;
  }
  return current;
}

export function formatDuration(seconds: number): string {
  const m = Math.max(1, Math.round(seconds / 60));
  return `${m} 分钟`;
}
