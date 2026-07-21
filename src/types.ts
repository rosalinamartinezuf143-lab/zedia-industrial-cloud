export enum OrderStatus {
  PENDING_PAYMENT = 'PENDING_PAYMENT', // 待付款
  PENDING_ALLOCATION = 'PENDING_ALLOCATION', // 待分配
  IN_PRODUCTION = 'IN_PRODUCTION', // 生产中
  SHIPPED = 'SHIPPED', // 已发货
  COMPLETED = 'COMPLETED', // 已完成
  DISPUTED = 'DISPUTED', // 售后中
  REFUNDED = 'REFUNDED' // 已退款
}

export interface Order {
  id: string;
  name: string;
  category: string;
  image: string;
  price: number;
  customerName: string;
  customerAvatar: string;
  date: string;
  status: OrderStatus;
  material: string;
  size: string;
  quantity: number;
  address: string;
  phone: string;
  buyerName: string;
  designFile?: string; // Data URL or filename
  blueprintUrl?: string;
  aiMockupUrl?: string;
  isPremiumAI?: boolean;
  merchantId?: string;
  merchantName?: string;
  trackingNumber?: string;
  proofOfShipment?: string;
  carrier?: string;
  delayDays?: number;
  urgent?: boolean;
  distance?: number; // km
  matchPercentage?: number;
  components?: { name: string; qty: number; unit: string; price: number }[];
  timeline?: { status: string; title: string; time: string; desc: string; active: boolean }[];
}

export const CARRIER_OPTIONS = [
  { key: 'SF', label: '顺丰速运' },
  { key: 'DB', label: '德邦快递' },
  { key: 'EMS', label: '邮政EMS大件' },
  { key: 'SFTC', label: '顺丰同城' },
  { key: 'SS', label: '闪送' },
  { key: 'UU', label: 'UU跑腿' },
  { key: 'TBSG', label: '淘宝闪购' },
  { key: 'MTPT', label: '美团跑腿' },
  { key: 'FNJP', label: '蜂鸟即配' }
];

export const getCarrierLabel = (key: string): string => {
  const match = CARRIER_OPTIONS.find(c => c.key === key);
  return match ? match.label : key;
};

export interface Merchant {
  id: string;
  name: string;
  logo: string;
  level: string;
  rating: number;
  contact: string;
  capabilities: string[];
  serviceAreas: string[];
  avatar: string;
  totalRevenue: number;
  pendingRevenue: number;
  activeOrdersCount: number;
  completedOrdersCount: number;
  joinDate: string;
  isApproved: boolean;
}

export interface Transaction {
  id: string;
  timestamp: string;
  orderId: string;
  orderName: string;
  amount: number;
  commission: number; // 平台抽佣
  merchantPayout: number; // 商家应得
  type: 'ORDER_PAY' | 'MERCHANT_SETTLE' | 'REFUND_BUYER' | 'WITHDRAWAL';
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
  user: string;
}

export interface Dispute {
  id: string;
  orderId: string;
  buyerName: string;
  merchantName: string;
  type: 'QUALITY_ISSUE' | 'DELAY_DELIVERY' | 'WRONG_MATERIAL' | 'OTHER';
  description: string;
  photo?: string;
  status: 'PENDING_AUDIT' | 'PARTIAL_REFUNDED' | 'FULLY_REFUNDED' | 'REJECTED';
  actionTaken?: string;
  date: string;
}

export interface User {
  id: string;
  name: string;
  role: 'BUYER' | 'MERCHANT' | 'ADMIN';
  email: string;
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED';
  avatar: string;
  certificateName?: string;
  certificateImg?: string;
  joinDate: string;
}

export interface SavedAddress {
  id: string;
  name: string;
  phone: string;
  area: string;
  detail: string;
  isDefault: boolean;
}

export interface SpendRecord {
  id: string;
  date: string;
  orderId: string;
  productName: string;
  amount: number;
  status: string;
}
