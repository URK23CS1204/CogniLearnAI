
import React, { useState, useEffect, useRef } from 'react';
import { generateQuiz } from '../services/geminiService';
import { Question, QuizSession } from '../types';
import { CheckCircle, XCircle, Clock, ArrowRight, Save, Award, Loader2, AlertCircle, PlusCircle, Code, Timer as TimerIcon } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface QuizArenaProps {
  initialTopic?: string;
  onFinish: (session: QuizSession) => void;
  language?: string;
}

const QuizArena: React.FC<QuizArenaProps> = ({ initialTopic = '', onFinish, language = "English" }) => {
  // Setup State
  const [topic, setTopic] = useState(initialTopic);
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [numQuestions, setNumQuestions] = useState(5);
  const [isTimed, setIsTimed] = useState(false);
  const [secondsPerQuestion, setSecondsPerQuestion] = useState(30);
  
  // Quiz Active State
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizStartTime, setQuizStartTime] = useState<number>(0);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');
  
  // Timer State
  const [elapsedTime, setElapsedTime] = useState(0);
  const [questionTimeLeft, setQuestionTimeLeft] = useState(secondsPerQuestion);

  // Global Elapsed Timer
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (questions.length > 0 && !completed && !loading) {
      timer = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - quizStartTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [questions.length, completed, loading, quizStartTime]);

  // Question Countdown Timer
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (isTimed && questions.length > 0 && !completed && !isAnswered && !loading) {
      timer = setInterval(() => {
        setQuestionTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimeout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isTimed, questions.length, completed, isAnswered, loading, currentIndex]);

  const handleTimeout = () => {
    if (!isAnswered) {
      setIsAnswered(true);
      // Auto-submit current selection if exists, otherwise wrong
    }
  };

  const handleGenerateQuiz = async () => {
      if(!topic) return;
      setLoading(true);
      setError('');
      try {
          const q = await generateQuiz(topic, difficulty, language, numQuestions);
          setQuestions(q);
          setQuizStartTime(Date.now());
          setElapsedTime(0);
          setQuestionTimeLeft(secondsPerQuestion);
          setScore(0);
          setCurrentIndex(0);
          setCompleted(false);
      } catch (e) {
          setError("Failed to generate quiz. Please check your connection.");
      } finally {
          setLoading(false);
      }
  };

  const handleOptionClick = (option: string) => {
    if (isAnswered) return;
    setSelectedOption(option);
  };

  const handleSubmitAnswer = () => {
    setIsAnswered(true);
    if (selectedOption === questions[currentIndex].correctAnswer) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setQuestionTimeLeft(secondsPerQuestion);
    } else {
      setCompleted(true);
    }
  };

  if (loading) {
    return (
        <div className="max-w-2xl mx-auto p-8 text-center animate-fade-in">
            <div className="bg-white rounded-xl shadow-lg p-12 border border-slate-100 flex flex-col items-center justify-center">
                <div className="bg-indigo-50 p-4 rounded-full mb-6">
                    <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Preparing Quiz...</h3>
                <p className="text-slate-500">Tailoring {numQuestions} questions in {language}.</p>
            </div>
        </div>
    );
  }

  if (!questions.length && !completed) {
    return (
      <div className="max-w-2xl mx-auto p-6 animate-fade-in">
        <div className="bg-white rounded-xl shadow-md p-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Quiz Configuration</h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Topic</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g. History, Coding, Science"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Difficulty</label>
                <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as any)} className="w-full p-3 border rounded-lg bg-white">
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Question Count</label>
                <select value={numQuestions} onChange={(e) => setNumQuestions(Number(e.target.value))} className="w-full p-3 border rounded-lg bg-white">
                  <option value={5}>5 Questions</option>
                  <option value={10}>10 Questions</option>
                  <option value={15}>15 Questions</option>
                </select>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
               <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 font-semibold text-slate-700">
                    <TimerIcon size={18} className="text-indigo-600" />
                    Timed Mode
                  </div>
                  <button 
                    onClick={() => setIsTimed(!isTimed)}
                    className={`w-12 h-6 rounded-full transition-colors relative ${isTimed ? 'bg-indigo-600' : 'bg-slate-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isTimed ? 'left-7' : 'left-1'}`} />
                  </button>
               </div>
               {isTimed && (
                 <div className="animate-slide-down">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Seconds per question</label>
                    <input 
                      type="range" min="10" max="120" step="5" 
                      value={secondsPerQuestion} 
                      onChange={(e) => setSecondsPerQuestion(Number(e.target.value))}
                      className="w-full h-2 bg-indigo-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <div className="text-center font-bold text-indigo-700 mt-1">{secondsPerQuestion}s</div>
                 </div>
               )}
            </div>

            {error && <div className="p-3 bg-red-50 text-red-600 rounded-lg flex items-center gap-2 text-sm"><AlertCircle size={16} /> {error}</div>}

            <button onClick={handleGenerateQuiz} disabled={!topic} className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-lg flex justify-center items-center gap-2 transition-all">
              Launch Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (completed) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="max-w-2xl mx-auto p-6 text-center animate-fade-in">
        <div className="bg-white rounded-2xl shadow-xl p-10 border border-slate-100">
          <Award className="w-16 h-16 text-yellow-500 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-slate-800 mb-2">Results</h2>
          <div className="grid grid-cols-3 gap-4 my-8">
            <div className="p-4 bg-slate-50 rounded-xl">
              <div className="text-xs text-slate-500 uppercase font-bold mb-1">Score</div>
              <div className="text-2xl font-black text-indigo-600">{percentage}%</div>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl">
              <div className="text-xs text-slate-500 uppercase font-bold mb-1">Accuracy</div>
              <div className="text-2xl font-black text-emerald-600">{score}/{questions.length}</div>
            </div>
             <div className="p-4 bg-slate-50 rounded-xl">
              <div className="text-xs text-slate-500 uppercase font-bold mb-1">Total Time</div>
              <div className="text-2xl font-black text-sky-600">{elapsedTime}s</div>
            </div>
          </div>
          <div className="flex gap-4 justify-center">
             <button onClick={() => {setQuestions([]); setCompleted(false);}} className="px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-lg transition-colors">Retake / New</button>
             <button onClick={() => onFinish({id: crypto.randomUUID(), topic, difficulty, score, totalQuestions: questions.length, timeTakenSeconds: elapsedTime, date: new Date().toISOString()})} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors flex items-center gap-2"><Save size={18} /> Save Record</button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const timerPercent = isTimed ? (questionTimeLeft / secondsPerQuestion) * 100 : 0;

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
           <h2 className="text-xl font-bold text-slate-800">{topic}</h2>
           <span className="text-xs font-bold px-2 py-0.5 bg-slate-200 rounded text-slate-600">{difficulty}</span>
        </div>
        <div className="flex items-center gap-4">
            {isTimed && (
              <div className={`flex items-center gap-1 px-3 py-1 rounded-full font-bold border transition-colors ${questionTimeLeft < 10 ? 'bg-red-50 text-red-600 border-red-200 animate-pulse' : 'bg-white text-slate-600'}`}>
                  <TimerIcon size={16} />
                  <span>{questionTimeLeft}s</span>
              </div>
            )}
            <div className="text-sm font-bold text-slate-400">{currentIndex + 1} / {questions.length}</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
        {isTimed && !isAnswered ? (
          <div className="w-full bg-slate-100 h-1.5">
            <div 
              className={`h-full transition-all duration-1000 linear ${questionTimeLeft < 10 ? 'bg-red-500' : 'bg-indigo-500'}`} 
              style={{ width: `${timerPercent}%` }}
            />
          </div>
        ) : (
          <div className="w-full bg-slate-100 h-1.5">
            <div className="bg-indigo-600 h-full transition-all duration-300 ease-out" style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} />
          </div>
        )}

        <div className="p-8">
            <div className="text-xl sm:text-2xl font-semibold text-slate-900 mb-8 leading-relaxed">
                <ReactMarkdown>{currentQuestion.text}</ReactMarkdown>
            </div>

            {currentQuestion.codeSnippet && (
                <div className="mb-8 p-4 bg-slate-900 rounded-lg overflow-x-auto border border-slate-700 shadow-inner">
                    <pre className="text-slate-100 font-mono text-sm"><code>{currentQuestion.codeSnippet}</code></pre>
                </div>
            )}

            <div className="space-y-3">
                {currentQuestion.options.map((option, idx) => {
                    let containerClass = "p-4 rounded-xl border-2 cursor-pointer transition-all flex justify-between items-center group ";
                    if (isAnswered) {
                        if (option === currentQuestion.correctAnswer) containerClass += "bg-emerald-50 border-emerald-500 text-emerald-900";
                        else if (selectedOption === option) containerClass += "bg-red-50 border-red-500 text-red-900";
                        else containerClass += "bg-slate-50 border-slate-200 text-slate-400 opacity-70";
                    } else {
                        if (selectedOption === option) containerClass += "bg-indigo-50 border-indigo-600 text-indigo-900 shadow-sm";
                        else containerClass += "bg-white border-slate-200 hover:border-indigo-300 hover:bg-slate-50 text-slate-700";
                    }
                    return (
                        <div key={idx} onClick={() => handleOptionClick(option)} className={containerClass}>
                            <span className="font-medium">{option}</span>
                            {isAnswered && option === currentQuestion.correctAnswer && <CheckCircle className="text-emerald-600" size={20} />}
                            {isAnswered && selectedOption === option && option !== currentQuestion.correctAnswer && <XCircle className="text-red-500" size={20} />}
                        </div>
                    );
                })}
            </div>

            {isAnswered && (
                <div className="mt-6 p-5 bg-sky-50 rounded-xl border border-sky-100 animate-fade-in text-sm">
                    <span className="font-bold text-sky-800 block mb-1">Explanation:</span>
                    <p className="text-sky-900">{currentQuestion.explanation}</p>
                </div>
            )}
        </div>

        <div className="p-6 bg-slate-50 border-t flex justify-end items-center">
            {!isAnswered ? (
                <button
                    onClick={handleSubmitAnswer}
                    disabled={!selectedOption && questionTimeLeft > 0}
                    className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                    Submit Answer
                </button>
            ) : (
                <button
                    onClick={handleNext}
                    className="px-6 py-3 bg-slate-900 text-white font-bold rounded-lg shadow hover:bg-slate-800 flex items-center gap-2 transition-colors"
                >
                    {currentIndex === questions.length - 1 ? 'Finish' : 'Next'}
                    <ArrowRight size={18} />
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

export default QuizArena;
