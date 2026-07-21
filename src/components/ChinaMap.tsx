import React, { useState } from 'react';
import { MapPin, RefreshCw, Flame, Award, Navigation, Layers, Compass } from 'lucide-react';
import { Order } from '../types';

interface ChinaMapProps {
  orders: Order[];
  selectedCity: string;
  onSelectCity: (city: string) => void;
}

interface CityHub {
  id: string;
  name: string;
  region: string;
  x: number; // SVG X coord
  y: number; // SVG Y coord
  color: string;
}

interface RouteLink {
  from: string;
  to: string;
}

const INTER_CITY_ROUTES: RouteLink[] = [
  { from: 'bj', to: 'wh' },
  { from: 'bj', to: 'cd' },
  { from: 'bj', to: 'sh' },
  { from: 'bj', to: 'sz' },
  { from: 'bj', to: 'gz' },
  { from: 'wh', to: 'gz' },
  { from: 'wh', to: 'sz' },
  { from: 'wh', to: 'cd' },
  { from: 'wh', to: 'dg' },
  { from: 'cd', to: 'gz' },
  { from: 'cd', to: 'sz' },
  { from: 'cd', to: 'dg' },
  { from: 'sz', to: 'gz' },
  { from: 'sz', to: 'dg' },
  { from: 'dg', to: 'gz' },
  { from: 'bj', to: 'sz' },
  { from: 'bj', to: 'gz' },
  { from: 'cd', to: 'sz' },
  { from: 'cd', to: 'dg' },
  { from: 'wh', to: 'dg' },
  { from: 'gz', to: 'bj' }
];

