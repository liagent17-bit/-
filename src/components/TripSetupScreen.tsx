import React from 'react';
import { TripPreferences, Pace } from '../types';
import { ALBAHA_LOCATIONS } from '../data/albahaData';
import { Clock, Users, MapPin, CheckCircle, Sparkles, AlertCircle, Layers } from 'lucide-react';

interface TripSetupScreenProps {
  preferences: TripPreferences;
  setPreferences: React.Dispatch<React.SetStateAction<TripPreferences>>;
  onGeneratePlan: () => void;
}

export const TripSetupScreen: React.FC<TripSetupScreenProps> = ({
  preferences,
  setPreferences,
  onGeneratePlan
}) => {

  const toggleLocation = (locId: string) => {
    setPreferences(prev => {
      const exists = prev.mustVisitLocationIds.includes(locId);
      const updated = exists 
        ? prev.mustVisitLocationIds.filter(id => id !== locId)
        : [...prev.mustVisitLocationIds, locId];
      return { ...prev, mustVisitLocationIds: updated };
    });
  };

  const toggleExperience = (expId: string) => {
    setPreferences(prev => {
      const exists = prev.selectedExperienceIds.includes(expId);
      const updated = exists
        ? prev.selectedExperienceIds.filter(id => id !== expId)
        : [...prev.selectedExperienceIds, expId];
      return { ...prev, selectedExperienceIds: updated };
    });
  };

  const setPace = (pace: Pace) => {
    setPreferences(prev => ({ ...prev, pace }));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      
      {/* Title Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-2">
        <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
          <MapPin className="w-6 h-6 text-emerald-600" />
          <span>تخصيص تفاصيل رحلة الباحة</span>
        </h2>
        <p className="text-slate-600 text-sm font-medium">
          حدد عدد الأيام، نمط الحركة، والمواقع أو الأنشطة المطلوبة لحساب الجدول المتوازن.
        </p>
      </div>

      {/* Basic Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Days Count */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-emerald-600" />
            <span>مدة الرحلة (بالأيام)</span>
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map(dayNum => (
              <button
                key={dayNum}
                onClick={() => setPreferences(prev => ({ ...prev, durationDays: dayNum }))}
                className={`py-3 rounded-2xl text-sm font-black transition-all ${
                  preferences.durationDays === dayNum
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {dayNum} {dayNum === 1 ? 'يوم' : 'أيام'}
              </button>
            ))}
          </div>
        </div>

        {/* Pace Selector */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>نمط وإيقاع اليوم (Pace)</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'relaxed', label: 'مستريح', sub: 'فترات استراحة أطول' },
              { id: 'balanced', label: 'متوازن', sub: 'المعدل الطبيعي' },
              { id: 'packed', label: 'مكثف', sub: 'أنشطة متعددة' }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setPace(item.id as Pace)}
                className={`p-2.5 rounded-2xl text-center transition-all ${
                  preferences.pace === item.id
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <div className="text-xs font-bold">{item.label}</div>
                <div className="text-[10px] opacity-80 mt-0.5">{item.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Group Counts */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-4 h-4 text-emerald-600" />
            <span>عدد المسافرين</span>
          </label>
          <div className="flex items-center gap-4 pt-1">
            <div className="flex-1 bg-slate-50 p-2 rounded-2xl border border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600 mr-2">بالغين:</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreferences(p => ({ ...p, adultsCount: Math.max(1, p.adultsCount - 1) }))}
                  className="w-7 h-7 rounded-lg bg-slate-200 hover:bg-slate-300 font-bold text-xs"
                >-</button>
                <span className="text-sm font-black w-4 text-center">{preferences.adultsCount}</span>
                <button
                  onClick={() => setPreferences(p => ({ ...p, adultsCount: p.adultsCount + 1 }))}
                  className="w-7 h-7 rounded-lg bg-slate-200 hover:bg-slate-300 font-bold text-xs"
                >+</button>
              </div>
            </div>

            <div className="flex-1 bg-slate-50 p-2 rounded-2xl border border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600 mr-2">أطفال:</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreferences(p => ({ ...p, childrenCount: Math.max(0, p.childrenCount - 1) }))}
                  className="w-7 h-7 rounded-lg bg-slate-200 hover:bg-slate-300 font-bold text-xs"
                >-</button>
                <span className="text-sm font-black w-4 text-center">{preferences.childrenCount}</span>
                <button
                  onClick={() => setPreferences(p => ({ ...p, childrenCount: p.childrenCount + 1 }))}
                  className="w-7 h-7 rounded-lg bg-slate-200 hover:bg-slate-300 font-bold text-xs"
                >+</button>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Hierarchical Location & Experience Selector */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-600" />
              <span>المواقع والتجارب المتاحة بالباحة (Hierarchical Places)</span>
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              عند اختيار تجارب متعددة في نفس الموقع (مثل زيبلاين + ممشى غابة رغدان)، يُعامل كزيارة وجهة واحدة تتضمن عدة أنشطة داخلية.
            </p>
          </div>
          <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
            {preferences.mustVisitLocationIds.length} موقع محدد
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ALBAHA_LOCATIONS.map(location => {
            const isLocSelected = preferences.mustVisitLocationIds.includes(location.id);

            return (
              <div
                key={location.id}
                className={`rounded-3xl p-5 border transition-all duration-200 ${
                  isLocSelected
                    ? 'bg-emerald-50/40 border-emerald-400 shadow-md'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Parent Location Header */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleLocation(location.id)}
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${
                        isLocSelected 
                          ? 'bg-emerald-600 border-emerald-600 text-white' 
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isLocSelected && <CheckCircle className="w-4 h-4" />}
                    </button>
                    <div>
                      <h4 className="text-base font-black text-slate-900">{location.arabicName}</h4>
                      <p className="text-xs text-slate-500">{location.area} • {location.description}</p>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg shrink-0">
                    {location.experiences.length} تجارب داخلية
                  </span>
                </div>

                {/* Nested Child Experiences List */}
                {location.experiences.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-200/60 space-y-2 pr-4">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      التجارب والأنشطة الفرعية بالوجهة:
                    </div>
                    {location.experiences.map(exp => {
                      const isExpSelected = preferences.selectedExperienceIds.includes(exp.id);
                      return (
                        <div
                          key={exp.id}
                          onClick={() => {
                            if (!isLocSelected) toggleLocation(location.id);
                            toggleExperience(exp.id);
                          }}
                          className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer text-xs transition-all ${
                            isExpSelected
                              ? 'bg-emerald-600 text-white border-emerald-600 font-bold shadow-sm'
                              : 'bg-slate-50/80 hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${isExpSelected ? 'bg-white' : 'bg-emerald-500'}`} />
                            <span>{exp.arabicName}</span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="opacity-80">{exp.durationMinutes} دقيقة</span>
                            {exp.price > 0 && (
                              <span className={`px-2 py-0.5 rounded text-[10px] ${isExpSelected ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-800'}`}>
                                {exp.price} ر.س
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

              </div>
            );
          })}
        </div>
      </div>

      {/* Generate Schedule Button */}
      <div className="pt-4 flex justify-end">
        <button
          onClick={onGeneratePlan}
          className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-base px-8 py-4 rounded-2xl shadow-xl shadow-emerald-600/30 flex items-center gap-3 transition-all"
        >
          <span>توليد جدول الرحلة وحساب هوامش الأمان</span>
          <Sparkles className="w-5 h-5 text-amber-300" />
        </button>
      </div>

    </div>
  );
};
