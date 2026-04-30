/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Terminal, 
  BarChart3, 
  History as HistoryIcon, 
  Zap, 
  CheckCircle2, 
  ChevronRight, 
  Play, 
  Layers, 
  Search, 
  Menu, 
  X,
  ArrowRight,
  Code2,
  Cpu,p[[[[[[ ]]]]]]
  ShieldCheck,
  Globe,
  Send,
  Loader2,
  Sparkles,
  Info,
  ThumbsUp,
  ThumbsDown,
  AlertCircle,
  Activity,
  Maximize2,
  Minimize2,
  Download,
  Share2,
  Settings,
  Database,
  Fingerprint
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis,
  Cell,
  Legend,
  AreaChart,
  Area,
  ComposedChart,
  Line,
  Scatter,
  ScatterChart,
  ZAxis
} from 'recharts';

// --- Types ---

interface AnalysisMetrics {
  clarity: number;
  conciseness: number;
  tone: number;
  accuracy: number;
  relevance: number;
  sentiment: number;
  complexity: number;
  efficiency: number;
}

interface ComparisonResult {
  id: string;
  timestamp: string;
  prompt: string;
  responseA: string;
  responseB: string;
  typeA: string;
  typeB: string;
  analysis: {
    metricsA: AnalysisMetrics;
    metricsB: AnalysisMetrics;
    winner: 'A' | 'B' | 'Tie';
    reasoning: string;
    strengthsA: string[];
    strengthsB: string[];
    weaknessesA: string[];
    weaknessesB: string[];
    semanticDensity: { label: string; A: number; B: number }[];
  };
}

// --- Components ---

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white/90 backdrop-blur-md border-b border-slate-200 py-3' : 'bg-transparent py-5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-slate-900 p-1.5 rounded-lg">
            <Terminal className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">PromptMaster <span className="text-indigo-600 font-mono text-xs ml-1 px-1.5 py-0.5 bg-indigo-50 rounded border border-indigo-100">v3.0 PRO</span></span>
        </div>
        
        <div className="hidden md:flex items-center gap-8">
          <a href="#playground" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">Playground</a>
          <a href="#analytics" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">Analytics Engine</a>
          <div className="h-4 w-[1px] bg-slate-200" />
          <button className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors">
            <Settings className="w-4 h-4" /> Config
          </button>
        </div>
      </div>
    </nav>
  );
};

const MetricCard = ({ label, valueA, valueB, icon: Icon }: { label: string; valueA: number; valueB: number; icon: any }) => {
  const diff = valueA - valueB;
  return (
    <div className="bg-white/5 border border-white/10 p-5 rounded-2xl hover:bg-white/10 transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-indigo-500/20 transition-colors">
          <Icon className="w-4 h-4 text-slate-400 group-hover:text-indigo-400" />
        </div>
        <div className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${diff > 0 ? 'bg-indigo-500/20 text-indigo-400' : diff < 0 ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-500/20 text-slate-400'}`}>
          {diff > 0 ? 'A Leading' : diff < 0 ? 'B Leading' : 'Neutral'}
        </div>
      </div>
      <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">{label}</div>
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="text-lg font-mono font-bold text-indigo-400 w-10">{valueA}%</div>
          <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${valueA}%` }} className="h-full bg-indigo-500" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-lg font-mono font-bold text-blue-400 w-10">{valueB}%</div>
          <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${valueB}%` }} className="h-full bg-blue-500" />
          </div>
        </div>
      </div>
    </div>
  );
};

