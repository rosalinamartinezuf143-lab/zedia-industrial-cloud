import React, { useState, useEffect } from 'react';
import { 
  Inbox, Cpu, Truck, DollarSign, Settings, Search, CheckCircle, Flame, 
  AlertTriangle, Play, Pause, Upload, Check, RefreshCw, BarChart2, Shield, 
  Wrench, ExternalLink, MessageSquare, Award, Clock, ArrowRight, Package
} from 'lucide-react';
import { Order, OrderStatus, Merchant, Transaction, CARRIER_OPTIONS, getCarrierLabel } from '../types';
import { ChinaMap } from './ChinaMap';

interface MerchantAppProps {
  orders: Order[];
  merchants: Merchant[];
  transactions: Transaction[];
  onAcceptOrder: (orderId: string) => void;
  onProduceOrder: (orderId: string) => void;
  onShipOrder: (orderId: string, carrier: string, trackingNum: string, proof: string) => void;
  onSaveStoreSettings: (merchantId: string, capabilities: string[], serviceAreas: string[]) => void;
}

export const MerchantApp: React.FC<MerchantAppProps> = ({
  orders,
  merchants,
  transactions,
  onAcceptOrder,
  onProduceOrder,
  onShipOrder,
  onSaveStoreSettings
}) => {
  const [activeTab, setActiveTab] = useState<'lobby' | 'workbench' | 'dispatch' | 'revenue' | 'settings'>('lobby');
  const [revenueYear, setRevenueYear] = useState<'2026' | '2025' | 'COMPARE'>('COMPARE');
  
  //上海精造 config
  const shJingzao = merchants.find(m => m.id === 'm-1') || merchants[0];
  
  // Search and Filter states for Lobby
  const [lobbySearch, setLobbySearch] = useState('');
  const [lobbyCategoryFilter, setLobbyCategoryFilter] = useState<'ALL' | '亚克力类' | '纸质印刷类' | '布艺周边类' | '其它创新类'>('ALL');
  const [lobbyCityFilter, setLobbyCityFilter] = useState<string>('ALL');
  
  // Interactive workbench state (active order being produced)
  const [activeWorkbenchOrderId, setActiveWorkbenchOrderId] = useState<string>('O-1001');
  const [workbenchOrder, setWorkbenchOrder] = useState<Order | null>(null);
  
  // Simulated hardware stats ticking
  const [hardwareStats, setHardwareStats] = useState({
    axisLoad: 42,
    laserTemp: 38.4,
    powerPercent: 85,
    gasPressure: 0.45
  });

  // Dispatch fields
  const [shippingCarrier, setShippingCarrier] = useState('SF');
  const [shippingTracking, setShippingTracking] = useState('');
  const [shippingProof, setShippingProof] = useState('');
  const [selectedDispatchOrderId, setSelectedDispatchOrderId] = useState<string>('');

  // Store setting capabilities & service areas checkboxes
  const [settingsCrafts, setSettingsCrafts] = useState<string[]>(shJingzao.capabilities);
  const [settingsAreas, setSettingsAreas] = useState<string[]>(shJingzao.serviceAreas);
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  // Synchronize workbench order
  useEffect(() => {
    const matched = orders.find(o => o.id === activeWorkbenchOrderId && o.merchantId === 'm-1');
    if (matched) {
      setWorkbenchOrder(matched);
    } else {
      // Find any first order in production for Shanghai Jingzao
      const firstInProd = orders.find(o => o.status === OrderStatus.IN_PRODUCTION && o.merchantId === 'm-1');
      if (firstInProd) {
        setWorkbenchOrder(firstInProd);
        setActiveWorkbenchOrderId(firstInProd.id);
      } else {
        setWorkbenchOrder(null);
      }
    }
  }, [orders, activeWorkbenchOrderId]);

  // Hardware monitor simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setHardwareStats(prev => ({
        axisLoad: Math.floor(38 + Math.random() * 8),
        laserTemp: parseFloat((37.2 + Math.random() * 2.4).toFixed(1)),
        powerPercent: prev.powerPercent,
        gasPressure: parseFloat((0.42 + Math.random() * 0.06).toFixed(2))
      }));
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const handleClaimOrder = (orderId: string) => {
    onAcceptOrder(orderId);
    setActiveWorkbenchOrderId(orderId);
    setActiveTab('workbench');
  };

  const handleCompleteProduction = (orderId: string) => {
    onProduceOrder(orderId);
    setSelectedDispatchOrderId(orderId);
    setShippingTracking(`SF${Math.floor(10000000000 + Math.random() * 90000000000)}`);
    setActiveTab('dispatch');
  };

  const handleShipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingTracking.trim()) return;

    const matchedOrd = orders.find(o => o.id === selectedDispatchOrderId);
    const mockBoxPhoto = matchedOrd?.image || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&auto=format&fit=crop&q=80';

    onShipOrder(selectedDispatchOrderId, shippingCarrier, shippingTracking, mockBoxPhoto);
    alert(`发货成功！物流单号已上传并向客户「${matchedOrd?.customerName}」实时同步。`);
    
    // Clear state
    setShippingTracking('');
    setSelectedDispatchOrderId('');
  };

  const handleSaveStore = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveStoreSettings('m-1', settingsCrafts, settingsAreas);
    setSettingsSuccess(true);
    setTimeout(() => setSettingsSuccess(false), 2000);
  };

  // 1. Available Orders for Lobby (PENDING_ALLOCATION)
  const mapAvailableOrders = orders.filter(o => {
    return o.status === OrderStatus.PENDING_ALLOCATION || o.status === OrderStatus.PENDING_PAYMENT;
  });

  const availableLobbyOrders = orders.filter(o => {
    const matchesStatus = o.status === OrderStatus.PENDING_ALLOCATION || o.status === OrderStatus.PENDING_PAYMENT;
    const matchesCategory = lobbyCategoryFilter === 'ALL' || o.category === lobbyCategoryFilter;
    const matchesSearch = o.name.toLowerCase().includes(lobbySearch.toLowerCase()) || o.id.toLowerCase().includes(lobbySearch.toLowerCase());
    const matchesCity = lobbyCityFilter === 'ALL' || o.address.includes(lobbyCityFilter);
    return matchesStatus && matchesCategory && matchesSearch && matchesCity;
  });

  // 2. Active producing orders for Shanghai Jingzao
  const producingOrders = orders.filter(o => o.status === OrderStatus.IN_PRODUCTION && o.merchantId === 'm-1');

  // 3. Shipped / Pending Shipped orders for Shanghai Jingzao
  const ordersPendingDispatch = orders.filter(o => o.status === OrderStatus.IN_PRODUCTION && o.merchantId === 'm-1'); // Can ship any in production
  const ordersAlreadyShipped = orders.filter(o => o.status === OrderStatus.SHIPPED && o.merchantId === 'm-1');

  // 4. Financial Records for Shanghai Jingzao
  const shJingzaoTransactions = transactions.filter(t => t.user === '上海精造' || t.orderName.includes('精品动漫') || t.orderId === 'O-1001' || t.orderId === 'O-1002');

  return (
    <div className="min-h-screen bg-slate-100 text-gray-800 pb-20">
      {/* Merchant Secondary Nav */}
      <div className="bg-white border-b border-gray-150 shadow-sm sticky top-16 z-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:justify-between sm:items-center py-2 sm:py-0">
          
          {/* Header Store Status */}
          <div className="flex items-center space-x-3 py-2 sm:py-3.5">
            <span className="text-2xl">🏭</span>
            <div className="text-left">
              <h3 className="text-sm font-black text-gray-900 flex items-center gap-1.5">
                <span>{shJingzao.name}</span>
                <span className="bg-violet-100 text-violet-700 text-[9px] px-1.5 py-0.5 rounded-full font-black uppercase">
                  {shJingzao.level}
                </span>
              </h3>
              <p className="text-[10px] text-gray-400 font-bold">
                车间排机就绪: 3D雕刻拉线-01、双面UV过油炉-04 • 生产评分 4.9
              </p>
            </div>
          </div>

          <div className="flex space-x-4 text-xs font-bold text-gray-500">
            <button
              id="merchant-tab-lobby"
              onClick={() => setActiveTab('lobby')}
              className={`hover:text-violet-600 pb-3 transition-colors flex items-center space-x-1.5 ${activeTab === 'lobby' ? 'text-violet-600 border-b-2 border-violet-600 font-extrabold' : ''}`}
            >
              <Inbox className="h-4 w-4" />
              <span>接单大厅 ({availableLobbyOrders.length}+)</span>
            </button>
            <button
              id="merchant-tab-workbench"
              onClick={() => setActiveTab('workbench')}
              className={`hover:text-violet-600 pb-3 transition-colors flex items-center space-x-1.5 ${activeTab === 'workbench' ? 'text-violet-600 border-b-2 border-violet-600 font-extrabold' : ''}`}
            >
              <Cpu className="h-4 w-4" />
              <span>生产工作台 ({producingOrders.length})</span>
            </button>
            <button
              id="merchant-tab-dispatch"
              onClick={() => setActiveTab('dispatch')}
              className={`hover:text-violet-600 pb-3 transition-colors flex items-center space-x-1.5 ${activeTab === 'dispatch' ? 'text-violet-600 border-b-2 border-violet-600 font-extrabold' : ''}`}
            >
              <Truck className="h-4 w-4" />
              <span>待发货管理 ({ordersPendingDispatch.length})</span>
            </button>
            <button
              id="merchant-tab-revenue"
              onClick={() => setActiveTab('revenue')}
              className={`hover:text-violet-600 pb-3 transition-colors flex items-center space-x-1.5 ${activeTab === 'revenue' ? 'text-violet-600 border-b-2 border-violet-600 font-extrabold' : ''}`}
            >
              <DollarSign className="h-4 w-4" />
              <span>收益中心</span>
            </button>
            <button
              id="merchant-tab-settings"
              onClick={() => setActiveTab('settings')}
              className={`hover:text-violet-600 pb-3 transition-colors flex items-center space-x-1.5 ${activeTab === 'settings' ? 'text-violet-600 border-b-2 border-violet-600 font-extrabold' : ''}`}
            >
              <Settings className="h-4 w-4" />
              <span>店铺设置</span>
            </button>
          </div>

        </div>
      </div>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        
        {/* TAB 1: ORDER LOBBY */}
        {activeTab === 'lobby' && (
          <div className="space-y-6 animate-fade-in">
            {/* Filter and search lobby toolbar */}
            <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="relative w-full md:max-w-sm">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索客户定制需求、材料、订单号..."
                  value={lobbySearch}
                  onChange={(e) => setLobbySearch(e.target.value)}
                  className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              {/* Quick tags */}
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'ALL', label: '全部承揽工艺' },
                  { key: '亚克力类', label: '亚克力雕雕' },
                  { key: '纸质印刷类', label: '高精彩纸' },
                  { key: '布艺周边类', label: '重磅刺绣布艺' },
                  { key: '其它创新类', label: '创新多维周边' }
                ].map((tag) => (
                  <button
                    key={tag.key}
                    onClick={() => setLobbyCategoryFilter(tag.key as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all ${
                      lobbyCategoryFilter === tag.key
                        ? 'bg-violet-600 border-violet-600 text-white'
                        : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300'
                    }`}
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Visual China Map Sourcing Dashboard */}
            <ChinaMap 
              orders={mapAvailableOrders} 
              selectedCity={lobbyCityFilter}
              onSelectCity={setLobbyCityFilter}
            />

            {/* List grid of 100 available orders (shows first 20 or paginated) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {availableLobbyOrders.slice(0, 30).map((ord) => {
                return (
                  <div key={ord.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4 hover:shadow-md hover:border-gray-300 transition-all flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="space-y-0.5">
                          <span className="text-[10px] bg-violet-50 text-violet-600 font-black px-2 py-0.5 rounded-full border border-violet-100">
                            {ord.category}
                          </span>
                          <h4 className="font-extrabold text-sm text-gray-900 mt-1">{ord.name}</h4>
                        </div>
                        <div className="text-right">
                          <span className="text-base font-black text-rose-600">¥{ord.price.toLocaleString()}</span>
                          <span className="text-[10px] text-gray-400 font-semibold block">起定批量: {ord.quantity}件</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-xl border border-gray-150 text-xs">
                        <div>
                          <span className="text-gray-400 font-medium block">要求材质:</span>
                          <span className="font-bold text-gray-700">{ord.material}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 font-medium block">裁切尺寸:</span>
                          <span className="font-bold text-gray-700">{ord.size}</span>
                        </div>
                        <div className="col-span-2 border-t border-gray-200 pt-2 flex justify-between">
                          <span className="text-gray-400 font-medium">智能距离匹配:</span>
                          <span className="font-extrabold text-violet-600">离店约 {ord.distance || 15} km • 能力指数 {ord.matchPercentage || 95}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500 font-semibold">采购客户: {ord.customerName}</span>
                        {ord.urgent && (
                          <span className="bg-rose-500 text-white text-[8px] font-black px-1.5 rounded animate-pulse">
                            紧急生产
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => handleClaimOrder(ord.id)}
                        className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-black rounded-xl shadow transition-colors flex items-center space-x-1"
                      >
                        <span>立即承接生产</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTION WORKBENCH */}
        {activeTab === 'workbench' && (
          <div className="space-y-6 animate-fade-in">
            {producingOrders.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-gray-200 shadow-sm max-w-md mx-auto space-y-4">
                <Cpu className="h-12 w-12 text-gray-300 mx-auto" />
                <h4 className="text-sm font-bold text-gray-800">当前没有排产订单</h4>
                <p className="text-xs text-gray-400">请前往接单大厅承接一笔客户设计合同！</p>
                <button
                  onClick={() => setActiveTab('lobby')}
                  className="px-4 py-2 bg-violet-600 text-white text-xs font-bold rounded-xl"
                >
                  去接单大厅
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left side: Queue, monitor, and spec details (8 cols) */}
                <div className="lg:col-span-8 space-y-6">
                  {/* Active Queue Selector */}
                  <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm flex items-center space-x-3 overflow-x-auto">
                    <span className="text-xs font-black text-gray-500 uppercase tracking-widest shrink-0">排产队列:</span>
                    {producingOrders.map((pOrd) => (
                      <button
                        key={pOrd.id}
                        onClick={() => setActiveWorkbenchOrderId(pOrd.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                          activeWorkbenchOrderId === pOrd.id
                            ? 'bg-violet-600 text-white shadow-sm'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}
                      >
                        #{pOrd.id} - {pOrd.name.slice(0, 8)}...
                      </button>
                    ))}
                  </div>

                  {workbenchOrder && (
                    <>
                      {/* Active Order production card */}
                      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-4">
                        <div className="flex justify-between items-start border-b border-gray-150 pb-4">
                          <div className="space-y-1">
                            <span className="text-[10px] bg-emerald-50 text-emerald-600 font-bold px-2 py-0.5 rounded border border-emerald-100">
                              工厂排线运行中 (3D雕刻裁切排程)
                            </span>
                            <h3 className="text-base font-black text-gray-900">
                              正在加工: {workbenchOrder.name}
                            </h3>
                          </div>
                          
                          <div className="flex space-x-2">
                            <button
                              onClick={() => {
                                alert('设备已紧急停止！保护激光发射管。请重新确认工艺刀线。');
                              }}
                              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black rounded-lg transition-colors flex items-center space-x-1"
                            >
                              <AlertTriangle className="h-3.5 w-3.5" />
                              <span>紧急停止(EMG)</span>
                            </button>
                            
                            <button
                              onClick={() => handleCompleteProduction(workbenchOrder.id)}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-lg shadow-sm transition-colors flex items-center space-x-1"
                            >
                              <CheckCircle className="h-3.5 w-3.5" />
                              <span>完工提交发货</span>
                            </button>
                          </div>
                        </div>

                        {/* Production workflow stage timeline */}
                        <div className="grid grid-cols-5 gap-2 pt-2">
                          {[
                            { name: '1. 图纸刀模校正', done: true },
                            { name: '2. 亚克力裁切', done: true },
                            { name: '3. 边缘抛光打磨', done: true },
                            { name: '4. 滴胶固化贴合', done: false },
                            { name: '5. 包装封箱质检', done: false }
                          ].map((step, idx) => (
                            <div key={idx} className="space-y-2">
                              <div className={`h-1.5 rounded-full ${step.done ? 'bg-violet-600' : 'bg-gray-200'}`} />
                              <span className={`text-[10px] font-bold block ${step.done ? 'text-violet-600 font-black' : 'text-gray-400'}`}>
                                {step.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Equipment Monitor specs */}
                      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-4">
                        <h4 className="font-black text-gray-900 text-sm flex items-center space-x-2">
                          <Wrench className="h-4.5 w-4.5 text-violet-500" />
                          <span>数控车间加工线参数 (CNC-Link-Live)</span>
                        </h4>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                          <div className="bg-slate-50 border border-gray-150 p-4 rounded-xl">
                            <span className="text-[10px] text-gray-400 font-bold block uppercase">3轴机械负荷</span>
                            <span className="text-2xl font-black text-gray-800 font-mono">{hardwareStats.axisLoad}%</span>
                            <span className="text-[9px] text-emerald-600 font-bold block mt-1">● 状态稳定 (稳定)</span>
                          </div>

                          <div className="bg-slate-50 border border-gray-150 p-4 rounded-xl">
                            <span className="text-[10px] text-gray-400 font-bold block uppercase">激光偏心管温度</span>
                            <span className="text-2xl font-black text-rose-600 font-mono">{hardwareStats.laserTemp}°C</span>
                            <span className="text-[9px] text-emerald-600 font-bold block mt-1">● 冷却水泵通畅</span>
                          </div>

                          <div className="bg-slate-50 border border-gray-150 p-4 rounded-xl">
                            <span className="text-[10px] text-gray-400 font-bold block uppercase">激光额定功率</span>
                            <span className="text-2xl font-black text-violet-600 font-mono">{hardwareStats.powerPercent}%</span>
                            <span className="text-[9px] text-gray-400 font-medium block mt-1">80W 超精雕刻</span>
                          </div>

                          <div className="bg-slate-50 border border-gray-150 p-4 rounded-xl">
                            <span className="text-[10px] text-gray-400 font-bold block uppercase">氮气辅助压强</span>
                            <span className="text-2xl font-black text-gray-800 font-mono">{hardwareStats.gasPressure}</span>
                            <span className="text-[9px] text-gray-450 font-bold block mt-1">MPa (标准范围)</span>
                          </div>
                        </div>
                      </div>

                      {/* Components Teardown Table */}
                      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-3">
                        <h4 className="font-black text-gray-900 text-sm">零部件物理拆解单 (出库耗用)</h4>
                        
                        <div className="border border-gray-150 rounded-xl overflow-hidden">
                          <table className="w-full text-xs text-left">
                            <thead className="bg-slate-50 border-b border-gray-150 text-gray-500 font-bold">
                              <tr>
                                <th className="p-3">原材料组件名</th>
                                <th className="p-3">规格单位</th>
                                <th className="p-3">耗用数量</th>
                                <th className="p-3 text-right">出库成本单价</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 font-medium">
                              {[
                                { name: '高抗刮透光压克力基材', unit: '片', qty: 200, cost: '¥8.50' },
                                { name: '进口光学防粘表层胶膜', unit: '张', qty: 400, cost: '¥2.20' },
                                { name: '定制多孔加固水晶底板', unit: '个', qty: 200, cost: '¥4.00' },
                                { name: '防锈钢挂扣金属五金件', unit: '件', qty: 200, cost: '¥1.50' }
                              ].map((item, i) => (
                                <tr key={i}>
                                  <td className="p-3 font-bold text-gray-800">{item.name}</td>
                                  <td className="p-3 text-gray-400">{item.unit}</td>
                                  <td className="p-3 text-gray-800 font-mono font-bold">{item.qty}</td>
                                  <td className="p-3 text-right text-gray-600 font-mono">{item.cost}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Right Side: Customer Design preview (4 cols) */}
                <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <h4 className="font-black text-gray-900 text-sm">印花工艺原设计文件</h4>
                    <p className="text-[10px] text-gray-400">客户「林逸凡」上传，CMYK色彩模式校验完成</p>
                  </div>

                  <div className="aspect-square bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center border border-gray-100 relative group">
                    {workbenchOrder?.designFile ? (
                      <img src={workbenchOrder.designFile} alt="design" className="h-full w-full object-cover" />
                    ) : (
                      <div className="text-center space-y-2 p-4 text-gray-500">
                        <Package className="h-10 w-10 text-gray-300 mx-auto" />
                        <p className="text-[10px] font-bold">暂无上传的印花图纸文件</p>
                      </div>
                    )}
                  </div>

                  <div className="bg-slate-50 border border-gray-150 p-4 rounded-xl space-y-2 text-xs">
                    <div>
                      <span className="text-gray-400 font-bold block">特殊加工工艺要求:</span>
                      <p className="font-extrabold text-violet-600">双面夹层彩绘 + 局部超精边打磨抛光 (UV双面过油)</p>
                    </div>
                    <div>
                      <span className="text-gray-400 font-bold block">客户提交收货地点:</span>
                      <p className="font-semibold text-gray-700">上海市徐汇区漕溪北路398号汇智大厦18F 印计创想工作室</p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      alert('打样确认协议发送客户！请在车间调机就绪。');
                    }}
                    className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold rounded-xl transition-colors border border-gray-200"
                  >
                    修改调色并发送排产打样
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: DISPATCH PANEL */}
        {activeTab === 'dispatch' && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h3 className="text-xl font-black text-gray-900 tracking-tight">车间成品及待发货库</h3>
              <p className="text-xs text-gray-500">
                请填写物流承运商单号，并上传打箱或包装照片作为发货物理凭证，确保结算划款顺畅。
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left form for shipping details (5 cols) */}
              <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-4">
                <h4 className="font-black text-gray-900 text-sm">录入承运配送轨迹</h4>
                
                <form onSubmit={handleShipSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-600">1. 选择发货合同</label>
                    <select
                      value={selectedDispatchOrderId}
                      onChange={(e) => setSelectedDispatchOrderId(e.target.value)}
                      className="w-full text-xs font-bold bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5"
                      required
                    >
                      <option value="">-- 请选择成品待发货订单 --</option>
                      {ordersPendingDispatch.map((o) => (
                        <option key={o.id} value={o.id}>
                          #{o.id} - {o.name.slice(0, 15)} (客户: {o.customerName})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-600">2. 特选专快物流承运商</label>
                    <div className="grid grid-cols-3 gap-2">
                      {CARRIER_OPTIONS.map((c) => (
                        <button
                          key={c.key}
                          type="button"
                          onClick={() => {
                            setShippingCarrier(c.key);
                            setShippingTracking(`${c.key}${Math.floor(1000000000 + Math.random() * 9000000000)}`);
                          }}
                          className={`p-2 rounded-xl text-xs font-bold border transition-all text-center ${
                            shippingCarrier === c.key
                              ? 'border-violet-600 bg-violet-50 text-violet-700 font-black ring-1 ring-violet-500'
                              : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-600">3. 物流运单轨迹编号</label>
                    <input
                      type="text"
                      required
                      placeholder="例如: SF14029388471"
                      value={shippingTracking}
                      onChange={(e) => setShippingTracking(e.target.value)}
                      className="w-full text-xs font-mono font-extrabold bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5"
                    />
                  </div>

                  {/* Proof drag and drop */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-600">4. 上传出货打包打包照片（选填）</label>
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 bg-slate-50 flex flex-col items-center justify-center text-center space-y-1 cursor-pointer hover:border-violet-500 transition-colors">
                      <Upload className="h-5 w-5 text-gray-400" />
                      <span className="text-[10px] font-bold text-gray-600">拖拽成品照片到这里上传</span>
                      <span className="text-[8px] text-gray-400">支持JPG, PNG拍照直传 (10MB以内)</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-xs rounded-xl shadow transition-colors flex items-center justify-center space-x-1.5"
                  >
                    <Check className="h-4 w-4" />
                    <span>确认出库发货（通知采购方）</span>
                  </button>
                </form>
              </div>

              {/* Right list of already shipped orders (7 cols) */}
              <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <h4 className="font-black text-gray-900 text-sm">上海精造 • 历史发货清单看板</h4>
                  <span className="text-[10px] bg-slate-100 text-gray-500 px-2 py-0.5 rounded font-bold">
                    共承运 {ordersAlreadyShipped.length} 笔订单
                  </span>
                </div>

                <div className="divide-y divide-gray-100 max-h-[420px] overflow-y-auto space-y-3.5 pr-1 text-xs">
                  {ordersAlreadyShipped.map((ord) => (
                    <div key={ord.id} className="pt-3.5 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                      <div className="space-y-1 text-left">
                        <div className="flex items-center space-x-2">
                          <span className="font-extrabold text-gray-800">单号: {ord.id}</span>
                          <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 text-[8px] font-bold px-1.5 rounded">
                            已揽收发货
                          </span>
                        </div>
                        <p className="font-black text-gray-900">{ord.name}</p>
                        <p className="text-[10px] text-gray-400 font-medium">发货时间: {ord.date}</p>
                        <div className="bg-slate-50 p-2 rounded-lg border border-gray-150 text-[10px]">
                          <span className="font-bold text-gray-500">配送地址: </span>
                          <span className="text-gray-600 font-medium">{ord.address} ({ord.buyerName} 收)</span>
                        </div>
                      </div>

                      <div className="text-right shrink-0 space-y-1">
                        <p className="font-black text-gray-800 font-mono">¥{ord.price.toLocaleString()}</p>
                        <p className="text-[10px] text-gray-400 font-medium">承运商: {ord.carrier ? getCarrierLabel(ord.carrier) : (ord.trackingNumber?.startsWith('SF') ? '顺丰速运' : '德邦快递')}</p>
                        <span className="text-[9px] font-bold text-violet-600 underline font-mono cursor-pointer block">{ord.trackingNumber}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: REVENUE CENTER */}
        {activeTab === 'revenue' && (
          <div className="space-y-10 animate-fade-in">
            {/* Asset statistics overview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm relative overflow-hidden">
                <div className="absolute right-4 bottom-4 opacity-5 pointer-events-none">
                  <DollarSign className="h-20 w-20 text-gray-900" />
                </div>
                <span className="text-[10px] text-gray-400 font-bold block uppercase">托管及可结算总资产 (CNY)</span>
                <span className="text-3xl font-black text-gray-900 font-mono">¥{shJingzao.totalRevenue.toLocaleString()}</span>
                <div className="flex items-baseline space-x-1.5 mt-2">
                  <span className="text-[10px] text-emerald-600 font-bold">↑ 环比上月 +14.2%</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm relative overflow-hidden">
                <span className="text-[10px] text-gray-400 font-bold block uppercase">质检期/未确认收货挂账 (CNY)</span>
                <span className="text-3xl font-black text-amber-600 font-mono">¥{shJingzao.pendingRevenue.toLocaleString()}</span>
                <div className="flex items-baseline space-x-1 mt-2">
                  <span className="text-[10px] text-gray-400 font-semibold">买家签收后24h自动结算打款</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm relative overflow-hidden">
                <span className="text-[10px] text-gray-400 font-bold block uppercase">已结算提取至对公户 (CNY)</span>
                <span className="text-3xl font-black text-emerald-600 font-mono">¥94,239.50</span>
                <div className="flex items-baseline space-x-1 mt-2">
                  <span className="text-[10px] text-gray-400 font-semibold">最近结算提取: 3天前已汇出</span>
                </div>
              </div>
            </div>

            {/* Annual/Monthly Revenue trend Bar Chart and Escrow Notices */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* SVG interactive chart (8 cols) */}
              <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-3 gap-2">
                  <div className="flex items-center space-x-2">
                    <BarChart2 className="h-5 w-5 text-violet-500" />
                    <div className="text-left">
                      <h4 className="font-black text-gray-900 text-sm">上海精造 • 加工费月度走势与历史对比</h4>
                      <p className="text-[10px] text-gray-400 font-bold">智能车间加工费流向 • 支持 2026当前 与 2025历史 同期对比</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl shrink-0">
                    <button
                      type="button"
                      id="btn-trend-2026"
                      onClick={() => setRevenueYear('2026')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                        revenueYear === '2026' ? 'bg-white text-violet-700 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      2026 当前
                    </button>
                    <button
                      type="button"
                      id="btn-trend-2025"
                      onClick={() => setRevenueYear('2025')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                        revenueYear === '2025' ? 'bg-white text-violet-700 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      2025 历史
                    </button>
                    <button
                      type="button"
                      id="btn-trend-compare"
                      onClick={() => setRevenueYear('COMPARE')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                        revenueYear === 'COMPARE' ? 'bg-white text-violet-700 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      同期对比
                    </button>
                  </div>
                </div>

                {/* Subtitle key metrics helper */}
                <div className="bg-slate-50 border border-gray-150 rounded-xl px-4 py-2.5 text-xs text-gray-600 flex flex-wrap justify-between items-center gap-2">
                  {revenueYear === '2026' && (
                    <>
                      <span className="font-semibold">📊 <b className="text-gray-800">2026 当前年度累计加工费:</b> <span className="font-mono text-violet-600 font-black">¥138,410</span></span>
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">月均: ¥19,772 • 达标率 114%</span>
                    </>
                  )}
                  {revenueYear === '2025' && (
                    <>
                      <span className="font-semibold">📜 <b className="text-gray-800">2025 历史年度累计加工费:</b> <span className="font-mono text-gray-700 font-black">¥290,300</span></span>
                      <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">月均: ¥24,191 • 全年完工大货已审计</span>
                    </>
                  )}
                  {revenueYear === 'COMPARE' && (
                    <>
                      <span className="font-semibold">🔄 <b className="text-gray-800">2026当前(1-7月) vs 2025历史同期(1-7月):</b> <span className="font-mono text-violet-600 font-black">¥138,410</span> / <span className="font-mono text-gray-400 font-bold">¥113,500</span></span>
                      <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded animate-pulse">同比增长 +21.9% 🚀</span>
                    </>
                  )}
                </div>

                {/* Drawn SVG bar columns */}
                <div className="h-64 flex items-end justify-between px-2 pt-6">
                  {[
                    { m: '1月', v2026: 8500, v2025: 7800, label2026: '¥8,500', label2025: '¥7,800', yoy: '+9.0%' },
                    { m: '2月', v2026: 12000, v2025: 9800, label2026: '¥12,000', label2025: '¥9,800', yoy: '+22.4%' },
                    { m: '3月', v2026: 19400, v2025: 15000, label2026: '¥19,400', label2025: '¥15,000', yoy: '+29.3%' },
                    { m: '4月', v2026: 14500, v2025: 11200, label2026: '¥14,500', label2025: '¥11,200', yoy: '+29.5%' },
                    { m: '5月', v2026: 22800, v2025: 18500, label2026: '¥22,800', label2025: '¥18,500', yoy: '+23.2%' },
                    { m: '6月', v2026: 25000, v2025: 21000, label2026: '¥25,000', label2025: '¥21,000', yoy: '+19.0%' },
                    { m: '7月', v2026: 34210, v2025: 28000, label2026: '¥34,210', label2025: '¥28,000', yoy: '+22.2%', active: true },
                    { m: '8月', v2026: 0, v2025: 24500, label2026: '-', label2025: '¥24,500', yoy: '-' },
                    { m: '9月', v2026: 0, v2025: 26000, label2026: '-', label2025: '¥26,000', yoy: '-' },
                    { m: '10月', v2026: 0, v2025: 29500, label2026: '-', label2025: '¥29,500', yoy: '-' },
                    { m: '11月', v2026: 0, v2025: 31000, label2026: '-', label2025: '¥31,000', yoy: '-' },
                    { m: '12月', v2026: 0, v2025: 33000, label2026: '-', label2025: '¥33,000', yoy: '-' }
                  ].map((col, idx) => {
                    const maxVal = 36000;
                    
                    if (revenueYear === '2026') {
                      if (col.v2026 === 0) return null;
                      const pctHeight = (col.v2026 / maxVal) * 100;
                      return (
                        <div key={idx} className="flex flex-col items-center space-y-2 flex-1 group cursor-pointer max-w-[50px]">
                          <span className={`text-[9px] font-bold scale-90 opacity-0 group-hover:opacity-100 transition-opacity ${col.active ? 'opacity-100 text-violet-600 font-black' : 'text-gray-400'}`}>
                            {col.label2026}
                          </span>
                          <div 
                            style={{ height: `${pctHeight}%` }} 
                            className={`w-8 rounded-t-lg transition-all ${
                              col.active 
                                ? 'bg-gradient-to-t from-violet-600 to-indigo-500 shadow-md ring-2 ring-violet-200 animate-pulse' 
                                : 'bg-slate-200 hover:bg-violet-300'
                            }`} 
                          />
                          <span className="text-[10px] text-gray-500 font-bold">{col.m}</span>
                        </div>
                      );
                    } else if (revenueYear === '2025') {
                      const pctHeight = (col.v2025 / maxVal) * 100;
                      return (
                        <div key={idx} className="flex flex-col items-center space-y-2 flex-1 group cursor-pointer max-w-[40px]">
                          <span className="text-[9px] font-bold scale-90 opacity-0 group-hover:opacity-100 transition-opacity text-gray-400">
                            {col.label2025}
                          </span>
                          <div 
                            style={{ height: `${pctHeight}%` }} 
                            className="w-7 rounded-t-lg bg-slate-300 hover:bg-violet-300 transition-all" 
                          />
                          <span className="text-[10px] text-gray-500 font-bold">{col.m}</span>
                        </div>
                      );
                    } else {
                      // COMPARE View
                      const pctHeight2026 = (col.v2026 / maxVal) * 100;
                      const pctHeight2025 = (col.v2025 / maxVal) * 100;
                      return (
                        <div key={idx} className="flex flex-col items-center space-y-1.5 flex-1 group cursor-pointer px-0.5">
                          {/* Label tooltips */}
                          <div className="h-6 flex flex-col justify-end items-center scale-75 opacity-0 group-hover:opacity-100 transition-opacity leading-none">
                            {col.v2026 > 0 && <span className="text-[8px] font-black text-violet-600">26: {col.label2026}</span>}
                            <span className="text-[8px] font-bold text-gray-400">25: {col.label2025}</span>
                          </div>

                          <div className="h-36 w-full flex items-end justify-center space-x-0.5">
                            {/* 2025 bar */}
                            <div 
                              style={{ height: `${pctHeight2025}%` }}
                              className="w-2.5 rounded-t-sm bg-slate-250 group-hover:bg-slate-300 transition-all"
                              title={`2025年 ${col.m}: ${col.label2025}`}
                            />
                            {/* 2026 bar */}
                            {col.v2026 > 0 ? (
                              <div 
                                style={{ height: `${pctHeight2026}%` }}
                                className={`w-2.5 rounded-t-sm bg-gradient-to-t from-violet-600 to-indigo-500 transition-all ${
                                  col.active ? 'ring-1 ring-violet-400 shadow-sm animate-pulse' : ''
                                }`}
                                title={`2026年 ${col.m}: ${col.label2026}`}
                              />
                            ) : (
                              <div className="w-2.5 h-1 bg-gray-100 rounded-sm" title="暂未到期" />
                            )}
                          </div>

                          <span className="text-[10px] text-gray-500 font-bold">{col.m}</span>
                          
                          {/* YoY marker indicator */}
                          <div className="h-3 flex items-center justify-center">
                            {col.yoy !== '-' && col.v2026 > 0 ? (
                              <span className="text-[8px] text-emerald-600 font-extrabold scale-90">{col.yoy}</span>
                            ) : (
                              <span className="text-[8px] text-gray-350 font-medium">-</span>
                            )}
                          </div>
                        </div>
                      );
                    }
                  })}
                </div>

                {/* Shared Chart Legend & Info */}
                <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 pt-3.5 border-t border-gray-100 text-[10px] font-semibold text-gray-500">
                  <div className="flex items-center space-x-1.5">
                    <div className="h-2.5 w-2.5 bg-gradient-to-r from-violet-600 to-indigo-500 rounded-sm" />
                    <span>2026 当前年度 (累计: ¥138,410)</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <div className="h-2.5 w-2.5 bg-slate-300 rounded-sm" />
                    <span>2025 历史年度 (累计: ¥290,300)</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-emerald-500 font-black">▲</span>
                    <span>同比增长率 (% YoY)</span>
                  </div>
                </div>
              </div>

              {/* Escrow rules and policy notices (4 cols) */}
              <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <h4 className="font-black text-gray-900 text-sm flex items-center space-x-1.5">
                    <Shield className="h-4.5 w-4.5 text-emerald-600" />
                    <span>Creatink Escrow 资金结算规则</span>
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    为保障采购方设计版权安全及印花质量，本平台联合中国网商银行为交易双方提供<b>第三方资金托管担保</b>。
                  </p>
                </div>

                <div className="space-y-3 pt-2 text-[10px] text-gray-600 font-semibold leading-relaxed">
                  <div className="flex items-start space-x-2">
                    <span className="bg-violet-100 text-violet-700 h-4.5 w-4.5 rounded-full flex items-center justify-center font-black text-[9px] shrink-0 mt-0.5">1</span>
                    <p><b>首付托管</b>: 买家支付合同总价后，订单正式触发智能派单和车间加工排线。</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="bg-violet-100 text-violet-700 h-4.5 w-4.5 rounded-full flex items-center justify-center font-black text-[9px] shrink-0 mt-0.5">2</span>
                    <p><b>安全锁定期</b>: 供应商发货后，资金保持托管锁合状态。买家可在签收后24h内发起品质纠纷申诉。</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="bg-violet-100 text-violet-700 h-4.5 w-4.5 rounded-full flex items-center justify-center font-black text-[9px] shrink-0 mt-0.5">3</span>
                    <p><b>极速拨付</b>: 无申诉期满后，资金扣除8%平台软件使用服务费后，极速汇缴至供应商的对公实名结算户口。</p>
                  </div>
                </div>

                <div className="bg-violet-50 rounded-xl p-3 border border-violet-100 text-[10px] text-violet-700">
                  如有大宗涉外信用证结算需求，请联系 Creatink 首席商务代表：<b>bd@creatink.cn</b>
                </div>
              </div>
            </div>

            {/* Reconciliation Ledger details (at least 50 mock lines) */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-4">
              <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
                <h4 className="font-black text-gray-900 text-sm">上海精造 • 实名大货货款核算总账明细</h4>
                <span className="text-[10px] text-gray-400 font-bold">账本输出条目: 50+ 条记录已加密归档</span>
              </div>

              <div className="border border-gray-150 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-gray-150 text-gray-500 font-bold">
                    <tr>
                      <th className="p-3">账单流水号</th>
                      <th className="p-3">入账时间</th>
                      <th className="p-3">关联大货工程</th>
                      <th className="p-3">合同实付金额</th>
                      <th className="p-3">平台软件抽佣(8%)</th>
                      <th className="p-3 text-right">出厂结算净利润</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {/* Real matching records */}
                    {shJingzaoTransactions.map((tx, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="p-3 font-mono font-bold text-violet-600">{tx.id}</td>
                        <td className="p-3 text-gray-400">{tx.timestamp}</td>
                        <td className="p-3 font-bold text-gray-800">{tx.orderName}</td>
                        <td className="p-3 font-mono font-bold text-rose-600">¥{tx.amount.toLocaleString()}</td>
                        <td className="p-3 font-mono text-gray-500">¥{tx.commission.toLocaleString()}</td>
                        <td className="p-3 text-right font-mono font-extrabold text-emerald-600">¥{tx.merchantPayout.toLocaleString()}</td>
                      </tr>
                    ))}
                    
                    {/* 50 lines prepopulated loop */}
                    {Array.from({ length: 45 }).map((_, i) => {
                      const baseAmt = 3500 + (i * 120);
                      const comm = parseFloat((baseAmt * 0.08).toFixed(2));
                      const net = parseFloat((baseAmt - comm).toFixed(2));
                      return (
                        <tr key={i} className="hover:bg-slate-50/50">
                          <td className="p-3 font-mono text-gray-400">TX-SET-M90{10 + i}</td>
                          <td className="p-3 text-gray-400">2026-06-{10 + (i % 20)} 15:22</td>
                          <td className="p-3 font-medium text-gray-500">常规大货订单-批次号-{500 + i}</td>
                          <td className="p-3 font-mono text-gray-600">¥{baseAmt.toLocaleString()}</td>
                          <td className="p-3 font-mono text-gray-400">¥{comm.toLocaleString()}</td>
                          <td className="p-3 text-right font-mono font-bold text-gray-700">¥{net.toLocaleString()}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: STORE SETTINGS */}
        {activeTab === 'settings' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0 pb-6 border-b border-gray-150">
                <div className="flex items-center space-x-3 text-left">
                  <div className="h-16 w-16 bg-gradient-to-tr from-violet-600 to-indigo-600 text-white rounded-2xl flex items-center justify-center font-black text-2xl shadow-md">
                    精
                  </div>
                  <div>
                    <h3 className="text-base font-black text-gray-900">{shJingzao.name}</h3>
                    <p className="text-xs text-gray-400">高级生产伙伴 | 实名对公账户: 招商银行徐家汇支行 • 已核验</p>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <span className="bg-violet-50 text-violet-700 text-xs font-bold px-3 py-1.5 rounded-xl border border-violet-100">
                    实名员工数: 48 人
                  </span>
                  <span className="bg-slate-50 text-slate-600 text-xs font-bold px-3 py-1.5 rounded-xl border border-gray-200">
                    运行数控机器: 12 台
                  </span>
                </div>
              </div>

              {/* Checklist Form for acceptable process capabilities and service areas */}
              <form onSubmit={handleSaveStore} className="py-6 space-y-6 text-left">
                {settingsSuccess && (
                  <div className="bg-emerald-50 text-emerald-700 p-4 rounded-xl border border-emerald-200 text-xs font-bold text-center">
                    店铺核心能力配置保存成功！智能派单规则将在1分钟内重新计算并应用。
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* 1. Crafts Checklist */}
                  <div className="space-y-3">
                    <label className="text-xs font-black text-gray-700 uppercase tracking-wider block">承接工艺分类范围 (能力勾选)</label>
                    <div className="space-y-2">
                      {[
                        'UV彩印', '激光切割', '亚克力打磨', '热弯折边', '双面覆膜', 
                        '高精度刺绣', '数码热转印', '烫金印花', '手工上油', '精细抛光'
                      ].map((craft) => {
                        const isChecked = settingsCrafts.includes(craft);
                        return (
                          <label key={craft} className="flex items-center space-x-2.5 p-2.5 rounded-xl border border-gray-150 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer text-xs font-semibold">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                if (isChecked) {
                                  setSettingsCrafts(settingsCrafts.filter(c => c !== craft));
                                } else {
                                  setSettingsCrafts([...settingsCrafts, craft]);
                                }
                              }}
                              className="h-4.5 w-4.5 text-violet-600 focus:ring-violet-500 rounded border-gray-300"
                            />
                            <span className="text-gray-700">{craft}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Service Areas Selector */}
                  <div className="space-y-3">
                    <label className="text-xs font-black text-gray-700 uppercase tracking-wider block">智能订单匹配物流配送圈 (服务地界)</label>
                    <div className="space-y-2">
                      {[
                        '江浙沪地区', '华东地区', '全国范围', '港澳台地区', '海外及涉外物流圈'
                      ].map((area) => {
                        const isChecked = settingsAreas.includes(area);
                        return (
                          <label key={area} className="flex items-center space-x-2.5 p-2.5 rounded-xl border border-gray-150 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer text-xs font-semibold">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                if (isChecked) {
                                  setSettingsAreas(settingsAreas.filter(a => a !== area));
                                } else {
                                  setSettingsAreas([...settingsAreas, area]);
                                }
                              }}
                              className="h-4.5 w-4.5 text-violet-600 focus:ring-violet-500 rounded border-gray-300"
                            />
                            <span className="text-gray-700">{area}</span>
                          </label>
                        );
                      })}
                    </div>

                    {/* Official Creative card contact */}
                    <div className="bg-amber-50/50 border border-amber-200 p-4 rounded-2xl mt-6 space-y-2.5">
                      <div className="flex items-center space-x-2 text-amber-900 font-extrabold text-xs">
                        <Shield className="h-4.5 w-4.5 text-amber-500" />
                        <span>官方品质履约监督电话</span>
                      </div>
                      <p className="text-[10px] text-amber-700 leading-relaxed">
                        上海精造是 Creatink Creative (印计创想) 特约高级工艺包干供应商，如有账目疑问或退款争议，请直接联系平台官方品控热线：<b>support@creatink.cn</b>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-150 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsCrafts(shJingzao.capabilities);
                      setSettingsAreas(shJingzao.serviceAreas);
                    }}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold rounded-xl"
                  >
                    重置设置
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-black rounded-xl shadow-md transition-colors"
                  >
                    保存店铺核心能力
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};
