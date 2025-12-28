
import React, { useState, useEffect } from 'react';
import { AppView, QuizSession, TopicSummary, SavedTopic } from './types';
import TopicExplorer from './components/TopicExplorer';
import QuizArena from './components/QuizArena';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import { LayoutDashboard, BookOpen, PenTool, BarChart2, ChevronRight, Bookmark, Clock, Trash2, Globe } from 'lucide-react';

const LANGUAGES = [
  "English", "Telugu", "Spanish", "French", "German", "Chinese", "Japanese", "Hindi", "Arabic", "Portuguese", "Russian"
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [language, setLanguage] = useState<string>("English");
  const [history, setHistory] = useState<QuizSession[]>([]);
  const [savedTopics, setSavedTopics] = useState<SavedTopic[]>([]);
  const [activeTopic, setActiveTopic] = useState<string>('');
  const [initialSummary, setInitialSummary] = useState<TopicSummary | null>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem('cognilearn_history');
    if (savedHistory) { try { setHistory(JSON.parse(savedHistory)); } catch (e) {} }
    const savedLib = localStorage.getItem('cognilearn_library');
    if (savedLib) { try { setSavedTopics(JSON.parse(savedLib)); } catch (e) {} }
    const savedLang = localStorage.getItem('cognilearn_lang');
    if (savedLang) setLanguage(savedLang);
  }, []);

  useEffect(() => { localStorage.setItem('cognilearn_history', JSON.stringify(history)); }, [history]);
  useEffect(() => { localStorage.setItem('cognilearn_library', JSON.stringify(savedTopics)); }, [savedTopics]);
  useEffect(() => { localStorage.setItem('cognilearn_lang', language); }, [language]);

  const handleQuizFinish = (session: QuizSession) => {
    setHistory(prev => [...prev, session]);
    setCurrentView(AppView.ANALYTICS);
  };

  const startQuizFromTopic = (topic: string) => {
    setActiveTopic(topic);
    setCurrentView(AppView.QUIZ);
  };

  const handleSaveTopic = (summary: TopicSummary) => {
    const isAlreadySaved = savedTopics.some(t => t.topic.toLowerCase() === summary.topic.toLowerCase());
    if (!isAlreadySaved) {
      const newSaved: SavedTopic = {
        ...summary,
        id: crypto.randomUUID(),
        savedAt: new Date().toISOString()
      };
      setSavedTopics(prev => [newSaved, ...prev]);
    }
  };

  const removeSavedTopic = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedTopics(prev => prev.filter(t => t.id !== id));
  };

  const loadSavedTopic = (topic: SavedTopic) => {
    setInitialSummary(topic);
    setCurrentView(AppView.LEARN);
  };

  const renderContent = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return (
           <div className="max-w-6xl mx-auto p-6 animate-fade-in space-y-12">
             <div className="text-center py-24 bg-white rounded-3xl shadow-sm border border-slate-100 mb-8 overflow-hidden relative">
                <div className="relative z-10">
                    <h1 className="text-6xl font-black text-slate-900 mb-6 tracking-tight">
                        {language === 'English' ? 'Master Any Topic' : language === 'Telugu' ? 'ఏ విషయాన్నైనా జయించండి' : 'Domina cualquier tema'}
                    </h1>
                    <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10 font-medium">
                        Deep AI learning with exhaustive explanations and master-level tracking in {language}.
                    </p>
                    <div className="flex gap-4 justify-center">
                        <button 
                        onClick={() => { setInitialSummary(null); setCurrentView(AppView.LEARN); }}
                        className="px-10 py-5 bg-indigo-600 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-700 transition-all transform hover:-translate-y-1 flex items-center gap-2"
                        >
                        <BookOpen size={22} /> {language === 'English' ? 'Start Studying' : 'నేర్చుకోవడం ప్రారంభించండి'}
                        </button>
                        <button 
                        onClick={() => setCurrentView(AppView.ANALYTICS)}
                        className="px-10 py-5 bg-white text-slate-800 border-2 border-slate-100 font-black rounded-2xl shadow-sm hover:bg-slate-50 transition-all flex items-center gap-2"
                        >
                        <BarChart2 size={22} /> {language === 'English' ? 'Analytics' : 'గణాంకాలు'}
                        </button>
                    </div>
                </div>
                <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-50/50 rounded-full -translate-x-32 -translate-y-32 blur-3xl"></div>
             </div>
             
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-8">
                    <h3 className="text-2xl font-black text-slate-900 flex items-center gap-2 uppercase tracking-tight">
                        <Bookmark className="text-indigo-600" /> Study Library
                    </h3>
                    
                    {savedTopics.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {savedTopics.map(topic => (
                                <div key={topic.id} onClick={() => loadSavedTopic(topic)} className="group bg-white p-6 rounded-2xl border-2 border-slate-100 hover:border-indigo-500 hover:shadow-xl transition-all cursor-pointer relative overflow-hidden">
                                    <h4 className="font-black text-slate-900 group-hover:text-indigo-600 mb-2 truncate pr-8 text-lg">{topic.topic}</h4>
                                    <p className="text-xs text-slate-400 flex items-center gap-1 font-bold">
                                        <Clock size={14} /> Saved {new Date(topic.savedAt).toLocaleDateString()}
                                    </p>
                                    <button onClick={(e) => removeSavedTopic(topic.id, e)} className="absolute top-6 right-6 text-slate-300 hover:text-red-500 transition-colors">
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-slate-50 border-4 border-dashed border-slate-200 rounded-3xl p-16 text-center text-slate-400 font-bold">No saved topics. Search for one above!</div>
                    )}
                </div>

                <div className="space-y-8">
                    <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Daily Drill</h3>
                    <div className="p-8 bg-indigo-900 rounded-3xl text-white shadow-2xl relative overflow-hidden group">
                        <div className="relative z-10">
                            <h4 className="font-black text-xl mb-4 flex items-center gap-2"><PenTool size={22} /> Instant Quiz</h4>
                            <p className="text-indigo-200 mb-8 text-sm font-medium">Quick 5-question test in {language} to keep your brain sharp.</p>
                            <button onClick={() => { setActiveTopic(''); setCurrentView(AppView.QUIZ); }} className="w-full py-4 bg-white text-indigo-900 font-black rounded-xl shadow-lg hover:bg-indigo-50 transition-all transform group-hover:scale-105">
                                Start Training
                            </button>
                        </div>
                        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-white/5 rounded-full blur-2xl"></div>
                    </div>
                </div>
             </div>
           </div>
        );
      case AppView.LEARN:
        return <TopicExplorer onStartQuiz={startQuizFromTopic} onSaveTopic={handleSaveTopic} isAlreadySaved={initialSummary ? savedTopics.some(t => t.topic === initialSummary.topic) : false} initialSummary={initialSummary} language={language} />;
      case AppView.QUIZ:
        return <QuizArena initialTopic={activeTopic} onFinish={handleQuizFinish} language={language} />;
      case AppView.ANALYTICS:
        return <AnalyticsDashboard history={history} language={language} />;
      default: return <div>Error</div>;
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-900 bg-slate-50/30">
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-100 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentView(AppView.DASHBOARD)}>
                <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
                    <span className="text-white font-black text-2xl">C</span>
                </div>
                <span className="font-black text-2xl text-slate-900 tracking-tighter">COGNILearn <span className="text-indigo-600">AI</span></span>
            </div>
            
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-xl border border-slate-200">
                    <Globe size={16} className="text-slate-500" />
                    <select value={language} onChange={(e) => setLanguage(e.target.value)} className="bg-transparent border-none text-xs font-black text-slate-700 focus:ring-0 outline-none cursor-pointer">
                        {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                </div>
                <div className="flex items-center gap-1">
                    <NavButton active={currentView === AppView.DASHBOARD} onClick={() => setCurrentView(AppView.DASHBOARD)} icon={<LayoutDashboard size={20} />} label="Home" />
                    <NavButton active={currentView === AppView.LEARN} onClick={() => { setInitialSummary(null); setCurrentView(AppView.LEARN); }} icon={<BookOpen size={20} />} label="Study" />
                    <NavButton active={currentView === AppView.QUIZ} onClick={() => { setActiveTopic(''); setCurrentView(AppView.QUIZ); }} icon={<PenTool size={20} />} label="Test" />
                </div>
            </div>
        </div>
      </nav>
      <main className="flex-grow">{renderContent()}</main>
      <footer className="py-12 border-t border-slate-100 text-center text-slate-400 font-bold text-xs uppercase tracking-widest">CogniLearn AI Engine • Precise Multilingual Education</footer>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-black transition-all ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-500 hover:bg-slate-100'}`}>
    {icon} <span className="hidden md:inline">{label}</span>
  </button>
);

export default App;
