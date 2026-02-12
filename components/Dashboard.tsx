
import React, { useState } from 'react';
import { Habit, HealthMetric, MedicalTest } from '../types';
import { ChevronRight, AlertTriangle, CheckCircle2, HeartPulse, Activity, Zap, Footprints, Droplets, FlaskConical, Eye, BrainCircuit } from 'lucide-react';
import { INITIAL_TESTS } from '../constants';

interface DashboardProps {
  habits: Habit[];
  metrics: HealthMetric[];
  onUpdateMetric: (label: string, value: number) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ habits, metrics, onUpdateMetric }) => {
  const [tests, setTests] = useState<MedicalTest[]>(INITIAL_TESTS);
  
  // Calculate Success Score based on Habit Completion AND Metric Health
  const habitCompletion = habits.filter(h => h.completed).length / habits.length;
  const sugarLevel = metrics.find(m => m.label === 'Sugar Level')?.value || 110;
  const sugarHealth = sugarLevel >= 70 && sugarLevel <= 140 ? 1 : (sugarLevel > 180 || sugarLevel < 60 ? 0.2 : 0.6);
  const footHealth = (metrics.find(m => m.label === 'Feet Comfort')?.value || 10) / 10;
  
  const overallSuccess = Math.round(((habitCompletion * 0.4) + (sugarHealth * 0.4) + (footHealth * 0.2)) * 100);

  const getMetricVisual = (label: string, value: number) => {
    if (label === 'Energy') {
      if (value <= 3) return { emoji: '🪫', text: 'Exhausted' };
      if (value <= 6) return { emoji: '🔋', text: 'Getting By' };
      return { emoji: '⚡', text: 'Vibrant' };
    }
    if (label === 'Feet Comfort') {
      if (value <= 3) return { emoji: '⚠️', text: 'Numb/Sore' };
      if (value <= 6) return { emoji: '👟', text: 'Tingling' };
      return { emoji: '👣', text: 'Healthy' };
    }
    if (label === 'Sugar Level') {
      if (value > 180) return { emoji: '🔴', text: 'High Spike' };
      if (value < 70) return { emoji: '🔵', text: 'Low Drop' };
      return { emoji: '🟢', text: 'In Range' };
    }
    return { emoji: '📊', text: 'Stable' };
  };

  const getTestIcon = (name: string) => {
    if (name.toLowerCase().includes('foot') || name.toLowerCase().includes('neuro')) return <BrainCircuit className="w-10 h-10 text-purple-500" />;
    if (name.toLowerCase().includes('kidney')) return <FlaskConical className="w-10 h-10 text-blue-500" />;
    if (name.toLowerCase().includes('eye') || name.toLowerCase().includes('retina')) return <Eye className="w-10 h-10 text-amber-500" />;
    return <Droplets className="w-10 h-10 text-red-500" />;
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Immersive Overall Metrics Header */}
      <section className="bg-slate-900 rounded-[40px] p-8 text-white shadow-2xl relative overflow-hidden animate-in fade-in duration-700">
        <div className="relative z-10 space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-4xl font-black tracking-tight">Overall Metrics</h2>
              <p className="text-teal-400 font-bold uppercase tracking-widest text-[10px] mt-2">Combined Compliance & Biometric Health</p>
            </div>
            <div className="bg-teal-500/20 p-4 rounded-[24px] border border-teal-500/30">
              <HeartPulse className="w-8 h-8 text-teal-400" />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 backdrop-blur-md rounded-[32px] p-5 border border-white/10">
              <p className="text-[10px] font-black uppercase text-teal-400 mb-1">Vitality Score</p>
              <div className="flex items-end gap-2">
                <span className="text-5xl font-black">{overallSuccess}%</span>
              </div>
              <div className="w-full bg-white/10 h-2 mt-3 rounded-full overflow-hidden">
                <div className="bg-teal-400 h-full rounded-full transition-all duration-1000 shadow-[0_0_10px_#2dd4bf]" style={{ width: `${overallSuccess}%` }}></div>
              </div>
            </div>
            <div className="bg-white/5 backdrop-blur-md rounded-[32px] p-5 border border-white/10">
              <p className="text-[10px] font-black uppercase text-amber-400 mb-1">Health Status</p>
              <div className="flex items-center gap-2 mt-1">
                <div className={`w-4 h-4 rounded-full animate-pulse ${overallSuccess < 70 ? 'bg-red-500' : 'bg-green-500'}`}></div>
                <span className="text-2xl font-black">{overallSuccess < 70 ? 'Action Required' : 'Optimized'}</span>
              </div>
              <p className="text-[10px] text-white/40 mt-1 font-bold">Based on latest sugar & steps</p>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full -mr-40 -mt-40 blur-3xl"></div>
      </section>

      {/* Pictorial Vitals Check-in (Numerical Selectors) */}
      <section className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm space-y-10">
        <h3 className="font-black text-slate-800 flex items-center gap-3 text-xl">
          <Activity className="w-7 h-7 text-teal-600" />
          The Quick Log
        </h3>

        <div className="grid grid-cols-1 gap-12">
          {metrics.map((metric) => {
            const visual = getMetricVisual(metric.label, metric.value);
            return (
              <div key={metric.label} className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-slate-50 rounded-[24px] flex items-center justify-center text-3xl shadow-sm border border-slate-100 transition-transform hover:scale-110">
                      {metric.label === 'Energy' ? <Zap className="text-yellow-500" /> : metric.label === 'Feet Comfort' ? <Footprints className="text-blue-500" /> : <Droplets className="text-red-500" />}
                    </div>
                    <div>
                      <h4 className="text-xl font-black text-slate-800 leading-tight">{metric.label}</h4>
                      <p className="text-sm font-bold text-teal-600">{visual.emoji} {visual.text}</p>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <span className="text-4xl font-black text-slate-900">{metric.value}</span>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{metric.unit}</span>
                  </div>
                </div>
                
                {/* Numeric Scale Picker */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between w-full gap-1 sm:gap-2">
                    {metric.label === 'Sugar Level' ? (
                       <div className="w-full flex gap-2">
                         <input 
                            type="number" 
                            className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-black text-2xl focus:border-teal-500 outline-none"
                            value={metric.value}
                            onChange={(e) => onUpdateMetric(metric.label, parseInt(e.target.value) || 0)}
                         />
                         <div className="flex gap-2">
                            <button onClick={() => onUpdateMetric(metric.label, metric.value - 10)} className="bg-slate-100 px-6 rounded-2xl font-black text-xl hover:bg-slate-200">-</button>
                            <button onClick={() => onUpdateMetric(metric.label, metric.value + 10)} className="bg-slate-100 px-6 rounded-2xl font-black text-xl hover:bg-slate-200">+</button>
                         </div>
                       </div>
                    ) : (
                      Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                        <button
                          key={num}
                          onClick={() => onUpdateMetric(metric.label, num)}
                          className={`flex-1 py-3 rounded-xl font-black text-sm transition-all ${
                            metric.value === num 
                              ? 'bg-slate-900 text-white scale-110 shadow-lg' 
                              : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                          }`}
                        >
                          {num}
                        </button>
                      ))
                    )}
                  </div>
                  <div className="flex justify-between text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] px-1">
                    <span>{metric.label === 'Sugar Level' ? 'LOW (HYPO)' : 'WEAK / SORE'}</span>
                    <span>{metric.label === 'Sugar Level' ? 'HIGH (HYPER)' : 'VIBRANT / GREAT'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Enhanced Pictorial Prevention Alerts */}
      <section className="space-y-6">
        <h3 className="font-black text-slate-800 flex items-center gap-3 text-xl px-2">
          <AlertTriangle className="w-7 h-7 text-amber-500" />
          Critical Prevention Alerts
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tests.map((test) => (
            <div key={test.id} className={`p-6 rounded-[32px] border-4 transition-all flex flex-col gap-5 ${
              test.status === 'scheduled' ? 'bg-teal-50 border-teal-100' : 'bg-white border-slate-50 hover:border-teal-200 shadow-sm'
            }`}>
              <div className="flex items-start justify-between">
                <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-50">
                  {getTestIcon(test.name)}
                </div>
                <span className="text-[10px] font-black bg-slate-900 text-white px-3 py-1 rounded-lg uppercase tracking-tighter">
                  DUE {test.dueDate}
                </span>
              </div>
              <div>
                <h4 className="font-black text-slate-900 text-xl leading-tight mb-2">{test.name}</h4>
                <p className="text-sm text-slate-500 font-medium leading-relaxed h-12 overflow-hidden">
                  {test.description}
                </p>
              </div>
              {test.status !== 'scheduled' ? (
                <button 
                  onClick={() => setTests(prev => prev.map(t => t.id === test.id ? {...t, status: 'scheduled'} : t))}
                  className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-sm hover:bg-black transition-all shadow-xl"
                >
                  Schedule Checkup
                </button>
              ) : (
                <div className="w-full bg-teal-600 text-white py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-5 h-5" /> Appointment Set
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Simplified Routine Cards */}
      <section className="pb-24">
        <div className="flex justify-between items-center mb-6 px-2">
          <h3 className="font-black text-slate-800 text-xl">Next Up</h3>
          <button className="text-teal-600 text-[10px] font-black uppercase tracking-[0.2em]">Full Schedule</button>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {habits.filter(h => !h.completed).slice(0, 2).map(habit => (
            <div key={habit.id} className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex items-center gap-6 hover:border-teal-400 group transition-all">
              <div className="text-5xl bg-slate-50 w-20 h-20 flex items-center justify-center rounded-[28px] shadow-inner group-hover:scale-110 transition-transform">
                {habit.icon}
              </div>
              <div className="flex-1">
                <h4 className="font-black text-slate-900 text-xl leading-tight">{habit.title}</h4>
                <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest mt-1 bg-teal-50 px-3 py-1 rounded-lg inline-block">
                  {habit.timeOfDay}
                </p>
              </div>
              <ChevronRight className="w-8 h-8 text-slate-200 group-hover:text-teal-600 transition-colors" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
