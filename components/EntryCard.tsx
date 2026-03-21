import React, { useState } from 'react';
import { DiaryEntry } from '../types';
import { Calendar, Tag, Smile, Star, Edit2, Bot, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';

interface EntryCardProps {
  entry: DiaryEntry;
  onToggleStar: (id: string) => void;
  onEdit: (entry: DiaryEntry) => void;
  onDelete: (id: string) => void;
}

export const EntryCard: React.FC<EntryCardProps> = ({ entry, onToggleStar, onEdit, onDelete }) => {
  const [showFeedback, setShowFeedback] = useState(false);
  const hasImages = entry.images && entry.images.length > 0;

  // Fallback for migration
  const displayMoods = entry.moodLabels && entry.moodLabels.length > 0 
    ? entry.moodLabels 
    : (entry['moodLabel'] ? [entry['moodLabel']] : [`${entry.mood}/10`]);

  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm hover:shadow-md transition-all border border-slate-100 mb-4 break-inside-avoid relative group">
      
      {/* Actions */}
      <div className="absolute top-4 right-4 flex gap-2 z-10">
        <button 
          onClick={() => onToggleStar(entry.id)}
          className={`p-2 rounded-full transition-colors backdrop-blur-sm ${entry.isStarred ? 'text-yellow-400 bg-yellow-50/80' : 'text-slate-300 hover:text-yellow-400 hover:bg-slate-50/80'}`}
        >
          <Star size={16} fill={entry.isStarred ? "currentColor" : "none"} />
        </button>
        <button 
          onClick={() => onEdit(entry)}
          className="p-2 rounded-full text-slate-300 hover:text-nature-primary hover:bg-slate-50/80 transition-colors backdrop-blur-sm"
          title="编辑"
        >
          <Edit2 size={16} />
        </button>
        <button 
          onClick={() => onDelete(entry.id)}
          className="p-2 rounded-full text-slate-300 hover:text-rose-500 hover:bg-rose-50/80 transition-colors backdrop-blur-sm"
          title="删除"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {/* Image Gallery Grid */}
      {hasImages && (
        <div className={`mb-4 rounded-2xl overflow-hidden w-full grid gap-1 ${entry.images!.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {entry.images!.slice(0, 4).map((img, idx) => (
              <div key={idx} className={`${entry.images!.length === 3 && idx === 0 ? 'col-span-2' : ''} h-32 relative`}>
                  <img src={img} alt={`${entry.title}-${idx}`} className="w-full h-full object-cover" />
                  {idx === 3 && entry.images!.length > 4 && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-lg">
                          +{entry.images!.length - 4}
                      </div>
                  )}
              </div>
          ))}
        </div>
      )}
      
      <div className="flex items-center justify-between mb-2 pr-16">
        <div className="flex items-center text-xs text-slate-400 font-medium">
          <Calendar size={14} className="mr-1" />
          {entry.date}
        </div>
        
        <div className="flex gap-1">
            {displayMoods.slice(0, 3).map((label, i) => (
                <div key={i} className={`flex items-center px-2 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600`}>
                  <Smile size={10} className="mr-1" />
                  {label}
                </div>
            ))}
            {displayMoods.length > 3 && (
                <div className="px-2 py-1 rounded-full text-xs font-bold bg-slate-50 text-slate-400">+{displayMoods.length - 3}</div>
            )}
        </div>
      </div>

      <h3 className="text-xl font-bold text-slate-800 mb-2 leading-tight">{entry.title}</h3>
      <p className="text-slate-600 text-sm leading-relaxed mb-4 line-clamp-4 whitespace-pre-wrap">{entry.content}</p>

      <div className="flex flex-wrap gap-2 mb-3">
        {entry.tags.map(tag => (
          <span key={tag} className="flex items-center px-2 py-1 bg-slate-50 text-slate-500 rounded-lg text-[10px] uppercase tracking-wider font-semibold">
            <Tag size={10} className="mr-1" />
            {tag}
          </span>
        ))}
      </div>

      {/* AI Feedback Section */}
      {entry.aiFeedback && (
        <div className="mt-4 border-t border-slate-100 pt-3">
           <button 
            onClick={() => setShowFeedback(!showFeedback)}
            className="flex items-center text-xs font-bold text-indigo-500 hover:text-indigo-600 transition-colors w-full"
           >
             <Bot size={14} className="mr-2" />
             来自信号塔的回响
             {showFeedback ? <ChevronUp size={14} className="ml-auto"/> : <ChevronDown size={14} className="ml-auto"/>}
           </button>

           {showFeedback && (
             <div className="mt-3 bg-indigo-50/50 rounded-xl p-3 text-xs space-y-2 animate-fade-in">
                <div className="flex justify-between items-start">
                    <span className="text-indigo-900 font-medium">"{entry.aiFeedback.analysis}"</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-slate-400">真实心情估算:</span>
                    <span className={`font-bold ${
                        Math.abs(entry.mood - entry.aiFeedback.estimatedMood) > 2 ? 'text-amber-600' : 'text-slate-600'
                    }`}>
                        {entry.aiFeedback.estimatedMood}/10
                    </span>
                    {Math.abs(entry.mood - entry.aiFeedback.estimatedMood) > 2 && (
                        <span className="text-[10px] text-amber-500">(有点口是心非哦)</span>
                    )}
                </div>
                <div className="pt-2 border-t border-indigo-100">
                    <span className="block text-[10px] text-indigo-400 uppercase mb-1">建议建议</span>
                    <p className="text-slate-700 leading-relaxed">{entry.aiFeedback.advice}</p>
                </div>
             </div>
           )}
        </div>
      )}
    </div>
  );
};