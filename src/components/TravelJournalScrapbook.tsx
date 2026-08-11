import React, { useState } from 'react';
import { JournalMemory, JournalPhoto } from '../types';
import { TrendyPhotoCard } from './TrendyPhotoCard';
import { Sparkles, Upload, Loader2, Heart, Sticker, Plus, Download, Check, Camera } from 'lucide-react';

interface TravelJournalScrapbookProps {
  locationsVisited?: string[];
}

const SCRAPBOOK_STICKERS = [
  'الباحة ⛰️',
  'ضباب وغيم ☁️',
  'تراث 400 عام 🏰',
  'شلال الموز 🍌',
  'Vibes ✨',
  'روقان 100% 🍃',
  'قهوة سعودية ☕',
  'ذكريات 📸',
  '10/10 ⭐'
];

export const TravelJournalScrapbook: React.FC<TravelJournalScrapbookProps> = ({
  locationsVisited = ['غابة رغدان', 'قرية ذي عين التراثية', 'مقهى ماتشا Purple Arrow']
}) => {
  const [photos, setPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1578898835028-267b093feb71?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80'
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [scrapbookStickers, setScrapbookStickers] = useState<string[]>(['الباحة ⛰️', 'Vibes ✨', 'ذكريات 📸']);

  const [memoryResult, setMemoryResult] = useState<JournalMemory | null>({
    id: 'journal_demo_1',
    dayNumber: 1,
    title: 'يوم بين طبيعة الباحة وضباب السراة 🌿',
    arabicTitle: 'يوم بين طبيعة الباحة وضباب السراة 🌿',
    summary: 'أجواء استثنائية امتزجت فيها خضرة أشجار العرعر برائحة الموز البلدي في ذي عين وجلسة القهوة الفاخرة بين الضباب.',
    photos: [
      { id: 'p1', url: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=800&q=80', caption: 'لحظة استرخاء تحت ضباب غابة رغدان' },
      { id: 'p2', url: 'https://images.unsplash.com/photo-1578898835028-267b093feb71?auto=format&fit=crop&w=800&q=80', caption: 'أزقة قرية ذي عين الحجرية التراثية' },
      { id: 'p3', url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80', caption: 'منطقة الغزلان في منتجع ماكامايا' }
    ],
    date: '10 أغسطس 2026',
    locationsVisited
  });

  const toggleScrapbookSticker = (stk: string) => {
    setScrapbookStickers(prev =>
      prev.includes(stk) ? prev.filter(s => s !== stk) : [...prev, stk]
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newPhotoUrls: string[] = [];
    const fileList: File[] = Array.from(files);
    fileList.forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          newPhotoUrls.push(reader.result);
          if (newPhotoUrls.length === fileList.length) {
            setPhotos(prev => [...prev, ...newPhotoUrls]);
          }
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleGenerateJournal = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/gemini/generate-journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          photosBase64: photos,
          locationsVisited,
          dayNumber: 1
        })
      });
      const data = await res.json();

      const journalPhotos: JournalPhoto[] = photos.map((url, idx) => ({
        id: `p_${idx}`,
        url,
        caption: data.photoCaptions?.[idx] || 'ذكرى زاهية من جبال الباحة'
      }));

      setMemoryResult({
        id: `journal_${Date.now()}`,
        dayNumber: 1,
        title: data.journalTitle || 'ذكريات رحلة الباحة ⛰️',
        arabicTitle: data.journalTitle || 'ذكريات رحلة الباحة ⛰️',
        summary: data.summary || 'يوم حافل بالذكريات والمشاهد الطبيعية الفريدة.',
        photos: journalPhotos,
        date: new Date().toLocaleDateString('ar-SA'),
        locationsVisited
      });
    } catch (err) {
      console.error('Failed to generate journal:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-md space-y-3 relative overflow-hidden">
        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-3 py-1 rounded-full border border-emerald-200">
            البوم ذكريات الباحة 📓
          </span>
          <span className="bg-amber-100 text-amber-800 text-xs font-black px-3 py-1 rounded-full border border-amber-200">
            ستكرات ترندي ✨
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
          دفتر اليوميات والستكرات التفاعلية
        </h2>

        <p className="text-slate-600 text-sm font-medium">
          ارفع صور رحلتك، أضف الستكرات الترندي، ودع نموذج Gemini يصيغ لك دفتر ذكريات أنيق وقابل للمشاركة.
        </p>
      </div>

      {/* Upload & Sticker Control Panel */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="text-sm font-black text-slate-900 flex items-center gap-2">
            <Camera className="w-5 h-5 text-emerald-600" />
            <span>اختر أو ارفع صور اليوم:</span>
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <label className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2.5 rounded-2xl cursor-pointer text-xs font-bold flex items-center gap-2 border border-slate-300 transition-all">
              <Upload className="w-4 h-4 text-emerald-600" />
              <span>رفع صور</span>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <button
              onClick={handleGenerateJournal}
              disabled={isLoading || photos.length === 0}
              className={`px-5 py-2.5 rounded-2xl text-xs font-black text-white shadow-md transition-all flex items-center gap-2 ${
                isLoading || photos.length === 0
                  ? 'bg-slate-300 cursor-not-allowed shadow-none'
                  : 'bg-emerald-600 hover:bg-emerald-500 active:scale-95 shadow-emerald-600/30'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري الصياغة...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>توليد دفتر الذكريات</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Global Sticker Selector */}
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <Sticker className="w-4 h-4 text-emerald-600" />
            <span>ستكرات دفتر الذكريات العام:</span>
          </label>

          <div className="flex flex-wrap gap-2">
            {SCRAPBOOK_STICKERS.map(stk => {
              const isSel = scrapbookStickers.includes(stk);
              return (
                <button
                  key={stk}
                  onClick={() => toggleScrapbookSticker(stk)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isSel 
                      ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-300'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {isSel ? <Check className="w-3 h-3 text-white" /> : <Plus className="w-3 h-3 text-slate-400" />}
                  <span>{stk}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Generated Polaroid Scrapbook Canvas */}
      {memoryResult && (
        <div className="bg-amber-50/70 p-6 sm:p-8 rounded-3xl border border-amber-200/90 shadow-xl space-y-6 relative overflow-hidden">
          
          {/* Top Scrapbook Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-200 pb-4">
            <div>
              <span className="text-xs font-black text-amber-900 bg-amber-200/80 px-3 py-1 rounded-full border border-amber-300">
                اليوم {memoryResult.dayNumber} • {memoryResult.date}
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-amber-950 mt-2">
                {memoryResult.arabicTitle}
              </h3>
            </div>

            {/* Scrapbook Global Stickers Banner */}
            <div className="flex flex-wrap gap-1.5">
              {scrapbookStickers.map((stk, idx) => (
                <span key={idx} className="bg-white/90 text-amber-950 border border-amber-300 text-xs font-black px-3 py-1 rounded-full shadow-xs">
                  {stk}
                </span>
              ))}
            </div>
          </div>

          <p className="text-amber-950 text-sm sm:text-base leading-relaxed font-medium bg-white/90 p-5 rounded-2xl border border-amber-200 shadow-xs">
            "{memoryResult.summary}"
          </p>

          {/* Polaroid Cards Grid using TrendyPhotoCard */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
            {memoryResult.photos.map((photo, idx) => (
              <TrendyPhotoCard
                key={photo.id}
                imageUrl={photo.url}
                title={photo.caption || `ذكرى ${idx + 1}`}
                subtitle={`الباحة • ${memoryResult.date}`}
                defaultStickers={['الباحة ⛰️', idx % 2 === 0 ? 'Vibes ✨' : 'روقان 🍃']}
                rotationAngle={idx % 3 === 0 ? -2 : idx % 3 === 1 ? 2 : -1}
                aspectRatio="square"
              />
            ))}
          </div>

        </div>
      )}

    </div>
  );
};
