
import React from 'react';
import { Habit, HabitCategory } from '../types';
import { Check, Circle, Award, Target, Trophy, Info } from 'lucide-react';

interface HabitTrackerProps {
  habits: Habit[];
  onToggle: (id: string) => void;
}

const HabitTracker: React.FC<HabitTrackerProps> = ({ habits, onToggle }) => {
  const categories = Object.values(HabitCategory);
  const completedCount = habits.filter(h => h.completed).length;

  return (
    <div className="space-y-12 pb-24">
      {/* Visual Header */}
      <header className="space-y-4">
        <h2 className="text-5xl font-black text-slate-900 tracking-tighter">My Routine</h2>
        <p className="text-slate-500 text-lg font-medium">Simple daily steps for ultimate health.</p>
        
        <div className="bg-teal-600 rounded-[40px] p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
          <div className="z-10 flex items-center gap-6">
             <div className="w-24 h-24 bg-white/20 backdrop-blur-lg rounded-[32px] flex items-center justify-center text-5xl shadow-inner border border-white/20">
               {completedCount === habits.length ? '🌟' : '🎯'}
             </div>
             <div>
                <p className="text-5xl font-black leading-tight">{completedCount}/{habits.length}</p>
                <p className="text-teal-200 font-black uppercase tracking-widest text-[10px]">Steps Done Today</p>
             </div>
          </div>
          <div className="z-10 w-full sm:w-auto text-center sm:text-right">
             <p className="text-3xl font-black">12 Day Streak</p>
             <p className="text-teal-200 font-black uppercase tracking-widest text-[10px] mt-1">Consistency is Mastery</p>
          </div>
          {/* Background element */}
          <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -ml-32 -mt-32 blur-3xl"></div>
        </div>
      </header>

      {/* Habit Lists */}
      <div className="space-y-14">
        {categories.map(category => {
          const categoryHabits = habits.filter(h => h.category === category);
          if (categoryHabits.length === 0) return null;

          return (
            <div key={category} className="space-y-6">
              <div className="flex items-center gap-4 px-2">
                 <div className="h-0.5 flex-1 bg-slate-100"></div>
                 <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
                   {category}
                 </h3>
                 <div className="h-0.5 flex-1 bg-slate-100"></div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {categoryHabits.map(habit => (
                  <button
                    key={habit.id}
                    onClick={() => onToggle(habit.id)}
                    className={`group w-full flex items-center justify-between p-8 rounded-[40px] border-4 transition-all duration-500 ${
                      habit.completed 
                        ? 'bg-teal-50/50 border-teal-100 text-teal-900 shadow-inner scale-[0.98]' 
                        : 'bg-white border-slate-50 text-slate-800 hover:border-teal-500/30 hover:shadow-xl'
                    }`}
                  >
                    <div className="flex items-center gap-8 text-left">
                      <div className={`w-20 h-20 rounded-[28px] flex items-center justify-center text-4xl transition-all duration-700 shadow-sm ${
                        habit.completed ? 'bg-white scale-110 rotate-12' : 'bg-slate-50 group-hover:scale-105'
                      }`}>
                        {habit.icon}
                      </div>
                      <div className="space-y-1">
                        <h4 className={`text-xl font-black tracking-tight leading-tight transition-all duration-500 ${habit.completed ? 'opacity-30 line-through' : ''}`}>
                          {habit.title}
                        </h4>
                        <div className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          habit.completed ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-400'
                        }`}>
                          {habit.timeOfDay}
                        </div>
                      </div>
                    </div>
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 border-4 ${
                      habit.completed ? 'bg-teal-600 border-teal-600 text-white shadow-lg scale-110' : 'border-slate-100 text-slate-100'
                    }`}>
                      <Check className={`w-7 h-7 stroke-[4px] transition-transform duration-500 ${habit.completed ? 'scale-100' : 'scale-0'}`} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Reward Section - Large Visual */}
      <section className="bg-slate-50 border-4 border-slate-100 p-10 rounded-[50px] text-center space-y-8 shadow-inner">
        <div className="relative inline-block group">
           <div className="w-32 h-32 bg-white rounded-[40px] shadow-2xl flex items-center justify-center mx-auto text-6xl group-hover:scale-110 transition-transform">
             🏆
           </div>
           <div className="absolute -top-4 -right-4 bg-teal-600 text-white p-3 rounded-2xl shadow-xl animate-bounce">
              <Trophy className="w-6 h-6" />
           </div>
        </div>
        <div className="space-y-3">
          <h4 className="text-3xl font-black text-slate-900 tracking-tighter">Diabetes Champion</h4>
          <p className="text-slate-500 font-medium text-lg max-w-sm mx-auto">
            You are managing your health with incredible precision. 12 days of perfect compliance!
          </p>
        </div>
        <div className="flex justify-center gap-3">
          {['M','T','W','T','F','S','S'].map((day, i) => (
            <div 
              key={i} 
              className={`w-12 h-12 rounded-[18px] flex items-center justify-center text-xs font-black shadow-lg transition-all duration-700 ${
                i <= 4 ? 'bg-teal-600 text-white scale-110' : 'bg-white text-slate-300'
              }`}
            >
              {day}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HabitTracker;
