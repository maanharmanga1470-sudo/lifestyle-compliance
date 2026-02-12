
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  CalendarCheck, 
  PhoneCall, 
  BookOpen, 
  Settings,
  PlusCircle,
  Video,
  Search
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import HabitTracker from './components/HabitTracker';
import HealthCompanion from './components/HealthCompanion';
import InteractiveGuides from './components/InteractiveGuides';
import ResearchAssistant from './components/ResearchAssistant';
import { Habit, HealthMetric } from './types';
import { INITIAL_HABITS, INITIAL_METRICS } from './constants';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'habits' | 'companion' | 'guides' | 'research'>('dashboard');
  const [habits, setHabits] = useState<Habit[]>(INITIAL_HABITS);
  const [metrics, setMetrics] = useState<HealthMetric[]>(INITIAL_METRICS);

  const toggleHabit = (id: string) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, completed: !h.completed } : h));
  };

  const updateMetric = (label: string, value: number) => {
    setMetrics(prev => prev.map(m => m.label === label ? { ...m, value } : m));
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-white border-b px-4 py-3 sticky top-0 z-50 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center shadow-inner">
            <CalendarCheck className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-black tracking-tight text-slate-800">VitalPath</h1>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setActiveTab('research')}
            className={`p-2 rounded-full transition-colors ${activeTab === 'research' ? 'bg-teal-50 text-teal-600' : 'text-slate-400 hover:bg-slate-100'}`}
          >
            <Search className="w-5 h-5" />
          </button>
          <img 
            src="https://picsum.photos/seed/vitaluser/100/100" 
            alt="Profile" 
            className="w-8 h-8 rounded-full border-2 border-teal-100 hover:border-teal-400 cursor-pointer transition-all"
          />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-24">
        <div className="max-w-4xl mx-auto p-4 animate-in fade-in duration-500">
          {activeTab === 'dashboard' && (
            <Dashboard 
              habits={habits} 
              metrics={metrics} 
              onUpdateMetric={updateMetric} 
            />
          )}
          {activeTab === 'habits' && (
            <HabitTracker 
              habits={habits} 
              onToggle={toggleHabit} 
            />
          )}
          {activeTab === 'companion' && (
            <HealthCompanion />
          )}
          {activeTab === 'guides' && (
            <InteractiveGuides />
          )}
          {activeTab === 'research' && (
            <ResearchAssistant />
          )}
        </div>
      </main>

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-2 py-2 flex justify-around items-center shadow-2xl z-50">
        <NavButton 
          active={activeTab === 'dashboard'} 
          onClick={() => setActiveTab('dashboard')} 
          icon={<LayoutDashboard className="w-6 h-6" />} 
          label="Home" 
        />
        <NavButton 
          active={activeTab === 'habits'} 
          onClick={() => setActiveTab('habits')} 
          icon={<CalendarCheck className="w-6 h-6" />} 
          label="Habits" 
        />
        <NavButton 
          active={activeTab === 'companion'} 
          onClick={() => setActiveTab('companion')} 
          icon={<PhoneCall className="w-6 h-6" />} 
          label="Vital AI" 
        />
        <NavButton 
          active={activeTab === 'guides'} 
          onClick={() => setActiveTab('guides')} 
          icon={<BookOpen className="w-6 h-6" />} 
          label="Guides" 
        />
      </nav>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ 
  active, onClick, icon, label 
}) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all duration-300 min-w-[64px] ${
      active ? 'text-teal-600 bg-teal-50 scale-105 shadow-sm' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
    }`}
  >
    {icon}
    <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
  </button>
);

export default App;
