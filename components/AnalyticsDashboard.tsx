
import React, { useMemo, useState } from 'react';
import { QuizSession, LearningInsight } from '../types';
import { generateLearningInsight } from '../services/geminiService';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar 
} from 'recharts';
import { BrainCircuit, TrendingUp, Target, Zap, Loader2, Sparkles, Trophy, Lightbulb } from 'lucide-react';

interface AnalyticsDashboardProps {
  history: QuizSession[];
  language?: string;
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ history, language = "English" }) => {
  const [insight, setInsight] = useState<LearningInsight | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  const progressData = useMemo(() => {
    return history.map((session, index) => ({
      name: `Quiz ${index + 1}`,
      score: Math.round((session.score / session.totalQuestions) * 100),
      topic: session.topic
    })).slice(-10);
  }, [history]);

  const topicPerformance = useMemo(() => {
    const topics: Record<string, { total: number; correct: number }> = {};
    history.forEach(h => {
        if (!topics[h.topic]) topics[h.topic] = { total: 0, correct: 0 };
        topics[h.topic].total += h.totalQuestions;
        topics[h.topic].correct += h.score;
    });
    return Object.entries(topics).map(([name, stats]) => ({
        name,
        accuracy: Math.round((stats.correct / stats.total) * 100)
    }));
  }, [history]);

  const handleGenerateInsight = async () => {
    setLoadingInsight(true);
    try {
        const result = await generateLearningInsight(history, language);
        setInsight(result);
    } catch (error) { console.error("Failed to generate"); } finally { setLoadingInsight(false); }
  };

  const avgAccuracy = history.length > 0 
    ? Math.round(history.reduce((acc, curr) => acc + (curr.score/curr.totalQuestions), 0) / history.length * 100)
    : 0;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-10 animate-fade-in pb-20">
        <header className="mb-12">
            <h2 className="text-4xl font-black text-slate-900 flex items-center gap-3 tracking-tighter">
                <TrendingUp className="text-indigo-600" />
                Study Performance Analytics
            </h2>
            <p className="text-slate-500 text-lg mt-2 font-medium">Tracking your transition to 100% Mastery.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatCard label="Total Assessments" value={history.length} color="text-slate-800" />
            <StatCard label="Average Accuracy" value={`${avgAccuracy}%`} color="text-indigo-600" />
            <StatCard label="Knowledge Points" value={history.reduce((acc, curr) => acc + curr.score, 0)} color="text-emerald-600" />
            <div className="bg-indigo-600 p-8 rounded-3xl shadow-xl text-white transform hover:scale-[1.02] transition-transform">
                <div className="text-xs uppercase font-black tracking-widest opacity-80 mb-2">Mastery Index</div>
                <div className="text-5xl font-black">{insight ? `${insight.masteryPercentage}%` : '--'}</div>
                <div className="mt-5 w-full bg-white/20 h-3 rounded-full overflow-hidden">
                    <div className="bg-white h-full transition-all duration-1000" style={{ width: `${insight?.masteryPercentage || 0}%` }}></div>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="bg-white p-8 rounded-3xl shadow-lg border border-slate-100 h-96">
                <h3 className="font-black text-slate-800 text-xl mb-8 uppercase tracking-tighter">Learning Momentum</h3>
                <ResponsiveContainer width="100%" height="80%">
                    <LineChart data={progressData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" hide />
                        <YAxis domain={[0, 100]} />
                        <RechartsTooltip />
                        <Line type="stepAfter" dataKey="score" stroke="#4f46e5" strokeWidth={5} dot={{ r: 7, fill: '#fff', strokeWidth: 4, stroke: '#4f46e5' }} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
             <div className="bg-white p-8 rounded-3xl shadow-lg border border-slate-100 h-96">
                <h3 className="font-black text-slate-800 text-xl mb-8 uppercase tracking-tighter">Topic Proficiency</h3>
                <ResponsiveContainer width="100%" height="80%">
                    <BarChart data={topicPerformance.sort((a,b) => b.accuracy - a.accuracy).slice(0, 5)} layout="vertical">
                         <XAxis type="number" domain={[0, 100]} hide />
                         <YAxis dataKey="name" type="category" width={120} tick={{fontSize: 12, fontWeight: '900', fill: '#475569'}} />
                         <RechartsTooltip />
                         <Bar dataKey="accuracy" fill="#10b981" radius={[0, 10, 10, 0]} barSize={28} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        <div className="bg-slate-950 rounded-[40px] shadow-2xl overflow-hidden text-white border border-white/5 relative">
            <div className="p-12 relative z-10">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
                     <div>
                        <h3 className="text-4xl font-black flex items-center gap-4 tracking-tighter"><BrainCircuit className="text-indigo-400" /> Road to 100% Mastery Analysis</h3>
                        <p className="text-slate-400 mt-2 text-lg">AI-powered strategy to improve your study efficiency.</p>
                     </div>
                     <button onClick={handleGenerateInsight} disabled={loadingInsight || history.length < 1} className="px-10 py-5 bg-indigo-600 hover:bg-indigo-700 rounded-2xl font-black transition-all disabled:opacity-50 flex items-center gap-3 shadow-2xl active:scale-95">
                        {loadingInsight ? <Loader2 className="animate-spin" size={24} /> : <Sparkles size={24} />} Generate Mastery Insights
                     </button>
                </div>

                {insight ? (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-12 animate-fade-in">
                        <div className="space-y-10">
                            <div className="bg-white/5 p-10 rounded-3xl border border-white/10 flex items-center gap-8 shadow-inner">
                                <div className="text-center">
                                    <div className="text-xs text-indigo-400 font-black tracking-widest uppercase mb-2">Readiness</div>
                                    <div className="text-6xl font-black text-white">{insight.readinessScore}%</div>
                                </div>
                                <div className="h-20 w-px bg-white/10"></div>
                                <p className="text-xl font-medium italic text-slate-300 leading-relaxed">"{insight.motivationalMessage}"</p>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="bg-emerald-500/10 p-8 rounded-3xl border border-emerald-500/20 shadow-lg">
                                    <h4 className="font-black text-emerald-400 mb-5 flex items-center gap-2 uppercase text-xs tracking-widest"><Target size={16}/> Strengths</h4>
                                    <ul className="space-y-4">
                                        {insight.strengths.map((s, i) => <li key={i} className="text-sm font-bold text-slate-200 flex items-start gap-2"><span className="text-emerald-500">•</span> {s}</li>)}
                                    </ul>
                                </div>
                                <div className="bg-red-500/10 p-8 rounded-3xl border border-red-500/20 shadow-lg">
                                    <h4 className="font-black text-red-400 mb-5 flex items-center gap-2 uppercase text-xs tracking-widest"><Zap size={16} /> Weaknesses</h4>
                                    <ul className="space-y-4">
                                        {insight.weaknesses.map((w, i) => <li key={i} className="text-sm font-bold text-slate-200 flex items-start gap-2"><span className="text-red-500">•</span> {w}</li>)}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-10">
                            <div className="bg-indigo-500/10 p-10 rounded-3xl border border-indigo-500/20 shadow-2xl">
                                <h4 className="font-black text-indigo-300 mb-8 flex items-center gap-3 uppercase text-xs tracking-widest"><Lightbulb size={20} /> Quiz Score Improvement Tips</h4>
                                <ul className="space-y-6">
                                    {insight.quizImprovementTips.map((tip, i) => (
                                        <li key={i} className="flex gap-5 p-5 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all cursor-default">
                                            <div className="mt-1 text-indigo-400 font-black text-lg">0{i+1}</div>
                                            <p className="text-sm text-slate-100 font-bold leading-relaxed">{tip}</p>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="bg-white/5 p-8 rounded-3xl border border-white/10 flex flex-col justify-center">
                                <h4 className="font-black text-sky-400 mb-6 flex items-center gap-2 uppercase text-xs tracking-widest"><Trophy size={16}/> Recommended Focus</h4>
                                <div className="flex flex-wrap gap-3">
                                    {insight.recommendations.map((r, i) => <span key={i} className="px-5 py-2.5 bg-sky-500/20 text-sky-300 rounded-full text-xs font-black border border-sky-500/30 uppercase tracking-tighter">{r}</span>)}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-28 bg-white/5 rounded-[40px] border border-dashed border-white/20">
                        <p className="text-slate-400 text-xl font-medium">Request an analysis to calculate your 100% mastery path.</p>
                    </div>
                )}
            </div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 blur-[150px] rounded-full"></div>
        </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string | number; color: string }> = ({ label, value, color }) => (
    <div className="bg-white p-8 rounded-3xl shadow-md border border-slate-100 transition-all hover:shadow-lg">
        <div className="text-xs uppercase font-black text-slate-400 tracking-widest mb-3">{label}</div>
        <div className={`text-4xl font-black ${color} tracking-tighter`}>{value}</div>
    </div>
);

export default AnalyticsDashboard;
