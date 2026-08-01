import { Order, Merchant, Transaction, Dispute, User, SavedAddress, SpendRecord, OrderStatus } from '../types';

// Helper to generate consistent dates
const getDateDaysAgo = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 16).replace('T', ' ');
};

// 1. Generate 100 Merchants
const MERCHANT_NAMES = [
  '上海精造', '深圳致美亚克力', '广州泛影高精印刷', '成都锦瑞工艺社', '北京华章特纸',
  '杭州印潮数码', '苏州玉雕木艺', '武汉捷高徽章厂', '温州龙港包装', '东莞达鑫五金',
  '义乌小商品智造', '天津盛世印刷', '重庆微雕亚克力', '西安非凡纸艺', '南京艺美丝网'
];

const CRAFTS_POOL = [
  ['UV彩印', '激光切割', '亚克力打磨', '热弯折边'],
  ['炫彩镭射', '双面覆膜', '超精细切割', '银丝镶嵌'],
  ['帆布刺绣', '环保丝印', '热转印', '加固双缝'],
  ['艺术压纹', '烫金拉丝', '特种特纸模切', '精装磁吸'],
  ['金属压铸', '珐琅烤漆', '精细抛光', '镀金防氧化'],
  ['激光雕刻', '榫卯组装', '手工上油', '浮雕镂空']
];

const CITIES = ['上海', '深圳', '广州', '北京', '杭州', '成都', '武汉', '温州', '东莞', '义乌'];

