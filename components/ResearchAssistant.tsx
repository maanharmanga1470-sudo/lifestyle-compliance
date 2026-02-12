
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Search, ExternalLink, BookOpen, Loader2 } from 'lucide-react';
import { GroundingSource } from '../types';

const ResearchAssistant: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string | null>(null);
  const [sources, setSources] = useState<GroundingSource[]>([]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResponse(null);
    setSources([]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const res = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Provide actionable health advice for a chronic disease patient regarding: ${query}. Focus on evidence-based lifestyle changes, dietary tips, and monitoring practices.`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      setResponse(res.text || 'No information found.');
      
      const chunks = res.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        const extractedSources: GroundingSource[] = chunks
          .filter((c: any) => c.web)
          .map((c: any) => ({
            title: c.web.title || 'Resource',
            uri: c.web.uri,
          }));
        setSources(extractedSources);
      }
    } catch (error) {
      console.error('Search error:', error);
      setResponse('Sorry, there was an error fetching the latest medical insights. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-3xl font-black text-slate-900">Health Guide</h2>
        <p className="text-slate-500">Search verified medical insights for your condition.</p>
      </header>

      <form onSubmit={handleSearch} className="relative group">
        <input 
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. Low sodium snacks for hypertension..."
          className="w-full pl-12 pr-24 py-5 bg-white border-2 border-slate-200 rounded-3xl focus:border-teal-500 focus:outline-none shadow-sm transition-all text-lg"
        />
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-600 w-6 h-6" />
        <button 
          disabled={loading}
          type="submit"
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-teal-600 text-white px-5 py-2.5 rounded-2xl font-bold shadow-md hover:bg-teal-700 disabled:bg-slate-300 transition-colors"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Search'}
        </button>
      </form>

      {response && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
            <BookOpen className="w-5 h-5 text-teal-600" />
            <h3 className="font-black text-slate-800 uppercase tracking-wider text-sm">Medical Insights</h3>
          </div>
          
          <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed">
            {response.split('\n').map((para, i) => (
              para ? <p key={i} className="mb-4">{para}</p> : null
            ))}
          </div>

          {sources.length > 0 && (
            <div className="mt-8 pt-6 border-t border-slate-100">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Sources & Further Reading</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {sources.map((source, i) => (
                  <a 
                    key={i}
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 hover:border-teal-300 transition-colors"
                  >
                    <span className="text-sm font-semibold truncate text-slate-600">{source.title}</span>
                    <ExternalLink className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {!response && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <QuickTopic label="DASH Diet Basics" icon="🥦" onClick={() => { setQuery('What is the DASH diet?'); }} />
          <QuickTopic label="Glucose Management" icon="📉" onClick={() => { setQuery('Tips for managing daily blood glucose levels'); }} />
          <QuickTopic label="Heart Healthy Exercise" icon="❤️" onClick={() => { setQuery('Low impact exercises for heart health'); }} />
          <QuickTopic label="Stress & Immunity" icon="🧘" onClick={() => { setQuery('Breathing exercises for chronic stress'); }} />
        </div>
      )}
    </div>
  );
};

const QuickTopic: React.FC<{ label: string; icon: string; onClick: () => void }> = ({ label, icon, onClick }) => (
  <button 
    onClick={onClick}
    className="bg-white p-6 rounded-3xl border-2 border-slate-100 hover:border-teal-200 shadow-sm flex flex-col items-center gap-3 transition-all hover:-translate-y-1"
  >
    <span className="text-4xl">{icon}</span>
    <span className="font-bold text-slate-700">{label}</span>
  </button>
);

export default ResearchAssistant;
