
import React, { useState, useEffect, useRef } from 'react';
import { generateTopicSummary, evaluateExplanation } from '../services/geminiService';
import { TopicSummary, TeachBackResponse } from '../types';
import { BookOpen, Loader2, PlayCircle, Mic, Send, Volume2, Bookmark, FileText as DownloadIcon, Check, Square, Pause, Play, ChevronUp, ChevronDown, Layers, AlertTriangle, CheckCircle2, Star, Zap, Map, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface TopicExplorerProps {
  onStartQuiz: (topic: string) => void;
  onSaveTopic: (summary: TopicSummary) => void;
  isAlreadySaved?: boolean;
  initialSummary?: TopicSummary | null;
  language?: string;
}

const TopicExplorer: React.FC<TopicExplorerProps> = ({ 
  onStartQuiz, 
  onSaveTopic, 
  isAlreadySaved = false,
  initialSummary = null,
  language = "English"
}) => {
  const [topic, setTopic] = useState('');
  const [summary, setSummary] = useState<TopicSummary | null>(initialSummary);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDeepDive, setShowDeepDive] = useState(false);
  const [savedStatus, setSavedStatus] = useState(isAlreadySaved);
  
  // Teach Back State
  const [userExplanation, setUserExplanation] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<TeachBackResponse | null>(null);
  const [isListening, setIsListening] = useState(false);
  
  // Audio Playback State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setSavedStatus(isAlreadySaved);
  }, [isAlreadySaved]);

  useEffect(() => {
    if (initialSummary) {
      setSummary(initialSummary);
      setTopic(initialSummary.topic);
    }
  }, [initialSummary]);

  useEffect(() => {
    const handleVoicesChanged = () => {
      window.speechSynthesis.getVoices();
    };
    window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      window.speechSynthesis.cancel();
    };
  }, []);

  const handleSummarize = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError('');
    setSummary(null);
    setEvaluation(null);
    setUserExplanation('');
    setShowDeepDive(false);
    setSavedStatus(false);
    stopAudio();
    try {
      const result = await generateTopicSummary(topic, language);
      setSummary(result);
    } catch (err) {
      setError('Failed to generate master explanation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const playAudio = (text: string) => {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();
        
        const langMap: Record<string, string> = {
            "English": "en",
            "Spanish": "es",
            "Telugu": "te",
            "Hindi": "hi",
            "Japanese": "ja",
            "French": "fr",
            "German": "de"
        };
        const langCode = langMap[language || "English"] || "en";
        
        // Find best quality voice (Natural/Premium/Google)
        let selectedVoice = voices.find(v => v.lang.startsWith(langCode) && (v.name.includes('Premium') || v.name.includes('Neural') || v.name.includes('Google')));
        if (!selectedVoice) selectedVoice = voices.find(v => v.lang.startsWith(langCode));
        
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }

        // Pacing for non-english languages for maximum clarity
        if (langCode !== 'en') {
          utterance.rate = 0.82; 
          utterance.pitch = 1.05;
        } else {
          utterance.rate = 0.95;
        }

        utterance.onstart = () => { setIsSpeaking(true); setIsPaused(false); };
        utterance.onend = () => { setIsSpeaking(false); setIsPaused(false); };
        utterance.onerror = () => { setIsSpeaking(false); setIsPaused(false); };
        
        window.speechSynthesis.speak(utterance);
    }
  };

  const pauseAudio = () => {
    if ('speechSynthesis' in window && isSpeaking && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const resumeAudio = () => {
    if ('speechSynthesis' in window && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  };

  const stopAudio = () => {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        setIsPaused(false);
    }
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      const langMap: Record<string, string> = {
        "English": "en-US", "Telugu": "te-IN", "Hindi": "hi-IN", "Spanish": "es-ES"
      };
      recognition.lang = langMap[language || "English"] || 'en-US';
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (e: any) => setUserExplanation(prev => (prev + ' ' + e.results[0][0].transcript).trim());
      recognition.start();
    }
  };

  const handleTeachBackSubmit = async () => {
    if (!userExplanation.trim() || !summary) return;
    setEvaluating(true);
    setEvaluation(null);
    try {
      const result = await evaluateExplanation(summary.topic, userExplanation, language);
      setEvaluation(result);
    } catch (err) {
      setError('Failed to evaluate understanding.');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-md p-8 border border-slate-100">
        <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <BookOpen className="text-indigo-600" />
          {language === 'Telugu' ? 'మీరు ఏ విషయాన్ని నేర్చుకోవాలనుకుంటున్నారు?' : 'What do you want to master today?'}
        </h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            className="flex-1 p-4 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none text-lg"
            placeholder={language === 'Telugu' ? "విషయాన్ని ఇక్కడ నమోదు చేయండి..." : "Enter any topic for exhaustive study..."}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSummarize()}
          />
          <button
            onClick={handleSummarize}
            disabled={loading || !topic}
            className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Start Exhaustive Study'}
          </button>
        </div>
      </div>

      {summary && (
        <div className="animate-fade-in space-y-8 pb-20">
            <div className="bg-white rounded-2xl shadow-2xl border-t-8 border-indigo-600 overflow-hidden">
                <div className="p-10">
                    <div className="flex flex-col md:flex-row justify-between items-start mb-10 gap-4">
                        <div className="space-y-2">
                           <h3 className="text-4xl font-black text-slate-900 tracking-tight">{summary.topic}</h3>
                           <p className="text-indigo-600 font-bold uppercase tracking-widest text-xs">Exhaustive Master Explanation (Full)</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button onClick={() => onSaveTopic(summary)} disabled={savedStatus} className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all ${savedStatus ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                                {savedStatus ? <Check size={18} /> : <Bookmark size={18} />} {savedStatus ? 'Saved' : 'Save'}
                            </button>
                            <button onClick={() => onStartQuiz(summary.topic)} className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg hover:scale-105 transition-transform">
                                <PlayCircle size={18} /> Take Mastery Test
                            </button>
                        </div>
                    </div>
                    
                    <div className="prose prose-lg prose-indigo max-w-none text-slate-800 leading-relaxed mb-12">
                        <ReactMarkdown>{summary.content}</ReactMarkdown>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                        <div className="bg-indigo-50/50 rounded-2xl p-8 border border-indigo-100">
                            <h4 className="font-bold text-indigo-900 text-xl mb-6 flex items-center gap-2"><Star className="text-yellow-500" fill="currentColor" /> Technical Key Points</h4>
                            <ul className="space-y-4">
                                {summary.keyPoints?.map((p, i) => (
                                    <li key={i} className="flex gap-4 text-slate-800">
                                        <span className="flex-shrink-0 w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs font-bold">{i+1}</span>
                                        {p}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="bg-emerald-50/50 rounded-2xl p-8 border border-emerald-100">
                            <h4 className="font-bold text-emerald-900 text-xl mb-6 flex items-center gap-2"><Zap className="text-amber-500" fill="currentColor" /> Exam Essentials</h4>
                            <ul className="space-y-4">
                                {summary.examEssentials?.map((p, i) => (
                                    <li key={i} className="flex gap-4 text-slate-800">
                                        <div className="mt-1 flex-shrink-0 text-emerald-600"><CheckCircle2 size={18} /></div>
                                        <span className="font-medium">{p}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="bg-slate-900 text-white rounded-3xl p-10 mb-12 relative overflow-hidden">
                         <div className="relative z-10">
                            <h4 className="font-black text-2xl mb-8 flex items-center gap-2 uppercase tracking-tighter"><Map className="text-indigo-400" /> Roadmap to 100% Mastery</h4>
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                                {summary.roadmap?.map((step, i) => (
                                    <div key={i} className="bg-white/10 p-5 rounded-2xl border border-white/20 backdrop-blur-md">
                                        <div className="text-indigo-400 font-black text-3xl mb-2 opacity-40">0{i+1}</div>
                                        <p className="text-sm font-bold text-slate-100 leading-snug">{step}</p>
                                    </div>
                                ))}
                            </div>
                         </div>
                         <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
                    </div>

                    {summary.deepDive && (
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden">
                            <button onClick={() => setShowDeepDive(!showDeepDive)} className="w-full flex items-center justify-between p-6 hover:bg-slate-100 transition-colors">
                                <div className="flex items-center gap-3 font-black text-slate-700 text-lg uppercase tracking-tighter"><Layers size={22} className="text-indigo-600" /> Advanced Technical Deep Dive</div>
                                {showDeepDive ? <ChevronUp /> : <ChevronDown />}
                            </button>
                            {showDeepDive && <div className="p-8 bg-white border-t prose prose-indigo max-w-none animate-slide-down"><ReactMarkdown>{summary.deepDive}</ReactMarkdown></div>}
                        </div>
                    )}
                </div>
            </div>

            {/* Teach Back Section */}
            <div className="bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 rounded-3xl shadow-2xl p-10 text-white">
                <h3 className="text-3xl font-black mb-4 flex items-center gap-3"><RefreshCw className="text-indigo-400" /> Active Recall Assessment</h3>
                <p className="text-indigo-200 mb-8 text-lg">Explain the topic in your own language. We will grade your accuracy and depth.</p>

                <div className="space-y-6">
                    <div className="relative">
                        <textarea value={userExplanation} onChange={(e) => setUserExplanation(e.target.value)} placeholder="Type or speak your master explanation here..." className="w-full h-48 p-8 rounded-3xl bg-white/5 border border-white/20 text-white placeholder-slate-500 focus:ring-4 focus:ring-indigo-500/40 outline-none resize-none text-lg transition-all" />
                        <button onClick={startListening} className={`absolute bottom-8 right-8 p-5 rounded-full transition-all ${isListening ? 'bg-red-500 scale-110 shadow-lg animate-pulse' : 'bg-white/10 hover:bg-white/20'}`}><Mic size={28} /></button>
                    </div>
                    <button onClick={handleTeachBackSubmit} disabled={evaluating || !userExplanation} className="px-12 py-5 bg-indigo-500 hover:bg-indigo-600 text-white font-black rounded-2xl shadow-xl transition-all disabled:opacity-50">
                        {evaluating ? <Loader2 className="animate-spin" /> : 'Evaluate My Understanding'}
                    </button>
                </div>

                {evaluation && (
                    <div className="mt-12 animate-fade-in bg-white/10 rounded-3xl p-10 border border-white/10">
                        <div className="flex items-center gap-8 mb-10">
                            <div className="w-28 h-28 rounded-full border-4 border-indigo-400 flex items-center justify-center text-4xl font-black text-white bg-white/5 shadow-inner">{evaluation.score}%</div>
                            <div className="flex-1">
                                <h4 className="text-2xl font-black mb-2">{evaluation.score >= 90 ? 'Mastery Achieved!' : 'Growth Required'}</h4>
                                <p className="text-indigo-200 italic text-lg leading-relaxed">"{evaluation.feedback}"</p>
                            </div>
                        </div>
                        <div className="bg-black/40 p-8 rounded-2xl space-y-6 border border-white/5">
                            <div className="flex justify-between items-center">
                                <h5 className="font-black text-indigo-400 text-sm uppercase tracking-widest">AI Expert Commentary (High-Clarity Audio)</h5>
                                <div className="flex gap-3">
                                    {!isSpeaking ? (
                                        <button onClick={() => playAudio(evaluation.audioText)} className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 rounded-full text-sm font-black flex items-center gap-2 transition-all active:scale-95"><Volume2 size={18}/> Listen Now</button>
                                    ) : (
                                        <>
                                            <button onClick={isPaused ? resumeAudio : pauseAudio} className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all">{isPaused ? <Play size={24} fill="currentColor"/> : <Pause size={24} fill="currentColor"/>}</button>
                                            <button onClick={stopAudio} className="p-3 bg-red-500 hover:bg-red-600 rounded-full transition-all"><Square size={24} fill="currentColor"/></button>
                                        </>
                                    )}
                                </div>
                            </div>
                            <div className="prose prose-invert max-w-none text-slate-100 leading-relaxed text-lg">
                                <ReactMarkdown>{evaluation.reExplanation}</ReactMarkdown>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
      )}
    </div>
  );
};

export default TopicExplorer;
