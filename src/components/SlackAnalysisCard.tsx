import React from 'react';
import { ScheduleDay } from '../types';
import { ShieldCheck, AlertCircle, Sparkles, Loader2, Info } from 'lucide-react';

interface SlackAnalysisCardProps {
  dayPlan: ScheduleDay;
  onExplainWithGemini: () => void;
  isExplaining: boolean;
}

export const SlackAnalysisCard: React.FC<SlackAnalysisCardProps> = ({
  dayPlan,
  onExplainWithGemini,
  isExplaining
}) => {
  const minSlack = dayPlan.daySlackMinutes;
  const status = dayPlan.overallFeasibility;
  const breaking = dayPlan.breakingPointItem;

  return (
    <div className={`rounded-3xl p-6 border shadow-lg space-y-4 transition-all ${
      status === 'infeasible'
        ? 'bg-gradient-to-br from-rose-950/90 to-slate-900 border-rose-500/50 text-white'
        : status === 'tight'
        ? 'bg-gradient-to-br from-amber-950/90 to-slate-900 border-amber-500/50 text-white'
        : 'bg-gradient-to-br from-emerald-950/90 to-slate-900 border-emerald-500/50 text-white'
    }`}>
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-700/60 pb-4">
        
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg ${
            status === 'infeasible'
              ? 'bg-rose-600 text-white'
              : status === 'tight'
              ? 'bg-amber-600 text-white'
              : 'bg-emerald-600 text-white'
          }`}>
            {status === 'infeasible' ? (
              <AlertCircle className="w-6 h-6" />
            ) : status === 'tight' ? (
              <AlertCircle className="w-6 h-6" />
            ) : (
              <ShieldCheck className="w-6 h-6" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black text-white">
                {status === 'infeasible' 
                  ? 'الوقت غير كافٍ للجدول الحالي' 
                  : status === 'tight' 
                  ? 'الجدول مضغوط والوقت الاحتياطي قليل' 
                  : 'جدول مريح ومتوازن تماماً'}
              </h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-white/10 border border-white/20">
                الوقت الاحتياطي: {minSlack} دقيقة
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              {breaking
                ? `المحطة الأكثر تأثيراً عند التأخير: (${breaking.locationArabicName})`
                : 'جدولك يتضمن وقتاً احتياطياً مريحاً لمواجهة أي تأخير غير متوقع.'}
            </p>
          </div>
        </div>

        {/* Gemini Explanation Request Button */}
        <button
          onClick={onExplainWithGemini}
          disabled={isExplaining}
          className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs px-4 py-2.5 rounded-xl border border-emerald-400/30 shadow-md flex items-center gap-2 transition-all shrink-0 cursor-pointer"
        >
          {isExplaining ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>جاري التحليل...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>شرح أسباب الجدول</span>
            </>
          )}
        </button>

      </div>

      {/* Sensitive Stop Alert Banner if Tight/Infeasible */}
      {breaking && (
        <div className="bg-slate-900/80 border border-amber-500/40 p-4 rounded-2xl flex items-start gap-3 text-xs text-amber-200">
          <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-black text-amber-300 block">
              المحطة الأكثر تأثيراً عند التأخير:
            </span>
            <p className="leading-relaxed">
              تحديد الوقت في هذه المحطة ({breaking.locationArabicName}) أمر مهم، لأن أي تأخير إضافي بها يضغط الوقت المتاح لباقي المحطة والوصول قبل وقت الإغلاق.
            </p>
          </div>
        </div>
      )}

      {/* AI Explanation Result Output Box */}
      {dayPlan.aiExplanation && (
        <div className="bg-slate-900/90 border border-emerald-500/40 p-4 rounded-2xl space-y-2 text-xs">
          <div className="flex items-center gap-2 text-emerald-400 font-bold">
            <Sparkles className="w-4 h-4" />
            <span>توضيح المستشار الذكي للرحلة:</span>
          </div>
          <p className="text-slate-200 leading-relaxed text-sm font-medium">
            "{dayPlan.aiExplanation}"
          </p>
        </div>
      )}

    </div>
  );
};