export const ChinaMap: React.FC<ChinaMapProps> = ({
  orders,
  selectedCity,
  onSelectCity
}) => {
  const [hoveredHub, setHoveredHub] = useState<CityHub | null>(null);

  // 10 key smart manufacturing cities in CITIES mock data
  const CITY_HUBS: CityHub[] = [
    { id: 'sh', name: '上海', region: '长三角', x: 440, y: 260, color: '#7f0019' }, // Burgundy/Crimson Main Brand Color
    { id: 'sz', name: '深圳', region: '珠三角', x: 390, y: 380, color: '#10b981' }, // Emerald
    { id: 'gz', name: '广州', region: '珠三角', x: 375, y: 375, color: '#3b82f6' }, // Blue
    { id: 'bj', name: '北京', region: '京津冀', x: 390, y: 130, color: '#ef4444' }, // Red
    { id: 'hz', name: '杭州', region: '长三角', x: 430, y: 275, color: '#f59e0b' }, // Amber
    { id: 'cd', name: '成都', region: '川渝地区', x: 250, y: 280, color: '#ec4899' }, // Pink
    { id: 'wh', name: '武汉', region: '华中地区', x: 370, y: 270, color: '#06b6d4' }, // Cyan
    { id: 'wz', name: '温州', region: '长三角', x: 445, y: 300, color: '#14b8a6' }, // Teal
    { id: 'dg', name: '东莞', region: '珠三角', x: 385, y: 385, color: '#6366f1' }, // Indigo
    { id: 'yw', name: '义乌', region: '长三角', x: 425, y: 290, color: '#f97316' }  // Orange
  ];

  // Helper to count orders for each city
  const getCityOrderCount = (cityName: string) => {
    return orders.filter(o => o.address.includes(cityName)).length;
  };

  const getCityTotalAmount = (cityName: string) => {
    const cityOrders = orders.filter(o => o.address.includes(cityName));
    return cityOrders.reduce((sum, o) => sum + o.price, 0);
  };

  const totalLobbyOrders = orders.length;

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-4">
        <div className="space-y-1">
          <h3 className="text-sm font-black text-gray-900 flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-violet-600"></span>
            </span>
            <span>全国智造云接单热力大厅</span>
            <span className="text-[10px] bg-amber-50 text-amber-700 font-extrabold px-2 py-0.5 rounded-full border border-amber-100 flex items-center gap-1">
              <Flame className="h-3 w-3 text-amber-500 animate-bounce" />
              <span>智能距离调度中</span>
            </span>
          </h3>
          <p className="text-xs text-gray-400 font-medium">
            实时监测并承接来自全国的个性化设计需求。点击城市节点快速锁定并筛选该地区的专线大货。
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onSelectCity('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-all ${
              selectedCity === 'ALL'
                ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                : 'bg-slate-50 border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            显示全国订单 ({totalLobbyOrders})
          </button>
          <div className="text-[10px] text-gray-400 font-mono font-bold hidden md:block">
            HEADQUARTERS: 上海精造 ( m-1 )
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Map Container */}
        <div className="lg:col-span-8 bg-slate-950 rounded-2xl border border-slate-900 overflow-hidden relative min-h-[360px] md:min-h-[440px] flex flex-col justify-between p-4 shadow-inner">
          
          {/* Dashboard overlay stats */}
          <div className="absolute top-4 left-4 z-10 pointer-events-none flex flex-col space-y-2">
            <div className="bg-slate-900/90 backdrop-blur border border-slate-800 rounded-xl p-3 space-y-1 shadow-lg max-w-xs">
              <span className="text-[9px] text-violet-400 font-bold uppercase tracking-widest block">云端配电网 (CNC-Cloud-Link)</span>
              <div className="flex justify-between items-baseline gap-4">
                <span className="text-xl font-black text-white font-mono">10</span>
                <span className="text-[10px] text-gray-400 font-medium">在线生产制造枢纽</span>
              </div>
            </div>
            {selectedCity !== 'ALL' && (
              <div className="bg-violet-950/80 backdrop-blur border border-violet-800 rounded-xl px-3 py-2 flex items-center gap-1.5 shadow-lg animate-pulse">
                <MapPin className="h-3.5 w-3.5 text-violet-400" />
                <span className="text-[10px] text-violet-200 font-extrabold">当前锁定: {selectedCity}专线</span>
              </div>
            )}
          </div>

          <div className="absolute bottom-4 left-4 z-10 bg-slate-900/85 backdrop-blur border border-slate-800 rounded-xl p-3 space-y-1.5 text-[10px] text-gray-400 font-medium">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-violet-500"></span>
              <span>主加工中心 (上海总部)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>其他订单活跃产区</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-4 w-0.5 bg-gradient-to-b from-transparent via-violet-500/50 to-transparent"></span>
              <span>双向物流协同链条 (CNC专线)</span>
            </div>
          </div>

          {/* SVG Map of China Outline (Stylized) */}
          <div className="w-full h-full flex items-center justify-center p-2 relative">
            <svg 
              viewBox="0 0 540 460" 
              className="w-full max-w-xl h-full opacity-90 select-none"
            >
              <defs>
                <radialGradient id="glow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#7f0019" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#7f0019" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="shLine" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#db5369" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.3" />
                </linearGradient>
              </defs>

              {/* Background Map Grid Pattern/Visual Layout of China borders */}
              {/* Main boundaries drawn with stylized curves */}
              <path 
                d="M 50 140 Q 100 120 180 140 Q 250 120 290 80 Q 320 60 380 90 Q 420 50 480 40 L 490 80 Q 460 110 490 140 L 450 160 Q 430 140 400 180 Q 420 200 450 190 Q 480 220 500 240 L 460 260 L 470 290 Q 480 320 460 350 L 410 390 L 380 430 Q 340 440 320 410 L 300 420 L 260 380 Q 240 390 220 370 Q 180 370 160 330 L 110 340 L 80 280 L 110 240 Q 60 220 50 140"
                fill="none" 
                stroke="#1e293b" 
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />

              <path 
                d="M 50 140 Q 100 120 180 140 Q 250 120 290 80 Q 320 60 380 90 Q 420 50 480 40 L 490 80 Q 460 110 490 140 L 450 160 Q 430 140 400 180 Q 420 200 450 190 Q 480 220 500 240 L 460 260 L 470 290 Q 480 320 460 350 L 410 390 L 380 430 Q 340 440 320 410"
                fill="#0f172a" 
                fillOpacity="0.4"
              />

              {/* Major river/highway grid paths for premium tech feel */}
              <path 
                d="M 120 240 Q 200 260 280 250 Q 350 240 440 260" 
                fill="none" 
                stroke="#334155" 
                strokeWidth="0.8" 
                strokeOpacity="0.4"
              />
              <path 
                d="M 180 140 Q 260 180 340 160 Q 400 150 450 190" 
                fill="none" 
                stroke="#334155" 
                strokeWidth="0.8" 
                strokeOpacity="0.4"
              />

              {/* Inter-city supply chain cascading lines (making the network mesh/web denser for non-YRD) */}
              {INTER_CITY_ROUTES.map((route, idx) => {
                const fromHub = CITY_HUBS.find(h => h.id === route.from);
                const toHub = CITY_HUBS.find(h => h.id === route.to);
                if (!fromHub || !toHub) return null;

                // Bezier curve calculations for a gorgeous arc
                const dx = toHub.x - fromHub.x;
                const dy = toHub.y - fromHub.y;
                const mx = fromHub.x + dx / 2 - dy / 6;
                const my = fromHub.y + dy / 2 + dx / 6;

                return (
                  <g key={`inter-${idx}`}>
                    {/* Cascade line with low-opacity purple/violet/indigo glow */}
                    <path
                      d={`M ${fromHub.x} ${fromHub.y} Q ${mx} ${my} ${toHub.x} ${toHub.y}`}
                      fill="none"
                      stroke="#818cf8"
                      strokeWidth="0.8"
                      strokeOpacity="0.25"
                      strokeDasharray="2 2"
                      className="transition-all duration-300"
                    />
                    {/* Animated running pulse dot along the cascade path */}
                    <circle r="1.5" fill="#c7d2fe" opacity="0.8">
                      <animateMotion
                        dur={`${3.5 + Math.random() * 3}s`}
                        repeatCount="indefinite"
                        path={`M ${fromHub.x} ${fromHub.y} Q ${mx} ${my} ${toHub.x} ${toHub.y}`}
                      />
                    </circle>
                  </g>
                );
              })}

              {/* Shanghai (HQ) radiating lines to all other active cities */}
              {CITY_HUBS.map((hub) => {
                if (hub.id === 'sh') return null; // Don't draw line to itself
                const count = getCityOrderCount(hub.name);
                if (count === 0) return null; // Only draw for active areas

                // Bezier anchor offset to make curved lines look stunning
                const dx = hub.x - 440;
                const dy = hub.y - 260;
                const mx = 440 + dx / 2 - dy / 4;
                const my = 260 + dy / 2 + dx / 4;

                const isSelected = selectedCity === hub.name;

                return (
                  <g key={`line-${hub.id}`}>
                    {/* Glowing under-line */}
                    <path
                      d={`M 440 260 Q ${mx} ${my} ${hub.x} ${hub.y}`}
                      fill="none"
                      stroke={hub.color}
                      strokeWidth={isSelected ? "2.5" : "1.2"}
                      strokeOpacity={isSelected ? "0.8" : "0.35"}
                      className="transition-all duration-300"
                    />
                    
                    {/* Animated running pulse dot along the path */}
                    <circle r="3" fill="#ffffff" opacity="0.9">
                      <animateMotion
                        dur={`${2.5 + Math.random() * 2}s`}
                        repeatCount="indefinite"
                        path={`M 440 260 Q ${mx} ${my} ${hub.x} ${hub.y}`}
                      />
                    </circle>
                  </g>
                );
              })}

              {/* Shanghai HQ center pulse glow */}
              <circle cx="440" cy="260" r="16" fill="url(#glow)" />
              <circle cx="440" cy="260" r="4.5" fill="#7f0019" />
              <circle cx="440" cy="260" r="8" fill="none" stroke="#7f0019" strokeWidth="1.5" className="animate-ping" style={{ transformOrigin: '440px 260px' }} />

              {/* City Node Circles */}
              {CITY_HUBS.map((hub) => {
                const count = getCityOrderCount(hub.name);
                const isSelected = selectedCity === hub.name;
                const isHovered = hoveredHub?.id === hub.id;
                const isSH = hub.id === 'sh';

                if (isSH) return null; // Drawn separately with HQ style

                return (
                  <g 
                    key={hub.id}
                    className="cursor-pointer"
                    onClick={() => onSelectCity(hub.name)}
                    onMouseEnter={() => setHoveredHub(hub)}
                    onMouseLeave={() => setHoveredHub(null)}
                  >
                    {/* Node interactive region */}
                    <circle
                      cx={hub.x}
                      cy={hub.y}
                      r={isHovered ? 16 : 10}
                      fill="transparent"
                    />

                    {/* Glowing pulse ring if orders exist */}
                    {count > 0 && (
                      <circle
                        cx={hub.x}
                        cy={hub.y}
                        r={isHovered ? 10 : 7}
                        fill="none"
                        stroke={hub.color}
                        strokeWidth="1.5"
                        strokeOpacity="0.8"
                        className="animate-ping"
                        style={{ transformOrigin: `${hub.x}px ${hub.y}px` }}
                      />
                    )}

                    {/* Main Node Dot */}
                    <circle
                      cx={hub.x}
                      cy={hub.y}
                      r={isSelected ? 6.5 : isHovered ? 5.5 : 4.5}
                      fill={count > 0 ? hub.color : '#475569'}
                      stroke={isSelected ? '#ffffff' : 'none'}
                      strokeWidth="1.5"
                      className="transition-all duration-300"
                    />

                    {/* Label */}
                    <text
                      x={hub.x}
                      y={hub.y - 12}
                      textAnchor="middle"
                      fill={isSelected ? '#ffffff' : count > 0 ? '#e2e8f0' : '#64748b'}
                      fontSize="9.5"
                      fontWeight={isSelected || count > 0 ? '900' : 'bold'}
                      className="transition-colors pointer-events-none drop-shadow font-sans"
                    >
                      {hub.name}
                      {count > 0 ? ` (${count})` : ''}
                    </text>
                  </g>
                );
              })}

              {/* Shanghai specialized Text Label on SVG */}
              <g 
                className="cursor-pointer"
                onClick={() => onSelectCity('上海')}
                onMouseEnter={() => setHoveredHub(CITY_HUBS[0])}
                onMouseLeave={() => setHoveredHub(null)}
              >
                <rect x="420" y="232" width="40" height="14" fill="#7f0019" fillOpacity="0.9" />
                <text x="440" y="242" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="900">
                  上海总部
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Right Info and Analytics Panel (4 cols) */}
        <div className="lg:col-span-4 flex flex-col justify-between space-y-4">
          
          {/* Active stats */}
          <div className="bg-slate-50 border border-gray-150 p-5 rounded-2xl space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-[10px] bg-violet-100 text-violet-700 font-extrabold px-2.5 py-1 rounded-full border border-violet-200 uppercase tracking-wider inline-block">
                智慧供应链流向分析
              </span>
              <h4 className="font-extrabold text-sm text-gray-900">
                {selectedCity === 'ALL' ? '全国需求活跃大类' : `${selectedCity}地区大宗需求专单`}
              </h4>

              <div className="divide-y divide-gray-150 text-xs">
                {CITY_HUBS.map((hub) => {
                  const count = getCityOrderCount(hub.name);
                  const totalAmt = getCityTotalAmount(hub.name);
                  if (count === 0) return null;

                  return (
                    <button
                      key={`list-${hub.id}`}
                      onClick={() => onSelectCity(hub.name)}
                      className={`w-full py-2.5 flex justify-between items-center transition-colors hover:bg-slate-100 rounded-lg px-2 text-left ${
                        selectedCity === hub.name ? 'bg-violet-50/80 border-l-4 border-violet-600 pl-2.5' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: hub.color }}></span>
                        <div>
                          <span className="font-extrabold text-gray-800">{hub.name}专线</span>
                          <span className="text-[10px] text-gray-400 block">{hub.region}大区</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-black text-violet-600 block">{count}笔待加工</span>
                        <span className="text-[10px] text-gray-400 font-mono">货值 ¥{totalAmt.toLocaleString()}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected City Tooltip / Quick Action */}
            <div className="bg-violet-950 text-white rounded-xl p-4 space-y-2.5 shadow-sm">
              {selectedCity === 'ALL' ? (
                <>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-indigo-200 font-bold">全国平均履约时效</span>
                    <span className="font-mono font-bold text-amber-400">24-48小时</span>
                  </div>
                  <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-400 w-4/5 rounded-full"></div>
                  </div>
                  <p className="text-[10px] text-indigo-200/90 leading-normal">
                    「上海精造」具备全国智能配发功能。长三角、珠三角及华中大区享有专用顺丰货运包机。
                  </p>
                </>
              ) : (
                <>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-indigo-200 font-bold">{selectedCity} 专线配给指数</span>
                    <span className="font-mono font-bold text-emerald-400">优先派送</span>
                  </div>
                  <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-400 w-11/12 rounded-full"></div>
                  </div>
                  <p className="text-[10px] text-indigo-200/90 leading-normal">
                    当前已锁定该地区所有的<strong>{getCityOrderCount(selectedCity)}</strong>笔代承接大货订单，点击右侧的「立即承接生产」开始在智能工作台加工。
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
