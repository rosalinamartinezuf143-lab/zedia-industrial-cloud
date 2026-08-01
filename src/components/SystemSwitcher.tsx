import React, { useState, useRef, useEffect } from 'react';
import { ShieldCheck, ShoppingCart, Warehouse, Layers, ChevronDown } from 'lucide-react';

interface SystemSwitcherProps {
  currentSystem: 'BUYER' | 'MERCHANT' | 'ADMIN';
  onChangeSystem: (system: 'BUYER' | 'MERCHANT' | 'ADMIN') => void;
  buyerName?: string;
  merchantName?: string;
}

export const SystemSwitcher: React.FC<SystemSwitcherProps> = ({
  currentSystem,
  onChangeSystem,
  buyerName = '林逸凡',
  merchantName = '上海精造'
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white shadow-[0_2px_15px_-3px_rgba(0,0,0,0.05)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left Side: Enlarged Creative Vector Logo */}
        <div className="flex items-center space-x-3 select-none">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-md transition-transform hover:scale-105">
            {/* Embedded elegant vector emblem representing Creatink origami folder folds */}
            <Layers className="h-6 w-6 stroke-[2]" />
            <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-[8px] font-bold text-white ring-2 ring-white animate-pulse">
              OS
            </span>
          </div>
          <div className="flex flex-col text-left">
            <h1 className="text-xl font-black tracking-tight text-gray-900 leading-none flex items-center">
              Creatink <span className="ml-1 text-xs font-semibold bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded uppercase tracking-wider">Creative</span>
            </h1>
            <span className="text-[10px] font-bold text-violet-600 tracking-widest uppercase mt-1">
              印计创想 • 智能工业云
            </span>
          </div>
        </div>

        {/* Right Side: Identity Status badge with Switcher Dropdown */}
        <div className="relative flex items-center" ref={dropdownRef}>
          <button
            id="user-profile-switcher-btn"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center space-x-2.5 p-2 rounded-xl hover:bg-gray-50 border border-gray-100 shadow-sm transition-all text-left focus:outline-none cursor-pointer"
          >
            {currentSystem === 'BUYER' && (
              <div className="flex items-center space-x-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-extrabold text-xs">
                  林
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xs font-extrabold text-gray-800 leading-none">{buyerName}</span>
                  <span className="text-[9px] font-semibold text-indigo-500 mt-1">钻石采购商 (12)</span>
                </div>
              </div>
            )}
            {currentSystem === 'MERCHANT' && (
              <div className="flex items-center space-x-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-50 border border-violet-200 text-violet-700 font-extrabold text-xs">
                  精
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xs font-extrabold text-gray-800 leading-none">{merchantName}</span>
                  <span className="text-[9px] font-semibold text-violet-500 mt-1">高级生产伙伴 (m-1)</span>
                </div>
              </div>
            )}
            {currentSystem === 'ADMIN' && (
              <div className="flex items-center space-x-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-fuchsia-50 border border-fuchsia-200 text-fuchsia-700 font-extrabold text-xs">
                  🛡️
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xs font-extrabold text-gray-800 leading-none">首席审核官</span>
                  <span className="text-[9px] font-semibold text-fuchsia-500 mt-1">Creatink平台总控台</span>
                </div>
              </div>
            )}
            <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 origin-top-right rounded-xl bg-white p-1.5 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)] border border-gray-100 ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
              <div className="px-3 py-2 border-b border-gray-50">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">切换系统视图</p>
              </div>
              <div className="py-1 space-y-0.5">
                <button
                  id="switch-buyer"
                  onClick={() => {
                    onChangeSystem('BUYER');
                    setIsDropdownOpen(false);
                  }}
                  className={`w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    currentSystem === 'BUYER'
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <ShoppingCart className="h-4 w-4" />
                  <div className="flex flex-col text-left">
                    <span>买家客户商超</span>
                    <span className="text-[9px] font-normal text-gray-400">大货设计定制与资金结算</span>
                  </div>
                </button>

                <button
                  id="switch-merchant"
                  onClick={() => {
                    onChangeSystem('MERCHANT');
                    setIsDropdownOpen(false);
                  }}
                  className={`w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    currentSystem === 'MERCHANT'
                      ? 'bg-violet-50 text-violet-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Warehouse className="h-4 w-4" />
                  <div className="flex flex-col text-left">
                    <span>上海精造 • 供应商终端</span>
                    <span className="text-[9px] font-normal text-gray-400">工艺承揽、排产加工与发货</span>
                  </div>
                </button>

                <button
                  id="switch-admin"
                  onClick={() => {
                    onChangeSystem('ADMIN');
                    setIsDropdownOpen(false);
                  }}
                  className={`w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    currentSystem === 'ADMIN'
                      ? 'bg-fuchsia-50 text-fuchsia-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                  <div className="flex flex-col text-left">
                    <span>Creatink平台 • 工艺智库</span>
                    <span className="text-[9px] font-normal text-gray-400">资质审核、智能派单与售后仲裁</span>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
