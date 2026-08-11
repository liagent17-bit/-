import React, { useState } from 'react';
import { VisualFeatures } from '../types';
import { Sparkles, Plus, Check, Eye, Sticker, Tag, Trees, Droplets, Armchair, VolumeX, Footprints } from 'lucide-react';

interface TrendyPhotoCardProps {
  imageUrl: string;
  title: string;
  subtitle?: string;
  dateStr?: string;
  defaultStickers?: string[];
  visualFeatures?: VisualFeatures;
  aspectRatio?: 'square' | 'video' | 'portrait';
  rotationAngle?: number; // e.g. -2, 0, 2
  allowCustomStickers?: boolean;
  className?: string;
}

const POPULAR_STICKERS = [
  { id: 'albaha', label: 'الباحة ⛰️', color: 'bg-emerald-500 text-white' },
  { id: 'fog', label: 'ضباب وغيم ☁️', color: 'bg-sky-500 text-white' },
  { id: 'vibes', label: 'Vibes ✨', color: 'bg-purple-600 text-white font-serif' },
  { id: 'roqan', label: 'روقان 100% 🍃', color: 'bg-teal-600 text-white' },
  { id: 'coffee', label: 'مزاج القهوة ☕', color: 'bg-amber-700 text-white' },
  { id: 'heritage', label: 'تراث أصيل 🏰', color: 'bg-amber-800 text-white' },
  { id: 'top', label: '10/10 ⭐', color: 'bg-rose-500 text-white' },
  { id: 'snap', label: 'Snap 📸', color: 'bg-yellow-400 text-slate-900 font-bold' }
];