export const generateMerchants = (): Merchant[] => {
  const list: Merchant[] = [];
  
  //上海精造 - index 0 (ID: m-1)
  list.push({
    id: 'm-1',
    name: '上海精造',
    logo: '✨',
    level: '高级生产伙伴',
    rating: 4.9,
    contact: '021-88921024 / creatink@jingzao.cn',
    capabilities: ['UV彩印', '激光切割', '亚克力打磨', '热弯折边', '双面覆膜', '加固五金'],
    serviceAreas: ['江浙沪地区', '华东地区', '全国范围'],
    avatar: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=100&auto=format&fit=crop&q=80',
    totalRevenue: 128450.00,
    pendingRevenue: 34210.50,
    activeOrdersCount: 6,
    completedOrdersCount: 88,
    joinDate: '2025-01-10',
    isApproved: true
  });

  for (let i = 2; i <= 100; i++) {
    const nameIndex = i % MERCHANT_NAMES.length;
    const suffix = ` (供应商-${1000 + i})`;
    const name = nameIndex === 0 ? MERCHANT_NAMES[0] + suffix : MERCHANT_NAMES[nameIndex];
    const city = CITIES[i % CITIES.length];
    const r = parseFloat((4.0 + Math.random() * 1.0).toFixed(1));
    const completed = Math.floor(Math.random() * 120) + 10;
    
    list.push({
      id: `m-${i}`,
      name: name,
      logo: '📦',
      level: r >= 4.7 ? '白金级工艺供应商' : '认证级工艺商',
      rating: r,
      contact: `138-${1000 + i}-${2000 + i}`,
      capabilities: CRAFTS_POOL[i % CRAFTS_POOL.length],
      serviceAreas: [`${city}及周边`, '全国发货'],
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?id=${i}&w=100&auto=format&fit=crop&q=80`,
      totalRevenue: Math.floor(Math.random() * 80000) + 10000,
      pendingRevenue: Math.floor(Math.random() * 15000),
      activeOrdersCount: Math.floor(Math.random() * 5),
      completedOrdersCount: completed,
      joinDate: getDateDaysAgo(30 + i),
      isApproved: true
    });
  }
  return list;
};

// 2. Mock 12 Main Buyer Products
export const PRODUCT_CATEGORIES = [
  {
    id: 'p-1',
    name: '亚克力立牌',
    desc: '日本进口设备UV超清印刷，双面高清贴膜保护，激光精细切割无边缘毛刺。',
    priceDesc: '¥5.4 起 / 5cm 单件',
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500&auto=format&fit=crop&q=80',
    crafts: ['单面UV', '双面夹层彩绘', '局部闪粉', '滴胶工艺'],
    sizes: ['5x5cm', '10x10cm', '15x15cm', '20x20cm']
  },
  {
    id: 'p-2',
    name: '炫彩镭射明信片',
    desc: '350g优质白卡纸，双面镭射碎玻璃/幻彩星空效果膜，收藏级显色度。',
    priceDesc: '¥1.2 起 / 10x15cm',
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=500&auto=format&fit=crop&q=80',
    crafts: ['碎玻璃镭射', '彩虹光晕膜', '特种凹凸压纹'],
    sizes: ['9x9cm', '10x15cm', '12x18cm']
  },
  {
    id: 'p-3',
    name: '优质高定帆布袋',
    desc: '12安重磅纯棉纯帆布，纹理紧密，提手加粗双针缝线，可加装拉链和内袋。',
    priceDesc: '¥12.5 起 / 35x40cm',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=500&auto=format&fit=crop&q=80',
    crafts: ['单色网印', '数码热转印', '高精度电脑刺绣'],
    sizes: ['30x35cm', '35x40cm', '40x45cm']
  },
  {
    id: 'p-4',
    name: '特种特纸精美包装',
    desc: '特种黑卡/触感纸覆哑膜，精制天地盖或抽屉式磁吸盒，高密度海绵防撞。',
    priceDesc: '¥8.9 起 / 盒',
    image: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?w=500&auto=format&fit=crop&q=80',
    crafts: ['天地盖烫金', 'UV局部过油', '压痕刀模成型'],
    sizes: ['15x15x5cm', '20x15x8cm', '30x20x10cm']
  },
  {
    id: 'p-5',
    name: '滴胶彩色流沙挂件',
    desc: '进口快干高透水晶滴胶，内部填充炫彩流沙与珠光亮片，多样式金属钥匙挂扣。',
    priceDesc: '¥7.5 起',
    image: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=500&auto=format&fit=crop&q=80',
    crafts: ['彩色细流沙', '珠光星河闪粉', '双层滴胶防漏'],
    sizes: ['6x6cm', '8x8cm']
  },
  {
    id: 'p-6',
    name: '彩色珐琅金属徽章',
    desc: '纯铜加厚压铸成型，高精度人工点漆填色，经烘烤打磨抛光，呈现镜面质感。',
    priceDesc: '¥14.5 起',
    image: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=500&auto=format&fit=crop&q=80',
    crafts: ['烤漆珐琅', '仿珐琅高亮', '拉丝古铜防锈'],
    sizes: ['3x3cm', '4x4cm', '5x5cm']
  },
  {
    id: 'p-7',
    name: '浮雕艺术木质摆件',
    desc: '精选白橡木、黑胡桃等优质木材，CNC雕刻配合多层激光切割重叠，呈现3D浮雕。',
    priceDesc: '¥22.0 起',
    image: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=500&auto=format&fit=crop&q=80',
    crafts: ['激光镂空雕刻', '多层榫卯黏合', '手工打磨桐油防霉'],
    sizes: ['15x10cm', '20x15cm', '30x20cm']
  },
  {
    id: 'p-8',
    name: '高定皮质手账本',
    desc: '意大利变色PU皮质，激光压槽凹凸手感，内部选用100g高密米黄色道林纸。',
    priceDesc: '¥18.5 起',
    image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=500&auto=format&fit=crop&q=80',
    crafts: ['封皮热压凹印', '侧边鎏金边工艺', '精美金属磁吸扣'],
    sizes: ['A6', 'A5', 'B5']
  },
  {
    id: 'p-9',
    name: '潮玩硅胶捏捏乐',
    desc: '食用级高拉力液态硅胶，安全环保无气味，具有极佳的拉伸回弹和柔软触感。',
    priceDesc: '¥6.0 起',
    image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=500&auto=format&fit=crop&q=80',
    crafts: ['食品级环保色浆', '慢回弹记忆发泡', '天鹅绒肤感涂层'],
    sizes: ['7x7cm', '10x10cm']
  },
  {
    id: 'p-10',
    name: '无火香薰石膏摆件',
    desc: '法国进口高密超细石膏，质地温润，配以专属调香精油，慢速挥发扩香更持久。',
    priceDesc: '¥24.8 起',
    image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&auto=format&fit=crop&q=80',
    crafts: ['艺术硅胶倒模', '手工镶钻彩绘', '天然植物香氛精油'],
    sizes: ['直径8cm', '高度12cm']
  },
  {
    id: 'p-11',
    name: '定制艺术毛呢挂毯',
    desc: '加厚聚酯羊毛呢混纺，数码超宽幅热升华直喷，色彩斑斓，耐洗耐脏不褪色。',
    priceDesc: '¥35.0 起',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=500&auto=format&fit=crop&q=80',
    crafts: ['数码超清喷墨', '手工流苏花边', '配装原木悬挂轴'],
    sizes: ['60x90cm', '100x150cm']
  },
  {
    id: 'p-12',
    name: 'PVC软胶发光钥匙扣',
    desc: '微量射出自动滴胶，色彩饱满立体感强，内嵌柔性低功耗LED发光芯片组。',
    priceDesc: '¥4.5 起',
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=500&auto=format&fit=crop&q=80',
    crafts: ['3D立体层叠', '微型感应发光', '环保阻燃PVC'],
    sizes: ['5x7cm', '6x8cm']
  }
];

// Saved Addresses for Buyer "林"
export const initialAddresses: SavedAddress[] = [
  { id: 'addr-1', name: '林逸凡', phone: '18612345678', area: '上海市徐汇区', detail: '漕溪北路398号 汇智大厦 18F 印计创想工作室', isDefault: true },
  { id: 'addr-2', name: '林逸凡', phone: '18612345678', area: '浙江省杭州市', detail: '西湖区 文三路42号 创业工坊 A-302', isDefault: false },
  { id: 'addr-3', name: '林秋敏', phone: '13988776655', area: '广东省深圳市', detail: '南山区 科技园科苑路28号 智研大厦5楼', isDefault: false }
];

// Prepopulated Spend Records for Buyer "林"
export const initialSpendRecords: SpendRecord[] = [
  { id: 'tx-201', date: '2026-07-15 14:22', orderId: 'O-1001', productName: '亚克力半透明立牌x350件', amount: 680, status: '已支付' },
  { id: 'tx-202', date: '2026-07-12 11:05', orderId: 'O-1002', productName: '镭射幻彩明信片x1250张', amount: 920, status: '已结算' },
  { id: 'tx-203', date: '2026-07-08 09:30', orderId: 'O-1005', productName: '高定重磅帆布袋x180件', amount: 760, status: '已完成' },
  { id: 'tx-204', date: '2026-07-01 16:40', orderId: 'O-1008', productName: 'PVC微发光钥匙扣x620件', amount: 634, status: '已完成' },
  { id: 'tx-205', date: '2026-06-28 10:15', orderId: 'O-1011', productName: '皮质特热凹印手账本x135件', amount: 853, status: '已完成' },
  { id: 'tx-206', date: '2026-06-20 15:33', orderId: 'O-1014', productName: '潮玩硅胶捏捏乐x245件', amount: 540, status: '已退款' },
  { id: 'tx-207', date: '2026-06-15 14:02', orderId: 'O-1022', productName: '天地盖艺术烫金包装盒x295个', amount: 705, status: '已结算' },
  { id: 'tx-208', date: '2026-06-02 11:44', orderId: 'O-1031', productName: '多层榫卯木雕摆件x85套', amount: 411, status: '已结算' },
  { id: 'tx-209', date: '2026-05-20 10:00', orderId: 'O-1045', productName: '无火植物扩香石膏摆件x65件', amount: 482, status: '已结算' },
  { id: 'tx-210', date: '2026-05-11 16:20', orderId: 'O-1052', productName: '羊毛呢数码热升华挂毯x28幅', amount: 993, status: '已结算' }
];

// Materials for Blueprint & Mockup options
export const MATERIAL_OPTIONS: Record<string, string[]> = {
  '亚克力类': ['进口3mm高透亚克力', '2mm半透明磨砂亚克力', '3mm炫彩虹光亚克力', '4mm高强度钢化亚克力'],
  '纸质印刷类': ['350g荷兰白卡纸', '400g哑粉触感纸', '300g特种彩虹双面镭射纸', '380g复古瑞典轻涂纸'],
  '布艺周边类': ['12安重磅加粗棉帆布', '14安防泼水加厚斜纹帆布', '10安轻质透气原色棉麻', '220g超细针密天鹅绒'],
  '其它创新类': ['环保无气味肤感硅胶', '纯铜加厚精锻板材', '加拿大进口樱桃原木', '法国香薰专用细白石膏']
};

// Size Options
export const SIZE_OPTIONS: Record<string, string[]> = {
  '亚克力类': ['5cm x 5cm', '8cm x 8cm', '12cm x 12cm', '15cm x 15cm', '20cm x 20cm'],
  '纸质印刷类': ['9cm x 9cm 方卡', '10cm x 15cm 明信片', '14.2cm x 21cm (A5)', '17.6cm x 25cm (B5)'],
  '布艺周边类': ['30cm x 35cm 简易版', '35cm x 40cm 加宽拉链版', '40cm x 45cm 极客超大版'],
  '其它创新类': ['常规单件 (一比一出模)', '礼盒套装 (多件组合)', '大型定制展示尺寸']
};

// 3. Generate 100 Orders
export const generateOrders = (): Order[] => {
  const orders: Order[] = [];
  const sampleOrderPrice = (seed: number) => 50 + ((seed * 73) % 951);

  // Active production Order 1 (上海精造)
  orders.push({
    id: 'O-1001',
    name: '精品动漫亚克力立牌',
    category: '亚克力类',
    image: PRODUCT_CATEGORIES[0].image,
    price: 680,
    customerName: '林逸凡',
    customerAvatar: '林',
    date: getDateDaysAgo(1),
    status: OrderStatus.IN_PRODUCTION,
    material: '进口3mm高透亚克力',
    size: '12cm x 12cm',
    quantity: 350,
    address: '上海市徐汇区 漕溪北路398号 汇智大厦 18F 印计创想工作室',
    phone: '18612345678',
    buyerName: '林逸凡',
    isPremiumAI: true,
    aiMockupUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
    merchantId: 'm-1',
    merchantName: '上海精造',
    distance: 14.5,
    matchPercentage: 98,
    urgent: true,
    components: [
      { name: '亚克力基材板块', qty: 350, unit: '块', price: 8.5 },
      { name: '高透抗刮表层膜', qty: 700, unit: '张', price: 2.2 },
      { name: '加厚多孔防滑底座', qty: 350, unit: '个', price: 4.0 },
      { name: '金属定制钥匙扣链', qty: 350, unit: '件', price: 1.5 },
      { name: '吸塑防尘内胆包装', qty: 350, unit: '套', price: 1.2 }
    ],
    timeline: [
      { status: 'PAY', title: '买家下单并支付', time: getDateDaysAgo(1) + ' 10:24', desc: '订单支付成功，金额 ¥680', active: true },
      { status: 'ALLOCATE', title: '平台智能派单', time: getDateDaysAgo(1) + ' 11:15', desc: '匹配服务商「上海精造」（能力指数 98%）', active: true },
      { status: 'CONFIRM', title: '供应商确认接单', time: getDateDaysAgo(1) + ' 11:30', desc: '接单成功，工艺组确认排程，准备排刀与调墨', active: true },
      { status: 'PRODUCING', title: '车间拉线生产中', time: getDateDaysAgo(1) + ' 13:00', desc: '激光精细裁切中，当前轴温稳定，刀路校准完成', active: true },
      { status: 'SHIPPED', title: '商家确认发货', time: '', desc: '等待物流揽收，SF顺丰速运专线对接', active: false }
    ]
  });

  // Shipped Order 2 (上海精造)
  orders.push({
    id: 'O-1002',
    name: '炫彩镭射画风明信片',
    category: '纸质印刷类',
    image: PRODUCT_CATEGORIES[1].image,
    price: 920,
    customerName: '林逸凡',
    customerAvatar: '林',
    date: getDateDaysAgo(3),
    status: OrderStatus.SHIPPED,
    material: '300g特种彩虹双面镭射纸',
    size: '10cm x 15cm 明信片',
    quantity: 1250,
    address: '上海市徐汇区 漕溪北路398号 汇智大厦 18F 印计创想工作室',
    phone: '18612345678',
    buyerName: '林逸凡',
    merchantId: 'm-1',
    merchantName: '上海精造',
    distance: 14.5,
    matchPercentage: 96,
    trackingNumber: 'SF14029388471',
    proofOfShipment: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&auto=format&fit=crop&q=80',
    timeline: [
      { status: 'PAY', title: '买家下单', time: getDateDaysAgo(3) + ' 14:02', desc: '订单付款成功', active: true },
      { status: 'ALLOCATE', title: '平台派单', time: getDateDaysAgo(3) + ' 14:10', desc: '指派至优质供应商「上海精造」', active: true },
      { status: 'PRODUCING', title: '车间印刷包装完成', time: getDateDaysAgo(2) + ' 16:30', desc: '覆镭射碎玻璃膜完成，质检通过', active: true },
      { status: 'SHIPPED', title: '顺丰专线已寄出', time: getDateDaysAgo(1) + ' 11:00', desc: '运单号：SF14029388471，快递已揽收', active: true }
    ]
  });

  // Completed Order 5 (上海精造)
  orders.push({
    id: 'O-1005',
    name: '高定重磅电脑刺绣帆布袋',
    category: '布艺周边类',
    image: PRODUCT_CATEGORIES[2].image,
    price: 760,
    customerName: '林逸凡',
    customerAvatar: '林',
    date: getDateDaysAgo(12),
    status: OrderStatus.COMPLETED,
    material: '14安防泼水加厚斜纹帆布',
    size: '35cm x 40cm 加宽拉链版',
    quantity: 180,
    address: '上海市徐汇区 漕溪北路398号 汇智大厦 18F 印计创想工作室',
    phone: '18612345678',
    buyerName: '林逸凡',
    merchantId: 'm-1',
    merchantName: '上海精造',
    distance: 14.5,
    matchPercentage: 94,
    trackingNumber: 'SF16024958102',
    proofOfShipment: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=100&auto=format&fit=crop&q=80',
  });

  // Dispute Order 14 (上海精造)
  orders.push({
    id: 'O-1014',
    name: '潮玩硅胶捏捏乐（定制款）',
    category: '其它创新类',
    image: PRODUCT_CATEGORIES[8].image,
    price: 540,
    customerName: '林逸凡',
    customerAvatar: '林',
    date: getDateDaysAgo(16),
    status: OrderStatus.DISPUTED,
    material: '环保无气味肤感硅胶',
    size: '常规单件 (一比一出模)',
    quantity: 245,
    address: '上海市徐汇区 漕溪北路398号 汇智大厦 18F 印计创想工作室',
    phone: '18612345678',
    buyerName: '林逸凡',
    merchantId: 'm-1',
    merchantName: '上海精造',
    distance: 14.5,
    matchPercentage: 90,
    trackingNumber: 'DB89012348501',
    proofOfShipment: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=100&auto=format&fit=crop&q=80',
  });

  // Available Pending Orders for Platform (Order Lobby - first 20 items are available to grab)
  const ITEM_NAMES = [
    { name: '多功能亚克力工艺展示陈列架', cat: '亚克力类', price: 16500.00, qty: 50, craft: '激光切割+热弯折边' },
    { name: '插画级双面彩色夹层钥匙扣', cat: '亚克力类', price: 3200.00, qty: 300, craft: '双面滴胶+高透夹板' },
    { name: '天地盖烫金艺术珍藏礼盒', cat: '纸质印刷类', price: 9200.00, qty: 150, craft: '特种特纸模切+天地盖烫金' },
    { name: '米色无纺内袋手提棉麻袋', cat: '布艺周边类', price: 3150.00, qty: 180, craft: '数码热转印' },
    { name: '烤漆珐琅异形金属纪念徽章', cat: '其它创新类', price: 7800.00, qty: 250, craft: '珐琅点漆+压铸成型' },
    { name: '榫卯立体胡桃木浮雕画框', cat: '其它创新类', price: 14800.00, qty: 80, craft: '多层激光镂空+木质榫卯' },
    { name: '变色PU侧鎏金磁吸手账本', cat: '其它创新类', price: 8200.00, qty: 200, craft: '封皮热压凹印' },
    { name: '流苏艺术热升华彩绘壁画挂毯', cat: '布艺周边类', price: 4200.00, qty: 50, craft: '数码超清直喷' }
  ];

  const CUSTOMERS = [
    { name: '周泽华', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80' },
    { name: '李佳莹', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80' },
    { name: '郑耀威', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80' },
    { name: '陈书婷', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&auto=format&fit=crop&q=80' },
    { name: '黄子涵', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80' }
  ];

  // 16 to 100 random orders
  for (let i = 5; i <= 100; i++) {
    const itemConfig = ITEM_NAMES[i % ITEM_NAMES.length];
    const customer = CUSTOMERS[i % CUSTOMERS.length];
    
    // Distribute statuses realistically
    let status = OrderStatus.PENDING_ALLOCATION;
    let merchantId: string | undefined = undefined;
    let merchantName: string | undefined = undefined;
    let tracking: string | undefined = undefined;
    
    if (i > 30) {
      status = OrderStatus.COMPLETED;
      merchantId = `m-${(i % 15) + 2}`; // supplier-id
      merchantName = MERCHANT_NAMES[(i % 15)];
      tracking = `SF1503${9876 + i}`;
    } else if (i > 20) {
      status = OrderStatus.IN_PRODUCTION;
      merchantId = `m-${(i % 15) + 2}`;
      merchantName = MERCHANT_NAMES[(i % 15)];
    } else if (i > 15) {
      status = OrderStatus.PENDING_PAYMENT;
    }

    const matList = MATERIAL_OPTIONS[itemConfig.cat];
    const material = matList ? matList[i % matList.length] : '环保工艺基材';
    const szList = SIZE_OPTIONS[itemConfig.cat];
    const size = szList ? szList[i % szList.length] : '标准定制规格';

    const qtyMultiplier = 0.4 + ((i * 17) % 31) / 15;
    const quantity = Math.max(10, Math.round(itemConfig.qty * qtyMultiplier));
    const price = sampleOrderPrice(i);

    const pCategory = PRODUCT_CATEGORIES.find(pc => pc.name.includes(itemConfig.cat.slice(0, 3))) || PRODUCT_CATEGORIES[i % PRODUCT_CATEGORIES.length];

    orders.push({
      id: `O-${1000 + i}`,
      name: `${customer.name}定制的${itemConfig.name}`,
      category: itemConfig.cat,
      image: pCategory.image,
      price: price,
      customerName: customer.name,
      customerAvatar: customer.name.slice(0, 1),
      date: getDateDaysAgo(2 + (i % 20)),
      status: status,
      material: material,
      size: size,
      quantity: quantity,
      address: `${CITIES[i % CITIES.length]}市中正大道${100 + i}号 创意产业园`,
      phone: `135${9800 + i}2345`,
      buyerName: customer.name,
      merchantId: merchantId,
      merchantName: merchantName,
      trackingNumber: tracking,
      distance: parseFloat((5.0 + Math.random() * 85).toFixed(1)),
      matchPercentage: Math.floor(75 + Math.random() * 24),
      urgent: i % 7 === 0,
    });
  }

  // Append extra pending orders for non-Yangtze River Delta regions to increase counts to 20-23 on average
  // target pending counts:
  const targetCounts: { [key: string]: number } = {
    '深圳': 21,
    '广州': 22,
    '北京': 20,
    '成都': 23,
    '武汉': 21,
    '东莞': 22
  };

  let extraIndex = 1200;
  Object.entries(targetCounts).forEach(([city, target]) => {
    // Count how many pending orders this city currently has
    const currentPending = orders.filter(o => o.address.includes(city) && (o.status === OrderStatus.PENDING_ALLOCATION || o.status === OrderStatus.PENDING_PAYMENT)).length;
    const needed = target - currentPending;

    for (let k = 0; k < needed; k++) {
      const itemConfig = ITEM_NAMES[extraIndex % ITEM_NAMES.length];
      const customer = CUSTOMERS[extraIndex % CUSTOMERS.length];
      const status = k % 4 === 0 ? OrderStatus.PENDING_PAYMENT : OrderStatus.PENDING_ALLOCATION;

      const matList = MATERIAL_OPTIONS[itemConfig.cat];
      const material = matList ? matList[extraIndex % matList.length] : '环保工艺基材';
      const szList = SIZE_OPTIONS[itemConfig.cat];
      const size = szList ? szList[extraIndex % szList.length] : '标准定制规格';

      const qtyMultiplier = 0.4 + ((extraIndex * 17) % 31) / 15;
      const quantity = Math.max(10, Math.round(itemConfig.qty * qtyMultiplier));
      const price = sampleOrderPrice(extraIndex);

      const pCategory = PRODUCT_CATEGORIES.find(pc => pc.name.includes(itemConfig.cat.slice(0, 3))) || PRODUCT_CATEGORIES[extraIndex % PRODUCT_CATEGORIES.length];

      orders.push({
        id: `O-${extraIndex}`,
        name: `${customer.name}定制的${itemConfig.name}`,
        category: itemConfig.cat,
        image: pCategory.image,
        price: price,
        customerName: customer.name,
        customerAvatar: customer.name.slice(0, 1),
        date: getDateDaysAgo(2 + (extraIndex % 20)),
        status: status,
        material: material,
        size: size,
        quantity: quantity,
        address: `${city}市高新技术产业园区${100 + k}号`,
        phone: `138${9900 + extraIndex % 100}5432`,
        buyerName: customer.name,
        distance: parseFloat((5.0 + Math.random() * 85).toFixed(1)),
        matchPercentage: Math.floor(75 + Math.random() * 24),
        urgent: extraIndex % 5 === 0,
      });

      extraIndex++;
    }
  });

  return orders;
};

// 4. Preloaded 50+ Transactions
export const generateTransactions = (orders: Order[]): Transaction[] => {
  const transactions: Transaction[] = [];

  // Pay transactions for active completed orders
  orders.forEach((ord, index) => {
    if (index < 60) {
      const comm = parseFloat((ord.price * 0.08).toFixed(2)); // 8% commission
      const settleAmt = parseFloat((ord.price - comm).toFixed(2));
      
      transactions.push({
        id: `TX-${2000 + index}`,
        timestamp: ord.date,
        orderId: ord.id,
        orderName: ord.name,
        amount: ord.price,
        commission: comm,
        merchantPayout: settleAmt,
        type: 'ORDER_PAY',
        status: 'SUCCESS',
        user: ord.customerName
      });

      if (ord.status === OrderStatus.COMPLETED || ord.status === OrderStatus.SHIPPED) {
        transactions.push({
          id: `TX-SET-${2000 + index}`,
          timestamp: getDateDaysAgo(parseInt(ord.date.slice(-2)) || 2),
          orderId: ord.id,
          orderName: ord.name,
          amount: ord.price,
          commission: comm,
          merchantPayout: settleAmt,
          type: 'MERCHANT_SETTLE',
          status: 'SUCCESS',
          user: ord.merchantName || '未知商家'
        });
      }
    }
  });

  // Ensure it has at least 50 entries
  while (transactions.length < 60) {
    const i = transactions.length;
    transactions.push({
      id: `TX-${3000 + i}`,
      timestamp: getDateDaysAgo(15 + (i % 20)) + ' 10:15',
      orderId: `O-10${20 + i}`,
      orderName: `历史常规工艺款-${200 + i}件`,
      amount: 50 + ((i * 73) % 951),
      commission: parseFloat(((50 + ((i * 73) % 951)) * 0.08).toFixed(2)),
      merchantPayout: parseFloat(((50 + ((i * 73) % 951)) * 0.92).toFixed(2)),
      type: 'ORDER_PAY',
      status: 'SUCCESS',
      user: '李佳莹'
    });
  }

  return transactions;
};

// 5. Preloaded 10 Disputes
export const generateDisputes = (): Dispute[] => [
  {
    id: 'D-301',
    orderId: 'O-1014',
    buyerName: '林逸凡',
    merchantName: '上海精造',
    type: 'QUALITY_ISSUE',
    description: '亚克力周边边缘有一处划痕，且底座插槽有一点点松，容易晃动晃出来，希望重新生产或者退回部分损坏立牌的金额。',
    status: 'PENDING_AUDIT',
    date: getDateDaysAgo(2)
  },
  {
    id: 'D-302',
    orderId: 'O-1025',
    buyerName: '黄子涵',
    merchantName: '广州泛影高精印刷',
    type: 'DELAY_DELIVERY',
    description: '商家已经延期了4天还没有提供物流，影响了我的漫展销售计划，希望能全额退款或者平台进行介入重罚。',
    status: 'PARTIAL_REFUNDED',
    actionTaken: '平台协调退回延期违约金30%并优先督促德邦寄出。',
    date: getDateDaysAgo(4)
  },
  {
    id: 'D-303',
    orderId: 'O-1036',
    buyerName: '李佳莹',
    merchantName: '深圳致美亚克力',
    type: 'WRONG_MATERIAL',
    description: '定制的磨砂彩虹底座，寄过来全部变成了全透板底座，不符合设计合同上的要求。',
    status: 'FULLY_REFUNDED',
    actionTaken: '全额退款完成，货品由供应商自行回收或销毁。',
    date: getDateDaysAgo(8)
  },
  {
    id: 'D-304',
    orderId: 'O-1042',
    buyerName: '周泽华',
    merchantName: '北京华章特纸',
    type: 'QUALITY_ISSUE',
    description: '部分印刷色差严重偏红，Cmyk调色不准确。',
    status: 'REJECTED',
    actionTaken: '驳回：经比对纸张质检色谱，在国家3%色差允许范围内。',
    date: getDateDaysAgo(10)
  },
  {
    id: 'D-305',
    orderId: 'O-1051',
    buyerName: '陈书婷',
    merchantName: '成都锦瑞工艺社',
    type: 'QUALITY_ISSUE',
    description: '多层木板拼接处有胶水外溢，外观十分粗糙。',
    status: 'PENDING_AUDIT',
    date: getDateDaysAgo(1)
  }
];

// 6. Preloaded Users for User Management
export const initialUsers: User[] = [
  { id: 'u-1', name: '林逸凡', role: 'BUYER', email: 'lin.yifan@creatink.cn', status: 'ACTIVE', avatar: '林', joinDate: '2025-01-20' },
  { id: 'u-2', name: '上海精造', role: 'MERCHANT', email: 'creatink@jingzao.cn', status: 'ACTIVE', avatar: '✨', joinDate: '2025-01-10', certificateName: '高精度数码雕刻机安全生产认证.pdf' },
  { id: 'u-3', name: '深圳致美亚克力', role: 'MERCHANT', email: 'sz_zhimei@163.com', status: 'ACTIVE', avatar: '📦', joinDate: '2025-02-15', certificateName: '特种塑料加工环保排放资质.jpg' },
  { id: 'u-4', name: '平台首席审核官', role: 'ADMIN', email: 'admin@creatinkos.com', status: 'ACTIVE', avatar: '🛡️', joinDate: '2025-01-01' },
  { id: 'u-5', name: '广州泛影高精印刷', role: 'MERCHANT', email: 'gz_fanying@outlook.com', status: 'ACTIVE', avatar: '📦', joinDate: '2025-03-02', certificateName: '日本小森重型四色印刷机执照.png' },
  { id: 'u-6', name: '黄子涵', role: 'BUYER', email: 'huang.zihan@qq.com', status: 'ACTIVE', avatar: '黄', joinDate: '2025-04-12' },
  { id: 'u-7', name: '李佳莹', role: 'BUYER', email: 'li.jiaying@gmail.com', status: 'ACTIVE', avatar: '李', joinDate: '2025-04-18' },
  { id: 'u-8', name: '温州龙港包装', role: 'MERCHANT', email: 'lg_package@wenzhou.cn', status: 'PENDING', avatar: '📦', joinDate: '2026-07-18', certificateName: '工业制品防尘密封专利.pdf' },
  { id: 'u-9', name: '西安非凡纸艺', role: 'MERCHANT', email: 'xa_feifan@126.com', status: 'PENDING', avatar: '📦', joinDate: '2026-07-19', certificateName: '非遗雕刻版画授权证明.jpg' },
  { id: 'u-10', name: '郑耀威', role: 'BUYER', email: 'zheng_yw@tech.com', status: 'ACTIVE', avatar: '郑', joinDate: '2025-05-30' }
];
