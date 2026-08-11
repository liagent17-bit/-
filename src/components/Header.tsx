import React from 'react';
import { Compass, Calendar, Zap, DollarSign, BookOpen, MapPin, Sparkles, CheckCircle2 } from 'lucide-react';

interface HeaderProps {
  activeTab: 'chat' | 'setup' | 'schedule' | 'whatif' | 'budget' | 'journal';
  setActiveTab: (tab: 'chat' | 'setup' | 'schedule' | 'whatif' | 'budget' | 'journal') => void;
  onOpenDiagnostics: () => void;
  overallFeasibility?: string;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenDiagnostics,
  overallFeasibility = 'robust'
}) => {
  const tabs = [
    { id: 'chat', label: 'طلب الرحلة', icon: Compass },
    { id: 'setup', label: 'تخصيص الأماكن', icon: MapPin },
    { id: 'schedule', label: 'الجدول والخريطة', icon: Calendar },
    { id: 'whatif', label: 'ماذا لو؟ (المحاكاة)', icon: Zap },
    { id: 'budget', label: 'الميزانية', icon: DollarSign },
    { id: 'journal', label: 'ألبوم الصور', icon: BookOpen },
  ] as const;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          
          {/* Logo & Brand */}
          <div 
            className="flex items-center gap-3 cursor-pointer group" 
            onClick={() => setActiveTab('chat')}
          >
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-slate-900 tracking-tight">كم بتقعد؟</h1>
                <span className="bg-emerald-100 text-emerald-800 text-[11px] font-black px-2.5 py-0.5 rounded-full border border-emerald-200">
                  الباحة ⛰️
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">مخطط رحلات الباحة</p>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1 rounded-2xl border border-slate-200">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Feasibility Badge */}
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
              overallFeasibility === 'infeasible'
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : overallFeasibility === 'tight'
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}>
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {overallFeasibility === 'infeasible' ? 'جدول مزدحم 🔴' : overallFeasibility === 'tight' ? 'جدول مضغوط 🟠' : 'جدول مريح 🟢'}
              </span>
            </div>

            <button
              onClick={onOpenDiagnostics}
              className="text-xs text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl font-bold border border-slate-200 transition-all hidden sm:block"
            >
              الاختبارات ⚡
            </button>
          </div>

        </div>

        {/* Mobile Navigation Bar */}
        <div className="flex lg:hidden overflow-x-auto py-2.5 gap-2 border-t border-slate-100 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black whitespace-nowrap flex items-center gap-1.5 transition-all ${
                  isActive ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
};
