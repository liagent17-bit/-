import React, { useState } from 'react';
import { TripPreferences, WhatIfParameters, WhatIfComparison, WhatIfRepairOption } from '../types';
import { simulateWhatIf } from '../lib/ruleEngine';
import { ALBAHA_LOCATIONS } from '../data/albahaData';
import { Zap, Clock, AlertTriangle, RefreshCw, Sliders, Sparkles, Loader2, ThermometerSun, HelpCircle, CheckCircle2, Award, ArrowLeftRight } from 'lucide-react';

interface WhatIfSimulatorProps {
  preferences: TripPreferences;
  onApplyRepair?: (modifiedPrefs: TripPreferences) => void;
}

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({ preferences, onApplyRepair }) => {
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [params, setParams] = useState<WhatIfParameters>({
    delayMinutesAtStop: 25,
    delayStopId: preferences.mustVisitLocationIds[0] || 'raghadan_forest',
    startOfDayOffsetMinutes: 0,
    extendedLunchMinutes: 0,
    extendedCoffeeMinutes: 0,
    temperatureHigh: false
  });

  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);

  const comparison: WhatIfComparison = simulateWhatIf(preferences, params);

  const daysCount = comparison.before.days.length;
  const currentBeforeDay = comparison.before.days[selectedDayIdx] || comparison.before.days[0];
  const currentAfterDay = comparison.after.days[selectedDayIdx] || comparison.after.days[0];

  const resetParams = () => {
    setParams({
      delayMinutesAtStop: 0,
      startOfDayOffsetMinutes: 0,
      extendedLunchMinutes: 0,
      extendedCoffeeMinutes: 0,
      temperatureHigh: false
    });
    setAiExplanation(null);
  };

  const applyPreset = (presetType: string) => {
    setAiExplanation(null);
    if (presetType === 'delay_raghadan') {
      setParams({
        delayMinutesAtStop: 35,
        delayStopId: 'raghadan_forest',
        startOfDayOffsetMinutes: 0,
        extendedLunchMinutes: 0,
        extendedCoffeeMinutes: 0,
        temperatureHigh: false
      });
    } else if (presetType === 'late_start') {
      setParams({
        delayMinutesAtStop: 0,
        startOfDayOffsetMinutes: 90, // Start at 10:30 instead of 09:00
        extendedLunchMinutes: 0,
        extendedCoffeeMinutes: 0,
        temperatureHigh: false
      });
    } else if (presetType === 'long_lunch') {
      setParams({
        delayMinutesAtStop: 0,
        startOfDayOffsetMinutes: 0,
        extendedLunchMinutes: 45,
        extendedCoffeeMinutes: 20,
        temperatureHigh: false
      });
    } else if (presetType === 'heatwave') {
      setParams({
        delayMinutesAtStop: 30,
        delayStopId: 'dhee_ayn_village',
        startOfDayOffsetMinutes: 0,
        extendedLunchMinutes: 0,
        extendedCoffeeMinutes: 0,
        temperatureHigh: true
      });
    }
  };

  const fetchAiExplanation = async () => {
    setIsExplaining(true);
    try {
      const res = await fetch('/api/gemini/explain-whatif', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          params,
          comparison,
          dayNumber: selectedDayIdx + 1
        })
      });
      const data = await res.json();
      setAiExplanation(data.explanation || 'تم حساب الأثر وتحديث الجدول.');
    } catch (err) {
      console.error('Failed to get What-If explanation:', err);
      setAiExplanation('حدث خطأ أثناء جلب تفسير الذكاء الاصطناعي.');
    } finally {
      setIsExplaining(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      
      {/* Simulation Banner Header */}
      <div className="bg-gradient-to-br from-slate-900 via-amber-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-amber-500/40 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 px-3.5 py-1.5 rounded-full text-xs font-black border border-amber-500/30">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>محاكي السيناريوهات التفاعلي (What-If Engine)</span>
          </div>

          <button
            onClick={resetParams}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-700 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
            <span>إعادة الضبط</span>
          </button>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            اختبر التغييرات الطارئة واكتشف أفضل حلول الإصلاح
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm font-medium leading-relaxed max-w-3xl">
            محاكي السيناريوهات يختبر التأخير أو الموجات الحرارية ثم يقوم بتوليد اقتراحات إصلاح محددة ومقاسة بدرجة الجودة (Quality Score).
          </p>
        </div>

        {/* Quick Scenario Preset Buttons */}
        <div className="pt-2 border-t border-slate-800 space-y-2">
          <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>اختر سيناريو لتجربته فوراً:</span>
          </span>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => applyPreset('delay_raghadan')}
              className="bg-amber-900/60 hover:bg-amber-800 text-amber-200 border border-amber-700/60 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>⏱️ تأخير برغدان (+35 دقيقة)</span>
            </button>

            <button
              onClick={() => applyPreset('late_start')}
              className="bg-sky-900/60 hover:bg-sky-800 text-sky-200 border border-sky-700/60 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>⏰ انطلاق متأخر (10:30 صباحاً)</span>
            </button>

            <button
              onClick={() => applyPreset('long_lunch')}
              className="bg-teal-900/60 hover:bg-teal-800 text-teal-200 border border-teal-700/60 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>🍽️ تمديد الغداء والقهوة (+65 دقيقة)</span>
            </button>

            <button
              onClick={() => applyPreset('heatwave')}
              className="bg-rose-900/60 hover:bg-rose-800 text-rose-200 border border-rose-700/60 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <ThermometerSun className="w-3.5 h-3.5 text-rose-400" />
              <span>موجة حرارة بذي عين (&gt;42°م)</span>
            </button>
          </div>
        </div>
      </div>

      {/* BEFORE vs AFTER Overall Metrics Comparison Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-600" />
          <span>مقارنة مؤشرات الخطة (BEFORE vs AFTER)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* BEFORE Block */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
            <div className="text-xs font-bold text-slate-500 flex items-center justify-between">
              <span>الخطة الأصلية (BEFORE)</span>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-black">
                {comparison.before.qualityStatusArabic}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900">{comparison.before.planQualityScore}</span>
              <span className="text-xs text-slate-500 font-bold">/100 (Plan Quality Score)</span>
            </div>

            <div className="text-xs text-slate-600 flex justify-between pt-1 border-t border-slate-200">
              <span>وقت القيادة: {comparison.before.days[0]?.totalTravelMinutes} د</span>
              <span>أقل Slack: {comparison.before.days[0]?.daySlackMinutes} د</span>
            </div>
          </div>

          {/* AFTER Block */}
          <div className="bg-amber-50 p-4 rounded-2xl border border-amber-300 space-y-2">
            <div className="text-xs font-bold text-amber-900 flex items-center justify-between">
              <span>بعد التعديل (AFTER)</span>
              <span className="bg-amber-200 text-amber-900 text-[10px] px-2 py-0.5 rounded-full font-black">
                {comparison.after.qualityStatusArabic}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-amber-950">{comparison.after.planQualityScore}</span>
              <span className="text-xs text-amber-800 font-bold">/100 (Plan Quality Score)</span>
            </div>

            <div className="text-xs text-amber-900 flex justify-between pt-1 border-t border-amber-200">
              <span>وقت القيادة: {comparison.after.days[0]?.totalTravelMinutes} د</span>
              <span>أقل Slack: {comparison.after.days[0]?.daySlackMinutes} د</span>
            </div>
          </div>

        </div>
      </div>

      {/* Candidate Repair Options Section ("أفضل إصلاح مقترح") */}
      {comparison.possibleRepairs && comparison.possibleRepairs.length > 0 && (
        <div className="bg-emerald-900 text-white rounded-3xl p-6 shadow-xl space-y-5">
          <div className="flex items-center gap-2 border-b border-emerald-800 pb-3">
            <Sparkles className="w-6 h-6 text-emerald-300" />
            <div>
              <h3 className="text-lg font-black text-white">خيارات إنقاذ وإصلاح الخطة (Suggested Repairs)</h3>
              <p className="text-xs text-emerald-200">يقوم المحرك بحساب درجة الجودة لكل حل مقترح واختيار الأفضل تلقائياً.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {comparison.possibleRepairs.map((repair, idx) => (
              <div
                key={repair.id}
                className={`p-5 rounded-2xl border space-y-3 flex flex-col justify-between transition-all ${
                  repair.isRecommended
                    ? 'bg-emerald-800/90 border-emerald-400 ring-2 ring-emerald-300 shadow-lg'
                    : 'bg-emerald-950/60 border-emerald-800'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-emerald-200">{repair.titleArabic}</span>
                    {repair.isRecommended && (
                      <span className="bg-emerald-400 text-emerald-950 text-[10px] font-black px-2 py-0.5 rounded-full">
                        🌟 الأفضل
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-200 leading-relaxed font-medium">
                    {repair.descriptionArabic}
                  </p>
                </div>

                <div className="pt-3 border-t border-emerald-800/80 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-300">الجودة بعد الإصلاح:</span>
                    <span className="font-black text-white text-sm">{repair.qualityScoreAfter}/100</span>
                  </div>

                  {repair.modifiedPreferences && onApplyRepair && (
                    <button
                      onClick={() => onApplyRepair(repair.modifiedPreferences!)}
                      className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black text-xs rounded-xl shadow-md transition-all cursor-pointer"
                    >
                      تطبيق هذا التعديل
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Manual Control Panel */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Sliders className="w-5 h-5 text-amber-600" />
          <h3 className="text-base font-black text-slate-900">تخصيص قيم المحاكاة اليدوية:</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Delay at a specific stop */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              ⏱️ إضافة تأخير عند وجهة محددة:
            </label>

            <select
              value={params.delayStopId || ''}
              onChange={(e) => setParams(p => ({ ...p, delayStopId: e.target.value }))}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-bold text-slate-800"
            >
              {ALBAHA_LOCATIONS.map(l => (
                <option key={l.id} value={l.id}>{l.arabicName}</option>
              ))}
            </select>

            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {[0, 15, 30, 45].map(mins => (
                <button
                  key={mins}
                  onClick={() => setParams(p => ({ ...p, delayMinutesAtStop: mins }))}
                  className={`py-1.5 rounded-xl text-xs font-bold transition-all ${
                    params.delayMinutesAtStop === mins
                      ? 'bg-amber-600 text-white shadow-md'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  +{mins}د
                </button>
              ))}
            </div>
          </div>

          {/* Shift Morning Start Time */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              ⏰ إزاحة وقت الانطلاق صباحاً:
            </label>

            <div className="grid grid-cols-4 gap-1.5 pt-7">
              {[0, 30, 60, 90].map(mins => (
                <button
                  key={mins}
                  onClick={() => setParams(p => ({ ...p, startOfDayOffsetMinutes: mins }))}
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${
                    params.startOfDayOffsetMinutes === mins
                      ? 'bg-amber-600 text-white shadow-md'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  +{mins}د
                </button>
              ))}
            </div>
          </div>

          {/* Extended Lunch / Heat toggle */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              ☀️ ظروف الطقس وتمديد الجلسات:
            </label>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => setParams(p => ({ ...p, temperatureHigh: !p.temperatureHigh }))}
                className={`w-full py-2 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-between ${
                  params.temperatureHigh
                    ? 'bg-rose-100 text-rose-900 border-rose-300 font-black'
                    : 'bg-slate-50 text-slate-700 border-slate-300'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <ThermometerSun className="w-4 h-4 text-rose-600" />
                  <span>موجة حرارة شديدة (&gt;42°م)</span>
                </span>
                <span className="text-[10px]">{params.temperatureHigh ? 'مفعّل 🔴' : 'معطل ⚪'}</span>
              </button>

              <div className="grid grid-cols-3 gap-1.5">
                {[0, 30, 60].map(mins => (
                  <button
                    key={mins}
                    onClick={() => setParams(p => ({ ...p, extendedLunchMinutes: mins }))}
                    className={`py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                      params.extendedLunchMinutes === mins
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    +{mins}د غداء
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* AI Reasoning & Explanation Box */}
      <div className="bg-amber-50/90 border border-amber-300 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-amber-950 font-black text-base">
            <Sparkles className="w-5 h-5 text-amber-600" />
            <span>شرح وتوضيح الذكاء الاصطناعي للتغييرات</span>
          </div>

          <button
            onClick={fetchAiExplanation}
            disabled={isExplaining}
            className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-black px-4 py-2 rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
          >
            {isExplaining ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>جاري تحليل الأسباب...</span>
              </>
            ) : (
              <>
                <HelpCircle className="w-4 h-4" />
                <span>شرح أسباب التغير</span>
              </>
            )}
          </button>
        </div>

        {/* Deterministic Quick Impact Summary */}
        <p className="text-amber-950 text-xs sm:text-sm font-medium leading-relaxed bg-white/80 p-3.5 rounded-2xl border border-amber-200">
          {comparison.impactSummaryArabic} {comparison.timeShiftSummaryArabic}
        </p>

        {/* Full Gemini Reasoning Explanation */}
        {aiExplanation && (
          <div className="bg-white p-5 rounded-2xl border border-amber-300 text-slate-800 text-xs sm:text-sm leading-relaxed space-y-2 animate-fade-in whitespace-pre-line font-medium shadow-2xs">
            <div className="font-bold text-amber-900 border-b border-amber-100 pb-1">
              التفسير الموثق والتوصيات الذكية:
            </div>
            <div>{aiExplanation}</div>
          </div>
        )}
      </div>

      {/* Side-by-Side Timeline Visual Diff */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* BEFORE Column */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h4 className="text-sm font-black text-slate-700 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              <span>الجدول الأساسي (قبل التعديل)</span>
            </h4>
            <span className="text-xs font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
              احتياطي: {currentBeforeDay?.daySlackMinutes}د
            </span>
          </div>

          <div className="space-y-3">
            {currentBeforeDay?.items.map((item, idx) => (
              <div key={item.id} className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{idx + 1}. {item.locationArabicName}</span>
                  <span className="font-mono text-slate-700 font-bold">{item.arrivalTime} - {item.activityEndTime}</span>
                </div>
                <div className="text-[11px] text-slate-500">الوقت الاحتياطي: {item.slackMinutes} دقيقة</div>
              </div>
            ))}
          </div>
        </div>

        {/* AFTER Column */}
        <div className="bg-amber-50/60 rounded-3xl p-5 border border-amber-300 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-amber-200 pb-3">
            <h4 className="text-sm font-black text-amber-950 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-600" />
              <span>الجدول بعد التعديل</span>
            </h4>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
              currentAfterDay?.overallFeasibility === 'infeasible'
                ? 'bg-rose-600 text-white'
                : 'bg-amber-600 text-white'
            }`}>
              احتياطي: {currentAfterDay?.daySlackMinutes}د
            </span>
          </div>

          <div className="space-y-3">
            {currentAfterDay?.items.map((item, idx) => {
              const originalItem = currentBeforeDay?.items[idx];
              const shifted = originalItem && originalItem.arrivalTime !== item.arrivalTime;

              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-2xl border text-xs space-y-1.5 transition-all ${
                    shifted
                      ? 'bg-amber-100/90 border-amber-300 text-amber-950 font-medium ring-1 ring-amber-300'
                      : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{idx + 1}. {item.locationArabicName}</span>
                    <div className="flex items-center gap-1.5 font-mono font-bold">
                      {shifted && (
                        <span className="text-[10px] text-amber-800 line-through opacity-70">
                          {originalItem?.arrivalTime}
                        </span>
                      )}
                      <span className="text-amber-950">{item.arrivalTime} - {item.activityEndTime}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className={`font-bold ${item.slackMinutes < 15 ? 'text-rose-700' : 'text-slate-600'}`}>
                      الاحتياطي المتبقي: {item.slackMinutes} دقيقة
                    </span>
                    {shifted && (
                      <span className="text-amber-900 font-bold text-[10px] bg-amber-200 px-2 py-0.5 rounded-md">
                        إزاحة وقت الوصول ⏱️
                      </span>
                    )}
                  </div>

                  {item.isBreakingPoint && (
                    <div className="text-[11px] font-bold text-rose-800 bg-rose-100 p-2 rounded-xl flex items-center gap-1 mt-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span>{item.breakingReason || 'نقطة ضغط حرجة في الوقت.'}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};
