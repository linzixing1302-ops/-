import React, { useState, useMemo } from 'react';
import { DiaryEntry } from '../types';
import { EntryCard } from '../components/EntryCard';
import { Search, Plus, X, Image as ImageIcon, Filter, Loader2, PlusCircle, Trash2 } from 'lucide-react';
import { analyzeEntry } from '../services/geminiService';
import { MOOD_PRESETS } from '../constants';

interface TrailLogsProps {
  entries: DiaryEntry[];
  onAddEntry: (entry: DiaryEntry) => void;
  onUpdateEntry: (entry: DiaryEntry) => void;
  onDeleteEntry: (id: string) => void;
}

export const TrailLogs: React.FC<TrailLogsProps> = ({ entries, onAddEntry, onUpdateEntry, onDeleteEntry }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isEditingId, setIsEditingId] = useState<string | null>(null);
  
  // Filter State
  const [showFilters, setShowFilters] = useState(false);
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterTag, setFilterTag] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  
  // Mood State
  const [selectedMoodLabels, setSelectedMoodLabels] = useState<string[]>([]);
  const [customMood, setCustomMood] = useState('');
  const [moodScore, setMoodScore] = useState(5); // 1-10 slider

  const [images, setImages] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    entries.forEach(e => e.tags.forEach(t => tags.add(t)));
    return Array.from(tags);
  }, [entries]);

  const filteredEntries = useMemo(() => {
    return entries
      .filter(e => {
        const matchesSearch = 
          e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          e.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
          e.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesDate = 
          (!filterStartDate || e.date >= filterStartDate) &&
          (!filterEndDate || e.date <= filterEndDate);

        const matchesTag = 
          !filterTag || e.tags.includes(filterTag);

        return matchesSearch && matchesDate && matchesTag;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [entries, searchTerm, filterStartDate, filterEndDate, filterTag]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
           setImages(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
      setImages(prev => prev.filter((_, i) => i !== index));
  };

  const toggleMood = (label: string) => {
    if (selectedMoodLabels.includes(label)) {
        setSelectedMoodLabels(prev => prev.filter(l => l !== label));
    } else {
        setSelectedMoodLabels(prev => [...prev, label]);
    }
  };

  const addCustomMood = () => {
      if (customMood && !selectedMoodLabels.includes(customMood)) {
          setSelectedMoodLabels(prev => [...prev, customMood]);
          setCustomMood('');
      }
  };

  const openEdit = (entry: DiaryEntry) => {
    setIsEditingId(entry.id);
    setTitle(entry.title);
    setContent(entry.content);
    setTags(entry.tags.join(', '));
    
    setMoodScore(entry.mood);
    setSelectedMoodLabels(entry.moodLabels || []); // Load array
    
    setImages(entry.images || []);
    setIsAdding(true);
  };

  const resetForm = () => {
    setIsEditingId(null);
    setTitle('');
    setContent('');
    setTags('');
    setImages([]);
    setSelectedMoodLabels([]);
    setMoodScore(5);
    setCustomMood('');
    setIsAdding(false);
    setIsAnalyzing(false);
  };

  const handleDelete = () => {
    if (isEditingId) {
      onDeleteEntry(isEditingId);
      resetForm();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnalyzing(true);

    const finalMoodLabels = selectedMoodLabels.length > 0 ? selectedMoodLabels : ['平静'];

    // 1. Basic Entry Construction
    const baseEntry: DiaryEntry = {
      id: isEditingId || Date.now().toString(),
      date: isEditingId ? (entries.find(e => e.id === isEditingId)?.date || new Date().toISOString().split('T')[0]) : new Date().toISOString().split('T')[0],
      title,
      content,
      tags: tags.split(/[,，]/).map(t => t.trim()).filter(t => t !== ''),
      mood: moodScore,
      moodLabels: finalMoodLabels,
      images: images,
      isStarred: isEditingId ? entries.find(e => e.id === isEditingId)?.isStarred : false,
    };

    // 2. AI Analysis
    try {
      const feedback = await analyzeEntry(content, title, moodScore);
      const finalEntry = { ...baseEntry, aiFeedback: feedback };
      
      if (isEditingId) {
        onUpdateEntry(finalEntry);
      } else {
        onAddEntry(finalEntry);
      }
    } catch (error) {
       // Fallback if AI fails, still save entry
       if (isEditingId) onUpdateEntry(baseEntry);
       else onAddEntry(baseEntry);
    } finally {
      setIsAnalyzing(false);
      resetForm();
    }
  };

  const toggleStar = (id: string) => {
    const entry = entries.find(e => e.id === id);
    if (entry) {
      onUpdateEntry({ ...entry, isStarred: !entry.isStarred });
    }
  };

  return (
    <div className="pb-24 pt-6 px-4 max-w-4xl mx-auto">
      {/* Header & Search */}
      <div className="sticky top-0 z-30 bg-nature-bg/95 backdrop-blur-sm py-4 space-y-4 shadow-sm -mx-4 px-4 mb-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-nature-text">探险日志</h1>
          <div className="flex gap-2">
             <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-3 rounded-full transition-all ${showFilters ? 'bg-emerald-100 text-nature-secondary' : 'bg-white text-slate-400 shadow-sm'}`}
             >
                <Filter size={20} />
             </button>
            <button 
              onClick={() => { resetForm(); setIsAdding(true); }}
              className="bg-nature-primary hover:bg-nature-primary/90 text-white p-3 rounded-full shadow-lg shadow-sky-200 transition-all active:scale-95"
            >
              <Plus size={24} />
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text"
            placeholder="搜索记忆..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-2xl border-none bg-white shadow-sm focus:ring-2 focus:ring-nature-primary outline-none transition-all"
          />
        </div>

        {showFilters && (
           <div className="bg-white p-4 rounded-2xl shadow-sm animate-fade-in space-y-3">
               <div className="flex gap-2 items-center">
                   <span className="text-xs font-bold text-slate-400 w-12">日期</span>
                   <input type="date" value={filterStartDate} onChange={e => setFilterStartDate(e.target.value)} className="p-2 bg-slate-50 rounded-lg text-xs border-none outline-none" />
                   <span className="text-slate-300">-</span>
                   <input type="date" value={filterEndDate} onChange={e => setFilterEndDate(e.target.value)} className="p-2 bg-slate-50 rounded-lg text-xs border-none outline-none" />
               </div>
               <div className="flex gap-2 items-center flex-wrap">
                   <span className="text-xs font-bold text-slate-400 w-12">标签</span>
                   <button 
                     onClick={() => setFilterTag('')}
                     className={`px-3 py-1 rounded-full text-xs font-bold ${filterTag === '' ? 'bg-nature-primary text-white' : 'bg-slate-50 text-slate-500'}`}
                   >
                       全部
                   </button>
                   {allTags.map(t => (
                       <button 
                       key={t}
                       onClick={() => setFilterTag(t)}
                       className={`px-3 py-1 rounded-full text-xs font-bold ${filterTag === t ? 'bg-nature-primary text-white' : 'bg-slate-50 text-slate-500'}`}
                     >
                         {t}
                     </button>
                   ))}
               </div>
           </div>
        )}
      </div>

      {/* Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="flex justify-between items-center mb-4 shrink-0">
              <h2 className="text-2xl font-bold text-slate-800">{isEditingId ? '修改记录' : '新篇章'}</h2>
              <div className="flex gap-2">
                {isEditingId && (
                  <button 
                    type="button"
                    onClick={handleDelete}
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-full transition-colors"
                    title="删除记录"
                  >
                    <Trash2 size={24} />
                  </button>
                )}
                <button onClick={resetForm} className="p-2 hover:bg-slate-100 rounded-full">
                  <X size={24} />
                </button>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-5 overflow-y-auto flex-1 pr-2">
              
              {/* Mood Section */}
              <div>
                <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-medium text-slate-600">此刻心情 (可多选)</label>
                    <span className="text-xs text-slate-400">综合评分: {moodScore}/10</span>
                </div>
                
                <div className="flex flex-wrap gap-2 mb-3">
                    {MOOD_PRESETS.map(opt => {
                        const isSelected = selectedMoodLabels.includes(opt.label);
                        return (
                            <button
                              type="button"
                              key={opt.label}
                              onClick={() => toggleMood(opt.label)}
                              className={`flex items-center px-3 py-2 rounded-xl transition-all border ${
                                  isSelected 
                                  ? 'bg-sky-100 border-nature-primary text-nature-primary shadow-sm' 
                                  : 'bg-slate-50 border-transparent text-slate-500 hover:bg-slate-100'
                              }`}
                            >
                                <span className="mr-1">{opt.icon}</span>
                                <span className="text-xs font-bold">{opt.label}</span>
                            </button>
                        )
                    })}
                </div>

                <div className="flex gap-2 mb-4">
                    <input 
                        type="text" 
                        value={customMood} 
                        onChange={e => setCustomMood(e.target.value)} 
                        placeholder="自定义心情..."
                        className="flex-1 px-3 py-2 bg-slate-50 rounded-xl text-xs border-none outline-none"
                        onKeyDown={(e) => { if(e.key === 'Enter') { e.preventDefault(); addCustomMood(); }}}
                    />
                    <button type="button" onClick={addCustomMood} className="p-2 bg-slate-200 rounded-xl text-slate-600 hover:bg-slate-300">
                        <PlusCircle size={16} />
                    </button>
                </div>

                {/* Mood Score Slider */}
                <div className="bg-slate-50 p-3 rounded-xl">
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1 uppercase font-bold">
                        <span>糟糕透了 (1)</span>
                        <span>嗨翻天 (10)</span>
                    </div>
                    <input 
                        type="range" 
                        min="1" 
                        max="10" 
                        value={moodScore} 
                        onChange={e => setMoodScore(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-nature-primary" 
                    />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">标题</label>
                <input required type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 focus:border-nature-primary outline-none font-bold text-slate-800" placeholder="今天的冒险主题..." />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">内容</label>
                <textarea required rows={4} value={content} onChange={e => setContent(e.target.value)} className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 focus:border-nature-primary outline-none leading-relaxed" placeholder="发生了什么？你有什么感觉~ (写得越多，AI分析越准哦)" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">标签 (用逗号分隔)</label>
                <input type="text" value={tags} onChange={e => setTags(e.target.value)} className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 outline-none" placeholder="编程, 自然, 反思" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">照片 (支持多张)</label>
                <div className="grid grid-cols-4 gap-2 mb-2">
                     {images.map((img, idx) => (
                         <div key={idx} className="relative aspect-square rounded-lg overflow-hidden group">
                             <img src={img} alt="preview" className="w-full h-full object-cover" />
                             <button type="button" onClick={() => removeImage(idx)} className="absolute top-0 right-0 p-1 bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                 <X size={12} />
                             </button>
                         </div>
                     ))}
                    <label className="aspect-square rounded-lg border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 transition-colors cursor-pointer">
                        <ImageIcon size={20} />
                        <span className="text-[10px] mt-1">添加</span>
                        <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                    </label>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isAnalyzing}
                className="w-full bg-nature-secondary text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-200 hover:bg-emerald-600 transition-colors flex items-center justify-center disabled:opacity-70"
              >
                {isAnalyzing ? (
                    <>
                        <Loader2 className="animate-spin mr-2" />
                        正在进行情感分析...
                    </>
                ) : (
                    "保存记忆 & 智能分析"
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Masonry-ish Grid */}
      <div className="columns-1 sm:columns-2 gap-4 space-y-4">
        {filteredEntries.length > 0 ? (
          filteredEntries.map(entry => (
            <EntryCard 
                key={entry.id} 
                entry={entry} 
                onToggleStar={toggleStar}
                onEdit={openEdit}
                onDelete={onDeleteEntry}
            />
          ))
        ) : (
          <div className="col-span-full text-center py-20 text-slate-400">
            <div className="inline-block p-6 bg-white rounded-full mb-4 shadow-sm">
              <Search size={40} className="text-slate-200" />
            </div>
            <p>未找到相关冒险记录。开始探索吧！</p>
          </div>
        )}
      </div>
    </div>
  );
};