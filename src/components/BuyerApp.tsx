import React, { useState, useRef } from 'react';
import { 
  ShoppingBag, Layers, Calculator, User, Upload, ArrowRight, Check, CheckCircle2, 
  MapPin, Clock, History, AlertCircle, Sparkles, Shield, ChevronRight, HelpCircle, 
  CreditCard, Loader2, Download, Package, ArrowLeft, Send
} from 'lucide-react';
import { Order, OrderStatus, SavedAddress, SpendRecord, getCarrierLabel } from '../types';
import { MATERIAL_OPTIONS, SIZE_OPTIONS, PRODUCT_CATEGORIES } from '../data/mockData';

interface BuyerAppProps {
  orders: Order[];
  onCreateOrder: (newOrder: Order) => void;
  savedAddresses: SavedAddress[];
  spendRecords: SpendRecord[];
  onAddAddress: (addr: SavedAddress) => void;
  onDeleteAddress: (id: string) => void;
  onUpdateAddress: (addr: SavedAddress) => void;
  onAddDispute: (orderId: string, type: string, desc: string) => void;
  onPayOrder: (orderId: string) => void;
}

export const BuyerApp: React.FC<BuyerAppProps> = ({
  orders,
  onCreateOrder,
  savedAddresses,
  spendRecords,
  onAddAddress,
  onDeleteAddress,
  onUpdateAddress,
  onAddDispute,
  onPayOrder
}) => {
  const [activeTab, setActiveTab] = useState<'home' | 'checkout' | 'orders' | 'profile'>('home');
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [selectedProductForCheckout, setSelectedProductForCheckout] = useState<typeof PRODUCT_CATEGORIES[0] | null>(null);

  // Address modal/states
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);
  const [addressName, setAddressName] = useState('');
  const [addressPhone, setAddressPhone] = useState('');
  const [addressArea, setAddressArea] = useState('');
  const [addressDetail, setAddressDetail] = useState('');

  // Spending record list
  const [activeOrderFilter, setActiveOrderFilter] = useState<'ALL' | 'PENDING' | 'PRODUCTION' | 'SHIPPED' | 'COMPLETED'>('ALL');

  // Calculator states
  const [calcCat, setCalcCat] = useState('亚克力类');
  const [calcMat, setCalcMat] = useState('进口3mm高透亚克力');
  const [calcSize, setCalcSize] = useState('5cm x 5cm');
  const [calcQty, setCalcQty] = useState(100);

  // Checkout states
  const [uploadedDesign, setUploadedDesign] = useState<string | null>(null);
  const [checkoutMat, setCheckoutMat] = useState('');
  const [checkoutSize, setCheckoutSize] = useState('');
  const [checkoutQty, setCheckoutQty] = useState(100);
  const [checkoutAddressId, setCheckoutAddressId] = useState(savedAddresses[0]?.id || '');
  const [checkoutPreviewMode, setCheckoutPreviewMode] = useState<'BLUEPRINT' | 'AI_MOCKUP'>('BLUEPRINT');
  const [isMember, setIsMember] = useState(false);
  const [showMembershipModal, setShowMembershipModal] = useState(false);
  const [isPayingMembership, setIsPayingMembership] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [aiMockupPrompt, setAiMockupPrompt] = useState('');
  const [generatedMockupUrl, setGeneratedMockupUrl] = useState<string | null>(null);
  const [isGeneratingMockup, setIsGeneratingMockup] = useState(false);
  const [aiGenerationError, setAiGenerationError] = useState('');
  const [showAiGenerationPayment, setShowAiGenerationPayment] = useState(false);
  const [isProcessingAiPayment, setIsProcessingAiPayment] = useState(false);

  // Order placing states
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [placedOrderSuccess, setPlacedOrderSuccess] = useState<Order | null>(null);
  const [showPayOrderModal, setShowPayOrderModal] = useState<Order | null>(null);

  // Dispute state
  const [disputeOrderId, setDisputeOrderId] = useState('');
  const [disputeType, setDisputeType] = useState('QUALITY_ISSUE');
  const [disputeDesc, setDisputeDesc] = useState('');
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [disputeSuccessMessage, setDisputeSuccessMessage] = useState('');

  // References for drag-and-drop
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Default custom designs
  const SAMPLE_DESIGNS = [
    { name: '灵动极光二次元立牌设计.png', url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=120&auto=format&fit=crop&q=80' },
    { name: '赛博朋克镭射原画画稿.png', url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=120&auto=format&fit=crop&q=80' },
    { name: '古风山水水墨帆布包设计.png', url: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=120&auto=format&fit=crop&q=80' }
  ];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    setGeneratedMockupUrl(null);
    setAiGenerationError('');
    setIsUploading(true);
    setUploadProgress(10);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          const reader = new FileReader();
          reader.onloadend = () => {
            setUploadedDesign(reader.result as string);
            setIsUploading(false);
          };
          reader.readAsDataURL(file);
          return 100;
        }
        return prev + 30;
      });
    }, 150);
  };

  const handleChooseSampleDesign = (url: string) => {
    setGeneratedMockupUrl(null);
    setAiGenerationError('');
    setIsUploading(true);
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploadedDesign(url);
          setIsUploading(false);
          return 100;
        }
        return prev + 25;
      });
    }, 100);
  };

  const getCategoryFromClass = (catClass: string) => {
    if (catClass.includes('亚克力')) return '亚克力类';
    if (catClass.includes('包装') || catClass.includes('盒')) return '其它创新类';
    if (catClass.includes('纸') || catClass.includes('印刷')) return '纸质印刷类';
    if (catClass.includes('布') || catClass.includes('帆布') || catClass.includes('挂毯')) return '布艺周边类';
    return '其它创新类';
  };

  const handleQuickCheckout = (prod: typeof PRODUCT_CATEGORIES[0]) => {
    setSelectedProductForCheckout(prod);
    const categoryName = getCategoryFromClass(prod.name);
    setCheckoutMat(MATERIAL_OPTIONS[categoryName][0]);
    setCheckoutSize(SIZE_OPTIONS[categoryName][0]);
    setCheckoutQty(100);
    setActiveTab('checkout');
  };

  const handleGenerateAiMockup = async () => {
    if (!uploadedDesign) {
      setAiGenerationError('请先上传设计稿，或选择一张示例设计稿。');
      return;
    }

    const endpoint = import.meta.env.VITE_AI_IMAGE_ENDPOINT?.trim();
    if (!endpoint) {
      setAiGenerationError('AI 生图服务当前未启用。');
      return;
    }

    setIsGeneratingMockup(true);
    setAiGenerationError('');
    setCheckoutPreviewMode('AI_MOCKUP');

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiMockupPrompt.trim(),
          productName: selectedProductForCheckout?.name || '创意定制制品',
          material: checkoutMat,
          size: checkoutSize,
          imageDataUrl: uploadedDesign.startsWith('data:image/') ? uploadedDesign : undefined,
          referenceImageUrl: uploadedDesign.startsWith('https://') ? uploadedDesign : undefined,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || typeof payload.imageDataUrl !== 'string') {
        throw new Error(payload.error || 'AI 生图失败，请稍后重试。');
      }

      setGeneratedMockupUrl(payload.imageDataUrl);
    } catch (error) {
      setAiGenerationError(error instanceof Error ? error.message : 'AI 生图失败，请稍后重试。');
    } finally {
      setIsGeneratingMockup(false);
    }
  };

  const handleRequestAiMockup = () => {
    if (!uploadedDesign) {
      setAiGenerationError('请先上传设计稿，或选择一张示例设计稿。');
      setCheckoutPreviewMode('AI_MOCKUP');
      return;
    }
    setShowAiGenerationPayment(true);
  };

  const handleConfirmAiMockupPayment = () => {
    setIsProcessingAiPayment(true);
    setTimeout(() => {
      setIsProcessingAiPayment(false);
      setShowAiGenerationPayment(false);
      void handleGenerateAiMockup();
    }, 800);
  };

  const calculateDynamicPrice = (category: string, mat: string, size: string, qty: number) => {
    let base = 5.0;
    if (category === '亚克力类') base = 3.86;
    else if (category === '纸质印刷类') base = 1.2;
    else if (category === '布艺周边类') base = 12.5;
    else if (category === '其它创新类') base = 18.0;

    // Adjust based on size
    if (size.includes('10cm') || size.includes('8cm')) base *= 1.3;
    if (size.includes('15cm') || size.includes('12cm')) base *= 1.8;
    if (size.includes('20cm') || size.includes('A5')) base *= 2.5;
    if (size.includes('A4') || size.includes('B5') || size.includes('加宽') || size.includes('大版')) base *= 3.2;

    // Adjust based on material
    if (mat.includes('磨砂') || mat.includes('防泼水') || mat.includes('触感纸') || mat.includes('古铜')) base *= 1.2;
    if (mat.includes('炫彩') || mat.includes('特种') || mat.includes('变色') || mat.includes('进口')) base *= 1.4;

    // Quantity discounts
    let discount = 1.0;
    if (qty >= 1000) discount = 0.65;
    else if (qty >= 500) discount = 0.75;
    else if (qty >= 200) discount = 0.85;
    else if (qty >= 100) discount = 0.92;

    const unitPrice = parseFloat((base * discount).toFixed(2));
    const totalPrice = parseFloat((unitPrice * qty).toFixed(2));
    return { unitPrice, totalPrice };
  };

  const getDynamicStartPriceDesc = (prod: typeof PRODUCT_CATEGORIES[0]) => {
    const cat = getCategoryFromClass(prod.name);
    const defaultMat = MATERIAL_OPTIONS[cat]?.[0] || '';
    const defaultSize = prod.sizes?.[0] || SIZE_OPTIONS[cat]?.[0] || '';
    const { unitPrice } = calculateDynamicPrice(cat, defaultMat, defaultSize, 1);
    
    const formattedPrice = unitPrice % 1 === 0 ? unitPrice.toString() : unitPrice.toFixed(1);
    return `¥${formattedPrice} 起`;
  };

  const activeCheckoutCat = selectedProductForCheckout ? getCategoryFromClass(selectedProductForCheckout.name) : '亚克力类';
  const checkoutPricing = calculateDynamicPrice(
    activeCheckoutCat,
    checkoutMat || MATERIAL_OPTIONS[activeCheckoutCat][0],
    checkoutSize || SIZE_OPTIONS[activeCheckoutCat][0],
    checkoutQty
  );

  const calcPricing = calculateDynamicPrice(calcCat, calcMat, calcSize, calcQty);

  // Address handlers
  const handleOpenAddressForm = (addr?: SavedAddress) => {
    if (addr) {
      setEditingAddress(addr);
      setAddressName(addr.name);
      setAddressPhone(addr.phone);
      setAddressArea(addr.area);
      setAddressDetail(addr.detail);
    } else {
      setEditingAddress(null);
      setAddressName('');
      setAddressPhone('');
      setAddressArea('');
      setAddressDetail('');
    }
    setShowAddressForm(true);
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressName || !addressPhone || !addressArea || !addressDetail) return;

    if (editingAddress) {
      onUpdateAddress({
        ...editingAddress,
        name: addressName,
        phone: addressPhone,
        area: addressArea,
        detail: addressDetail
      });
    } else {
      onAddAddress({
        id: 'addr-' + Date.now(),
        name: addressName,
        phone: addressPhone,
        area: addressArea,
        detail: addressDetail,
        isDefault: savedAddresses.length === 0
      });
    }
    setShowAddressForm(false);
  };

  const handlePayMembership = () => {
    setIsPayingMembership(true);
    setTimeout(() => {
      setIsPayingMembership(false);
      setIsMember(true);
      setShowMembershipModal(false);
    }, 1500);
  };

  const handlePlaceOrder = () => {
    if (!uploadedDesign) {
      alert('请上传您的定制设计图稿');
      return;
    }
    if (!checkoutMat || !checkoutSize) {
      alert('请选择材质与尺寸选项');
      return;
    }

    const selectedAddr = savedAddresses.find(a => a.id === checkoutAddressId) || savedAddresses[0];
    if (!selectedAddr) {
      alert('请先在个人中心添加或选择收货地址');
      return;
    }

    setIsSubmittingOrder(true);
    
    setTimeout(() => {
      const orderId = `O-${Math.floor(Math.random() * 900) + 1100}`;
      const newOrder: Order = {
        id: orderId,
        name: `${selectedProductForCheckout?.name || '创意定制周边'}-${checkoutQty}件`,
        category: activeCheckoutCat,
        image: selectedProductForCheckout?.image || PRODUCT_CATEGORIES[0].image,
        price: checkoutPricing.totalPrice,
        customerName: '林逸凡',
        customerAvatar: '林',
        date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        status: OrderStatus.PENDING_PAYMENT,
        material: checkoutMat,
        size: checkoutSize,
        quantity: checkoutQty,
        address: `${selectedAddr.area} ${selectedAddr.detail}`,
        phone: selectedAddr.phone,
        buyerName: selectedAddr.name,
        designFile: uploadedDesign,
        isPremiumAI: checkoutPreviewMode === 'AI_MOCKUP' && isMember,
        distance: parseFloat((5 + Math.random() * 20).toFixed(1)),
        matchPercentage: Math.floor(88 + Math.random() * 11)
      };

      onCreateOrder(newOrder);
      setIsSubmittingOrder(false);
      setPlacedOrderSuccess(newOrder);
      setShowPayOrderModal(newOrder);
    }, 1200);
  };

  const handleConfirmOrderPayment = () => {
    if (showPayOrderModal) {
      onPayOrder(showPayOrderModal.id);
      setShowPayOrderModal(null);
      setPlacedOrderSuccess(null);
      setActiveTab('orders');
    }
  };

  const handleOpenDispute = (order: Order) => {
    setDisputeOrderId(order.id);
    setDisputeType('QUALITY_ISSUE');
    setDisputeDesc('');
    setShowDisputeModal(true);
    setDisputeSuccessMessage('');
  };

  const handleSubmitDispute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeDesc.trim()) return;

    onAddDispute(disputeOrderId, disputeType, disputeDesc);
    setDisputeSuccessMessage('您的售后申请已提交平台审核！我们将会在24小时内介入处理。');
    setTimeout(() => {
      setShowDisputeModal(false);
      setDisputeSuccessMessage('');
    }, 2500);
  };

  const filteredOrders = orders.filter(o => {
    if (o.buyerName !== '林逸凡') return false; // Only show Buyer's own orders
    if (activeOrderFilter === 'ALL') return true;
    if (activeOrderFilter === 'PENDING') return o.status === OrderStatus.PENDING_PAYMENT || o.status === OrderStatus.PENDING_ALLOCATION;
    if (activeOrderFilter === 'PRODUCTION') return o.status === OrderStatus.IN_PRODUCTION;
    if (activeOrderFilter === 'SHIPPED') return o.status === OrderStatus.SHIPPED;
    if (activeOrderFilter === 'COMPLETED') return o.status === OrderStatus.COMPLETED || o.status === OrderStatus.DISPUTED || o.status === OrderStatus.REFUNDED;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-gray-800 pb-20">
      {/* Buyer Secondary Nav */}
      <div className="bg-white border-b border-gray-100 shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex justify-between items-center h-12">
          <div className="flex space-x-6 text-sm font-semibold text-gray-500">
            <button
              onClick={() => { setActiveTab('home'); setShowAllProducts(false); }}
              className={`hover:text-indigo-600 transition-colors ${activeTab === 'home' ? 'text-indigo-600 border-b-2 border-indigo-600 h-12 flex items-center' : ''}`}
            >
              工坊首页
            </button>
            <button
              onClick={() => {
                if (!selectedProductForCheckout) {
                  setSelectedProductForCheckout(PRODUCT_CATEGORIES[0]);
                  setCheckoutMat(MATERIAL_OPTIONS['亚克力类'][0]);
                  setCheckoutSize(SIZE_OPTIONS['亚克力类'][0]);
                }
                setActiveTab('checkout');
              }}
              className={`hover:text-indigo-600 transition-colors ${activeTab === 'checkout' ? 'text-indigo-600 border-b-2 border-indigo-600 h-12 flex items-center' : ''}`}
            >
              极智下单页
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`hover:text-indigo-600 transition-colors ${activeTab === 'orders' ? 'text-indigo-600 border-b-2 border-indigo-600 h-12 flex items-center' : ''}`}
            >
              我的订单库 ({orders.filter(o => o.buyerName === '林逸凡').length})
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`hover:text-indigo-600 transition-colors ${activeTab === 'profile' ? 'text-indigo-600 border-b-2 border-indigo-600 h-12 flex items-center' : ''}`}
            >
              个人中心
            </button>
          </div>
          <div className="flex items-center space-x-2 text-xs font-bold text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
            <Shield className="h-3.5 w-3.5 text-amber-500" />
            <span>Creatink 商家安全赔付履约险 • 已承保</span>
          </div>
        </div>
      </div>

      {/* Main Content Areas */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        
        {/* TAB 1: HOME PAGE */}
        {activeTab === 'home' && (
          <div className="space-y-10 animate-fade-in">
            {/* Hero Board Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#7F0019] via-[#660011] to-[#4d000a] text-white py-16 md:py-24 px-8 md:px-12 shadow-xl border border-[#4d000a]/50">
              <div className="absolute top-0 right-0 h-full w-1/2 opacity-25 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#db5369] via-[#7f0019] to-transparent"></div>
              
              <div className="relative z-10 max-w-xl space-y-6">
                {/* Creatink Text Brand Label */}
                <div className="flex items-center space-x-2">
                  <span className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
                    Creatink
                  </span>
                  <span className="text-xs bg-white/10 px-2 py-1 rounded text-pink-200 tracking-wider font-semibold font-mono uppercase">
                    Creative
                  </span>
                </div>

                <div className="space-y-3">

                  <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
                    印计创想，创意无限
                  </h2>
                </div>

                <p className="text-base text-red-100/90 leading-relaxed font-medium">
                  为每一份创意提供极致的物理表达。我们不仅制造商品，更在为您构建 brand 与艺术的连接。
                </p>

                <div className="flex flex-wrap gap-4 pt-2">
                  <button
                    onClick={() => {
                      setSelectedProductForCheckout(PRODUCT_CATEGORIES[0]);
                      setCheckoutMat(MATERIAL_OPTIONS['亚克力类'][0]);
                      setCheckoutSize(SIZE_OPTIONS['亚克力类'][0]);
                      setActiveTab('checkout');
                    }}
                    className="flex items-center space-x-1.5 bg-white text-[#7F0019] font-extrabold text-sm px-6 py-3 rounded-xl shadow-md hover:bg-red-50 transition-all transform hover:-translate-y-0.5"
                  >
                    <span>立即免费设计打样</span>
                    <ArrowRight className="h-4 w-4 text-[#7F0019]" />
                  </button>
                  <button
                    onClick={() => setShowAllProducts(true)}
                    className="flex items-center space-x-1.5 bg-[#7F0019]/60 text-red-100 ring-1 ring-[#7F0019] font-bold text-sm px-5 py-3 rounded-xl hover:bg-[#7F0019]/80 transition-all transform hover:-translate-y-0.5"
                  >
                    <span>全工艺 12 大品类</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Product Category Showcase */}
            {!showAllProducts ? (
              <div className="space-y-6">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <h3 className="text-xl font-black text-gray-900 tracking-tight flex items-center space-x-2">
                      <span className="h-5 w-1.5 bg-indigo-600 rounded-full" />
                      <span>精品推荐制品分类</span>
                    </h3>
                    <p className="text-xs text-gray-500">
                      首批精选四大核心制品，一比一全网最高精度，无拼版杂色，独立品控。
                    </p>
                  </div>
                  <button
                    id="view-all-products-btn"
                    onClick={() => setShowAllProducts(true)}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
                  >
                    <span>查看全部制品 (12大品类)</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Grid of 4 Pre-rendered core items */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {PRODUCT_CATEGORIES.slice(0, 4).map((prod) => (
                    <div 
                      key={prod.id} 
                      className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md hover:border-gray-200 flex flex-col h-full"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                        <img 
                          src={prod.image} 
                          alt={prod.name} 
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full">
                          <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider">{getDynamicStartPriceDesc(prod)}</span>
                        </div>
                      </div>
                      <div className="p-4 flex flex-col flex-grow justify-between space-y-4">
                        <div className="space-y-1">
                          <h4 className="font-extrabold text-sm text-gray-900 group-hover:text-indigo-600 transition-colors">
                            {prod.name}
                          </h4>
                          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                            {prod.desc}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 flex-wrap">
                          {prod.crafts.map((cf, idx) => (
                            <span key={idx} className="bg-slate-50 text-gray-500 text-[10px] px-1.5 py-0.5 rounded border border-gray-100 font-semibold">
                              {cf}
                            </span>
                          ))}
                        </div>
                        <button
                          onClick={() => handleQuickCheckout(prod)}
                          className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl transition-colors flex items-center justify-center space-x-1"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>立即定制设计</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              // All 12 custom crafts expanded subpage
              <div className="space-y-6">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowAllProducts(false)}
                    className="p-1.5 bg-white border border-gray-200 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-50 shadow-sm transition-all"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <div className="space-y-1">
                    <h3 className="text-xl font-black text-gray-900 tracking-tight flex items-center space-x-1.5">
                      <span>全工艺工艺品类库 (12大品类)</span>
                      <span className="bg-indigo-50 text-indigo-600 text-[10px] px-2 py-0.5 rounded-full font-bold">已覆盖 238 家头部供应商</span>
                    </h3>
                    <p className="text-xs text-gray-500">
                      Creatink 官方联合推荐定制体系，支持混合材质裁切与多工艺叠加。
                    </p>
                  </div>
                </div>

                {/* Grid of 12 complete categories */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {PRODUCT_CATEGORIES.map((prod) => (
                    <div 
                      key={prod.id} 
                      className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col h-full"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                        <img 
                          src={prod.image} 
                          alt={prod.name} 
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-2 right-2 bg-black/65 backdrop-blur-md px-2.5 py-1 rounded-full">
                          <span className="text-[10px] font-black text-amber-400">{getDynamicStartPriceDesc(prod)}</span>
                        </div>
                      </div>
                      <div className="p-4 flex-grow flex flex-col justify-between space-y-3">
                        <div>
                          <h4 className="font-extrabold text-sm text-gray-900 group-hover:text-indigo-600 transition-colors">
                            {prod.name}
                          </h4>
                          <p className="text-xs text-gray-500 mt-1 leading-relaxed line-clamp-2">
                            {prod.desc}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {prod.crafts.map((cf, idx) => (
                            <span key={idx} className="bg-slate-100 text-slate-600 text-[9px] px-1.5 py-0.5 rounded font-bold">
                              {cf}
                            </span>
                          ))}
                        </div>
                        <button
                          onClick={() => handleQuickCheckout(prod)}
                          className="w-full mt-2 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center space-x-1 shadow-sm"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>立即选择设计下单</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Middle Section: Price Calculator and Material Templates */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Box 1: Material & Cut Template Archiver */}
              <div className="lg:col-span-1 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <h4 className="font-black text-gray-900 flex items-center space-x-2">
                    <Layers className="h-5 w-5 text-indigo-500" />
                    <span>设计素材与刀模模版</span>
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    所有制品均自带出气孔避让、出血线剪裁模板。点击下方直接下载原厂标准 PSD / CDR / AI 格式刀线工程图，确保成品率 100%。
                  </p>
                </div>

                <div className="space-y-2.5">
                  {[
                    { name: '亚克力立牌-15x15cm通用刀模模板.zip', format: 'PSD / AI', size: '4.8MB' },
                    { name: '特种天地盖纸盒-折合模切折线图.zip', format: 'CDR / PDF', size: '12.4MB' },
                    { name: '重磅帆布袋提手受力点安全范围.png', format: 'PNG', size: '1.2MB' }
                  ].map((tpl, i) => (
                    <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                      <div className="flex items-center space-x-2 overflow-hidden">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 font-extrabold text-[10px]">
                          ZIP
                        </div>
                        <div className="overflow-hidden">
                          <p className="text-xs font-bold text-gray-800 truncate">{tpl.name}</p>
                          <p className="text-[10px] text-gray-400 font-medium">{tpl.format} • {tpl.size}</p>
                        </div>
                      </div>
                      <button className="p-1.5 hover:bg-indigo-50 text-indigo-600 rounded-lg transition-colors">
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="bg-indigo-50 rounded-xl p-3 border border-indigo-100 flex items-start space-x-2">
                  <HelpCircle className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-indigo-700 font-medium leading-relaxed">
                    * 上传图稿时请将所有文字转为轮廓曲线(Create Outlines)，调色盘统一选用 CMYK 格式以避免由于色差引起生产纠纷。
                  </p>
                </div>
              </div>

              {/* Box 2 & 3: Price Preview Interactive Calculator */}
              <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col justify-between">
                <div className="space-y-1">
                  <h4 className="font-black text-gray-900 flex items-center space-x-2">
                    <Calculator className="h-5 w-5 text-indigo-500" />
                    <span>原厂智能报价核算器</span>
                  </h4>
                  <p className="text-xs text-gray-500">
                    透明定价，杜绝中间差价。选择对应材质与批量即可实时预测底线出厂成本。
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-600">制品类别</label>
                      <select
                        value={calcCat}
                        onChange={(e) => {
                          const cat = e.target.value;
                          setCalcCat(cat);
                          setCalcMat(MATERIAL_OPTIONS[cat][0]);
                          setCalcSize(SIZE_OPTIONS[cat][0]);
                        }}
                        className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="亚克力类">亚克力类</option>
                        <option value="纸质印刷类">纸质印刷类</option>
                        <option value="布艺周边类">布艺周边类</option>
                        <option value="其它创新类">其它创新类</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-600">特选工艺材质</label>
                      <select
                        value={calcMat}
                        onChange={(e) => setCalcMat(e.target.value)}
                        className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {MATERIAL_OPTIONS[calcCat].map((m, i) => (
                          <option key={i} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-600">成品裁切尺寸</label>
                      <select
                        value={calcSize}
                        onChange={(e) => setCalcSize(e.target.value)}
                        className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {SIZE_OPTIONS[calcCat].map((s, i) => (
                          <option key={i} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-600">定制批量 (当前数量: {calcQty}个)</label>
                      <input
                        type="range"
                        min="10"
                        max="2000"
                        step="10"
                        value={calcQty}
                        onChange={(e) => setCalcQty(parseInt(e.target.value))}
                        className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                      <div className="flex justify-between text-[10px] text-gray-400 font-bold">
                        <span>10个 (起订)</span>
                        <span>500个 (七五折)</span>
                        <span>2000个 (最高大货优惠)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quotation summary card */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
                  <div className="text-left space-y-1">
                    <p className="text-xs font-bold text-slate-500">
                      计算配置：{calcMat} • {calcSize}
                    </p>
                    <div className="flex items-baseline space-x-1.5">
                      <span className="text-[10px] text-gray-400 font-bold">单价参考:</span>
                      <span className="text-sm font-black text-indigo-600">¥{calcPricing.unitPrice}</span>
                      <span className="text-[10px] text-gray-400 font-semibold">/件</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <span className="text-[10px] text-gray-400 font-bold block">预估总造价:</span>
                      <span className="text-2xl font-black text-gray-900">¥{calcPricing.totalPrice.toLocaleString()}</span>
                    </div>
                    <button
                      onClick={() => {
                        const matchedProduct = PRODUCT_CATEGORIES.find(p => p.name.includes(calcCat.slice(0, 3))) || PRODUCT_CATEGORIES[0];
                        setSelectedProductForCheckout(matchedProduct);
                        setCheckoutMat(calcMat);
                        setCheckoutSize(calcSize);
                        setCheckoutQty(calcQty);
                        setActiveTab('checkout');
                      }}
                      className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold rounded-xl transition-all shadow-sm flex items-center space-x-1"
                    >
                      <span>去下单</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CHECKOUT & DESIGN PAGE */}
        {activeTab === 'checkout' && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h3 className="text-xl font-black text-gray-900 tracking-tight">智能排产下单工作台</h3>
              <p className="text-xs text-gray-500">
                支持高拟真度平面蓝图生成与一键式 AIGC 实物光线渲染，全流程跟踪保障交付。
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Form: Parameters & Upload (7 cols) */}
              <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-6">
                
                {/* 1. Category selector */}
                <div className="space-y-3">
                  <label className="text-xs font-black text-gray-700 uppercase tracking-wider block">1. 选定定制产品类别</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {PRODUCT_CATEGORIES.slice(0, 8).map((prod) => {
                      const isSelected = selectedProductForCheckout?.id === prod.id;
                      return (
                        <button
                          key={prod.id}
                          onClick={() => {
                            setSelectedProductForCheckout(prod);
                            const categoryName = getCategoryFromClass(prod.name);
                            setCheckoutMat(MATERIAL_OPTIONS[categoryName][0]);
                            setCheckoutSize(SIZE_OPTIONS[categoryName][0]);
                          }}
                          className={`p-2.5 rounded-xl border text-center transition-all flex flex-col justify-between items-center h-20 ${
                            isSelected 
                              ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 ring-2 ring-indigo-600/20'
                              : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                          }`}
                        >
                          <span className="text-base">{prod.id === 'p-1' ? '🎏' : prod.id === 'p-2' ? '🎴' : prod.id === 'p-3' ? '👜' : prod.id === 'p-4' ? '🎁' : prod.id === 'p-5' ? '🧪' : prod.id === 'p-6' ? '🎖️' : prod.id === 'p-7' ? '🪵' : '📒'}</span>
                          <span className="text-[10px] font-bold truncate w-full">{prod.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Drag and Drop Design Uploader */}
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-700 uppercase tracking-wider block">2. 上传您的印花设计图稿</label>
                  <div
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-200 hover:border-indigo-500 rounded-2xl p-6 bg-slate-50/50 hover:bg-slate-50 transition-all cursor-pointer flex flex-col items-center justify-center space-y-2 min-h-40 relative group overflow-hidden"
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileSelect} 
                      className="hidden" 
                      accept="image/*"
                    />

                    {isUploading ? (
                      <div className="flex flex-col items-center space-y-2">
                        <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
                        <p className="text-xs font-bold text-gray-700">图稿正在加密解析中... {uploadProgress}%</p>
                      </div>
                    ) : uploadedDesign ? (
                      <div className="flex flex-col items-center space-y-2 py-2">
                        <div className="relative h-24 w-24 rounded-lg overflow-hidden ring-2 ring-indigo-500 shadow-md">
                          <img src={uploadedDesign} alt="Design preview" className="h-full w-full object-cover" />
                        </div>
                        <p className="text-[10px] font-bold text-indigo-600">图稿上传成功！点击区域可重新上传</p>
                      </div>
                    ) : (
                      <>
                        <div className="p-3 bg-white rounded-xl shadow-sm border border-gray-100 group-hover:scale-110 transition-transform">
                          <Upload className="h-5 w-5 text-indigo-500" />
                        </div>
                        <div className="text-center">
                          <p className="text-xs font-extrabold text-gray-800">拖拽文件到此处，或点击本地上传</p>
                          <p className="text-[10px] text-gray-400 font-medium mt-0.5">支持 PNG, JPG, PSD, AI 格式 (最高 50MB)</p>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Sample Designs recommendation */}
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">没有图稿？试试我们推荐的测试原稿:</p>
                    <div className="flex space-x-2">
                      {SAMPLE_DESIGNS.map((ds, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleChooseSampleDesign(ds.url)}
                          className="flex items-center space-x-1 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl p-1.5 transition-all text-left max-w-xs overflow-hidden"
                        >
                          <img src={ds.url} alt="sample" className="h-6 w-6 rounded object-cover shrink-0" />
                          <span className="text-[9px] font-extrabold text-gray-600 truncate">{ds.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 3. Craft & Dimension parameters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-gray-700 block">3. 工艺与特殊材质选项</label>
                    <select
                      value={checkoutMat}
                      onChange={(e) => setCheckoutMat(e.target.value)}
                      className="w-full text-xs font-bold bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {MATERIAL_OPTIONS[activeCheckoutCat].map((m, idx) => (
                        <option key={idx} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-gray-700 block">4. 拼版裁切尺寸</label>
                    <select
                      value={checkoutSize}
                      onChange={(e) => setCheckoutSize(e.target.value)}
                      className="w-full text-xs font-bold bg-slate-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {SIZE_OPTIONS[activeCheckoutCat].map((s, idx) => (
                        <option key={idx} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 4. Quantity and Address details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-gray-700 block">5. 生产起订量 (件)</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        min="10"
                        max="10000"
                        value={checkoutQty}
                        onChange={(e) => setCheckoutQty(Math.max(10, parseInt(e.target.value) || 0))}
                        className="w-full text-xs font-extrabold bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <span className="text-xs text-gray-400 font-bold">件起订</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-gray-700 block">6. 匹配我的收货地址</label>
                    <select
                      value={checkoutAddressId}
                      onChange={(e) => setCheckoutAddressId(e.target.value)}
                      className="w-full text-xs font-bold bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {savedAddresses.map((addr) => (
                        <option key={addr.id} value={addr.id}>
                          【{addr.name}】{addr.area} {addr.detail.slice(0, 15)}...
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

              </div>

              {/* Right Panel: Visualization & Price Breakdown (5 cols) */}
              <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col justify-between space-y-6">
                
                {/* Visualizer Header */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="font-black text-gray-900 text-sm">制品智能效果渲染</h4>
                    <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-200">
                      <button
                        onClick={() => setCheckoutPreviewMode('BLUEPRINT')}
                        className={`px-2.5 py-1 text-[10px] font-extrabold rounded-md transition-all ${
                          checkoutPreviewMode === 'BLUEPRINT'
                            ? 'bg-white text-gray-800 shadow-sm'
                            : 'text-gray-400 hover:text-gray-800'
                        }`}
                      >
                        工程蓝图
                      </button>
                      <button
                        onClick={() => setCheckoutPreviewMode('AI_MOCKUP')}
                        className={`px-2.5 py-1 text-[10px] font-extrabold rounded-md transition-all flex items-center space-x-1 ${
                          checkoutPreviewMode === 'AI_MOCKUP'
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-gray-400 hover:text-gray-800'
                        }`}
                      >
                        <Sparkles className="h-2.5 w-2.5" />
                        <span>AI 实物图</span>
                      </button>
                    </div>
                  </div>

                  {/* The visual display frame */}
                  <div className="relative aspect-square rounded-2xl bg-slate-900 overflow-hidden flex items-center justify-center border border-slate-800">
                    {checkoutPreviewMode === 'BLUEPRINT' ? (
                      // Engineering blueprint rendering simulation
                      <div className="absolute inset-0 bg-blue-950 p-4 flex flex-col justify-between border border-blue-900 font-mono">
                        <div className="flex justify-between text-[9px] text-blue-300 font-bold uppercase tracking-wider">
                          <span>Creatink-CAD v4.01</span>
                          <span>{selectedProductForCheckout?.name || 'CUSTOM_周边'}</span>
                        </div>
                        
                        <div className="relative flex-grow flex items-center justify-center">
                          {/* Circle and Grid vector background */}
                          <div className="absolute h-5/6 w-5/6 border border-dashed border-blue-800/40 rounded-full flex items-center justify-center">
                            <div className="h-2/3 w-2/3 border border-dashed border-blue-800/40 rounded-full flex items-center justify-center">
                              <div className="h-12 w-12 border border-blue-800/40" />
                            </div>
                          </div>
                          
                          {/* Target design vector */}
                          {uploadedDesign ? (
                            <div className="relative z-10 opacity-70 p-2 border-2 border-blue-400 rounded-xl bg-blue-900/30">
                              <img src={uploadedDesign} alt="blueprint" className="h-32 w-32 object-contain mix-blend-screen invert" />
                              <span className="absolute -top-2 -left-2 bg-blue-500 text-white text-[8px] px-1 font-bold">激光切面 A</span>
                              <span className="absolute -bottom-2 -right-2 bg-rose-500 text-white text-[8px] px-1 font-bold">出血防爆线 1.5mm</span>
                            </div>
                          ) : (
                            <div className="text-center space-y-2 relative z-10">
                              <Layers className="h-10 w-10 text-blue-400/50 mx-auto animate-pulse" />
                              <p className="text-[10px] text-blue-300 font-bold">等待上传平面图稿设计文件...</p>
                            </div>
                          )}
                        </div>

                        <div className="flex justify-between text-[8px] text-blue-400">
                          <span>拼版尺寸: {checkoutSize || '未选'}</span>
                          <span>基材厚度: {checkoutMat ? checkoutMat.slice(0, 8) : '未选'}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-b from-slate-850 to-slate-950 p-4 flex flex-col justify-between text-white">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] bg-amber-400 text-slate-900 px-2 py-0.5 rounded-full font-black flex items-center space-x-1 shadow-sm">
                            <Sparkles className="h-2.5 w-2.5 animate-pulse" />
                            <span>{generatedMockupUrl ? 'AI 生图已完成' : 'AI 实物效果生成'}</span>
                          </span>
                          <span className="text-[10px] text-gray-400 font-mono">GPT Image</span>
                        </div>

                        {generatedMockupUrl ? (
                          <div className="flex-grow flex items-center justify-center relative">
                            <div className="relative group/mock">
                              <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-white/0 opacity-60 rounded-xl pointer-events-none z-20 mix-blend-overlay animate-pulse" />
                              <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl blur opacity-30 group-hover/mock:opacity-40 transition-opacity" />
                              <div className="relative bg-white/5 border border-white/15 p-3 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-sm">
                                <img 
                                  src={generatedMockupUrl} 
                                  alt="AI 生成的实物效果图" 
                                  className="h-44 w-44 object-cover rounded-xl"
                                />
                                <div className="absolute bottom-2 left-2 right-2 bg-black/70 backdrop-blur-md px-2 py-1 rounded-lg border border-white/10 text-center">
                                  <span className="text-[9px] font-black text-white">{selectedProductForCheckout?.name}（AI 实物效果）</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center text-slate-400 flex flex-col items-center justify-center flex-grow space-y-3 px-3">
                            {isGeneratingMockup ? <Loader2 className="h-10 w-10 text-amber-400/80 animate-spin" /> : <Sparkles className="h-10 w-10 text-amber-400/80" />}
                            <p className="text-[10px] font-bold">{isGeneratingMockup ? '正在调用 AI 生成实物效果图…' : '上传设计稿后，输入需求并生成真实 AI 实物效果图。'}</p>
                            {aiGenerationError && <p className="text-[9px] leading-relaxed text-rose-300">{aiGenerationError}</p>}
                          </div>
                        )}

                        <p className="text-[8px] text-gray-500 text-center">
                          * AI 效果图由云端模型生成，仅供打样确认；实际成品以工艺审稿结果为准。
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-600 block">AI 实物效果描述（可选）</label>
                    <textarea
                      value={aiMockupPrompt}
                      onChange={(e) => setAiMockupPrompt(e.target.value)}
                      maxLength={500}
                      placeholder="例如：把设计稿制作成带透明亚克力底座的桌面立牌，棚拍产品摄影，柔和侧光，突出边缘高光。"
                      className="w-full h-20 resize-none rounded-xl border border-gray-200 bg-slate-50 px-3 py-2 text-[10px] leading-relaxed text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={handleRequestAiMockup}
                      disabled={isGeneratingMockup || !uploadedDesign}
                      className="w-full rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isGeneratingMockup ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                      <span>{isGeneratingMockup ? 'AI 正在生成…' : '开通月费 ¥29.9 后生成'}</span>
                    </button>
                  </div>
                </div>

                {/* Final Checkout price breakdown */}
                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 space-y-3.5">
                  <div className="flex justify-between text-xs font-bold text-gray-500">
                    <span>基准出厂单价:</span>
                    <span>¥{checkoutPricing.unitPrice} /件</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold text-gray-500">
                    <span>大货定制批量:</span>
                    <span>{checkoutQty} 件</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold text-gray-500">
                    <span>打样物流运费:</span>
                    <span className="text-emerald-600 font-extrabold">免运费 (平台津贴)</span>
                  </div>
                  <div className="h-[1px] bg-gray-200" />
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs font-black text-gray-900">应付总造价:</span>
                    <div className="text-right">
                      <span className="text-2xl font-black text-rose-600">¥{checkoutPricing.totalPrice.toLocaleString()}</span>
                      <span className="text-[10px] font-semibold text-gray-400 block">已享大货折扣</span>
                    </div>
                  </div>
                </div>

                {/* Place Order submit Button */}
                <button
                  id="place-order-submit-btn"
                  onClick={handlePlaceOrder}
                  disabled={isSubmittingOrder}
                  className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-extrabold rounded-2xl shadow-lg hover:shadow-indigo-500/20 active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  {isSubmittingOrder ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                      <span>正在对接供应商并生成合同...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4 text-white" />
                      <span>立即提交并支付大货合同</span>
                    </>
                  )}
                </button>

              </div>

            </div>
          </div>
        )}

        {/* TAB 3: ORDER CENTER */}
        {activeTab === 'orders' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
              <div className="space-y-1">
                <h3 className="text-xl font-black text-gray-900 tracking-tight">林逸凡大货采办历史中心</h3>
                <p className="text-xs text-gray-500">
                  当前处于钻石客户面板，查看您的合同款项、服务商车间排程、顺丰实时轨迹。
                </p>
              </div>

              {/* Filters */}
              <div className="flex bg-white p-1 rounded-xl border border-gray-100 shadow-sm self-start sm:self-center">
                {[
                  { key: 'ALL', label: '全部订单' },
                  { key: 'PENDING', label: '待付款/待分配' },
                  { key: 'PRODUCTION', label: '生产中' },
                  { key: 'SHIPPED', label: '已发货' },
                  { key: 'COMPLETED', label: '已完成' }
                ].map((fl) => (
                  <button
                    key={fl.key}
                    onClick={() => setActiveOrderFilter(fl.key as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      activeOrderFilter === fl.key
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    {fl.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Orders list */}
            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm max-w-md mx-auto space-y-4">
                <Package className="h-12 w-12 text-gray-300 mx-auto" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-gray-800">未检索到该筛选分类下的订单</h4>
                  <p className="text-xs text-gray-400">去极智下单页选个款式并上传图纸吧！</p>
                </div>
                <button
                  onClick={() => setActiveTab('checkout')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow transition-colors"
                >
                  去定制下单
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredOrders.map((ord) => {
                  return (
                    <div key={ord.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                      {/* Top bar card info */}
                      <div className="bg-slate-50/80 border-b border-gray-100 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                          <span className="font-extrabold text-gray-900">订单编号: <span className="font-mono text-indigo-600">{ord.id}</span></span>
                          <span className="text-gray-400">|</span>
                          <span className="text-gray-500 font-medium">创建于: {ord.date}</span>
                          <span className="text-gray-400">|</span>
                          <span className="text-gray-500 font-semibold">加工厂: <span className="text-violet-600 font-extrabold">{ord.merchantName || '平台待智能分配'}</span></span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {/* Standard Status badge */}
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                            ord.status === OrderStatus.PENDING_PAYMENT ? 'bg-amber-50 text-amber-600 border border-amber-200' :
                            ord.status === OrderStatus.PENDING_ALLOCATION ? 'bg-blue-50 text-blue-600 border border-blue-200' :
                            ord.status === OrderStatus.IN_PRODUCTION ? 'bg-violet-50 text-violet-600 border border-violet-200 animate-pulse' :
                            ord.status === OrderStatus.SHIPPED ? 'bg-indigo-50 text-indigo-600 border border-indigo-200' :
                            ord.status === OrderStatus.COMPLETED ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
                            ord.status === OrderStatus.DISPUTED ? 'bg-rose-50 text-rose-600 border border-rose-200' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {ord.status === OrderStatus.PENDING_PAYMENT ? '● 待付款' :
                             ord.status === OrderStatus.PENDING_ALLOCATION ? '● 平台待分配' :
                             ord.status === OrderStatus.IN_PRODUCTION ? '● 车间生产中' :
                             ord.status === OrderStatus.SHIPPED ? `● ${ord.carrier ? getCarrierLabel(ord.carrier) : '顺丰'}已发货` :
                             ord.status === OrderStatus.COMPLETED ? '✓ 订单已完成' :
                             ord.status === OrderStatus.DISPUTED ? '⚠️ 平台售后纠纷中' :
                             '已退款'}
                          </span>

                          {ord.urgent && (
                            <span className="bg-rose-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider animate-bounce">
                              紧急优先
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Middle detail section */}
                      <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
                        {/* Img & Title (5 cols) */}
                        <div className="md:col-span-5 flex items-start space-x-4">
                          <img src={ord.image} alt={ord.name} className="h-16 w-16 rounded-xl object-cover border border-gray-200 shadow-sm shrink-0" />
                          <div className="space-y-1">
                            <h4 className="font-extrabold text-sm text-gray-900">{ord.name}</h4>
                            <p className="text-xs text-gray-400 font-semibold">{ord.material} | {ord.size}</p>
                            <p className="text-xs text-gray-500 font-extrabold">定制大货数量: <span className="text-gray-950 font-mono">{ord.quantity}</span> 件</p>
                          </div>
                        </div>

                        {/* Order price details (3 cols) */}
                        <div className="md:col-span-3 text-left md:text-right flex flex-row md:flex-col justify-between md:justify-center md:space-y-1">
                          <span className="text-xs text-gray-400 font-semibold">合同应付总额</span>
                          <span className="text-lg font-black text-gray-900">¥{ord.price.toLocaleString()}</span>
                        </div>

                        {/* Action section (4 cols) */}
                        <div className="md:col-span-4 flex items-center justify-end space-x-2.5">
                          {ord.status === OrderStatus.PENDING_PAYMENT && (
                            <button
                              onClick={() => setShowPayOrderModal(ord)}
                              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black rounded-xl transition-all shadow-sm"
                            >
                              立即完成支付
                            </button>
                          )}
                          
                          {ord.status === OrderStatus.SHIPPED && (
                            <div className="space-y-1.5 w-full text-right">
                              <p className="text-xs text-gray-500 font-bold">运单: <span className="font-mono text-indigo-600">{ord.trackingNumber}</span></p>
                              <div className="flex justify-end space-x-2">
                                <button
                                  onClick={() => handleOpenDispute(ord)}
                                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-250 text-gray-600 text-xs font-bold rounded-lg transition-colors border border-gray-200"
                                >
                                  申请平台售后
                                </button>
                                <button
                                  onClick={() => {
                                    alert('已为您签收。资金已划拨「上海精造」托管保障账户！如有纠纷，24小时内均可发起售后。');
                                    ord.status = OrderStatus.COMPLETED;
                                    setActiveTab('home'); // Refresh state trigger
                                    setTimeout(() => setActiveTab('orders'), 50);
                                  }}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
                                >
                                  确认收货
                                </button>
                              </div>
                            </div>
                          )}

                          {ord.status === OrderStatus.COMPLETED && (
                            <button
                              onClick={() => handleOpenDispute(ord)}
                              className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold rounded-lg transition-colors border border-gray-200"
                            >
                              提交品质申诉
                            </button>
                          )}

                          {ord.status === OrderStatus.DISPUTED && (
                            <div className="text-right">
                              <span className="text-xs font-bold text-rose-500 flex items-center justify-end space-x-1">
                                <AlertCircle className="h-3.5 w-3.5 animate-pulse" />
                                <span>售后专家仲裁中</span>
                              </span>
                              <span className="text-[10px] text-gray-400 font-semibold block">仲裁时效: 预计24h内</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Display visual flow timeline when producing/shipped */}
                      {(ord.status === OrderStatus.IN_PRODUCTION || ord.status === OrderStatus.SHIPPED) && ord.timeline && (
                        <div className="bg-slate-50/50 border-t border-gray-100 p-6">
                          <h5 className="text-xs font-black text-gray-700 uppercase tracking-widest mb-4">● 供应商实时排程看板 (Creatink ERP Live)</h5>
                          <div className="relative">
                            {/* Horizontal Line background */}
                            <div className="absolute top-3 left-6 right-6 h-[2px] bg-gray-200 -z-0" />
                            
                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 relative z-10">
                              {ord.timeline.map((tm, idx) => (
                                <div key={idx} className="space-y-1.5 text-left">
                                  <div className="flex items-center space-x-2">
                                    <div className={`h-6 w-6 rounded-full flex items-center justify-center text-white text-[10px] font-black ${
                                      tm.active ? 'bg-indigo-600 ring-4 ring-indigo-100' : 'bg-gray-300'
                                    }`}>
                                      {idx + 1}
                                    </div>
                                    <p className={`text-xs font-extrabold ${tm.active ? 'text-indigo-600' : 'text-gray-400'}`}>
                                      {tm.title}
                                    </p>
                                  </div>
                                  <p className="text-[10px] text-gray-400 font-semibold ml-8">{tm.time}</p>
                                  <p className="text-[10px] text-gray-500 font-medium ml-8 leading-relaxed">{tm.desc}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: PERSONAL CENTER */}
        {activeTab === 'profile' && (
          <div className="space-y-10 animate-fade-in">
            {/* Header Profiler */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-center space-y-6 md:space-y-0">
              <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-4">
                {/* Golden "林" Avatar */}
                <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-amber-600 to-yellow-400 text-white text-3xl font-black shadow-lg ring-4 ring-amber-100">
                  林
                  <span className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 border-2 border-white text-[10px]">
                    💎
                  </span>
                </div>
                <div className="text-center md:text-left space-y-1">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                    <h3 className="text-lg font-black text-gray-900">林逸凡 (Creatink钻石采购商)</h3>
                    <span className="bg-indigo-50 text-indigo-600 text-[10px] px-2 py-0.5 rounded-full font-extrabold">白金VIP商户</span>
                  </div>
                  <p className="text-xs text-gray-400 font-medium">注册邮箱: lin.yifan@creatink.cn | 级别折扣: 享出厂价 9.2 折特惠</p>
                  <p className="text-xs text-indigo-600 font-extrabold flex items-center justify-center md:justify-start space-x-1">
                    <Shield className="h-3.5 w-3.5" />
                    <span>已绑定实名组织: 印计创想创意设计有限合伙</span>
                  </p>
                </div>
              </div>

              <div className="flex space-x-3">
                <div className="bg-slate-50 border border-gray-200/60 rounded-xl p-3 text-center min-w-[100px]">
                  <span className="text-[10px] text-gray-400 font-bold block">累计下单</span>
                  <span className="text-lg font-black text-gray-900">{orders.filter(o => o.buyerName === '林逸凡').length}笔</span>
                </div>
                <div className="bg-slate-50 border border-gray-200/60 rounded-xl p-3 text-center min-w-[100px]">
                  <span className="text-[10px] text-gray-400 font-bold block">支出流水</span>
                  <span className="text-lg font-black text-rose-600">¥{spendRecords.reduce((acc, r) => acc + r.amount, 0).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Address manager (7 cols) */}
              <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <h4 className="font-black text-gray-900 text-sm flex items-center space-x-2">
                    <MapPin className="h-4.5 w-4.5 text-indigo-500" />
                    <span>常用收货地址簿</span>
                  </h4>
                  <button
                    onClick={() => handleOpenAddressForm()}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
                  >
                    + 新建收货地址
                  </button>
                </div>

                {/* Address cards list */}
                <div className="space-y-3">
                  {savedAddresses.map((addr) => (
                    <div key={addr.id} className="p-4 rounded-xl border border-gray-150 bg-slate-50/50 hover:bg-slate-50 transition-colors flex justify-between items-start">
                      <div className="space-y-1 text-left">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-extrabold text-gray-900">{addr.name}</span>
                          <span className="text-xs font-mono text-gray-500">{addr.phone}</span>
                          {addr.isDefault && (
                            <span className="bg-indigo-50 text-indigo-600 border border-indigo-200 text-[8px] font-black px-1.5 py-0.5 rounded">
                              默认地址
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-500 font-medium">
                          {addr.area} {addr.detail}
                        </p>
                      </div>

                      <div className="flex space-x-2 shrink-0">
                        <button
                          onClick={() => handleOpenAddressForm(addr)}
                          className="text-[10px] font-bold text-indigo-600 hover:underline"
                        >
                          编辑
                        </button>
                        <button
                          onClick={() => onDeleteAddress(addr.id)}
                          className="text-[10px] font-bold text-rose-500 hover:underline"
                        >
                          删除
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Spend Records Ledger (5 cols) */}
              <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
                <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
                  <h4 className="font-black text-gray-900 text-sm flex items-center space-x-2">
                    <History className="h-4.5 w-4.5 text-indigo-500" />
                    <span>近期大货消费支出账本</span>
                  </h4>
                  <span className="text-[10px] text-gray-400 font-bold">显示近10笔账目</span>
                </div>

                <div className="divide-y divide-gray-100 max-h-[300px] overflow-y-auto pr-2 space-y-3">
                  {spendRecords.map((rec) => (
                    <div key={rec.id} className="pt-3 flex justify-between items-center">
                      <div className="space-y-0.5 text-left">
                        <p className="text-xs font-extrabold text-gray-800 truncate max-w-[200px]">{rec.productName}</p>
                        <p className="text-[9px] text-gray-450 font-medium">{rec.date} • 编号: {rec.orderId}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-black text-rose-600">- ¥{rec.amount.toLocaleString()}</p>
                        <span className="text-[8px] bg-slate-100 text-gray-500 px-1 rounded font-bold">{rec.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Simulated account switcher drawer */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <h4 className="font-black text-sm">切换登录账户或体验其他权限</h4>
                <p className="text-[10px] text-slate-400">
                  当前处于钻石采购商【林逸凡】的模拟沙箱。您也可以在页面最顶部的控制条上快速热拔插到供应商或平台管理后台！
                </p>
              </div>
              <button
                onClick={() => {
                  alert('正在登出林逸凡，已自动将您重定向至上海精造供应商登录页...');
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-xl border border-slate-700 transition-colors shrink-0"
              >
                切换登录 / 登出账户
              </button>
            </div>
          </div>
        )}

      </main>

      {/* 模拟支付：只改变页面内状态，不调用任何支付平台。 */}
      {showAiGenerationPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 max-w-sm w-full space-y-5 shadow-2xl relative text-center">
            <button
              onClick={() => setShowAiGenerationPayment(false)}
              disabled={isProcessingAiPayment}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 font-extrabold text-sm disabled:opacity-50"
              aria-label="关闭开通窗口"
            >
              ✕
            </button>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-violet-600 ring-4 ring-violet-100">
              <Sparkles className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h4 className="text-base font-black text-gray-900">开通 AI 生图月费</h4>
              <p className="text-xs text-gray-500">本次将以当前设计稿生成 1 张实物效果图。</p>
            </div>
            <div className="rounded-xl border border-violet-100 bg-violet-50/60 p-4 text-left space-y-2">
              <div className="flex justify-between text-xs font-bold text-gray-500">
                <span>服务名称</span>
                <span className="text-gray-800">AI 实物效果生图</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-xs font-black text-gray-900">月费</span>
                <span className="text-xl font-black text-rose-600">¥29.9/月</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowAiGenerationPayment(false)}
                disabled={isProcessingAiPayment}
                className="w-1/2 rounded-xl bg-gray-100 py-2.5 text-xs font-bold text-gray-600 hover:bg-gray-200 disabled:opacity-50"
              >
                取消
              </button>
              <button
                onClick={handleConfirmAiMockupPayment}
                disabled={isProcessingAiPayment}
                className="w-1/2 rounded-xl bg-violet-600 py-2.5 text-xs font-black text-white shadow-md hover:bg-violet-700 disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {isProcessingAiPayment ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
                <span>{isProcessingAiPayment ? '开通中…' : '确认开通'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: PRE-PAY CO-SUB POPUP FOR AI MOCKUP PAYWALL */}
      {showMembershipModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 max-w-sm w-full space-y-6 shadow-2xl relative text-center">
            <button
              onClick={() => setShowMembershipModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 font-extrabold text-sm"
            >
              ✕
            </button>
            
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-500 ring-4 ring-amber-100">
              <Sparkles className="h-6 w-6" />
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-black text-gray-900">开通 Creatink 智绘会员</h4>
              <p className="text-xs text-gray-500">
                解锁 AI 高拟真度折射光影渲染功能，告别平面刀模图。
              </p>
            </div>

            {/* QR payment details */}
            <div className="bg-amber-50/50 rounded-2xl border border-amber-100 p-4 space-y-3">
              <div className="flex justify-between items-center text-xs font-extrabold text-amber-900">
                <span>月度智绘会员权限:</span>
                <span className="text-base font-black text-rose-600">¥19 /月</span>
              </div>
              
              {/* QR Image placeholder */}
              <div className="bg-white p-3 border border-gray-200 rounded-xl max-w-[120px] mx-auto shadow-sm relative group">
                <img 
                  src="https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=150&auto=format&fit=crop&q=80" 
                  alt="QR code" 
                  className="h-24 w-24 object-cover opacity-80" 
                />
                <div className="absolute inset-0 bg-indigo-600/10 flex items-center justify-center font-bold text-[8px] text-indigo-700">
                  扫码模拟支付
                </div>
              </div>
              <p className="text-[10px] text-amber-700 font-semibold">支持微信支付 / 支付宝极速结算</p>
            </div>

            <button
              onClick={handlePayMembership}
              disabled={isPayingMembership}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-md transition-colors flex items-center justify-center space-x-1.5"
            >
              {isPayingMembership ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                  <span>正在拉取付款流通道...</span>
                </>
              ) : (
                <span>模拟扫码支付成功 (点击直接解锁)</span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* MODAL 2: CUSTOM ORDER PAYMENT FLOW */}
      {showPayOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 max-w-sm w-full space-y-5 shadow-2xl relative text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 ring-4 ring-emerald-100">
              <CreditCard className="h-6 w-6" />
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-black text-gray-900">收银台 • 确认合同货款支付</h4>
              <p className="text-xs text-gray-500">
                订单号: <span className="font-mono text-indigo-600 font-bold">{showPayOrderModal.id}</span>
              </p>
            </div>

            <div className="bg-slate-50 border border-gray-150 rounded-xl p-3.5 space-y-2 text-left">
              <div className="flex justify-between text-xs font-bold text-gray-500">
                <span>品类明细:</span>
                <span className="text-gray-800">{showPayOrderModal.name.slice(0, 15)}...</span>
              </div>
              <div className="flex justify-between text-xs font-bold text-gray-500">
                <span>起批数量:</span>
                <span className="text-gray-800 font-mono">{showPayOrderModal.quantity}件</span>
              </div>
              <div className="h-[1px] bg-gray-200" />
              <div className="flex justify-between items-baseline">
                <span className="text-xs font-black text-gray-800">打样及首批总价:</span>
                <span className="text-xl font-black text-rose-600">¥{showPayOrderModal.price.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowPayOrderModal(null);
                  setActiveTab('orders');
                }}
                className="w-1/2 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold rounded-xl transition-colors"
              >
                暂不付款
              </button>
              <button
                onClick={handleConfirmOrderPayment}
                className="w-1/2 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-md transition-colors"
              >
                微信/支付宝 支付
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: DISPUTE FILE DIALOG */}
      {showDisputeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 max-w-md w-full space-y-4 shadow-2xl relative text-left">
            <button
              onClick={() => setShowDisputeModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 font-extrabold text-sm"
            >
              ✕
            </button>
            
            <h4 className="text-base font-black text-gray-900 flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-rose-600" />
              <span>提交 Creatink 平台官方质检售后申请</span>
            </h4>
            
            {disputeSuccessMessage ? (
              <div className="bg-emerald-50 text-emerald-700 p-4 rounded-xl border border-emerald-200 text-xs font-bold text-center leading-relaxed">
                {disputeSuccessMessage}
              </div>
            ) : (
              <form onSubmit={handleSubmitDispute} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-600">涉及大货订单编号</label>
                  <input
                    type="text"
                    disabled
                    value={disputeOrderId}
                    className="w-full text-xs font-mono font-bold bg-slate-50 border border-gray-200 rounded-xl px-3 py-2"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-600">投诉纠纷类型</label>
                  <select
                    value={disputeType}
                    onChange={(e) => setDisputeType(e.target.value)}
                    className="w-full text-xs font-bold bg-slate-50 border border-gray-200 rounded-xl px-3 py-2"
                  >
                    <option value="QUALITY_ISSUE">品质问题 (划痕、溢胶、严重色差)</option>
                    <option value="DELAY_DELIVERY">发货超时违约 (迟到漏发)</option>
                    <option value="WRONG_MATERIAL">材质实物错配 (与出货标准不符)</option>
                    <option value="OTHER">其它履约问题</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-600">详细情况描述 (品质说明及赔付要求)</label>
                  <textarea
                    rows={4}
                    value={disputeDesc}
                    onChange={(e) => setDisputeDesc(e.target.value)}
                    placeholder="请输入您遇到的品质瑕疵、错发数量、或是迟到天数，建议上传质检对比图。平台保障专家将在24小时内介入仲裁并裁决划拨退款。"
                    className="w-full text-xs font-bold bg-slate-50 border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black rounded-xl shadow-md transition-colors"
                >
                  确认提交平台介入仲裁
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Save Address Modal */}
      {showAddressForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h4 className="text-sm font-black text-gray-900">{editingAddress ? '编辑收货地址' : '新建收货地址'}</h4>
            <form onSubmit={handleSaveAddress} className="space-y-3 text-left">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500">收货人姓名</label>
                <input
                  type="text"
                  required
                  value={addressName}
                  onChange={(e) => setAddressName(e.target.value)}
                  className="w-full text-xs font-bold bg-slate-50 border border-gray-200 rounded-xl px-3 py-2"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500">联系电话</label>
                <input
                  type="tel"
                  required
                  value={addressPhone}
                  onChange={(e) => setAddressPhone(e.target.value)}
                  className="w-full text-xs font-bold bg-slate-50 border border-gray-200 rounded-xl px-3 py-2"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500">所属地区/省市</label>
                <input
                  type="text"
                  required
                  placeholder="例如：上海市徐汇区"
                  value={addressArea}
                  onChange={(e) => setAddressArea(e.target.value)}
                  className="w-full text-xs font-bold bg-slate-50 border border-gray-200 rounded-xl px-3 py-2"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500">详细街道地址</label>
                <input
                  type="text"
                  required
                  placeholder="街道名称、楼层、房号"
                  value={addressDetail}
                  onChange={(e) => setAddressDetail(e.target.value)}
                  className="w-full text-xs font-bold bg-slate-50 border border-gray-200 rounded-xl px-3 py-2"
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddressForm(false)}
                  className="w-1/2 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold rounded-xl"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  保存地址
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
