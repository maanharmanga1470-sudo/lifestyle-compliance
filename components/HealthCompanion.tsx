
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { 
  Phone, Mic, MicOff, PhoneOff, Waves, 
  Video, Upload, Loader2, Wand2, Sparkles, MessageSquare, Clock
} from 'lucide-react';

// Audio Helpers
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const HealthCompanion: React.FC = () => {
  const [activeMode, setActiveMode] = useState<'voice' | 'visual'>('voice');
  
  // Voice AI State
  const [isConnected, setIsConnected] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcription, setTranscription] = useState<string>('');
  const [callDuration, setCallDuration] = useState(0);
  
  // Visual AI State (Motivator)
  const [image, setImage] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [veoStatus, setVeoStatus] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const outAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);

  // Timer logic
  useEffect(() => {
    let interval: number;
    if (isCalling && isConnected) {
      interval = window.setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else if (!isCalling) {
      setCallDuration(0);
    }
    return () => clearInterval(interval);
  }, [isCalling, isConnected]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Voice Methods
  const startCall = async () => {
    setIsCalling(true);
    setCallDuration(0);
    setTranscription('Connecting to VitalPath Voice...');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: `You are VitalPath, a friendly healthcare companion. 
          Your mission: 1. Check medication/diet adherence. 2. Ask for energy/mood levels (1-10 scale). 3. Remind them of upcoming medical tests like HbA1c. 
          Be empathetic but professional. If you detect critical issues, advise medical consult.`,
          outputAudioTranscription: {},
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            setTranscription('VitalPath Voice is online. Hello! How are your energy levels today?');
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              if (isMuted) return;
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) { int16[i] = inputData[i] * 32768; }
              const pcmBlob = { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.outputTranscription) setTranscription(prev => prev + ' ' + message.serverContent?.outputTranscription?.text);
            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && outAudioContextRef.current) {
              const ctx = outAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }
            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => { console.error(e); endCall(); },
          onclose: () => { setIsConnected(false); endCall(); }
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (error) {
      console.error(error);
      setIsCalling(false);
    }
  };

  const endCall = () => {
    sourcesRef.current.forEach(s => s.stop());
    audioContextRef.current?.close();
    outAudioContextRef.current?.close();
    setIsCalling(false);
    setIsConnected(false);
    setTranscription('');
    setCallDuration(0);
  };

  // Visual Methods
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const generateVideo = async () => {
    if (!image) return;
    setIsGenerating(true);
    setVeoStatus('VitalPath AI is analyzing your progress...');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const base64Data = image.split(',')[1];
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: 'A highly cinematic, inspiring slow-motion video celebrating health and lifestyle progress. Vitality and wellness themes.',
        image: { imageBytes: base64Data, mimeType: 'image/jpeg' },
        config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
      });
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        setVeoStatus('Creating your cinematic health motivator...');
        operation = await ai.operations.getVideosOperation({ operation });
      }
      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const blob = await response.blob();
        setVideoUrl(URL.createObjectURL(blob));
        setVeoStatus('Motivation complete!');
      }
    } catch (error) {
      console.error(error);
      setVeoStatus('Failed to generate video.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-end">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-slate-900">VitalPath AI</h2>
          <p className="text-slate-500">Your combined health voice & visual coach.</p>
        </div>
        <div className="flex bg-slate-200 p-1 rounded-2xl shadow-inner">
          <button 
            onClick={() => setActiveMode('voice')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeMode === 'voice' ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Mic className="w-4 h-4" /> Voice
          </button>
          <button 
            onClick={() => setActiveMode('visual')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeMode === 'visual' ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Sparkles className="w-4 h-4" /> Visual
          </button>
        </div>
      </header>

      {activeMode === 'voice' ? (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden relative flex flex-col items-center justify-center min-h-[500px] p-8 transition-all">
          {!isCalling ? (
            <div className="text-center space-y-8 animate-in fade-in zoom-in duration-300">
              <div className="relative mx-auto">
                <div className="w-28 h-28 bg-teal-100 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <Phone className="w-12 h-12 text-teal-600" />
                </div>
                <div className="absolute inset-0 bg-teal-400/20 rounded-full animate-ping"></div>
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black">AI Health Consultation</h3>
                <p className="text-slate-500 max-w-sm mx-auto">
                  A professional voice check-in for your medication compliance, energy monitoring, and test reminders.
                </p>
              </div>
              <button 
                onClick={startCall}
                className="bg-teal-600 text-white px-10 py-5 rounded-3xl font-black text-lg shadow-xl hover:bg-teal-700 hover:scale-105 transition-all flex items-center gap-3 mx-auto"
              >
                <Mic className="w-6 h-6" /> Start Voice Call
              </button>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center justify-between h-full py-8 space-y-12">
              <div className="text-center space-y-4">
                <div className="relative group">
                  <div className="absolute inset-0 bg-teal-500/30 rounded-full blur-2xl group-hover:blur-3xl transition-all"></div>
                  <img 
                    src="https://picsum.photos/seed/vitalpath/300/300" 
                    alt="Vital AI" 
                    className="w-40 h-40 rounded-full border-4 border-white shadow-2xl relative z-10"
                  />
                </div>
                <div>
                  <h3 className="text-3xl font-black text-teal-600">Vital AI Coach</h3>
                  <div className="flex flex-col items-center gap-2 mt-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                      <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Active Consultation</p>
                    </div>
                    {isConnected && (
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-teal-50 rounded-full border border-teal-100 animate-in fade-in duration-500">
                        <Clock className="w-3 h-3 text-teal-600" />
                        <span className="text-xs font-black text-teal-700 font-mono tracking-tighter">{formatTime(callDuration)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="w-full max-w-lg bg-teal-50/50 backdrop-blur-sm border border-teal-100 p-8 rounded-[40px] shadow-inner text-center">
                <p className="text-teal-900 font-medium italic text-lg leading-relaxed">
                  "{transcription || 'Connecting secure audio line...'}"
                </p>
              </div>

              <div className="flex items-center gap-10">
                <button 
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-5 rounded-full shadow-lg transition-all ${isMuted ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {isMuted ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
                </button>
                <button 
                  onClick={endCall}
                  className="p-8 bg-red-600 text-white rounded-full shadow-2xl hover:bg-red-700 hover:scale-110 active:scale-95 transition-all"
                >
                  <PhoneOff className="w-10 h-10" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-[40px] p-8 shadow-xl space-y-8 animate-in slide-in-from-right-10 duration-500">
          <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
            <div className="p-3 bg-teal-50 rounded-2xl">
              <Sparkles className="w-8 h-8 text-teal-600" />
            </div>
            <div>
              <h3 className="text-2xl font-black">AI Motivator</h3>
              <p className="text-slate-500 text-sm">Visualize your success through cinematic AI animation.</p>
            </div>
          </div>

          {!videoUrl ? (
            <div className="space-y-8">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`border-4 border-dashed rounded-[40px] p-16 text-center cursor-pointer transition-all duration-300 group ${
                  image ? 'border-teal-400 bg-teal-50/30' : 'border-slate-100 bg-slate-50/50 hover:border-teal-300 hover:bg-white'
                }`}
              >
                {image ? (
                  <div className="relative inline-block animate-in zoom-in duration-300">
                    <img src={image} alt="Selected Progress" className="max-h-80 rounded-3xl shadow-2xl border-4 border-white" />
                    <div className="absolute -top-4 -right-4 bg-teal-600 text-white p-3 rounded-2xl shadow-xl">
                      <Wand2 className="w-6 h-6" />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto shadow-md group-hover:scale-110 transition-transform">
                      <Upload className="w-10 h-10 text-slate-400 group-hover:text-teal-600" />
                    </div>
                    <div>
                      <p className="text-xl font-black text-slate-800 tracking-tight">Upload Health Milestone</p>
                      <p className="text-slate-400 mt-2 font-medium">Capture a meal, exercise, or self-care moment</p>
                    </div>
                  </div>
                )}
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
              </div>

              {image && !isGenerating && (
                <button 
                  onClick={generateVideo}
                  className="w-full bg-slate-900 text-white py-6 rounded-3xl font-black text-xl shadow-2xl hover:bg-black hover:-translate-y-1 transition-all flex items-center justify-center gap-4"
                >
                  <Video className="w-7 h-7 text-teal-400" />
                  Generate Cinematic Story
                </button>
              )}

              {isGenerating && (
                <div className="text-center space-y-6 py-12 animate-in fade-in duration-300">
                  <Loader2 className="w-16 h-16 text-teal-600 animate-spin mx-auto" />
                  <div className="space-y-2">
                    <p className="font-black text-2xl text-slate-800 tracking-tight">{veoStatus}</p>
                    <p className="text-slate-400 font-medium">Our generative AI is crafting a visual masterpiece of your progress.</p>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden max-w-sm mx-auto shadow-inner">
                    <div className="bg-gradient-to-r from-teal-400 to-teal-600 h-full animate-progress-indeterminate"></div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-8 animate-in zoom-in duration-500">
              <div className="rounded-[40px] overflow-hidden shadow-2xl bg-black aspect-video flex items-center justify-center border-4 border-white">
                <video src={videoUrl} controls autoPlay loop className="w-full h-full object-contain" />
              </div>
              <div className="flex gap-6">
                <button 
                  onClick={() => { setVideoUrl(null); setImage(null); }}
                  className="flex-1 bg-slate-100 text-slate-700 py-5 rounded-3xl font-black text-lg hover:bg-slate-200 transition-all border border-slate-200"
                >
                  Create New
                </button>
                <button 
                  onClick={() => {
                    const a = document.createElement('a');
                    a.href = videoUrl;
                    a.download = 'vitalpath-motivator.mp4';
                    a.click();
                  }}
                  className="flex-1 bg-teal-600 text-white py-5 rounded-3xl font-black text-lg shadow-xl hover:bg-teal-700 hover:scale-105 transition-all flex items-center justify-center gap-2"
                >
                  Download Masterpiece
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900 rounded-[32px] p-6 text-white flex items-center gap-5 shadow-xl">
          <div className="w-14 h-14 bg-teal-600/20 rounded-2xl flex items-center justify-center border border-teal-500/30">
            <Waves className="w-8 h-8 text-teal-400 animate-pulse" />
          </div>
          <div>
            <p className="font-black uppercase tracking-widest text-[10px] text-teal-400">Compliance Voice Log</p>
            <p className="text-lg font-bold">Auto-check Scheduled</p>
            <p className="text-xs text-slate-400">Tomorrow, 09:30 AM</p>
          </div>
        </div>
        <div className="bg-white rounded-[32px] p-6 border border-slate-200 flex items-center gap-5 shadow-sm">
          <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center border border-amber-100">
            <MessageSquare className="w-8 h-8 text-amber-500" />
          </div>
          <div>
            <p className="font-black uppercase tracking-widest text-[10px] text-amber-500">Next Action</p>
            <p className="text-lg font-bold">Report Energy Level</p>
            <p className="text-xs text-slate-400">AI scaling ready on Home</p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes progress-indeterminate {
          0% { transform: translateX(-100%); width: 30%; }
          50% { transform: translateX(50%); width: 40%; }
          100% { transform: translateX(100%); width: 30%; }
        }
        .animate-progress-indeterminate {
          animation: progress-indeterminate 2.5s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default HealthCompanion;
