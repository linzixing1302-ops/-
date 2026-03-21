import React, { useState, useMemo, useRef } from 'react';
import { DiaryEntry, AIReport, LoadState } from '../types';
import { generateGrowthReport } from '../services/geminiService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Sparkles, Brain, TrendingUp, Target, AlertCircle, Calendar, Share2, Download, Loader2 } from 'lucide-react';
import * as htmlToImage from 'html-to-image';

interface SummitViewsProps {
  entries: DiaryEntry[];
}

export const SummitViews: React.FC<SummitViewsProps> = ({ entries }) => {
  const [report, setReport] = useState<AIReport | null>(null);
  const [status, setStatus] = useState<LoadState>(LoadState.IDLE);
  const [error, setError] = useState<string>('');
  const [isSharing, setIsSharing] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);
  
  // Date Range
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredEntries = useMemo(() => {
      return entries.filter(e => 
        (!startDate || e.date >= startDate) &&
        (!endDate || e.date <= endDate)
      ).sort((a, b) => a.date.localeCompare(b.date));
  }, [entries, startDate, endDate]);

  const handleAnalyze = async () => {
    setStatus(LoadState.LOADING);
    setError('');
    try {
      const data = await generateGrowthReport(filteredEntries);
      setReport(data);
      setStatus(LoadState.SUCCESS);
    } catch (e: any) {
      setStatus(LoadState.ERROR);
      setError(e.message || "无法到达顶峰（请求失败）。");
    }
  };

  const handleShare = async () => {
    if (!reportRef.current) return;
    setIsSharing(true);
    try {
      // Small delay to ensure everything is rendered
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const dataUrl = await htmlToImage.toPng(reportRef.current, {
        backgroundColor: '#f8fafc', // nature-bg color
        style: {
          padding: '20px',
        }
      });
      
      const link = document.createElement('a');
      link.download = `Echo-成长分析-${new Date().toISOString().split('T')[0]}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to share report:', err);
      alert('生成分享图片失败，请重试');
    } finally {
      setIsSharing(false);
    }
  };

  if (entries.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center">
        <MountainIcon />
        <h2 className="text-2xl font-bold text-nature-text mt-4 mb-2">暂无数据</h2>
        <p className="text-slate-500 max-w-md">请先去“碎碎念”留下你的足迹。</p>
      </div>
    );
  }

  return (
    <div className="pb-24 pt-6 px-4 max-w-5xl mx-auto">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-nature-text flex items-center">
            <Sparkles className="text-nature-accent mr-2" />
            成长分析
          </h1>
          <p className="text-slate-500 mt-1">基于 AI 的深度复盘</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 items-center w-full lg:w-auto">
            <div className="flex items-center bg-white p-2 rounded-xl shadow-sm border border-slate-100">
                <Calendar size={16} className="text-slate-400 ml-2 mr-2" />
                <input 
                    type="date" 
                    value={startDate} 
                    onChange={e => setStartDate(e.target.value)}
                    className="text-sm text-slate-600 outline-none bg-transparent"
                />
                <span className="text-slate-300 mx-2">-</span>
                <input 
                    type="date" 
                    value={endDate} 
                    onChange={e => setEndDate(e.target.value)}
                    className="text-sm text-slate-600 outline-none bg-transparent"
                />
            </div>

            {status !== LoadState.LOADING && (
              <div className="flex gap-2 w-full sm:w-auto">
                {status === LoadState.SUCCESS && report && (
                  <button 
                    onClick={handleShare}
                    disabled={isSharing}
                    className="flex-1 sm:flex-none bg-white text-slate-700 border border-slate-200 px-6 py-3 rounded-xl font-semibold shadow-sm hover:bg-slate-50 transition-all flex items-center justify-center disabled:opacity-50"
                  >
                    {isSharing ? <Loader2 size={20} className="animate-spin mr-2" /> : <Share2 size={20} className="mr-2" />}
                    分享报告
                  </button>
                )}
                <button 
                  onClick={handleAnalyze}
                  disabled={filteredEntries.length < 1}
                  className="flex-1 sm:flex-none bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-indigo-200 hover:scale-105 transition-transform flex items-center justify-center disabled:opacity-50 disabled:scale-100"
                >
                  <Brain size={20} className="mr-2" />
                  {status === LoadState.SUCCESS ? '刷新报告' : '生成报告'}
                </button>
              </div>
            )}
        </div>
      </div>

      {status === LoadState.LOADING && (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-indigo-600 font-medium animate-pulse">正在阅读你这段时间的经历...</p>
        </div>
      )}

      {status === LoadState.ERROR && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl flex items-center">
            <AlertCircle className="mr-3" />
            {error}
        </div>
      )}

      {status === LoadState.SUCCESS && report && (
        <div ref={reportRef} className="space-y-6 animate-fade-in bg-nature-bg p-4 rounded-3xl">
          {/* Header for shared image - only visible during export */}
          {isSharing && (
            <div className="flex justify-between items-center mb-6 px-4 py-4 bg-white rounded-2xl shadow-sm border border-indigo-100">
               <div className="flex items-center">
                  <div className="bg-indigo-100 p-2 rounded-lg mr-3">
                    <Sparkles className="text-indigo-600" size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">Echo 成长分析报告</h2>
                    <p className="text-xs text-slate-500">记录每一份微小的进步</p>
                  </div>
               </div>
               <div className="text-right">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">生成日期</div>
                  <div className="text-sm font-medium text-slate-600">{new Date().toLocaleDateString()}</div>
               </div>
            </div>
          )}

          {/* Summary Card */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-indigo-50 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-50 -mr-16 -mt-16 pointer-events-none"></div>
            <h3 className="text-xl font-bold text-slate-800 mb-4 relative z-10">阶段总结</h3>
            <p className="text-slate-600 leading-relaxed relative z-10">
                {report.growthSummary}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sentiment Chart */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 lg:col-span-2">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
                <TrendingUp className="mr-2 text-nature-secondary" size={20} />
                情绪波动
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={report.sentimentTrend}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{fontSize: 10, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 10]} hide />
                    <Tooltip 
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                        labelStyle={{color: '#64748b', marginBottom: '4px'}}
                    />
                    <Area type="monotone" dataKey="score" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Key Learnings */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
               <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                <Target className="mr-2 text-nature-primary" size={20} />
                核心收获
              </h3>
              <ul className="space-y-3">
                {report.keyLearnings.map((learn, idx) => (
                    <li key={idx} className="flex items-start text-sm text-slate-600 bg-slate-50 p-3 rounded-xl">
                        <span className="w-2 h-2 bg-nature-primary rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                        {learn}
                    </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Keywords Cloud & Advice */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4">关键词云</h3>
                <div className="flex flex-wrap gap-3">
                    {report.topKeywords.map((kw, idx) => {
                        const sizeClass = kw.count > 80 ? 'text-lg py-3 px-5' : kw.count > 50 ? 'text-md py-2 px-4' : 'text-sm py-1 px-3';
                        const colorClass = kw.category === 'Emotion' ? 'bg-rose-100 text-rose-700' : kw.category === 'Skill' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700';
                        return (
                            <span key={idx} className={`${sizeClass} ${colorClass} rounded-full font-bold transition-transform hover:scale-110 cursor-default`}>
                                {kw.keyword}
                            </span>
                        )
                    })}
                </div>
             </div>

             <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-6 shadow-sm border border-amber-100">
                <h3 className="text-lg font-bold text-amber-900 mb-4">改进方向 & 建议</h3>
                <p className="text-amber-800 italic text-lg font-medium leading-relaxed">
                    "{report.careerAdvice}"
                </p>
             </div>
          </div>

          {/* Footer for shared image */}
          {isSharing && (
            <div className="flex justify-between items-center mt-8 px-4 py-4 bg-white/50 rounded-2xl border border-white/50">
               <div className="text-xs text-slate-400">
                  由 Echo 智能成长助手生成
               </div>
               <div className="text-xs font-bold text-indigo-400">
                  #记录成长 #AI分析
               </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const MountainIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-300"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>
)