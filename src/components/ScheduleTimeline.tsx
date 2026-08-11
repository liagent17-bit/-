import React, { useState } from 'react';
import { CalculatedPlan } from '../types';
import { ALBAHA_LOCATIONS } from '../data/albahaData';
import { MapView } from './MapView';
import { SlackAnalysisCard } from './SlackAnalysisCard';
import { TrendyPhotoCard } from './TrendyPhotoCard';
import { Clock, Navigation, AlertTriangle, Layers, Utensils, Mountain, ArrowDown, Sparkles, ChevronRight, ChevronLeft, Eye, CalendarDays, Award, CheckCircle2, ArrowRightLeft, Lightbulb } from 'lucide-react';

interface ScheduleTimelineProps {
  plan: CalculatedPlan;
  onExplainWithGemini?: (dayIndex: number) => Promise<void>;
  isExplaining?: boolean;
  onApplyRecommendedSequence?: (recommendedIds: string[]) => void;
}

export const ScheduleTimeline: React.FC<ScheduleTimelineProps> = ({
  plan,
  onExplainWithGemini,
  isExplaining = false,
  onApplyRecommendedSequence
}) => {
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [showAllDays, setShowAllDays] = useState(false);
  const [keptOriginalSequence, setKeptOriginalSequence] = useState(false);

  if (!plan || !plan.days || plan.days.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center text-slate-500 font-bold">
        جاري تحميل الجدول الحسابي...
      </div>
    );
  }

  const daysToRender = showAllDays ? plan.days : [plan.days[activeDayIdx] || plan.days[0]];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      
      {/* 1. Plan Quality Score Header Banner */}
      <div className="bg-gradient-to-l from-slate-900 to-slate-800 text-white p-6 rounded-3xl shadow-lg border border-slate-700 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shadow-md ${
              plan.planQualityScore >= 80
                ? 'bg-emerald-500 text-white'
                : plan.planQualityScore >= 65
                ? 'bg-amber-500 text-white'
                : 'bg-rose-500 text-white'
            }`}>
              {plan.planQualityScore}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black">تقييم جودة الخطة (Plan Quality Score)</h2>
                <span className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                  plan.planQualityScore >= 80 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                }`}>
                  {plan.qualityStatusArabic}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                درجة حتمية محسوبة بالكامل من محرك القواعد بناءً على كفاءة التنقل والمسافات والهامش الاحتياطي.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs bg-slate-800/80 px-4 py-2.5 rounded-2xl border border-slate-700 font-bold">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>محسوبة بقواعد TypeScript حتمية</span>
          </div>
        </div>

        {/* Quality Reasons List */}
        {plan.qualityReasonsArabic && plan.qualityReasonsArabic.length > 0 && (
          <div className="pt-3 border-t border-slate-700/80 flex flex-wrap gap-2 text-xs">
            {plan.qualityReasonsArabic.map((reason, idx) => (
              <div key={idx} className="bg-slate-800 text-slate-200 px-3 py-1.5 rounded-xl border border-slate-700/60 flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{reason}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Suboptimal Sequence Warning & Recommendation Card */}
      {plan.isSequenceSuboptimal && !keptOriginalSequence && (
        <div className="bg-amber-50/90 border-2 border-amber-300 p-6 rounded-3xl shadow-md space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-3 bg-amber-500 text-white rounded-2xl shrink-0 shadow-sm">
              <ArrowRightLeft className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-black text-amber-950">
                الخطة ممكنة زمنيًا، لكن ترتيبها الحالي غير مناسب جغرافياً.
              </h3>
              <p className="text-xs text-amber-900 font-medium leading-relaxed">
                {plan.sequenceWarningArabic}
              </p>
            </div>
          </div>

          {plan.recommendedSequenceArabic && (
            <div className="bg-white/80 p-4 rounded-2xl border border-amber-200 text-xs font-bold text-amber-950 space-y-2">
              <div className="flex items-center gap-2 text-emerald-800">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>{plan.recommendedSequenceArabic}</span>
              </div>
              <p className="text-[11px] text-slate-600 font-normal">
                الترتيب المقترح يقلل زمن القيادة، ويزيد الهامش الاحتياطي للراحة دون إلغاء أي من أماكنك المختارة.
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {plan.recommendedSequenceLocationIds && onApplyRecommendedSequence && (
              <button
                onClick={() => onApplyRecommendedSequence(plan.recommendedSequenceLocationIds!)}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-2xl shadow-md transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>اعتماد الترتيب المقترح الأفضل</span>
              </button>
            )}

            <button
              onClick={() => setKeptOriginalSequence(true)}
              className="px-4 py-2.5 bg-white text-slate-700 hover:bg-slate-100 text-xs font-bold rounded-2xl border border-slate-300 transition-all"
            >
              الاحتفاظ بالترتيب الأصلي
            </button>
          </div>
        </div>
      )}

      {/* Multi-Day Navigation Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-black text-slate-900">
              خطة الرحلة الكاملة ({plan.days.length} أيام)
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAllDays(!showAllDays)}
              className={`px-4 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-1.5 ${
                showAllDays
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>{showAllDays ? 'عرض يوم بيوم' : 'عرض جميع الأيام معاً'}</span>
            </button>
          </div>
        </div>

        {/* Day Selector Tabs */}
        {!showAllDays && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {plan.days.map((day, idx) => (
              <button
                key={day.dayNumber}
                onClick={() => setActiveDayIdx(idx)}
                className={`px-5 py-3 rounded-2xl font-black text-xs sm:text-sm transition-all flex items-center gap-2 shrink-0 ${
                  activeDayIdx === idx
                    ? 'bg-emerald-600 text-white shadow-md ring-2 ring-emerald-300'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{day.arabicTitle}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  day.overallFeasibility === 'infeasible'
                    ? 'bg-rose-500/30 text-white'
                    : day.overallFeasibility === 'tight'
                    ? 'bg-amber-500/30 text-white'
                    : 'bg-emerald-700/40 text-white'
                }`}>
                  احتياطي: {day.daySlackMinutes} د
                </span>
              </button>
            ))}
          </div>
        )}

      </div>

      {/* Render Day(s) */}
      {daysToRender.map((dayPlan, dayIdx) => {
        const actualIdx = showAllDays ? dayIdx : activeDayIdx;

        return (
          <div key={dayPlan.dayNumber} className="space-y-8 pb-8 border-b border-slate-200 last:border-b-0">
            
            {showAllDays && (
              <div className="bg-emerald-900 text-white p-4 rounded-2xl flex items-center justify-between">
                <h3 className="text-lg font-black">{dayPlan.arabicTitle}</h3>
                <span className="text-xs bg-emerald-800 px-3 py-1 rounded-full font-bold">
                  {dayPlan.items.length} توقفات • Slack: {dayPlan.daySlackMinutes} دقيقة
                </span>
              </div>
            )}

            {/* Slack Analysis & AI Explanation Component */}
            <SlackAnalysisCard
              dayPlan={dayPlan}
              onExplainWithGemini={() => onExplainWithGemini?.(actualIdx)}
              isExplaining={isExplaining}
            />

            {/* Smart Contextual Suggestions Section */}
            {dayPlan.smartSuggestions && dayPlan.smartSuggestions.length > 0 ? (
              <div className="bg-emerald-50/60 border border-emerald-200 p-5 rounded-3xl space-y-3">
                <div className="flex items-center gap-2 text-emerald-900">
                  <Lightbulb className="w-5 h-5 text-emerald-600" />
                  <h4 className="text-sm font-black">اقتراحات إضافية ذكية بنفس المسار (مع السبب)</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {dayPlan.smartSuggestions.map(sugg => (
                    <div key={sugg.id} className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-black text-xs text-slate-900">{sugg.nameArabic}</span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md">
                          +{sugg.estimatedExtraMinutes}د
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        {sugg.reasonArabic}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : dayPlan.suggestionStatusNoteArabic ? (
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-xs text-slate-500 font-medium flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{dayPlan.suggestionStatusNoteArabic}</span>
              </div>
            ) : null}

            {/* Timeline & Map Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Cumulative Timeline Items (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-emerald-600" />
                    <span>جدول محطات {dayPlan.arabicTitle}</span>
                  </h3>
                  <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                    {dayPlan.items.length} توقفات
                  </span>
                </div>

                <div className="relative border-r-2 border-emerald-500/30 pr-6 space-y-8 mr-2">
                  {dayPlan.items.map((item, idx) => {
                    const isBreaking = item.isBreakingPoint;
                    const isMeal = item.isMeal;
                    const matchingLocation = ALBAHA_LOCATIONS.find(l => l.id === item.locationId);

                    return (
                      <div key={item.id} className="relative group">
                        
                        {/* Step Number Dot */}
                        <div className={`absolute -right-[31px] top-4 w-6 h-6 rounded-full border-2 flex items-center justify-center font-black text-[10px] z-10 transition-all ${
                          isBreaking 
                            ? 'bg-amber-500 border-amber-600 text-white shadow-md ring-4 ring-amber-100'
                            : item.feasibility === 'infeasible'
                            ? 'bg-rose-600 border-rose-700 text-white shadow-md ring-4 ring-rose-100'
                            : 'bg-emerald-600 border-emerald-700 text-white shadow-md ring-4 ring-emerald-100'
                        }`}>
                          {idx + 1}
                        </div>

                        {/* Stop Card */}
                        <div className={`rounded-3xl p-5 border transition-all space-y-4 ${
                          isBreaking
                            ? 'bg-amber-50/80 border-amber-300 shadow-md ring-1 ring-amber-200'
                            : item.feasibility === 'infeasible'
                            ? 'bg-rose-50/80 border-rose-300 shadow-md ring-1 ring-rose-200'
                            : isMeal
                            ? 'bg-amber-50/40 border-amber-200 shadow-xs'
                            : 'bg-white border-slate-200 shadow-xs hover:border-slate-300'
                        }`}>

                          {/* Header Timing & Title */}
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
                                <span className="bg-slate-900 text-white px-2.5 py-0.5 rounded-md font-mono text-[11px]">
                                  {item.arrivalTime} - {item.activityEndTime}
                                </span>
                                <span>•</span>
                                <span>المدة: {item.activityDurationMinutes} دقيقة</span>
                              </div>

                              <h4 className="text-base font-black text-slate-900 flex items-center gap-2">
                                {isMeal && <Utensils className="w-4 h-4 text-amber-600" />}
                                <span>{item.locationArabicName}</span>
                              </h4>
                            </div>

                            <div className="flex flex-col items-end gap-1">
                              <span className={`text-[11px] font-black px-2.5 py-1 rounded-lg ${
                                item.feasibility === 'infeasible'
                                  ? 'bg-rose-100 text-rose-800'
                                  : item.feasibility === 'tight'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}>
                                احتياطي: {item.slackMinutes} د
                              </span>
                            </div>
                          </div>

                          {/* Trendy Photo Card inside stop item if image exists */}
                          {matchingLocation?.imageUrl && (
                            <div className="pt-1">
                              <TrendyPhotoCard
                                imageUrl={matchingLocation.imageUrl}
                                title={matchingLocation.arabicName}
                                subtitle={matchingLocation.description}
                                visualFeatures={matchingLocation.visualFeatures}
                                defaultStickers={matchingLocation.stickers || ['الباحة ⛰️', 'Vibes ✨']}
                                rotationAngle={idx % 2 === 0 ? -1 : 1}
                                aspectRatio="video"
                              />
                            </div>
                          )}

                          {/* Selected Experiences List */}
                          {item.selectedExperiences && item.selectedExperiences.length > 0 && (
                            <div className="pt-2 border-t border-slate-100 space-y-2">
                              <div className="text-[11px] font-bold text-slate-500 flex items-center justify-between">
                                <div className="flex items-center gap-1">
                                  <Layers className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>التجارب المحددة في الوجهة ({item.selectedExperiences.length}):</span>
                                </div>
                                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                                  مجمعة لنفس الموقع 🎯
                                </span>
                              </div>

                              <div className="flex flex-wrap gap-1.5">
                                {item.selectedExperiences.map(exp => (
                                  <div key={exp.id} className="bg-emerald-50 text-emerald-900 border border-emerald-200/80 px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                    <span>{exp.arabicName}</span>
                                    <span className="text-[10px] text-emerald-700 font-mono">({exp.durationMinutes}د)</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Breaking Point Warning */}
                          {isBreaking && (
                            <div className="bg-amber-100/90 border border-amber-300 p-3 rounded-2xl text-xs text-amber-900 font-medium flex items-start gap-2">
                              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                              <div>
                                <div className="font-bold">أكثر المحطات حساسية للتأخير:</div>
                                <div>{item.breakingReason || 'أي تأخير بالأنشطة السابقة يضغط الوقت المتاح بنفس اليوم.'}</div>
                              </div>
                            </div>
                          )}

                        </div>

                        {/* Travel Connector Arrow */}
                        {item.travelToNextMinutes > 0 && (
                          <div className="my-3 flex items-center gap-3 pr-2 text-xs font-bold text-slate-600">
                            <div className="w-6 flex justify-center">
                              <ArrowDown className="w-4 h-4 text-emerald-600 animate-bounce" />
                            </div>
                            <div className="bg-slate-100 px-3.5 py-1.5 rounded-xl border border-slate-200 flex items-center gap-2">
                              <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                              <span>الانتقال للمحطة التالية: {item.travelToNextMinutes} دقيقة ({item.travelDistanceKm} كم)</span>
                              {item.isMountainTravel && (
                                <span className="bg-amber-100 text-amber-900 text-[10px] px-2 py-0.5 rounded-md font-bold flex items-center gap-1">
                                  <Mountain className="w-3 h-3" />
                                  طريق عقبة
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Map & Quick Summary (5 cols) */}
              <div className="lg:col-span-5 space-y-6">
                <MapView dayPlan={dayPlan} />

                {/* Quick Summary Card */}
                <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
                  <h4 className="text-sm font-black text-slate-900 border-b border-slate-100 pb-2">
                    ملخص الوقت لـ ({dayPlan.arabicTitle})
                  </h4>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                      <div className="text-[11px] font-bold text-slate-500">الأنشطة والأنزهة</div>
                      <div className="text-base font-black text-slate-900">{dayPlan.totalVisitMinutes} دقيقة</div>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                      <div className="text-[11px] font-bold text-slate-500">وقت القيادة</div>
                      <div className="text-base font-black text-slate-900">{dayPlan.totalTravelMinutes} دقيقة</div>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                      <div className="text-[11px] font-bold text-slate-500">المسافة الكلية</div>
                      <div className="text-base font-black text-slate-900">{dayPlan.totalDistanceKm} كم</div>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                      <div className="text-[11px] font-bold text-slate-500">الوقت الاحتياطي للراحة</div>
                      <div className="text-base font-black text-emerald-600">{dayPlan.daySlackMinutes} دقيقة</div>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Next / Prev Day Footer Buttons */}
            {!showAllDays && plan.days.length > 1 && (
              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <button
                  disabled={activeDayIdx === 0}
                  onClick={() => setActiveDayIdx(prev => Math.max(0, prev - 1))}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-black flex items-center gap-1.5 border transition-all ${
                    activeDayIdx === 0
                      ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                      : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                  <span>اليوم السابق</span>
                </button>

                <span className="text-xs font-bold text-slate-500">
                  عرض {activeDayIdx + 1} من {plan.days.length}
                </span>

                <button
                  disabled={activeDayIdx === plan.days.length - 1}
                  onClick={() => setActiveDayIdx(prev => Math.min(plan.days.length - 1, prev + 1))}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-black flex items-center gap-1.5 transition-all ${
                    activeDayIdx === plan.days.length - 1
                      ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed border'
                      : 'bg-emerald-600 text-white shadow-md hover:bg-emerald-500'
                  }`}
                >
                  <span>اليوم التالي</span>
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            )}

          </div>
        );
      })}

    </div>
  );
};
