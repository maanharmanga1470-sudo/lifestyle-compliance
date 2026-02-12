
import React, { useState } from 'react';
import { INTERACTIVE_GUIDES } from '../constants';
import { ChevronRight, ChevronLeft, Info, Sparkles, X } from 'lucide-react';

const InteractiveGuides: React.FC = () => {
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const selectedGuide = INTERACTIVE_GUIDES.find(g => g.id === selectedGuideId);

  const nextStep = () => {
    if (selectedGuide && currentStepIndex < selectedGuide.steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  if (selectedGuide) {
    const step = selectedGuide.steps[currentStepIndex];
    const isLastStep = currentStepIndex === selectedGuide.steps.length - 1;

    return (
      <div className="fixed inset-0 z-[100] bg-white flex flex-col animate-in slide-in-from-bottom duration-500 overflow-hidden">
        {/* Navigation Top Bar */}
        <div className="p-6 flex items-center justify-between border-b border-slate-100 bg-white z-20">
          <button 
            onClick={() => setSelectedGuideId(null)}
            className="w-12 h-12 flex items-center justify-center bg-slate-50 rounded-2xl text-slate-500 hover:text-red-500 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="text-center">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-teal-600 mb-1 block">PLAYBOOK: {selectedGuide.condition}</span>
            <h2 className="text-lg font-black text-slate-900 leading-tight">{selectedGuide.title}</h2>
          </div>
          <div className="w-12"></div>
        </div>

        {/* Immersive Step Content */}
        <div className="flex-1 flex flex-col sm:flex-row overflow-y-auto">
          <div className="relative h-2/5 sm:h-full sm:w-1/2">
            <img 
              src={step.image} 
              alt={step.title} 
              className="w-full h-full object-cover animate-in zoom-in duration-1000"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
            <div className="absolute bottom-8 left-8 right-8 text-white">
              <span className="text-white/60 text-[10px] font-black uppercase tracking-widest mb-2 block">Instruction {currentStepIndex + 1}</span>
              <h3 className="text-4xl font-black leading-tight tracking-tighter">{step.title}</h3>
            </div>
          </div>

          <div className="flex-1 p-10 flex flex-col justify-between bg-white relative">
            <div className="space-y-8">
              <div className="flex items-center gap-2">
                 <div className="h-1 flex-1 bg-slate-100 rounded-full overflow-hidden">
                   <div className="h-full bg-teal-600 transition-all duration-500" style={{ width: `${((currentStepIndex + 1) / selectedGuide.steps.length) * 100}%` }}></div>
                 </div>
                 <span className="text-[10px] font-black text-slate-400">{currentStepIndex + 1} / {selectedGuide.steps.length}</span>
              </div>
              
              <p className="text-2xl text-slate-700 font-medium leading-relaxed tracking-tight">
                {step.description}
              </p>
              
              <div className="flex items-start gap-5 p-6 bg-teal-50 rounded-[32px] border-2 border-teal-100/50 shadow-inner">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm text-2xl">
                   💡
                </div>
                <div>
                  <p className="text-sm text-teal-900 font-bold leading-snug">
                    Pro-Tip: Doing this correctly prevents long-term diabetic complications.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-10 space-y-6">
              <button 
                onClick={isLastStep ? () => setSelectedGuideId(null) : nextStep}
                className="w-full bg-slate-900 text-white py-7 rounded-[32px] font-black text-2xl shadow-2xl hover:bg-black transition-all flex items-center justify-center gap-4 active:scale-[0.97]"
              >
                {step.action} 
                <ChevronRight className="w-8 h-8" />
              </button>
              
              <div className="flex justify-between items-center px-4">
                 <button 
                  disabled={currentStepIndex === 0}
                  onClick={prevStep}
                  className="text-slate-400 font-black text-sm uppercase tracking-widest disabled:opacity-20 flex items-center gap-2"
                 >
                   <ChevronLeft className="w-5 h-5" /> Prev
                 </button>
                 <div className="flex gap-2">
                    {selectedGuide.steps.map((_, i) => (
                      <div key={i} className={`w-2.5 h-2.5 rounded-full ${i === currentStepIndex ? 'bg-teal-600 w-8' : 'bg-slate-200'} transition-all`} />
                    ))}
                 </div>
                 <div className="w-20"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-24">
      <header className="space-y-3">
        <h2 className="text-5xl font-black text-slate-900 tracking-tighter">Health Playbook</h2>
        <p className="text-slate-500 font-medium text-xl">Pictorial solutions to the hardest diabetes pains.</p>
      </header>

      <div className="grid grid-cols-1 gap-8">
        {INTERACTIVE_GUIDES.map(guide => (
          <button 
            key={guide.id}
            onClick={() => {
              setSelectedGuideId(guide.id);
              setCurrentStepIndex(0);
            }}
            className="group relative bg-white rounded-[48px] border-4 border-slate-50 shadow-sm overflow-hidden hover:border-teal-500 hover:shadow-2xl transition-all duration-500 text-left"
          >
            <div className="h-64 w-full relative">
              <img 
                src={guide.steps[0].image} 
                alt={guide.title} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent"></div>
              <div className="absolute top-6 left-6">
                 <span className="bg-white/95 backdrop-blur-md text-teal-600 px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl">
                   {guide.condition}
                 </span>
              </div>
              <div className="absolute bottom-8 left-8 right-8">
                <h3 className="text-3xl font-black text-white leading-none tracking-tight">{guide.title}</h3>
                <div className="flex items-center gap-3 mt-4">
                  <span className="text-white/60 text-[10px] font-black uppercase tracking-[0.2em]">{guide.steps.length} PICTORIAL STEPS</span>
                </div>
              </div>
            </div>
            <div className="p-8 flex items-center justify-between bg-white">
              <div className="flex items-center gap-5">
                 <div className="w-14 h-14 bg-teal-50 rounded-[22px] flex items-center justify-center shadow-inner">
                    <Sparkles className="w-7 h-7 text-teal-600" />
                 </div>
                 <p className="text-lg font-bold text-slate-500 leading-tight">Master this critical care routine.</p>
              </div>
              <div className="w-14 h-14 flex items-center justify-center bg-slate-900 text-white rounded-full group-hover:scale-110 transition-transform shadow-xl">
                <ChevronRight className="w-8 h-8" />
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Suggestion Visual */}
      <div className="bg-slate-900 rounded-[50px] p-12 text-white relative overflow-hidden shadow-2xl">
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-10 text-center sm:text-left">
          <div className="space-y-4">
            <h4 className="text-4xl font-black tracking-tighter">Missing a Guide?</h4>
            <p className="text-slate-400 font-medium text-xl max-w-md">Our Vital AI can illustrate a solution for any symptom or habit you need help with.</p>
          </div>
          <button className="bg-teal-500 hover:bg-teal-400 text-white px-12 py-6 rounded-[32px] font-black text-xl transition-all shadow-xl hover:-translate-y-2 active:scale-95">
            Request Illustration
          </button>
        </div>
        <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full -mr-40 -mt-40 blur-[100px]"></div>
      </div>
    </div>
  );
};

export default InteractiveGuides;
