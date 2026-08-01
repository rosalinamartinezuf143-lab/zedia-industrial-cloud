import { useState, useEffect } from 'react';
import { Order, OrderStatus, Merchant, Transaction, Dispute, User, SavedAddress, SpendRecord, getCarrierLabel } from './types';
import { 
  generateMerchants, generateOrders, generateTransactions, generateDisputes, 
  initialUsers, initialAddresses, initialSpendRecords 
} from './data/mockData';
import { SystemSwitcher } from './components/SystemSwitcher';
import { BuyerApp } from './components/BuyerApp';
import { MerchantApp } from './components/MerchantApp';
import { AdminApp } from './components/AdminApp';

export default function App() {
  const [currentSystem, setCurrentSystem] = useState<'BUYER' | 'MERCHANT' | 'ADMIN'>('BUYER');

  // Master Reactive Database State
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [spendRecords, setSpendRecords] = useState<SpendRecord[]>([]);

  // Initialize the entire platform database at load time
  useEffect(() => {
    const loadedMerchants = generateMerchants();
    const loadedOrders = generateOrders();
    const loadedTransactions = generateTransactions(loadedOrders);
    const loadedDisputes = generateDisputes();
    
    setMerchants(loadedMerchants);
    setOrders(loadedOrders);
    setTransactions(loadedTransactions);
    setDisputes(loadedDisputes);
    setUsers(initialUsers);
    setAddresses(initialAddresses);
    setSpendRecords(initialSpendRecords);
  }, []);

  // --- BUYER ACTIONS ---
  
  const handleCreateOrder = (newOrder: Order) => {
    // Keep every order in the preview marketplace within the requested ¥50–¥1,000 range.
    const priceSeed = Array.from(newOrder.id).reduce((total, character) => total + character.charCodeAt(0), 0);
    const normalizedOrder = { ...newOrder, price: 50 + (priceSeed % 951) };

    // Append to orders
    setOrders(prev => [normalizedOrder, ...prev]);

    // Create a matching spend ledger record for the buyer
    const newRecord: SpendRecord = {
      id: `tx-new-${Date.now().toString().slice(-4)}`,
      date: normalizedOrder.date,
      orderId: normalizedOrder.id,
      productName: normalizedOrder.name,
      amount: normalizedOrder.price,
      status: '待付款'
    };
    setSpendRecords(prev => [newRecord, ...prev]);

    // Create pending payment transaction in financials
    const newTx: Transaction = {
      id: `TX-${Date.now().toString().slice(-4)}`,
      timestamp: normalizedOrder.date,
      orderId: normalizedOrder.id,
      orderName: normalizedOrder.name,
      amount: normalizedOrder.price,
      commission: parseFloat((normalizedOrder.price * 0.08).toFixed(2)),
      merchantPayout: parseFloat((normalizedOrder.price * 0.92).toFixed(2)),
      type: 'ORDER_PAY',
      status: 'PENDING',
      user: '林逸凡'
    };
    setTransactions(prev => [newTx, ...prev]);
  };

  const handlePayOrder = (orderId: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          status: OrderStatus.PENDING_ALLOCATION,
          timeline: [
            { status: 'PAY', title: '买家下单并支付', time: new Date().toISOString().slice(0, 16).replace('T', ' '), desc: '订单付款成功，等待平台指派车间', active: true },
            { status: 'ALLOCATE', title: '平台智能派单', time: '', desc: '匹配最优工艺指数设备中', active: false },
            { status: 'CONFIRM', title: '供应商接单确认', time: '', desc: '等待确认排刀排程', active: false },
            { status: 'PRODUCING', title: '车间拉线生产中', time: '', desc: '待激光调教', active: false }
          ]
        };
      }
      return o;
    }));

    // Update buyer spending record state
    setSpendRecords(prev => prev.map(r => {
      if (r.orderId === orderId) {
        return { ...r, status: '已支付' };
      }
      return r;
    }));

    // Update transaction to Success
    setTransactions(prev => prev.map(t => {
      if (t.orderId === orderId) {
        return { ...t, status: 'SUCCESS' };
      }
      return t;
    }));
  };

  const handleAddAddress = (newAddr: SavedAddress) => {
    setAddresses(prev => [...prev, newAddr]);
  };

  const handleDeleteAddress = (id: string) => {
    setAddresses(prev => prev.filter(a => a.id !== id));
  };

  const handleUpdateAddress = (updatedAddr: SavedAddress) => {
    setAddresses(prev => prev.map(a => a.id === updatedAddr.id ? updatedAddr : a));
  };

  const handleAddDispute = (orderId: string, type: string, desc: string) => {
    const order = orders.find(o => o.id === orderId);
    const newDispute: Dispute = {
      id: `D-${Math.floor(Math.random() * 900) + 100}`,
      orderId: orderId,
      buyerName: '林逸凡',
      merchantName: order?.merchantName || '上海精造',
      type: type as any,
      description: desc,
      status: 'PENDING_AUDIT',
      date: new Date().toISOString().slice(0, 10)
    };

    setDisputes(prev => [newDispute, ...prev]);

    // Force order status to DISPUTED
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { ...o, status: OrderStatus.DISPUTED };
      }
      return o;
    }));
  };

  // --- SUPPLIER (SHANGHAI JINGZAO) ACTIONS ---

  const handleAcceptOrder = (orderId: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
        return {
          ...o,
          status: OrderStatus.IN_PRODUCTION,
          merchantId: 'm-1',
          merchantName: '上海精造',
          timeline: [
            { status: 'PAY', title: '买家下单并支付', time: o.date, desc: '货款已由网商银行成功托管保障', active: true },
            { status: 'ALLOCATE', title: '供应商揽件确认', time: now, desc: '「上海精造」工艺组确认承接，激光切机排刀启动', active: true },
            { status: 'PRODUCING', title: '车间在产运行', time: now + ' (实时)', desc: '当前激光管温度38.4C稳定，进行双面覆高抗刮保护膜', active: true },
            { status: 'SHIPPED', title: 'SF速运配送', time: '', desc: '质检装箱后交由顺丰揽件', active: false }
          ]
        };
      }
      return o;
    }));

    // Update active order counts for Shanghai Jingzao
    setMerchants(prev => prev.map(m => {
      if (m.id === 'm-1') {
        return {
          ...m,
          activeOrdersCount: m.activeOrdersCount + 1
        };
      }
      return m;
    }));
  };

  const handleProduceOrder = (orderId: string) => {
    // Simply updates in production info (preparing timeline updates)
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          timeline: o.timeline?.map((tl, i) => {
            if (i === 2) return { ...tl, title: '车间印刷加工完成', desc: '激光精细模切及高透边缘打磨抛光完成，质检通过。' };
            return tl;
          })
        };
      }
      return o;
    }));
  };

  const handleShipOrder = (orderId: string, carrier: string, trackingNum: string, proof: string) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        const carrierName = getCarrierLabel(carrier);
        return {
          ...o,
          status: OrderStatus.SHIPPED,
          trackingNumber: trackingNum,
          proofOfShipment: proof,
          carrier: carrier,
          timeline: [
            ...(o.timeline || []),
            { status: 'SHIPPED', title: `${carrierName}专线已揽件`, time: now, desc: `快递承运单号: ${trackingNum}，已由「${carrierName}」专车揽件，正极速发往目的地`, active: true }
          ]
        };
      }
      return o;
    }));

    // Decrement active orders, increment completed orders for Shanghai Jingzao
    setMerchants(prev => prev.map(m => {
      if (m.id === 'm-1') {
        return {
          ...m,
          activeOrdersCount: Math.max(0, m.activeOrdersCount - 1),
          completedOrdersCount: m.completedOrdersCount + 1,
          totalRevenue: m.totalRevenue + (orders.find(o=>o.id === orderId)?.price || 0) * 0.92 // minus 8% commission
        };
      }
      return m;
    }));
  };

  const handleSaveStoreSettings = (merchantId: string, capabilities: string[], serviceAreas: string[]) => {
    setMerchants(prev => prev.map(m => {
      if (m.id === merchantId) {
        return {
          ...m,
          capabilities: capabilities,
          serviceAreas: serviceAreas
        };
      }
      return m;
    }));
  };

  // --- ADMIN PORTAL ACTIONS ---

  const handleApproveMerchant = (merchantId: string) => {
    // Approve applicant in merchants list
    setMerchants(prev => prev.map(m => {
      if (m.id === merchantId) {
        return { ...m, isApproved: true };
      }
      return m;
    }));

    // Activate in users list
    setUsers(prev => prev.map(u => {
      if (u.id === merchantId) {
        return { ...u, status: 'ACTIVE' };
      }
      return u;
    }));
  };

  const handleAllocateOrder = (orderId: string, merchantId: string) => {
    const merchant = merchants.find(m => m.id === merchantId);
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');

    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          status: OrderStatus.IN_PRODUCTION,
          merchantId: merchantId,
          merchantName: merchant?.name || '上海精造',
          timeline: [
            { status: 'PAY', title: '买家下单并支付', time: o.date, desc: '货款支付成功，进入托管共管户口', active: true },
            { status: 'ALLOCATE', title: '平台强制分配', time: now, desc: `管理员核准指派至供应商「${merchant?.name}」`, active: true },
            { status: 'PRODUCING', title: '车间在产排刀中', time: now + ' (运行)', desc: '生产线刀路规划中，正在准备原料', active: true },
            { status: 'SHIPPED', title: '成品封箱质检', time: '', desc: '待顺丰物流揽收', active: false }
          ]
        };
      }
      return o;
    }));

    // Update merchant order counters
    setMerchants(prev => prev.map(m => {
      if (m.id === merchantId) {
        return {
          ...m,
          activeOrdersCount: m.activeOrdersCount + 1
        };
      }
      return m;
    }));
  };

  const handleSmartAllocateAll = () => {
    const unallocated = orders.filter(o => o.status === OrderStatus.PENDING_ALLOCATION);
    
    // Auto-allocate unallocated orders to best fit suppliers
    unallocated.forEach(ord => {
      // Find a merchant (even random ones) based on order category capability
      let matchedMerchant = merchants[0];
      if (ord.category === '纸质印刷类') {
        matchedMerchant = merchants.find(m => m.capabilities.includes('高精') || m.id === 'm-5') || merchants[1];
      } else if (ord.category === '布艺周边类') {
        matchedMerchant = merchants.find(m => m.capabilities.includes('重磅') || m.id === 'm-6') || merchants[2];
      } else if (ord.category === '其它创新类') {
        matchedMerchant = merchants.find(m => m.capabilities.includes('金属') || m.id === 'm-10') || merchants[3];
      } else {
        matchedMerchant = merchants.find(m => m.id === 'm-1') || merchants[0]; // Shanghai Jingzao
      }

      handleAllocateOrder(ord.id, matchedMerchant.id);
    });
  };

  const handleAdjudicateDispute = (disputeId: string, action: 'FULL_REFUND' | 'PARTIAL_REFUND' | 'REJECT', notes: string) => {
    // 1. Update dispute status
    setDisputes(prev => prev.map(d => {
      if (d.id === disputeId) {
        return {
          ...d,
          status: action === 'FULL_REFUND' ? 'FULLY_REFUNDED' : action === 'PARTIAL_REFUND' ? 'PARTIAL_REFUNDED' : 'REJECTED',
          actionTaken: `平台官方仲裁结果：${notes}`
        };
      }
      return d;
    }));

    // 2. Fetch original order
    const disp = disputes.find(d => d.id === disputeId);
    if (!disp) return;

    const ord = orders.find(o => o.id === disp.orderId);
    if (!ord) return;

    // 3. Update original order status and timelines
    setOrders(prev => prev.map(o => {
      if (o.id === disp.orderId) {
        return {
          ...o,
          status: action === 'REJECT' ? OrderStatus.COMPLETED : OrderStatus.REFUNDED,
          timeline: [
            ...(o.timeline || []),
            { status: 'DISPUTE_END', title: '平台仲裁判决执行', time: new Date().toISOString().slice(0, 16).replace('T', ' '), desc: `官方判决: ${notes}`, active: true }
          ]
        };
      }
      return o;
    }));

    // 4. Register a refund ledger record in transactions
    if (action === 'FULL_REFUND' || action === 'PARTIAL_REFUND') {
      const refundAmt = action === 'FULL_REFUND' ? ord.price : parseFloat((ord.price * 0.5).toFixed(2));
      const refundTx: Transaction = {
        id: `TX-REF-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        orderId: ord.id,
        orderName: `[售后退款] ${ord.name}`,
        amount: refundAmt,
        commission: 0,
        merchantPayout: -refundAmt,
        type: 'REFUND_BUYER',
        status: 'SUCCESS',
        user: '林逸凡'
      };
      setTransactions(prev => [refundTx, ...prev]);

      // Refund on spending records
      setSpendRecords(prev => prev.map(r => {
        if (r.orderId === ord.id) {
          return { ...r, status: '已退款' };
        }
        return r;
      }));
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* 3-Role Switching Control Panel Topbar */}
      <SystemSwitcher 
        currentSystem={currentSystem} 
        onChangeSystem={setCurrentSystem}
        buyerName="林逸凡"
        merchantName="上海精造"
      />

      {/* RENDER ACTIVE SYSTEM PANEL */}
      {currentSystem === 'BUYER' && (
        <BuyerApp 
          orders={orders} 
          onCreateOrder={handleCreateOrder}
          savedAddresses={addresses}
          spendRecords={spendRecords}
          onAddAddress={handleAddAddress}
          onDeleteAddress={handleDeleteAddress}
          onUpdateAddress={handleUpdateAddress}
          onAddDispute={handleAddDispute}
          onPayOrder={handlePayOrder}
        />
      )}

      {currentSystem === 'MERCHANT' && (
        <MerchantApp 
          orders={orders}
          merchants={merchants}
          transactions={transactions}
          onAcceptOrder={handleAcceptOrder}
          onProduceOrder={handleProduceOrder}
          onShipOrder={handleShipOrder}
          onSaveStoreSettings={handleSaveStoreSettings}
        />
      )}

      {currentSystem === 'ADMIN' && (
        <AdminApp 
          orders={orders}
          merchants={merchants}
          transactions={transactions}
          disputes={disputes}
          users={users}
          onApproveMerchant={handleApproveMerchant}
          onAllocateOrder={handleAllocateOrder}
          onSmartAllocateAll={handleSmartAllocateAll}
          onAdjudicateDispute={handleAdjudicateDispute}
        />
      )}
    </div>
  );
}