export const TrendyPhotoCard: React.FC<TrendyPhotoCardProps> = ({
  imageUrl,
  title,
  subtitle,
  dateStr,
  defaultStickers = ['الباحة ⛰️', 'Vibes ✨'],
  visualFeatures,
  aspectRatio = 'video',
  rotationAngle = 0,
  allowCustomStickers = true,
  className = ''
}) => {
  const [activeStickers, setActiveStickers] = useState<string[]>(defaultStickers);
  const [showStickerMenu, setShowStickerMenu] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  const toggleSticker = (stickerLabel: string) => {
    setActiveStickers(prev => 
      prev.includes(stickerLabel)
        ? prev.filter(s => s !== stickerLabel)
        : [...prev, stickerLabel]
    );
  };

  const aspectClasses = {
    square: 'aspect-square',
    video: 'aspect-video',
    portrait: 'aspect-[3/4]'
  }[aspectRatio];

  return (
    <div className={`relative group ${className}`}>
      {/* Outer Polaroid Frame */}
      <div 
        className="bg-white p-3 sm:p-4 rounded-3xl border border-slate-200/90 shadow-lg hover:shadow-xl transition-all duration-300 relative overflow-visible"
        style={{ transform: rotationAngle ? `rotate(${rotationAngle}deg)` : 'none' }}
      >
        {/* Washi Tape Accent on Top Left */}
        <div className="absolute -top-2 left-6 w-12 h-5 bg-amber-200/70 border-x border-amber-300/60 shadow-sm rotate-[-6deg] z-20 backdrop-blur-xs pointer-events-none rounded-xs" />
        
        {/* Washi Tape Accent on Top Right */}
        <div className="absolute -top-2 right-8 w-14 h-5 bg-emerald-200/60 border-x border-emerald-300/50 shadow-sm rotate-[8deg] z-20 backdrop-blur-xs pointer-events-none rounded-xs" />

        {/* Image Box */}
        <div className={`relative ${aspectClasses} w-full rounded-2xl overflow-hidden bg-slate-900 group/img`}>
          <img 
            src={imageUrl} 
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-105"
          />

          {/* Dark Overlay gradient for contrast */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-black/20 pointer-events-none" />

          {/* Overlay Active Stickers */}
          <div className="absolute top-3 right-3 left-3 flex flex-wrap gap-1.5 z-10 pointer-events-none">
            {activeStickers.map((stk, idx) => (
              <span
                key={idx}
                className="bg-white/95 text-slate-900 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-black border border-slate-200 shadow-md animate-fade-in flex items-center gap-1"
              >
                <span>{stk}</span>
              </span>
            ))}
          </div>

          {/* Objective Visual Feature Badges on Bottom Left of Image */}
          {visualFeatures && (
            <div className="absolute bottom-3 right-3 left-3 flex flex-wrap gap-1.5 z-10 pointer-events-none">
              {visualFeatures.greenDensity && (
                <span className="bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 backdrop-blur-xs">
                  <Trees className="w-3 h-3 text-emerald-400" />
                  <span>{visualFeatures.greenDensity}</span>
                </span>
              )}
              {visualFeatures.waterPresence && (
                <span className="bg-sky-950/80 text-sky-300 border border-sky-500/40 px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 backdrop-blur-xs">
                  <Droplets className="w-3 h-3 text-sky-400" />
                  <span>{visualFeatures.waterPresence}</span>
                </span>
              )}
              {visualFeatures.seating && (
                <span className="bg-amber-950/80 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 backdrop-blur-xs">
                  <Armchair className="w-3 h-3 text-amber-400" />
                  <span>{visualFeatures.seating}</span>
                </span>
              )}
              {visualFeatures.noiseIsolation && (
                <span className="bg-indigo-950/80 text-indigo-300 border border-indigo-500/40 px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 backdrop-blur-xs">
                  <VolumeX className="w-3 h-3 text-indigo-400" />
                  <span>{visualFeatures.noiseIsolation}</span>
                </span>
              )}
              {visualFeatures.slope && (
                <span className="bg-slate-900/80 text-slate-200 border border-slate-700 px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 backdrop-blur-xs">
                  <Footprints className="w-3 h-3 text-teal-400" />
                  <span>{visualFeatures.slope}</span>
                </span>
              )}
            </div>
          )}

          {/* Action buttons (Zoom + Add Sticker) */}
          <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 opacity-90 group-hover/img:opacity-100 transition-opacity">
            <button
              onClick={() => setIsZoomed(true)}
              className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-md transition-all shadow-md"
              title="تكبير الصورة"
            >
              <Eye className="w-4 h-4" />
            </button>

            {allowCustomStickers && (
              <button
                onClick={() => setShowStickerMenu(!showStickerMenu)}
                className="px-2.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 shadow-md transition-all"
                title="تعديل الستكرات"
              >
                <Sticker className="w-3.5 h-3.5" />
                <span>الستكرات</span>
              </button>
            )}
          </div>
        </div>

        {/* Polaroid Footer */}
        <div className="pt-3 pb-1 px-1 flex items-center justify-between">
          <div>
            <h4 className="font-black text-slate-900 text-sm leading-tight">{title}</h4>
            {subtitle && <p className="text-xs font-medium text-slate-500 mt-0.5">{subtitle}</p>}
          </div>

          {dateStr && (
            <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-100/80 px-2.5 py-1 rounded-full border border-amber-200">
              {dateStr}
            </span>
          )}
        </div>

        {/* Sticker Selector Dropdown */}
        {showStickerMenu && (
          <div className="mt-3 p-3 bg-slate-900 text-white rounded-2xl border border-slate-700 space-y-2 text-xs shadow-xl z-30 animate-fade-in">
            <div className="flex items-center justify-between font-bold text-slate-300 pb-1 border-b border-slate-800">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>اختر الستكرات الظاهرة على الصورة:</span>
              </span>
              <button 
                onClick={() => setShowStickerMenu(false)}
                className="text-slate-400 hover:text-white text-xs px-1"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {POPULAR_STICKERS.map(s => {
                const isActive = activeStickers.includes(s.label);
                return (
                  <button
                    key={s.id}
                    onClick={() => toggleSticker(s.label)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1 ${
                      isActive
                        ? 'bg-emerald-500 text-white ring-2 ring-emerald-300'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {isActive ? <Check className="w-3 h-3 text-white" /> : <Plus className="w-3 h-3 text-slate-400" />}
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Zoom Modal */}
      {isZoomed && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setIsZoomed(false)}
        >
          <div 
            className="relative max-w-4xl max-h-[90vh] bg-white p-4 rounded-3xl shadow-2xl text-slate-900 overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <button
              onClick={() => setIsZoomed(false)}
              className="absolute top-4 right-4 z-20 bg-slate-900 text-white w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shadow-lg hover:bg-slate-800"
            >
              ✕
            </button>

            <div className="relative rounded-2xl overflow-hidden max-h-[75vh]">
              <img src={imageUrl} alt={title} className="w-full h-full object-contain max-h-[75vh]" />
              
              {/* Overlay Stickers on Zoomed Photo */}
              <div className="absolute top-4 right-4 flex flex-wrap gap-2">
                {activeStickers.map((stk, idx) => (
                  <span key={idx} className="bg-white/95 text-slate-900 px-3 py-1 rounded-full text-xs font-black shadow-lg">
                    {stk}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 text-center">
              <h3 className="text-xl font-black text-slate-900">{title}</h3>
              {subtitle && <p className="text-sm text-slate-600 font-medium">{subtitle}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
