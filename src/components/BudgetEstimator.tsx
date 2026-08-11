import React from 'react';
import { CalculatedPlan, TripPreferences, PriceStatus } from '../types';
import { DollarSign, Users, ShoppingBag, Utensils, Ticket, CheckCircle2, AlertCircle, Info } from 'lucide-react';

interface BudgetEstimatorProps {
  plan: CalculatedPlan;
  preferences: TripPreferences;
}

export const BudgetEstimator: React.FC<BudgetEstimatorProps> = ({ plan, preferences }) => {
  const { totalBudgetPerPerson } = plan;
  const adults = preferences.adultsCount || 1;
  const children = preferences.childrenCount || 0;
  const totalGroupSize = adults + children;

  const groupTotalMin = totalBudgetPerPerson.totalMin * totalGroupSize;
  const groupTotalMax = totalBudgetPerPerson.totalMax * totalGroupSize;

  const renderStatusBadge = (status: PriceStatus) => {
    if (status === 'confirmed') {
      return (
        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3" />
          مؤكد رسماً
        </span>
      );
    }
    if (status === 'estimated') {
      return (
        <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-amber-200">
          <Info className="w-3 h-3" />
          تقديري تقريبي
        </span>
      );
    }
    return (
      <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
        غير متوفر
      </span>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-emerald-600" />
            <span>حاسبة الميزانية والتكاليف التقديرية للرحلة</span>
          </h2>

          <div className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl">
            <Users className="w-4 h-4 text-emerald-600" />
            <span>{adults} بالغين + {children} أطفال ({totalGroupSize} أشخاص)</span>
          </div>
        </div>

        <p className="text-slate-600 text-sm font-medium">
          يتم تصنيف الأسعار بناءً على البيانات الرسمية المؤكدة، أو التقديرات التقريبية المعتمدة للمطاعم والأنشطة بالباحة.
        </p>
      </div>

      {/* Main Budget Hero Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        
        {/* Per Person Estimate */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-6 border border-slate-700 shadow-xl space-y-3">
          <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
            التكلفة التقديرية للشخص الواحد:
          </div>
          <div className="text-3xl sm:text-4xl font-black text-white">
            {totalBudgetPerPerson.totalMin} - {totalBudgetPerPerson.totalMax} <span className="text-base text-slate-300">ر.س</span>
          </div>
          <p className="text-xs text-slate-400">
            تشمل رسوم الأنشطة، الوجبات، المشروبات، وهامش المشتريات المحلية (العسل والموز البلدي).
          </p>
        </div>

        {/* Total Group Estimate */}
        <div className="bg-gradient-to-br from-emerald-900 via-slate-900 to-emerald-950 text-white rounded-3xl p-6 border border-emerald-500/40 shadow-xl space-y-3">
          <div className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
            التكلفة التقديرية الإجمالية للمجموعة ({totalGroupSize} أشخاص):
          </div>
          <div className="text-3xl sm:text-4xl font-black text-emerald-300">
            {groupTotalMin} - {groupTotalMax} <span className="text-base text-slate-200">ر.س</span>
          </div>
          <p className="text-xs text-slate-300">
            محسوبة بدقة بناءً على عدد الأيام ({preferences.durationDays}) وعدد أفراد العائلة.
          </p>
        </div>

      </div>

      {/* Itemized Category Breakdown */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-base font-black text-slate-900 border-b border-slate-100 pb-3">
          تفاصيل البنود والأنشطة:
        </h3>

        <div className="space-y-3">
          
          {/* Activities Cost */}
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                <Ticket className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">رسوم الأنشطة والتذاكر (الزيبلاين، القلاع، المحميات)</h4>
                <div className="mt-0.5">{renderStatusBadge(totalBudgetPerPerson.activitiesStatus)}</div>
              </div>
            </div>

            <div className="text-base font-black text-slate-900">
              {totalBudgetPerPerson.activities} ر.س <span className="text-xs font-normal text-slate-500">/ للفراد</span>
            </div>
          </div>

          {/* Dining Cost */}
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                <Utensils className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">المطاعم والمقاهي (المأكولات الشعبية والماتشا)</h4>
                <div className="mt-0.5">{renderStatusBadge(totalBudgetPerPerson.diningStatus)}</div>
              </div>
            </div>

            <div className="text-base font-black text-slate-900">
              {totalBudgetPerPerson.dining} ر.س <span className="text-xs font-normal text-slate-500">/ للفراد</span>
            </div>
          </div>

          {/* Local Shopping & Gifts Allowance */}
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">مشتريات سوق العسل البلدي والهدايا التذكارية</h4>
                <div className="mt-0.5">{renderStatusBadge('estimated')}</div>
              </div>
            </div>

            <div className="text-base font-black text-slate-900">
              {totalBudgetPerPerson.shoppingAllowance} ر.س <span className="text-xs font-normal text-slate-500">/ للفراد</span>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};
