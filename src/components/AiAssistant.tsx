import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Shirt, Palmtree, Heart, MessageSquareText } from 'lucide-react';
import { Language, WeatherData } from '../types';
import { translations } from '../utils';

interface AiAssistantProps {
  summary: WeatherData['aiSummary'];
  lang: Language;
  isLoading: boolean;
}

type TabType = 'overview' | 'clothing' | 'activities' | 'health';

export default function AiAssistant({ summary, lang, isLoading }: AiAssistantProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const t = translations[lang];

  if (isLoading) {
    return (
      <div id="ai-assistant-loading" className="p-6 rounded-3xl bg-white/5 backdrop-blur-lg border border-white/10 flex flex-col items-center justify-center text-center min-h-[220px] gap-3">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-4 border-white/10 border-t-blue-500 animate-spin" />
          <Sparkles className="w-5 h-5 text-blue-400 animate-pulse absolute inset-0 m-auto" />
        </div>
        <span className="text-xs md:text-sm text-slate-300 font-medium font-sans">
          {t.aiGenerating}
        </span>
      </div>
    );
  }

  if (!summary) return null;

  const tabs: Array<{ id: TabType; label: string; icon: React.ReactNode }> = [
    {
      id: 'overview',
      label: t.aiOverview,
      icon: <MessageSquareText className="w-4 h-4 text-blue-400" />,
    },
    {
      id: 'clothing',
      label: t.aiClothing,
      icon: <Shirt className="w-4 h-4 text-emerald-400" />,
    },
    {
      id: 'activities',
      label: t.aiActivities,
      icon: <Palmtree className="w-4 h-4 text-amber-400" />,
    },
    {
      id: 'health',
      label: t.aiHealth,
      icon: <Heart className="w-4 h-4 text-rose-400" />,
    },
  ];

  const getActiveContent = () => {
    switch (activeTab) {
      case 'overview': return summary.overview;
      case 'clothing': return summary.clothing;
      case 'activities': return summary.activities;
      case 'health': return summary.health;
    }
  };

  return (
    <div id="ai-assistant-card" className="bg-gradient-to-br from-blue-500/10 via-slate-900/40 to-purple-500/10 backdrop-blur-lg border border-white/10 rounded-3xl p-6 flex flex-col gap-5 relative overflow-hidden shadow-2xl">
      {/* Decorative gradient corner */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/20 to-purple-500/0 rounded-full blur-3xl pointer-events-none" />

      {/* Title */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
          <Sparkles className="w-4.5 h-4.5 text-blue-400 animate-pulse" />
          {t.aiAssistantTitle}
        </h3>
        <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2.5 py-0.5 rounded-full font-bold">
          Gemini 3.5
        </span>
      </div>

      {/* Tabs list with responsive wrapping */}
      <div id="ai-assistant-tabs-container" className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-white/5 border border-white/5 self-start">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`ai-tab-btn-${tab.id}`}
              type="button"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                isActive
                  ? 'bg-white/10 text-white shadow-sm border border-white/10'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active content panel with a smooth animation */}
      <div id="ai-content-panel" className="min-h-[110px] flex items-start">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            id={`ai-tab-panel-${activeTab}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="text-slate-200 font-sans text-xs md:text-sm leading-relaxed text-left rtl:text-right"
          >
            {getActiveContent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
