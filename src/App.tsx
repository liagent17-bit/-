import React, { useState, useMemo } from 'react';
import { TripPreferences, CalculatedPlan } from './types';
import { calculateTripPlan } from './lib/ruleEngine';
import { Header } from './components/Header';
import { ChatInputSection } from './components/ChatInputSection';
import { TripSetupScreen } from './components/TripSetupScreen';
import { ScheduleTimeline } from './components/ScheduleTimeline';
import { WhatIfSimulator } from './components/WhatIfSimulator';
import { BudgetEstimator } from './components/BudgetEstimator';
import { TravelJournalScrapbook } from './components/TravelJournalScrapbook';
import { EngineDiagnosticsModal } from './components/EngineDiagnosticsModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'setup' | 'schedule' | 'whatif' | 'budget' | 'journal'>('chat');
  const [isParsingPrompt, setIsParsingPrompt] = useState(false);
  const [isExplaining, setIsExplaining] = useState(false);
  const [isDiagnosticsOpen, setIsDiagnosticsOpen] = useState(false);

  // Core Trip Preferences State
  const [preferences, setPreferences] = useState<TripPreferences>({
    durationDays: 3,
    adultsCount: 2,
    childrenCount: 0,
    pace: 'balanced',
    mustVisitLocationIds: ['raghadan_forest', 'dhee_ayn_village', 'makhamaya_resort'],
    selectedExperienceIds: [
      'raghadan_zipline',
      'raghadan_forest_walk',
      'dhee_ayn_tour',
      'makhamaya_deer_park'
    ],
    categories: ['nature', 'heritage', 'cafe', 'activity'],
    startTimeOfDay: '09:00',
    meals: {
      breakfast: true,
      lunch: true,
      coffee: true,
      dinner: true
    }
  });

  // Calculate Plan using Deterministic TypeScript Rule Engine
  const plan: CalculatedPlan = useMemo(() => {
    return calculateTripPlan(preferences);
  }, [preferences]);

  // AI Explanation State per day
  const [dayExplanations, setDayExplanations] = useState<Record<number, string>>({});

  // Parse Natural Language Trip Query
  const handleParsePrompt = async (promptText: string) => {
    setIsParsingPrompt(true);
    try {
      const res = await fetch('/api/gemini/parse-trip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText })
      });
      const data = await res.json();

      if (data.mustVisitLocationIds && data.mustVisitLocationIds.length > 0) {
        setPreferences(prev => ({
          ...prev,
          durationDays: data.durationDays || prev.durationDays,
          mustVisitLocationIds: data.mustVisitLocationIds,
          selectedExperienceIds: data.selectedExperienceIds || prev.selectedExperienceIds,
          pace: data.pace || prev.pace,
          startTimeOfDay: data.startTimeOfDay || '09:00'
        }));
      }

      setActiveTab('schedule');
    } catch (err) {
      console.error('Error parsing trip prompt:', err);
      setActiveTab('schedule');
    } finally {
      setIsParsingPrompt(false);
    }
  };

  // Explain Schedule using Gemini Reasoning API
  const handleExplainWithGemini = async (dayIndex: number) => {
    setIsExplaining(true);
    try {
      const targetDay = plan.days[dayIndex];
      const res = await fetch('/api/gemini/explain-schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scheduleDay: targetDay,
          overallStatus: plan.overallStatus
        })
      });
      const data = await res.json();

      if (data.explanation) {
        setDayExplanations(prev => ({
          ...prev,
          [dayIndex]: data.explanation
        }));
      }
    } catch (err) {
      console.error('Error getting Gemini explanation:', err);
    } finally {
      setIsExplaining(false);
    }
  };

  // Apply Recommended Optimized Sequence
  const handleApplyRecommendedSequence = (recommendedIds: string[]) => {
    setPreferences(prev => ({
      ...prev,
      mustVisitLocationIds: recommendedIds
    }));
  };

  // Apply What-If Repair Option to Trip Preferences
  const handleApplyRepair = (modifiedPrefs: TripPreferences) => {
    setPreferences(modifiedPrefs);
    setActiveTab('schedule');
  };

  // Attach dynamic AI explanations to current plan object
  const planWithExplanations: CalculatedPlan = useMemo(() => {
    const updatedDays = plan.days.map((day, idx) => ({
      ...day,
      aiExplanation: dayExplanations[idx] || day.aiExplanation
    }));
    return { ...plan, days: updatedDays };
  }, [plan, dayExplanations]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans dir-rtl text-right selection:bg-emerald-500 selection:text-white pb-20">
      
      {/* App Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenDiagnostics={() => setIsDiagnosticsOpen(true)}
        overallFeasibility={plan.overallStatus}
      />

      {/* Main Content Area depending on Active Tab */}
      <main className="transition-all duration-300">
        {activeTab === 'chat' && (
          <ChatInputSection
            onParsePrompt={handleParsePrompt}
            isLoading={isParsingPrompt}
          />
        )}

        {activeTab === 'setup' && (
          <TripSetupScreen
            preferences={preferences}
            setPreferences={setPreferences}
            onGeneratePlan={() => setActiveTab('schedule')}
          />
        )}

        {activeTab === 'schedule' && (
          <ScheduleTimeline
            plan={planWithExplanations}
            onExplainWithGemini={handleExplainWithGemini}
            isExplaining={isExplaining}
            onApplyRecommendedSequence={handleApplyRecommendedSequence}
          />
        )}

        {activeTab === 'whatif' && (
          <WhatIfSimulator
            preferences={preferences}
            onApplyRepair={handleApplyRepair}
          />
        )}

        {activeTab === 'budget' && (
          <BudgetEstimator
            plan={plan}
            preferences={preferences}
          />
        )}

        {activeTab === 'journal' && (
          <TravelJournalScrapbook
            locationsVisited={plan.days[0]?.items.map(i => i.locationArabicName)}
          />
        )}
      </main>

      {/* Engine Diagnostics Modal */}
      <EngineDiagnosticsModal
        isOpen={isDiagnosticsOpen}
        onClose={() => setIsDiagnosticsOpen(false)}
      />

    </div>
  );
}
