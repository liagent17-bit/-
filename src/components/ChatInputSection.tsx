import React, { useState } from 'react';
import { Send, Sparkles, ArrowLeft, Loader2, Compass, ShieldCheck, Mountain, TreePine } from 'lucide-react';

interface ChatInputSectionProps {
  onParsePrompt: (promptText: string) => Promise<void>;
  isLoading: boolean;
}

export const ChatInputSection: React.FC<ChatInputSectionProps> = ({
  onParsePrompt,
  isLoading
}) => {
  const [inputText, setInputText] = useState('');

  const handleSend = () => {
    if (!inputText.trim() || isLoading) return;
    onParsePrompt(inputText);
  };

  const samplePrompts = [
    {
      title: 'رحلة الشمول والجمال (3 أيام)',
      prompt: 'عندي 3 أيام في الباحة، أبي الطبيعة والتراث والقهوة، وأبي غابة رغدان وذي عين وأبي أجرب الزيبلاين.',
      sticker: 'الأكثر طلباً 🔥',
      bgColor: 'bg-emerald-50 border-emerald-200'
    },
    {
      title: 'يوم استرخاء وطبيعة',
      prompt: 'أبي يوم هادي فيه طبيعة وقهوة مختصة ومطل جولي برغدان بدون عجلة.',
      sticker: 'هدوء وروقان ☕',
      bgColor: 'bg-teal-50 border-teal-200'
    },
    {
      title: 'تراث ومأكولات شعبية',
      prompt: 'أبي أماكن تراثية مثل قرية ذي عين وقصر بن رقوش ومطاعم دغابيس وعصيدة وما أبي مشاوير كثيرة.',
      sticker: 'تراث وعصيدة 🏰',
      bgColor: 'bg-amber-50 border-amber-200'
    },
    {
      title: 'عائلات ومغامرات (4 أيام)',
      prompt: 'عندي 4 أيام مع العائلة، أبي زيبلاين، منطقة الغزلان في منتجع ماكامايا، الباحة مول، وماتشا ببل أرو.',
      sticker: 'مغامرات عائلية 🎯',
      bgColor: 'bg-sky-50 border-sky-200'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      
      {/* Clean Modern Hero Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-md relative overflow-hidden space-y-4">
        
        {/* Trendy Stickers Floating Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-3 py-1 rounded-full border border-emerald-200 shadow-2xs">
            الباحة ⛰️
          </span>
          <span className="bg-sky-100 text-sky-800 text-xs font-black px-3 py-1 rounded-full border border-sky-200 shadow-2xs">
            ضباب وغيم ☁️
          </span>
          <span className="bg-amber-100 text-amber-800 text-xs font-black px-3 py-1 rounded-full border border-amber-200 shadow-2xs">
            تخطيط ذكي ⚡
          </span>
          <span className="bg-purple-100 text-purple-800 text-xs font-black px-3 py-1 rounded-full border border-purple-200 shadow-2xs">
            Vibes ✨
          </span>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
            خطط رحلتك للباحة <span className="text-emerald-600">بكل سهولة</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed">
            اكتب الأماكن والمدة التي تفضلها، وسيقوم التطبيق بترتيب جدولك وحساب أوقات التنقل والراحة تلقائياً.
          </p>
        </div>

        {/* Core Value Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex items-center gap-2.5 text-xs font-bold text-slate-700">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>حساب أوقات التنقل والراحة</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex items-center gap-2.5 text-xs font-bold text-slate-700">
            <Mountain className="w-4 h-4 text-amber-600 shrink-0" />
            <span>مراعاة الطرق الجبلية والعقبات</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex items-center gap-2.5 text-xs font-bold text-slate-700">
            <TreePine className="w-4 h-4 text-teal-600 shrink-0" />
            <span>تنظيم تجارب كل موقع</span>
          </div>
        </div>

      </div>

      {/* Main Input Box */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md space-y-4">
        <label className="block text-sm font-black text-slate-900">
          صف رحلتك أو رغباتك باللغة العربية:
        </label>

        <div className="relative">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="مثال: عندي 3 أيام في الباحة، أبي غابة رغدان وذي عين والزيبلاين، ومقهى ماتشا ومطعم دغابيس..."
            rows={4}
            className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-slate-900 text-sm sm:text-base focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none transition-all placeholder:text-slate-400 font-medium"
          />

          <button
            onClick={handleSend}
            disabled={isLoading || !inputText.trim()}
            className={`absolute left-3 bottom-3 flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-black text-white shadow-lg transition-all ${
              isLoading || !inputText.trim()
                ? 'bg-slate-300 cursor-not-allowed shadow-none'
                : 'bg-emerald-600 hover:bg-emerald-500 active:scale-95 shadow-emerald-600/30'
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري بناء الجدول...</span>
              </>
            ) : (
              <>
                <span>تخطيط الرحلة</span>
                <Send className="w-4 h-4 rotate-180" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Sample Scenario Options */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            <span>اختر خطة جاهزة للتجربة الفورية:</span>
          </h3>
          <span className="text-xs font-bold text-slate-500">اضغط للبدء</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {samplePrompts.map((item, idx) => (
            <div
              key={idx}
              onClick={() => {
                setInputText(item.prompt);
                onParsePrompt(item.prompt);
              }}
              className={`${item.bgColor} p-5 rounded-3xl border cursor-pointer hover:shadow-lg transition-all duration-200 group space-y-3 relative overflow-hidden`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-slate-900">{item.title}</span>
                <span className="text-xs font-black px-2.5 py-1 rounded-full bg-white text-slate-800 shadow-2xs border border-slate-200">
                  {item.sticker}
                </span>
              </div>

              <p className="text-xs text-slate-700 font-medium leading-relaxed">
                "{item.prompt}"
              </p>

              <div className="flex items-center text-xs font-black text-emerald-700 gap-1.5 pt-1 group-hover:translate-x-[-4px] transition-transform">
                <span>توليد الخطة</span>
                <ArrowLeft className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
