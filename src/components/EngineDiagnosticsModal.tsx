import React, { useState } from 'react';
import { EngineTestResult } from '../types';
import { runEngineTests } from '../lib/ruleEngine.test';
import { X, CheckCircle2, XCircle, FlaskConical, Play, Loader2 } from 'lucide-react';

interface EngineDiagnosticsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EngineDiagnosticsModal: React.FC<EngineDiagnosticsModalProps> = ({
  isOpen,
  onClose
}) => {
  const [testResults, setTestResults] = useState<EngineTestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  if (!isOpen) return null;

  const handleRunTests = () => {
    setIsRunning(true);
    setTimeout(() => {
      const results = runEngineTests();
      setTestResults(results);
      setIsRunning(false);
    }, 300);
  };

  const passedCount = testResults.filter(r => r.passed).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center">
              <FlaskConical className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">اختبارات محرك الحسابات الرياضي الذاتي</h3>
              <p className="text-xs text-slate-400">فحص النماذج الرياضية، الساعات التراكمية، هوامش Slack وتأثير Delay</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <div className="text-xs font-bold text-slate-600">حالة الاختبارات المعتمدة (8 اختبارات):</div>
              <div className="text-sm font-black text-slate-900 mt-0.5">
                {testResults.length === 0
                  ? 'لم يتم تشغيل الفحص بعد'
                  : `${passedCount} من أصل ${testResults.length} اختبارات نجحت 🟢`}
              </div>
            </div>

            <button
              onClick={handleRunTests}
              disabled={isRunning}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md flex items-center gap-2 transition-all"
            >
              {isRunning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري التشغيل...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>تشغيل جميع الاختبارات الآن</span>
                </>
              )}
            </button>
          </div>

          {/* Results List */}
          {testResults.length > 0 && (
            <div className="space-y-3">
              {testResults.map((res, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border text-xs space-y-1 ${
                    res.passed
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                      : 'bg-rose-50/80 border-rose-200 text-rose-950'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <div className="flex items-center gap-2 text-sm">
                      {res.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                      <span>{res.testName}</span>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-md font-bold text-[10px] ${
                      res.passed ? 'bg-emerald-200 text-emerald-900' : 'bg-rose-200 text-rose-900'
                    }`}>
                      {res.passed ? 'ناجح (PASSED)' : 'فاشل (FAILED)'}
                    </span>
                  </div>

                  <p className="text-slate-700 font-medium pt-1">{res.details}</p>

                  {res.calculatedValues && (
                    <div className="bg-white/80 p-2 rounded-xl text-[10px] font-mono text-slate-600 mt-2">
                      {JSON.stringify(res.calculatedValues)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