const Playground = () => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ComparisonResult[]>([]);

  const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }), []);

  const handleAnalyze = async () => {
    if (!prompt.trim()) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are a high-end prompt engineering auditor. Analyze the user prompt and generate TWO distinct, high-quality, and genuine LLM response variants. 
        Variant A: Professional, Academic, and Structured.
        Variant B: Conversational, Intuitive, and Engaging.
        Both must be of excellent quality. Do not force one to be 'better'.
        
        Then, perform an ultra-detailed ML-style comparison across these metrics (0-100): clarity, conciseness, tone, accuracy, relevance, sentiment, complexity, efficiency.
        Also provide semantic density data points (5 points) for both.
        
        User Prompt: "${prompt}"`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              typeA: { type: Type.STRING },
              typeB: { type: Type.STRING },
              responseA: { type: Type.STRING },
              responseB: { type: Type.STRING },
              analysis: {
                type: Type.OBJECT,
                properties: {
                  metricsA: {
                    type: Type.OBJECT,
                    properties: {
                      clarity: { type: Type.NUMBER },
                      conciseness: { type: Type.NUMBER },
                      tone: { type: Type.NUMBER },
                      accuracy: { type: Type.NUMBER },
                      relevance: { type: Type.NUMBER },
                      sentiment: { type: Type.NUMBER },
                      complexity: { type: Type.NUMBER },
                      efficiency: { type: Type.NUMBER },
                    },
                    required: ["clarity", "conciseness", "tone", "accuracy", "relevance", "sentiment", "complexity", "efficiency"]
                  },
                  metricsB: {
                    type: Type.OBJECT,
                    properties: {
                      clarity: { type: Type.NUMBER },
                      conciseness: { type: Type.NUMBER },
                      tone: { type: Type.NUMBER },
                      accuracy: { type: Type.NUMBER },
                      relevance: { type: Type.NUMBER },
                      sentiment: { type: Type.NUMBER },
                      complexity: { type: Type.NUMBER },
                      efficiency: { type: Type.NUMBER },
                    },
                    required: ["clarity", "conciseness", "tone", "accuracy", "relevance", "sentiment", "complexity", "efficiency"]
                  },
                  winner: { type: Type.STRING, enum: ["A", "B", "Tie"] },
                  reasoning: { type: Type.STRING },
                  strengthsA: { type: Type.ARRAY, items: { type: Type.STRING } },
                  strengthsB: { type: Type.ARRAY, items: { type: Type.STRING } },
                  weaknessesA: { type: Type.ARRAY, items: { type: Type.STRING } },
                  weaknessesB: { type: Type.ARRAY, items: { type: Type.STRING } },
                  semanticDensity: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        label: { type: Type.STRING },
                        A: { type: Type.NUMBER },
                        B: { type: Type.NUMBER },
                      }
                    }
                  }
                },
                required: ["metricsA", "metricsB", "winner", "reasoning", "strengthsA", "strengthsB", "weaknessesA", "weaknessesB", "semanticDensity"]
              }
            },
            required: ["responseA", "responseB", "analysis", "typeA", "typeB"]
          }
        }
      });

      const data = JSON.parse(response.text || '{}') as ComparisonResult;
      const newResult = { ...data, id: Date.now().toString(), timestamp: new Date().toLocaleTimeString(), prompt };
      setResult(newResult);
      setHistory(prev => [newResult, ...prev].slice(0, 5));
    } catch (err) {
      console.error(err);
      setError("Analysis engine failed to process the request. Please check your prompt complexity.");
    } finally {
      setIsLoading(false);
    }
  };

  const radarData = result ? [
    { subject: 'Clarity', A: result.analysis.metricsA.clarity, B: result.analysis.metricsB.clarity },
    { subject: 'Concise', A: result.analysis.metricsA.conciseness, B: result.analysis.metricsB.conciseness },
    { subject: 'Tone', A: result.analysis.metricsA.tone, B: result.analysis.metricsB.tone },
    { subject: 'Accuracy', A: result.analysis.metricsA.accuracy, B: result.analysis.metricsB.accuracy },
    { subject: 'Relevance', A: result.analysis.metricsA.relevance, B: result.analysis.metricsB.relevance },
    { subject: 'Sentiment', A: result.analysis.metricsA.sentiment, B: result.analysis.metricsB.sentiment },
    { subject: 'Complexity', A: result.analysis.metricsA.complexity, B: result.analysis.metricsB.complexity },
    { subject: 'Efficiency', A: result.analysis.metricsA.efficiency, B: result.analysis.metricsB.efficiency },
  ] : [];

  return (
    <section id="playground" className="pt-32 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Advanced A/B Playground</h1>
            <p className="text-slate-500 font-medium">Unbiased semantic analysis and multi-dimensional performance auditing.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
              <Download className="w-5 h-5" />
            </button>
            <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Main Input Area */}
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white rounded-3xl p-1 border border-slate-200 shadow-xl shadow-slate-200/50">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                    <Database className="w-3 h-3" /> Input Buffer
                  </div>
                  <div className="text-[10px] font-mono text-slate-400">Tokens: {prompt.length ? Math.ceil(prompt.length / 4) : 0}</div>
                </div>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Paste your prompt here for deep semantic auditing..."
                  className="w-full h-48 text-xl font-medium text-slate-800 placeholder:text-slate-300 outline-none resize-none bg-transparent"
                />
              </div>
              <div className="bg-slate-50 px-6 py-4 rounded-b-[23px] border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center overflow-hidden">
                        <img src={`https://picsum.photos/seed/ai${i}/50/50`} alt="model" referrerPolicy="no-referrer" />
                      </div>
                    ))}
                  </div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Multi-Model Audit Active</span>
                </div>
                <button
                  onClick={handleAnalyze}
                  disabled={isLoading || !prompt.trim()}
                  className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-bold hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 shadow-lg shadow-slate-900/20"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Activity className="w-5 h-5" />}
                  {isLoading ? 'Processing Neural Audit...' : 'Execute Comparison'}
                </button>
              </div>
            </div>

            {/* Error State */}
            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-700">
                <AlertCircle className="w-5 h-5" />
                <span className="font-medium">{error}</span>
              </motion.div>
            )}

            {/* Results Area */}
            <AnimatePresence>
              {result && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Response A */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">A</div>
                          <div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Variant Alpha</div>
                            <div className="text-sm font-bold text-slate-900">{result.typeA}</div>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          {[1, 2, 3].map(i => <div key={i} className="w-1 h-1 rounded-full bg-slate-300" />)}
                        </div>
                      </div>
                      <div className="p-8 flex-1">
                        <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed font-medium whitespace-pre-wrap">
                          {result.responseA}
                        </div>
                      </div>
                      <div className="p-6 bg-slate-50/50 border-t border-slate-100">
                        <div className="flex flex-wrap gap-2">
                          {result.analysis.strengthsA.map((s, i) => (
                            <span key={i} className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-indigo-600 uppercase tracking-wider">{s}</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Response B */}
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-xs">B</div>
                          <div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Variant Beta</div>
                            <div className="text-sm font-bold text-slate-900">{result.typeB}</div>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          {[1, 2, 3].map(i => <div key={i} className="w-1 h-1 rounded-full bg-slate-300" />)}
                        </div>
                      </div>
                      <div className="p-8 flex-1">
                        <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed font-medium whitespace-pre-wrap">
                          {result.responseB}
                        </div>
                      </div>
                      <div className="p-6 bg-slate-50/50 border-t border-slate-100">
                        <div className="flex flex-wrap gap-2">
                          {result.analysis.strengthsB.map((s, i) => (
                            <span key={i} className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-blue-600 uppercase tracking-wider">{s}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Complex Analytics Engine */}
                  <div id="analytics" className="bg-slate-900 rounded-[40px] p-8 lg:p-16 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                      <Fingerprint className="w-96 h-96" />
                    </div>

                    <div className="relative z-10">
                      <div className="flex flex-col lg:flex-row gap-12 mb-16">
                        <div className="lg:w-1/3 space-y-8">
                          <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-[10px] font-bold uppercase tracking-widest mb-6">
                              Neural Verdict Engine
                            </div>
                            <h2 className="text-4xl font-black mb-6 tracking-tight leading-tight">
                              Comparative <br />
                              <span className="text-indigo-400">Audit Report</span>
                            </h2>
                            <p className="text-slate-400 leading-relaxed font-medium">
                              {result.analysis.reasoning}
                            </p>
                          </div>
                          
                          <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Winner Probability</div>
                            <div className="flex items-center gap-4">
                              <div className={`text-5xl font-black ${result.analysis.winner === 'A' ? 'text-indigo-400' : result.analysis.winner === 'B' ? 'text-blue-400' : 'text-slate-400'}`}>
                                {result.analysis.winner}
                              </div>
                              <div className="h-12 w-[1px] bg-white/10" />
                              <div className="text-sm font-bold text-slate-300">
                                {result.analysis.winner === 'Tie' ? 'Equilibrium Reached' : 'Superior Performance Detected'}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="lg:w-2/3 grid md:grid-cols-2 gap-6">
                          <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6">Multi-Dimensional Radar</div>
                            <div className="h-[300px]">
                              <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                  <PolarGrid stroke="#334155" />
                                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }} />
                                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                  <Radar name="Alpha" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} />
                                  <Radar name="Beta" dataKey="B" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} />
                                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }} />
                                </RadarChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                          <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6">Semantic Density Flow</div>
                            <div className="h-[300px]">
                              <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={result.analysis.semanticDensity}>
                                  <defs>
                                    <linearGradient id="colorA" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorB" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                    </linearGradient>
                                  </defs>
                                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                  <XAxis dataKey="label" hide />
                                  <YAxis hide />
                                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }} />
                                  <Area type="monotone" dataKey="A" stroke="#6366f1" fillOpacity={1} fill="url(#colorA)" />
                                  <Area type="monotone" dataKey="B" stroke="#3b82f6" fillOpacity={1} fill="url(#colorB)" />
                                </AreaChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        <MetricCard label="Clarity Index" valueA={result.analysis.metricsA.clarity} valueB={result.analysis.metricsB.clarity} icon={Search} />
                        <MetricCard label="Neural Efficiency" valueA={result.analysis.metricsA.efficiency} valueB={result.analysis.metricsB.efficiency} icon={Zap} />
                        <MetricCard label="Semantic Complexity" valueA={result.analysis.metricsA.complexity} valueB={result.analysis.metricsB.complexity} icon={Layers} />
                        <MetricCard label="Accuracy Rating" valueA={result.analysis.metricsA.accuracy} valueB={result.analysis.metricsB.accuracy} icon={CheckCircle2} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar / History */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                <HistoryIcon className="w-5 h-5 text-indigo-600" /> Audit History
              </h3>
              <div className="space-y-4">
                {history.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Search className="w-6 h-6 text-slate-300" />
                    </div>
                    <p className="text-sm text-slate-400 font-medium">No previous audits found.</p>
                  </div>
                ) : (
                  history.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setResult(item)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all ${result?.id === item.id ? 'bg-indigo-50 border-indigo-200' : 'bg-slate-50 border-transparent hover:bg-slate-100'}`}
                    >
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{item.timestamp}</div>
                      <div className="text-sm font-bold text-slate-900 line-clamp-1 mb-2">{item.prompt}</div>
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${item.analysis.winner === 'A' ? 'bg-indigo-500' : item.analysis.winner === 'B' ? 'bg-blue-500' : 'bg-slate-400'}`} />
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Verdict: {item.analysis.winner}</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <ShieldCheck className="w-24 h-24" />
              </div>
              <h3 className="text-lg font-bold mb-4 relative z-10">Pro Audit Engine</h3>
              <p className="text-sm text-slate-400 mb-6 relative z-10 leading-relaxed">
                Using advanced semantic analysis to ensure unbiased, high-fidelity LLM response comparisons.
              </p>
              <div className="space-y-3 relative z-10">
                <div className="flex items-center gap-3 text-xs font-bold text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400" /> Multi-Model Cross-Referencing
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400" /> Semantic Density Mapping
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400" /> Bias Detection Algorithms
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="bg-slate-900 p-1 rounded-lg">
            <Terminal className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold tracking-tight text-slate-900">PromptMaster AI</span>
        </div>
        <div className="flex items-center gap-8 text-xs font-bold text-slate-400 uppercase tracking-widest">
          <a href="#" className="hover:text-indigo-600 transition-colors">Documentation</a>
          <a href="#" className="hover:text-indigo-600 transition-colors">API Status</a>
          <a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a>
        </div>
        <p className="text-xs text-slate-400 font-medium">© 2026 Semantic Audit Systems Inc.</p>
      </div>
    </footer>
  );
};

// --- Main App ---

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      <Navbar />
      <main>
        <Playground />
      </main>
      <Footer />
    </div>
  );
}

