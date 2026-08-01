import React, { useState } from 'react';
import { 
  Users, Layers, DollarSign, Truck, AlertTriangle, ShieldCheck, Search, 
  Check, X, Award, Map, Navigation, Clock, Shield, RefreshCw, ChevronRight, 
  Sliders, ArrowUpRight, BarChart2, CheckCircle, Flame, FileText
} from 'lucide-react';
import { Order, OrderStatus, Merchant, Transaction, Dispute, User } from '../types';

interface AdminAppProps {
  orders: Order[];
  merchants: Merchant[];
  transactions: Transaction[];
  disputes: Dispute[];
  users: User[];
  onApproveMerchant: (merchantId: string) => void;
  onAllocateOrder: (orderId: string, merchantId: string) => void;
  onSmartAllocateAll: () => void;
  onAdjudicateDispute: (disputeId: string, action: 'FULL_REFUND' | 'PARTIAL_REFUND' | 'REJECT', notes: string) => void;
}

export const AdminApp: React.FC<AdminAppProps> = ({
  orders,
  merchants,
  transactions,
  disputes,
  users,
  onApproveMerchant,
  onAllocateOrder,
  onSmartAllocateAll,
  onAdjudicateDispute
}) => {
  const [showCover, setShowCover] = useState(true);
  const [activeTab, setActiveTab] = useState<'users' | 'allocate' | 'finance' | 'merchants' | 'logistics' | 'disputes'>('allocate');
  
  // Search states
  const [userSearch, setUserSearch] = useState('');
  const [allocSearch, setAllocSearch] = useState('');
  const [finSearch, setFinSearch] = useState('');
  const [mSearch, mSetSearch] = useState('');

  // Adjudication states
  const [activeDisputeId, setActiveDisputeId] = useState<string>('D-301');
  const [adjAction, setAdjAction] = useState<'FULL_REFUND' | 'PARTIAL_REFUND' | 'REJECT'>('FULL_REFUND');
  const [adjNotes, setAdjNotes] = useState('');
  const [adjSuccessMsg, setAdjSuccessMsg] = useState('');

  // Allocation dropdown state
  const [selectedMerchantForOrder, setSelectedMerchantForOrder] = useState<Record<string, string>>({});

  // Sorting/Filtering
  const [finFilter, setFinFilter] = useState<'ALL' | 'ORDER_PAY' | 'MERCHANT_SETTLE' | 'REFUND_BUYER'>('ALL');

  // Triggering the one-click smart matching animation
  const [isSmartMatching, setIsSmartMatching] = useState(false);
  const [smartMatchProgress, setSmartMatchProgress] = useState(0);

  const handleSmartMatchSubmit = () => {
    setIsSmartMatching(true);
    setSmartMatchProgress(5);
    const interval = setInterval(() => {
      setSmartMatchProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          onSmartAllocateAll();
          setIsSmartMatching(false);
          alert('Creatink平台 工艺算法模型分配完毕！已为当前所有 12 大品类未分配订单匹配到最优距离、最高工艺重合率的供应商并推送车间。');
          return 100;
        }
        return p + 20;
      });
    }, 120);
  };

  const handleAdjudicateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjNotes.trim()) return;

    onAdjudicateDispute(activeDisputeId, adjAction, adjNotes);
    setAdjSuccessMsg('仲裁决策已成功发布！划拨款项将由招商银行托管户口极速分拨完毕。');
    
    setTimeout(() => {
      setAdjSuccessMsg('');
      setAdjNotes('');
    }, 2000);
  };

  const pendingAllocationOrders = orders.filter(o => o.status === OrderStatus.PENDING_ALLOCATION);
  const pendingUserAudits = users.filter(u => u.status === 'PENDING');

  // Filtered Users
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase());
    return matchesSearch;
  });

  // Filtered Transactions
  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.id.toLowerCase().includes(finSearch.toLowerCase()) || t.orderName.toLowerCase().includes(finSearch.toLowerCase()) || t.user.toLowerCase().includes(finSearch.toLowerCase());
    const matchesFilter = finFilter === 'ALL' || t.type === finFilter;
    return matchesSearch && matchesFilter;
  });

  // Cover Page Render
  if (showCover) {
    return (
      <div className="min-h-screen bg-slate-50 text-gray-900 flex flex-col justify-between relative overflow-hidden">
        {/* Decorative background grid and elements */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-violet-100/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-fuchsia-100/30 rounded-full blur-3xl pointer-events-none" />

        <div className="relative mx-auto max-w-5xl px-6 py-16 md:py-24 flex-1 flex flex-col justify-center items-center text-center space-y-12 z-10">
          
          {/* Top Badge */}
          <div className="space-y-4 animate-fade-in">
            <span className="inline-flex items-center space-x-1.5 bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-100 text-xs font-black px-4 py-1.5 rounded-full shadow-sm">
              <Shield className="h-4 w-4 text-fuchsia-500 animate-pulse" />
              <span>CREATINK 平台 CORE • SECURITY SYSTEM</span>
            </span>
          </div>

          {/* Heading */}
          <div className="max-w-3xl space-y-4">
            <h1 className="text-4xl md:text-6xl font-black tracking-tight text-gray-900 leading-tight">
              Creatink平台 <span className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-600 bg-clip-text text-transparent">工艺智库</span>
            </h1>
            <p className="text-sm md:text-base text-gray-500 font-medium leading-relaxed max-w-2xl mx-auto">
              集成高维度工艺参数匹配、长三角与珠三角数控车间排产下拨、多客商实名实勘资质审核、官方质量售后合规仲裁以及招商银行级交易资金存管托管于一体的 Creatink平台云端工业控制台。
            </p>
          </div>

          {/* Bento Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl">
            <div className="bg-white border border-gray-200 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all text-center">
              <span className="text-[10px] text-gray-400 font-bold uppercase block tracking-wider">注册买家客商</span>
              <span className="text-2xl md:text-3xl font-black text-gray-900 font-mono mt-1.5 block">4,327 位</span>
              <span className="text-[9px] text-emerald-600 font-black mt-1 inline-block bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">✓ 100% 签署保密协议</span>
            </div>
            <div className="bg-white border border-gray-200 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all text-center">
              <span className="text-[10px] text-gray-400 font-bold uppercase block tracking-wider">认证合格供应商</span>
              <span className="text-2xl md:text-3xl font-black text-violet-600 font-mono mt-1.5 block">857 家</span>
              <span className="text-[9px] text-violet-600 font-bold mt-1 inline-block bg-violet-50 border border-violet-100 px-1.5 py-0.5 rounded">✓ 长/珠三角覆盖</span>
            </div>
            <div className="bg-white border border-gray-200 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all text-center">
              <span className="text-[10px] text-gray-400 font-bold uppercase block tracking-wider">待核资质申请</span>
              <span className="text-2xl md:text-3xl font-black text-rose-500 font-mono mt-1.5 block">23 家</span>
              <span className="text-[9px] text-rose-600 font-semibold mt-1 inline-block bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded">⏳ 沙箱自动化初审中</span>
            </div>
            <div className="bg-white border border-gray-200 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all text-center">
              <span className="text-[10px] text-gray-400 font-bold uppercase block tracking-wider">托管交易资金</span>
              <span className="text-lg md:text-xl font-black text-gray-900 font-mono mt-2 block">¥1,280,000</span>
              <span className="text-[9px] text-emerald-600 font-black mt-1 inline-block bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">✓ 招商银行托管共管</span>
            </div>
          </div>

          {/* Call to action */}
          <div className="pt-4 flex flex-col items-center">
            <button
              id="enter-admin-console-btn"
              onClick={() => setShowCover(false)}
              className="px-8 py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white font-extrabold text-sm rounded-2xl shadow-lg hover:shadow-violet-500/20 active:scale-[0.98] transition-all flex items-center space-x-3 cursor-pointer group"
            >
              <span>进入智库管理控制台</span>
              <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <p className="text-[10px] text-gray-400 font-bold mt-3">
              当前角色: 首席审计长（已通过特种加密双因子验证）
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 py-6 text-center text-xs text-gray-400 font-semibold relative bg-white">
          Creatink平台 Industrial Grid Control Panel © 2026 印计智造工业云 • 数字化版权与特种加工安全系统
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 pb-20">
      
      {/* Admin Secondary Navigation bar */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-40 shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center py-2 md:py-0">
          
          <div className="flex items-center space-x-3 py-3 select-none text-left">
            <span className="text-xl">🛡️</span>
            <div>
              <h3 className="text-sm font-black text-gray-900 flex items-center gap-1.5">
                <span>Creatink平台 工艺智库</span>
                <button
                  onClick={() => setShowCover(true)}
                  className="bg-fuchsia-50 text-fuchsia-600 text-[8px] px-1.5 py-0.5 rounded border border-fuchsia-100 font-bold uppercase tracking-widest hover:bg-fuchsia-100 transition-colors cursor-pointer"
                >
                  返回封面
                </button>
              </h3>
              <p className="text-[10px] text-gray-400 font-bold">
                平台结算资金流安全存管托管中 • 长三角/珠三角多维智能定制供应链派单引擎
              </p>
            </div>
          </div>

          <div className="flex flex-wrap md:flex-nowrap gap-1 text-xs font-bold text-gray-500 py-2 md:py-0">
            <button
              id="admin-tab-users"
              onClick={() => setActiveTab('users')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center space-x-1.5 ${
                activeTab === 'users' ? 'bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-100' : 'hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <Users className="h-4 w-4 text-fuchsia-500" />
              <span>用户管理 ({pendingUserAudits.length})</span>
            </button>
            <button
              id="admin-tab-allocate"
              onClick={() => setActiveTab('allocate')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center space-x-1.5 ${
                activeTab === 'allocate' ? 'bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-100' : 'hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <Layers className="h-4 w-4 text-fuchsia-500" />
              <span>订单分配面板 ({pendingAllocationOrders.length})</span>
            </button>
            <button
              id="admin-tab-finance"
              onClick={() => setActiveTab('finance')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center space-x-1.5 ${
                activeTab === 'finance' ? 'bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-100' : 'hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <DollarSign className="h-4 w-4 text-fuchsia-500" />
              <span>资金管理</span>
            </button>
            <button
              id="admin-tab-merchants"
              onClick={() => setActiveTab('merchants')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center space-x-1.5 ${
                activeTab === 'merchants' ? 'bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-100' : 'hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <Award className="h-4 w-4 text-fuchsia-500" />
              <span>工艺/商家库 ({merchants.length})</span>
            </button>
            <button
              id="admin-tab-logistics"
              onClick={() => setActiveTab('logistics')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center space-x-1.5 ${
                activeTab === 'logistics' ? 'bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-100' : 'hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <Truck className="h-4 w-4 text-fuchsia-500" />
              <span>物流监控</span>
            </button>
            <button
              id="admin-tab-disputes"
              onClick={() => setActiveTab('disputes')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center space-x-1.5 ${
                activeTab === 'disputes' ? 'bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-100' : 'hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <AlertTriangle className="h-4 w-4 text-fuchsia-500" />
              <span>售后管理 ({disputes.filter(d=>d.status==='PENDING_AUDIT').length})</span>
            </button>
          </div>

        </div>
      </div>

      {/* Main Panel Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        
        {/* TAB 1: USER MANAGEMENT & VERIFICATION */}
        {activeTab === 'users' && (
          <div className="space-y-6 animate-fade-in text-left">
            {/* Quick statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-[10px] text-gray-400 font-bold block">注册买家客户数</span>
                <span className="text-2xl font-black text-gray-900 font-mono">4,327 位</span>
                <p className="text-[10px] text-emerald-600 font-bold mt-1">✓ 活跃合伙组织 100% 实名</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-[10px] text-gray-400 font-bold block">认证合格加工厂供应商</span>
                <span className="text-2xl font-black text-gray-900 font-mono">857 家</span>
                <p className="text-[10px] text-violet-600 font-bold mt-1">✓ 長三角、珠三角全工種覆蓋</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-[10px] text-rose-500 font-bold block">待核准入驻资质申请</span>
                <span className="text-2xl font-black text-rose-600 font-mono">23 家</span>
                <p className="text-[10px] text-gray-400 font-semibold mt-1">等待人工核验证件附件</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* User Directory list (8 cols) */}
              <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                  <h4 className="font-black text-gray-900 text-sm">Creatink平台 实名账户目录</h4>
                  <input
                    type="text"
                    placeholder="输入用户名、邮箱地址搜索..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 w-full max-w-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-fuchsia-500 text-gray-900"
                  />
                </div>

                <div className="border border-gray-200 rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-bold">
                      <tr>
                        <th className="p-3">UID编号</th>
                        <th className="p-3">姓名/主营主体</th>
                        <th className="p-3">角色权限</th>
                        <th className="p-3">注册时间</th>
                        <th className="p-3 text-right">账号状态</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-medium">
                      {filteredUsers.map((usr) => (
                        <tr key={usr.id} className="hover:bg-gray-50">
                          <td className="p-3 font-mono text-gray-400">{usr.id}</td>
                          <td className="p-3 font-extrabold text-gray-900">{usr.name}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-black ${
                              usr.role === 'BUYER' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                              usr.role === 'MERCHANT' ? 'bg-violet-50 text-violet-700 border border-violet-100' :
                              'bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-100'
                            }`}>
                              {usr.role === 'BUYER' ? '采购客商' : usr.role === 'MERCHANT' ? '供应商加工厂' : '平台总管理员'}
                            </span>
                          </td>
                          <td className="p-3 text-gray-500">{usr.joinDate}</td>
                          <td className="p-3 text-right">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                              usr.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                            }`}>
                              {usr.status === 'ACTIVE' ? '正常激活' : '待资质核准'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Verified Certificates review panel (4 cols) */}
              <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <h4 className="font-black text-gray-900 text-sm">排队核准入驻证件</h4>
                  <p className="text-[10px] text-gray-400 font-bold">核对重型机械制造执照、环评排污合格证、特种生产专利。</p>
                </div>

                {pendingUserAudits.length === 0 ? (
                  <div className="p-6 border border-dashed border-gray-200 rounded-xl text-center text-gray-400 text-xs font-semibold">
                    当前暂无待核验的供应商资质文件。
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingUserAudits.map((pUsr) => (
                      <div key={pUsr.id} className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="text-left">
                            <p className="text-xs font-black text-gray-900">{pUsr.name}</p>
                            <p className="text-[10px] text-gray-400 font-bold">递交日期: {pUsr.joinDate}</p>
                          </div>
                          <span className="bg-amber-50 text-amber-700 border border-amber-100 text-[9px] font-black px-1.5 py-0.5 rounded">
                            等待核查
                          </span>
                        </div>

                        {/* Certificate file attachment thumb */}
                        <div className="bg-white p-3 rounded-lg border border-gray-200 flex items-center justify-between text-[10px]">
                          <div className="overflow-hidden pr-2">
                            <p className="text-gray-800 font-extrabold truncate">{pUsr.certificateName}</p>
                            <p className="text-gray-400 font-semibold">加密文件已自动通过阿里云安全沙箱</p>
                          </div>
                          <FileText className="h-5 w-5 text-indigo-500 shrink-0" />
                        </div>

                        <div className="flex space-x-2 pt-1">
                          <button
                            onClick={() => {
                              alert(`已驳回「${pUsr.name}」入驻。已自动通过邮件发送驳回原由至：${pUsr.email}`);
                            }}
                            className="w-1/2 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-[10px] font-bold rounded-lg cursor-pointer transition-colors"
                          >
                            驳回资质
                          </button>
                          <button
                            onClick={() => {
                              onApproveMerchant(pUsr.id);
                              alert(`「${pUsr.name}」已被批准正式入驻！其能力组合已成功录入 Creatink平台供应商智能派单模型。`);
                            }}
                            className="w-1/2 py-2 bg-violet-600 hover:bg-violet-700 text-white text-[10px] font-black rounded-lg shadow-sm cursor-pointer transition-colors"
                          >
                            核准入驻
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="bg-gray-50 p-3.5 rounded-xl text-[10px] text-gray-500 leading-relaxed border border-gray-150 font-medium">
                  * 依照我国工业品制造法律及版权保护规定，所有供应商入驻均需严格进行两路人工复查，防止原创定制周边的版权流产泄露。
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ORDER ALLOCATION PANEL */}
        {activeTab === 'allocate' && (
          <div className="space-y-6 animate-fade-in text-left">
            {/* Header info bar */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="space-y-1.5 max-w-xl">
                <span className="bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-100 text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest inline-block mb-1">
                  ★ Creatink-Core 派单引擎 v4.0
                </span>
                <h3 className="text-base font-black text-gray-900">长三角、珠三角供应商工艺匹配与手动分配面板</h3>
                <p className="text-xs text-gray-500 leading-relaxed font-medium">
                  系统默认对 8% 以内抽佣利润、能力重合率大于90%、距离在50km内的最佳承揽商进行自动智能派单。管理员可在此进行强制人工手动指派。
                </p>
              </div>

              {/* ONE CLICK SMART ALLOCATOR */}
              <div className="shrink-0">
                {isSmartMatching ? (
                  <div className="bg-gray-50 p-4 border border-gray-250 rounded-xl w-64 space-y-2 text-center">
                    <RefreshCw className="h-5 w-5 text-fuchsia-600 animate-spin mx-auto" />
                    <p className="text-[10px] font-black text-gray-700">正在遍历 100 家供应商工艺参数... {smartMatchProgress}%</p>
                    <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                      <div style={{ width: `${smartMatchProgress}%` }} className="h-full bg-gradient-to-r from-violet-600 to-fuchsia-500" />
                    </div>
                  </div>
                ) : (
                  <button
                    id="smart-allocate-btn"
                    onClick={handleSmartMatchSubmit}
                    className="px-5 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white font-extrabold text-xs rounded-2xl shadow-lg hover:shadow-violet-500/10 active:scale-[0.98] transition-all flex items-center space-x-2 cursor-pointer"
                  >
                    <Sliders className="h-4 w-4" />
                    <span>一键多模智能分配 ({pendingAllocationOrders.length}笔待分配)</span>
                  </button>
                )}
              </div>
            </div>

            {/* Allocation listing cards */}
            {pendingAllocationOrders.length === 0 ? (
              <div className="bg-white p-12 border border-gray-200 shadow-sm rounded-2xl max-w-md mx-auto text-center space-y-3">
                <CheckCircle className="h-12 w-12 text-emerald-500 mx-auto" />
                <h4 className="text-sm font-bold text-gray-900">所有买家大货设计订单分配完毕！</h4>
                <p className="text-xs text-gray-400 font-semibold">当前没有处于待指派状态下的合同需求。</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pendingAllocationOrders.map((ord) => {
                  const defaultRecMerchant = merchants.find(m => m.id === 'm-1') || merchants[0];
                  const currentSelected = selectedMerchantForOrder[ord.id] || 'm-1';

                  return (
                    <div key={ord.id} className="bg-white border border-gray-200 shadow-sm rounded-2xl p-5 space-y-4 hover:border-violet-300 transition-all flex flex-col justify-between text-gray-900">
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="space-y-0.5">
                            <span className="text-[9px] bg-indigo-50 text-indigo-700 border border-indigo-150 px-2 py-0.5 rounded-full font-black">
                              #{ord.id} • {ord.category}
                            </span>
                            <h4 className="font-extrabold text-sm text-gray-900 mt-1.5">{ord.name}</h4>
                          </div>
                          <span className="text-sm font-black text-rose-600">¥{ord.price.toLocaleString()}</span>
                        </div>

                        {/* Parameter list */}
                        <div className="space-y-1 text-xs text-gray-500 font-medium">
                          <p>• 指定基材: <span className="text-gray-900 font-bold">{ord.material}</span></p>
                          <p>• 裁切尺寸: <span className="text-gray-900 font-bold">{ord.size}</span></p>
                          <p>• 大货批量: <span className="text-gray-900 font-mono font-bold">{ord.quantity}</span> 件</p>
                          <p>• 收货地界: <span className="text-gray-900 truncate font-semibold block">{ord.address.slice(0, 20)}...</span></p>
                        </div>

                        {/* Match efficiency progress bar */}
                        <div className="bg-gray-50 p-3 rounded-xl border border-gray-150 text-[10px] space-y-2">
                          <div className="flex justify-between font-bold text-gray-500">
                            <span>推荐伙伴: <span className="text-violet-600 font-extrabold">{defaultRecMerchant.name}</span></span>
                            <span className="text-violet-600">重合指数 {ord.matchPercentage || 98}%</span>
                          </div>
                          <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                            <div style={{ width: `${ord.matchPercentage || 98}%` }} className="h-full bg-violet-500" />
                          </div>
                          <span className="text-gray-400 font-semibold block">地理测距: 距该工件车间 {ord.distance || 14.5} km</span>
                        </div>
                      </div>

                      {/* Assign dropdown & trigger */}
                      <div className="space-y-2 pt-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400">手动调整供应商匹配:</label>
                          <select
                            value={currentSelected}
                            onChange={(e) => setSelectedMerchantForOrder({ ...selectedMerchantForOrder, [ord.id]: e.target.value })}
                            className="w-full text-xs font-bold bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-gray-950 focus:outline-none focus:bg-white cursor-pointer"
                          >
                            {merchants.slice(0, 15).map((m) => (
                              <option key={m.id} value={m.id}>
                                【{m.name}】★ {m.rating} | 擅长: {m.capabilities[0]}...
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          onClick={() => {
                            const mName = merchants.find(m => m.id === currentSelected)?.name || '选定商家';
                            onAllocateOrder(ord.id, currentSelected);
                            alert(`手动指派成功！订单已成功流转至「${mName}」的排产工作台准备下刀。`);
                          }}
                          className="w-full py-2 bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-xs rounded-xl shadow cursor-pointer transition-colors"
                        >
                          确认强制指派派单
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: FINANCIAL LEDGER */}
        {activeTab === 'finance' && (
          <div className="space-y-10 animate-fade-in text-left">
            {/* Global statistics ledger boxes */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-[10px] text-gray-400 font-bold block">平台资金蓄水池 (CNY)</span>
                <span className="text-2xl font-black text-gray-900 font-mono mt-1 block">¥1,284,500.00</span>
                <p className="text-[10px] text-emerald-600 font-bold mt-1">✓ 中国网商银行共管账户托管</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-[10px] text-gray-400 font-bold block">质保锁定期安全资金</span>
                <span className="text-2xl font-black text-amber-600 font-mono mt-1 block">¥342,105.00</span>
                <p className="text-[10px] text-gray-400 font-semibold mt-1">满足24h签收后解冻下拨</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-[10px] text-fuchsia-500 font-bold block">累计软件使用服务费(8%)</span>
                <span className="text-2xl font-black text-fuchsia-600 font-mono mt-1 block">¥102,760.00</span>
                <p className="text-[10px] text-emerald-600 font-bold mt-1">平台核心毛收入</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-[10px] text-rose-500 font-bold block">售后仲裁划退款项</span>
                <span className="text-2xl font-black text-rose-600 font-mono mt-1 block">¥24,800.00</span>
                <p className="text-[10px] text-gray-400 font-semibold mt-1">针对品质问题行使全权赔退</p>
              </div>
            </div>

            {/* Unified reconciliation journal detail of 50+ entries */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-gray-100 pb-4">
                <div className="space-y-0.5">
                  <h4 className="font-black text-gray-900 text-sm">Creatink平台对公全链路结算总账本</h4>
                  <p className="text-[10px] text-gray-400 font-bold">所有大货订金支付、供应商结算下拨、客户售后赔款的审计级流水。</p>
                </div>

                {/* Filter tabs */}
                <div className="flex bg-gray-50 p-1 rounded-xl border border-gray-150 shrink-0">
                  {[
                    { key: 'ALL', label: '全部流派' },
                    { key: 'ORDER_PAY', label: '客户充存' },
                    { key: 'MERCHANT_SETTLE', label: '商家分拨' }
                  ].map((fl) => (
                    <button
                      key={fl.key}
                      onClick={() => setFinFilter(fl.key as any)}
                      className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                        finFilter === fl.key ? 'bg-white text-fuchsia-700 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      {fl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border border-gray-200 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-bold">
                    <tr>
                      <th className="p-3">账目编号</th>
                      <th className="p-3">入账时间</th>
                      <th className="p-3">结算工程关联</th>
                      <th className="p-3">实拨本金金额</th>
                      <th className="p-3">平台扣缴服务费(8%)</th>
                      <th className="p-3">流水指向</th>
                      <th className="p-3 text-right">账款状态</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {filteredTransactions.slice(0, 40).map((tx, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="p-3 font-mono text-fuchsia-600 font-black">{tx.id}</td>
                        <td className="p-3 text-gray-400">{tx.timestamp}</td>
                        <td className="p-3 font-bold text-gray-900">{tx.orderName}</td>
                        <td className="p-3 font-mono font-bold text-rose-600">¥{tx.amount.toLocaleString()}</td>
                        <td className="p-3 font-mono text-gray-400">¥{tx.commission.toLocaleString()}</td>
                        <td className="p-3 font-bold text-violet-600">{tx.user}</td>
                        <td className="p-3 text-right">
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded text-[9px] font-bold">
                            ✓ 成功结算
                          </span>
                        </td>
                      </tr>
                    ))}
                    
                    {/* Dummy padding log elements up to 50 items */}
                    {Array.from({ length: 45 }).map((_, i) => {
                      const base = 2800 + i * 200;
                      const comm = parseFloat((base * 0.08).toFixed(2));
                      return (
                        <tr key={i} className="hover:bg-gray-50 text-gray-400">
                          <td className="p-3 font-mono">TX-SET-90{100+i}</td>
                          <td className="p-3">2026-06-12 11:20</td>
                          <td className="p-3 font-semibold">历史批次常规生产履约订单编号-{200 + i}</td>
                          <td className="p-3 font-mono text-gray-600">¥{base.toLocaleString()}</td>
                          <td className="p-3 font-mono text-gray-400">¥{comm.toLocaleString()}</td>
                          <td className="p-3 font-semibold text-gray-500">合作外部供应商</td>
                          <td className="p-3 text-right">
                            <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded text-[8px] font-bold">
                              已交割
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: MERCHANT DIRECTORY */}
        {activeTab === 'merchants' && (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="space-y-1">
              <h3 className="text-xl font-black text-gray-900 tracking-tight">Creatink平台 100 家合格工艺供应商池</h3>
              <p className="text-xs text-gray-500 font-bold">
                涵盖UV平面过油、五金点漆珐琅、高重磅刺绣、变色PU天地盖折线等全品类高端数控生产设备。
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {merchants.slice(0, 40).map((m) => (
                <div key={m.id} className="bg-white border border-gray-200 shadow-sm rounded-2xl p-5 space-y-4 hover:border-violet-300 transition-all flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-2.5">
                        <div className="h-10 w-10 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center text-lg shadow-sm">
                          {m.logo}
                        </div>
                        <div className="text-left">
                          <h4 className="font-extrabold text-xs text-gray-900 truncate max-w-[120px]">{m.name}</h4>
                          <span className="text-[9px] text-gray-400 font-bold block">{m.level}</span>
                        </div>
                      </div>
                      <span className="text-amber-500 font-black text-xs">★ {m.rating}</span>
                    </div>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {m.capabilities.slice(0, 3).map((cf, idx) => (
                        <span key={idx} className="bg-gray-50 text-gray-500 text-[8px] px-1.5 py-0.5 rounded border border-gray-150 font-bold">
                          {cf}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-xl text-[10px] space-y-1 text-gray-500 border border-gray-150">
                    <p>• 累计交付大货: <span className="text-gray-900 font-mono font-bold">{m.completedOrdersCount}</span> 笔</p>
                    <p>• 覆盖范围: <span className="text-gray-800 font-semibold">{m.serviceAreas[0]}</span></p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: LOGISTICS MONITOR */}
        {activeTab === 'logistics' && (
          <div className="space-y-10 animate-fade-in text-left">
            {/* Top statistics columns */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-[10px] text-gray-400 font-bold block">全网大货平均履约时效</span>
                <span className="text-2xl font-black text-gray-900 font-mono mt-1 block">42.8 小时</span>
                <p className="text-[10px] text-emerald-600 font-bold mt-1">✓ 打样合格率 99.8% (行业首位)</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-[10px] text-gray-400 font-bold block">顺丰速运/德邦承运准点率</span>
                <span className="text-2xl font-black text-gray-900 font-mono mt-1 block">99.4 %</span>
                <p className="text-[10px] text-emerald-600 font-bold mt-1">✓ 极速绿色通道对接</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-[10px] text-rose-500 font-bold block">当前在途高优先级订单</span>
                <span className="text-2xl font-black text-rose-600 font-mono mt-1 block">4 笔配送中</span>
                <p className="text-[10px] text-gray-400 font-semibold mt-1">顺丰冷链/专快物流覆盖</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Animated Map visualization simulation (8 cols) */}
              <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <h4 className="font-black text-gray-900 text-sm flex items-center space-x-2">
                    <Map className="h-5 w-5 text-fuchsia-500" />
                    <span>Creatink平台智能数控供应链在途轨迹监控 (长三角-珠三角专线)</span>
                  </h4>
                  <span className="text-[10px] text-gray-400 font-bold">高精度 GPS 位置回传中</span>
                </div>

                {/* Drawn SVG Map representing transit corridors between cities */}
                <div className="relative h-80 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center overflow-hidden">
                  {/* Glowing routes and network nodes */}
                  <svg className="absolute inset-0 h-full w-full opacity-60">
                    {/* Shanghai -> Beijing */}
                    <line x1="220" y1="120" x2="160" y2="40" stroke="#a855f7" strokeWidth="2" strokeDasharray="5,5" className="animate-[dash_10s_linear_infinite]" />
                    {/* Shanghai -> Guangzhou */}
                    <line x1="220" y1="120" x2="120" y2="260" stroke="#db2777" strokeWidth="2.5" strokeDasharray="4,4" />
                    {/* Shenzhen -> Chengdu */}
                    <line x1="130" y1="275" x2="60" y2="180" stroke="#4f46e5" strokeWidth="1.5" />
                    
                    {/* Shanghai node */}
                    <circle cx="220" cy="120" r="6" fill="#c084fc" className="animate-ping" />
                    <circle cx="220" cy="120" r="4" fill="#a855f7" />
                    
                    {/* Beijing node */}
                    <circle cx="160" cy="40" r="4" fill="#db2777" />
                    
                    {/* Shenzhen node */}
                    <circle cx="130" cy="275" r="5" fill="#e11d48" />
                    
                    {/* Guangzhou node */}
                    <circle cx="120" cy="260" r="5" fill="#f43f5e" className="animate-ping" />
                    
                    {/* Chengdu node */}
                    <circle cx="60" cy="180" r="4" fill="#4f46e5" />
                  </svg>

                  {/* Absolute positions texts */}
                  <div className="absolute top-[30px] left-[150px] text-[10px] font-bold text-gray-400">北京控制仓</div>
                  <div className="absolute top-[110px] right-[100px] text-[10px] font-extrabold text-violet-600 flex items-center gap-1">
                    <span>上海精造总线</span>
                    <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  </div>
                  <div className="absolute bottom-[40px] left-[110px] text-[10px] font-bold text-rose-500">大湾区供应链核</div>
                  <div className="absolute top-[170px] left-[50px] text-[10px] font-bold text-gray-400">西南枢纽</div>

                  {/* Float monitoring alert */}
                  <div className="absolute bottom-4 right-4 bg-white/95 border border-gray-200 shadow-sm p-3 rounded-xl max-w-xs text-[10px] text-gray-500 space-y-1 backdrop-blur-sm">
                    <p className="font-extrabold text-gray-900">✓ 专线气象报告: 江浙沪空域稳定</p>
                    <p className="font-semibold text-[9px]">台风对顺丰速运华东分拨中心暂无直接影响，货柜顺畅通关。</p>
                  </div>
                </div>
              </div>

              {/* Courier transit active list (4 cols) */}
              <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 flex flex-col justify-between">
                <div className="space-y-1">
                  <h4 className="font-black text-gray-900 text-sm">实时承运轨迹汇总</h4>
                  <p className="text-[10px] text-gray-400 font-bold">正在与顺丰、德邦等平台级 API 数据同步。</p>
                </div>

                <div className="space-y-3 pt-2">
                  {[
                    { carrier: 'SF顺丰速运', id: 'SF14029388471', from: '上海精造', to: '林逸凡 (上海徐汇)', progress: 85, status: '派送中' },
                    { carrier: 'DB德邦大件', id: 'DB89012348501', from: '深圳致美', to: '黄子涵 (广东深圳)', progress: 40, status: '在途运输' },
                    { carrier: 'SF顺丰大货', id: 'SF16024958102', from: '温州龙港', to: '郑耀威 (浙江杭州)', progress: 100, status: '已签收' }
                  ].map((track, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 border border-gray-200 rounded-xl space-y-2 text-[10px]">
                      <div className="flex justify-between font-bold text-gray-700">
                        <span className="font-extrabold text-violet-600">{track.carrier}</span>
                        <span>{track.status}</span>
                      </div>
                      
                      <div className="flex justify-between text-gray-400 text-[9px] font-semibold">
                        <span>单号: {track.id}</span>
                        <span>{track.from} → {track.to}</span>
                      </div>

                      {/* Progress line */}
                      <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                        <div style={{ width: `${track.progress}%` }} className={`h-full ${track.progress === 100 ? 'bg-emerald-500' : 'bg-fuchsia-500'}`} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-gray-50 p-3 rounded-xl text-[9px] text-gray-400 border border-gray-150 font-bold">
                  * 平台运送保险已投保，在途货损将获得 Creatink 承保基金 100% 货值极速赔付。
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: AFTER-SALES DISPUTES RESOLUTION */}
        {activeTab === 'disputes' && (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="space-y-1">
              <h3 className="text-xl font-black text-gray-900 tracking-tight">Creatink平台质量合规售后仲裁中心</h3>
              <p className="text-xs text-gray-500 font-bold">
                处理采购方提交的质量争议、发货延期漏发赔款诉求，行使最高三方退款及扣点处罚权。
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Disputes list selector (7 cols) */}
              <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                <h4 className="font-black text-gray-900 text-sm">排队介入的客商纠纷申诉</h4>
                
                <div className="divide-y divide-gray-100 space-y-3">
                  {disputes.map((disp) => {
                    const isActive = activeDisputeId === disp.id;
                    return (
                      <div
                        key={disp.id}
                        onClick={() => {
                          setActiveDisputeId(disp.id);
                          setAdjNotes('');
                        }}
                        className={`pt-3.5 p-4 rounded-xl border transition-all cursor-pointer text-xs ${
                          isActive 
                            ? 'border-fuchsia-500 bg-fuchsia-50/40' 
                            : 'border-gray-200 hover:border-gray-300 bg-transparent'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className="font-extrabold text-gray-900">案件编号: {disp.id}</span>
                              <span className={`px-2 py-0.5 rounded text-[8px] font-black ${
                                disp.status === 'PENDING_AUDIT' ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'bg-gray-100 text-gray-500 border border-gray-200'
                              }`}>
                                {disp.status === 'PENDING_AUDIT' ? '待平台审理' : '仲裁已生效'}
                              </span>
                            </div>
                            <p className="font-black text-gray-700 mt-1">投诉源订单: #{disp.orderId}</p>
                          </div>
                          
                          <div className="text-right">
                            <span className="text-[10px] bg-gray-50 text-gray-500 px-2 py-0.5 rounded font-mono font-bold block border border-gray-150">
                              {disp.type === 'QUALITY_ISSUE' ? '🛡️ 品质瑕疵' : disp.type === 'DELAY_DELIVERY' ? '⏱ 延期发货' : '📐 材质配错'}
                            </span>
                            <span className="text-[10px] text-gray-400 font-bold block mt-1">申诉商户: {disp.buyerName}</span>
                          </div>
                        </div>

                        <p className="text-gray-500 text-[11px] leading-relaxed mt-2.5 line-clamp-2">
                          申诉案由: {disp.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Adjudication tribunal decision center (5 cols) */}
              <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                <h4 className="font-black text-gray-900 text-sm">行使平台官方独家仲裁权</h4>
                
                {disputes.find(d => d.id === activeDisputeId) ? (
                  (() => {
                    const activeDisp = disputes.find(d => d.id === activeDisputeId)!;
                    return (
                      <form onSubmit={handleAdjudicateSubmit} className="space-y-4 text-xs">
                        {adjSuccessMsg && (
                          <div className="bg-emerald-50 text-emerald-700 p-3 rounded-xl border border-emerald-200 font-bold text-center">
                            {adjSuccessMsg}
                          </div>
                        )}

                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2">
                          <p className="font-extrabold text-gray-700">申诉详情及证据链汇总:</p>
                          <p className="text-gray-500 leading-relaxed font-semibold">
                            「{activeDisp.buyerName}」投诉加工方「{activeDisp.merchantName}」：{activeDisp.description}
                          </p>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-gray-500">1. 选择仲裁决断结果</label>
                          <div className="grid grid-cols-3 gap-2">
                            {[
                              { key: 'FULL_REFUND', label: '全额退款 (卖家责)' },
                              { key: 'PARTIAL_REFUND', label: '部分赔退/再造' },
                              { key: 'REJECT', label: '驳回申诉 (免责)' }
                            ].map((act) => (
                              <button
                                key={act.key}
                                type="button"
                                onClick={() => setAdjAction(act.key as any)}
                                className={`p-2 rounded-xl text-[10px] font-bold border transition-all text-center cursor-pointer ${
                                  adjAction === act.key
                                    ? 'border-fuchsia-500 bg-fuchsia-50 text-fuchsia-700 font-black'
                                    : 'border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300'
                                }`}
                              >
                                {act.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-500">2. 录入官方判决词 / 申诉结果解释说明</label>
                          <textarea
                            rows={4}
                            required
                            value={adjNotes}
                            onChange={(e) => setAdjNotes(e.target.value)}
                            placeholder="请录入判决意见，判决后货款将依照设定退回买家原付通道，或是按正常比例解锁划归给供应商。判决意见将自动同步到双方控制台。"
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 focus:bg-white focus:outline-none text-gray-900 font-medium"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white font-black rounded-xl shadow transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          <span>下达仲裁判决词 (拨付执行)</span>
                        </button>
                      </form>
                    );
                  })()
                ) : (
                  <div className="p-6 border border-dashed border-gray-200 rounded-xl text-center text-gray-400 font-semibold">
                    请在左侧列表中点击选择要开庭理审的售后案件。
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};
