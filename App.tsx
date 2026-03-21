import React, { useState, useEffect } from 'react';
import { NavBar } from './components/NavBar';
import { BaseCamp } from './views/BaseCamp';
import { TrailLogs } from './views/TrailLogs';
import { SummitViews } from './views/SummitViews';
import { RadioTower } from './views/RadioTower';
import { DiaryEntry, PageView, UserProfile } from './types';
import { MOCK_ENTRIES, DEFAULT_PROFILE } from './constants';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<PageView>(PageView.BASE_CAMP);
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_PROFILE);

  // Initialize data
  useEffect(() => {
    const savedEntries = localStorage.getItem('echo_diary_entries');
    const savedProfile = localStorage.getItem('echo_user_profile');
    
    if (savedEntries) {
      try {
        const parsed: any[] = JSON.parse(savedEntries);
        // Migration: 
        // 1. Convert old 'image' string to 'images' array
        // 2. Convert old 'moodLabel' string to 'moodLabels' array
        const migrated = parsed.map(e => ({
           ...e,
           images: e.images ? e.images : (e.image ? [e.image] : []),
           moodLabels: e.moodLabels ? e.moodLabels : (e.moodLabel ? [e.moodLabel] : [])
        }));
        setEntries(migrated);
      } catch (e) {
        setEntries(MOCK_ENTRIES);
      }
    } else {
      setEntries(MOCK_ENTRIES);
    }

    if (savedProfile) {
      try {
        // Merge with default in case new fields are added (like social or avatar)
        const parsed = JSON.parse(savedProfile);
        setUserProfile({ ...DEFAULT_PROFILE, ...parsed });
      } catch (e) {
        setUserProfile(DEFAULT_PROFILE);
      }
    }
  }, []);

  // Save entries on change
  useEffect(() => {
    if (entries.length > 0) {
      localStorage.setItem('echo_diary_entries', JSON.stringify(entries));
    }
  }, [entries]);

  // Save profile on change
  useEffect(() => {
    localStorage.setItem('echo_user_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  const handleAddEntry = (entry: DiaryEntry) => {
    setEntries(prev => [entry, ...prev]);
  };

  const handleUpdateEntry = (updatedEntry: DiaryEntry) => {
    setEntries(prev => prev.map(e => e.id === updatedEntry.id ? updatedEntry : e));
  };

  const handleUpdateProfile = (profile: UserProfile) => {
    setUserProfile(profile);
  };

  const handleDeleteEntry = (id: string) => {
    if (window.confirm('确定要删除这条记忆吗？此操作不可撤销。')) {
      setEntries(prev => prev.filter(e => e.id !== id));
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case PageView.BASE_CAMP:
        return <BaseCamp onNavigate={setCurrentPage} userProfile={userProfile} onUpdateProfile={handleUpdateProfile} entries={entries} />;
      case PageView.TRAIL_LOGS:
        return <TrailLogs entries={entries} onAddEntry={handleAddEntry} onUpdateEntry={handleUpdateEntry} onDeleteEntry={handleDeleteEntry} />;
      case PageView.SUMMIT_VIEWS:
        return <SummitViews entries={entries} />;
      case PageView.RADIO_TOWER:
        return <RadioTower userProfile={userProfile} onUpdateProfile={handleUpdateProfile} />;
      default:
        return <BaseCamp onNavigate={setCurrentPage} userProfile={userProfile} onUpdateProfile={handleUpdateProfile} entries={entries} />;
    }
  };

  return (
    <div className="min-h-screen bg-nature-bg font-sans">
      {renderPage()}
      <NavBar currentPage={currentPage} onNavigate={setCurrentPage} />
      
      {/* Global decorative gradient overlay for "Atmosphere" */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-30 bg-gradient-to-tr from-emerald-50/0 via-transparent to-sky-100/0"></div>
    </div>
  );
};

export default App;