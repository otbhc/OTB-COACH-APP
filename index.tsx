
import React, { useState, useEffect, useMemo } from 'react';
import ReactDOM from 'react-dom/client';
import { format, addDays, subDays } from 'date-fns';

// --- TYPES ---
interface Exercise {
  id: string;
  name: string;
  reps: string;
  time: string;
  videoUrl?: string;
  isSuperset: boolean;
}

interface Workout {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  warmup: Exercise[];
  wod1: Exercise[];
  wod2: Exercise[];
  finisher: Exercise[];
  cooldown: Exercise[];
  notes: string;
}

// --- ICONS ---
const Icon = {
  Plus: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5v14"/></svg>,
  Trash: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>,
  Play: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>,
  Chevron: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>,
  Calendar: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  Clock: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Logo: () => (
    <svg width="40" height="40" viewBox="0 0 100 100" fill="none">
      <path d="M50 10 L90 35 L90 65 L50 90 L10 65 L10 35 Z" stroke="#ED117E" strokeWidth="4"/>
      <path d="M35 50 L45 60 L65 40" stroke="#ED117E" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
};

// --- COMPONENTS ---

const ExerciseEditor = ({ ex, onUpdate, onDelete }: { ex: Exercise, onUpdate: (u: Partial<Exercise>) => void, onDelete: () => void }) => {
  const [showVideo, setShowVideo] = useState(false);

  return (
    <div className={`p-4 rounded-xl border mb-3 transition-all ${ex.isSuperset ? 'border-[#ED117E]/40 bg-[#ED117E]/5' : 'border-white/10 bg-white/5'}`}>
      <div className="flex flex-wrap gap-3 items-center">
        <input 
          placeholder="Movement Name" 
          value={ex.name} 
          onChange={e => onUpdate({ name: e.target.value })} 
          className="px-3 py-2 rounded-lg text-sm flex-grow outline-none" 
        />
        <input 
          placeholder="Reps" 
          value={ex.reps} 
          onChange={e => onUpdate({ reps: e.target.value })} 
          className="px-3 py-2 rounded-lg text-sm w-20 outline-none" 
        />
        <input 
          placeholder="Time/m" 
          value={ex.time} 
          onChange={e => onUpdate({ time: e.target.value })} 
          className="px-3 py-2 rounded-lg text-sm w-24 outline-none" 
        />
        <div className="flex items-center gap-3">
          <button 
            onClick={() => onUpdate({ isSuperset: !ex.isSuperset })} 
            className={`text-[9px] font-black uppercase tracking-widest px-3 py-2 rounded-lg border transition-all ${ex.isSuperset ? 'bg-[#ED117E] border-[#ED117E] text-white shadow-lg shadow-[#ED117E]/20' : 'text-gray-500 border-white/10 hover:border-white/30'}`}
          >
            Superset
          </button>
          
          <label className={`p-2 rounded-lg cursor-pointer transition-all ${ex.videoUrl ? 'bg-[#ED117E] text-white' : 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30'}`}>
            <input 
              type="file" 
              accept="video/*" 
              className="hidden" 
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) {
                  // In a real app, you'd upload to a server. Here we use local blobs.
                  onUpdate({ videoUrl: URL.createObjectURL(file) });
                }
              }} 
            />
            <Icon.Play />
          </label>
          
          <button onClick={onDelete} className="p-2 bg-red-500/20 text-red-500 rounded-lg hover:bg-red-500/30">
            <Icon.Trash />
          </button>
        </div>
      </div>
      
      {ex.videoUrl && (
        <div className="mt-4">
          <button 
            onClick={() => setShowVideo(!showVideo)} 
            className="text-[10px] font-black text-[#ED117E] underline uppercase tracking-[0.2em] mb-3 inline-block"
          >
            {showVideo ? 'Close Demo' : 'View Demo Video'}
          </button>
          {showVideo && (
            <div className="rounded-xl overflow-hidden aspect-video bg-black shadow-2xl">
              <video src={ex.videoUrl} controls className="w-full h-full object-cover" />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const WorkoutEditor = ({ workout, onSave, onCancel }: { workout: Workout, onSave: (w: Workout) => void, onCancel: () => void }) => {
  const [data, setData] = useState<Workout>(workout);

  const addEx = (section: keyof Pick<Workout, 'warmup' | 'wod1' | 'wod2' | 'finisher' | 'cooldown'>) => {
    const newEx: Exercise = { id: Math.random().toString(36).substr(2, 9), name: '', reps: '', time: '', isSuperset: false };
    setData(prev => ({ ...prev, [section]: [...prev[section], newEx] }));
  };

  const updateEx = (section: keyof Pick<Workout, 'warmup' | 'wod1' | 'wod2' | 'finisher' | 'cooldown'>, id: string, updates: Partial<Exercise>) => {
    setData(prev => ({ ...prev, [section]: prev[section].map(e => e.id === id ? { ...e, ...updates } : e) }));
  };

  const removeEx = (section: keyof Pick<Workout, 'warmup' | 'wod1' | 'wod2' | 'finisher' | 'cooldown'>, id: string) => {
    setData(prev => ({ ...prev, [section]: prev[section].filter(e => e.id !== id) }));
  };

  return (
    <div className="animate-up pb-32 max-w-4xl mx-auto px-4 mt-8">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-4xl font-black italic uppercase tracking-tighter">WOD Builder</h2>
          <p className="text-gray-500 text-[10px] font-bold uppercase tracking-[0.3em] mt-1">Programming for OTB</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onCancel} className="px-6 py-3 rounded-2xl glass text-xs font-black uppercase tracking-widest">Back</button>
          <button onClick={() => onSave(data)} className="px-8 py-3 rounded-2xl bg-otb-pink text-white text-xs font-black uppercase tracking-widest shadow-xl shadow-[#ED117E]/40 hover:scale-105 active:scale-95 transition-all">Save WOD</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <div>
          <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-2 block">Workout Focus</label>
          <input 
            placeholder="e.g. UPPER BODY / STRENGTH" 
            value={data.name} 
            onChange={e => setData({...data, name: e.target.value})} 
            className="w-full p-4 rounded-2xl text-lg font-bold" 
          />
        </div>
        <div>
          <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-2 block">Session Start Time</label>
          <input 
            type="time" 
            value={data.timeSlot} 
            onChange={e => setData({...data, timeSlot: e.target.value})} 
            className="w-full p-4 rounded-2xl text-lg font-bold" 
          />
        </div>
      </div>

      {(['warmup', 'wod1', 'wod2', 'finisher', 'cooldown'] as const).map(section => (
        <div key={section} className="mb-10 bg-white/[0.02] p-8 rounded-[2.5rem] border border-white/5 shadow-inner">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-sm font-black italic uppercase tracking-[0.3em] text-[#ED117E]">
              {section === 'warmup' ? 'Ignite (Warmup)' : section === 'cooldown' ? 'Restore (Cooldown)' : section === 'finisher' ? 'The Finisher' : `WOD: Phase ${section.slice(-1)}`}
            </h3>
            <button onClick={() => addEx(section)} className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-all"><Icon.Plus /></button>
          </div>
          {data[section].map(ex => (
            <ExerciseEditor key={ex.id} ex={ex} onUpdate={(u) => updateEx(section, ex.id, u)} onDelete={() => removeEx(section, ex.id)} />
          ))}
          {data[section].length === 0 && (
            <p className="text-gray-600 text-[10px] font-bold uppercase tracking-widest text-center py-4 border-2 border-dashed border-white/5 rounded-2xl">No exercises added</p>
          )}
        </div>
      ))}

      <div>
        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-2 block">Coach Intent & tactical Notes</label>
        <textarea 
          placeholder="What is the stimulus for today? Coaching cues go here..." 
          value={data.notes} 
          onChange={e => setData({...data, notes: e.target.value})} 
          className="w-full h-40 p-6 rounded-[2.5rem] text-sm italic leading-relaxed" 
        />
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [workouts, setWorkouts] = useState<Workout[]>(() => {
    const saved = localStorage.getItem('otb_coach_wods');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    localStorage.setItem('otb_coach_wods', JSON.stringify(workouts));
  }, [workouts]);

  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  const dayWods = useMemo(() => 
    workouts.filter(w => w.date === dateStr).sort((a, b) => a.timeSlot.localeCompare(b.timeSlot)),
    [workouts, dateStr]
  );

  const handleSave = (w: Workout) => {
    setWorkouts(prev => [...prev.filter(item => item.id !== w.id), w]);
    setEditingId(null);
    setIsCreating(false);
  };

  const deleteWod = (id: string) => {
    if (confirm("Permanently delete this WOD?")) {
      setWorkouts(prev => prev.filter(w => w.id !== id));
    }
  };

  if (editingId || isCreating) {
    const workoutToEdit = editingId 
      ? workouts.find(w => w.id === editingId)! 
      : { 
          id: Math.random().toString(36).substr(2, 9), 
          name: '', 
          date: dateStr, 
          timeSlot: '06:00', 
          warmup: [], wod1: [], wod2: [], finisher: [], cooldown: [], 
          notes: '' 
        };
    return <WorkoutEditor workout={workoutToEdit} onSave={handleSave} onCancel={() => { setEditingId(null); setIsCreating(false); }} />;
  }

  return (
    <div className="max-w-4xl mx-auto p-4 pb-32 animate-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-16 mt-8">
        <div>
          <div className="flex items-center gap-4 mb-6">
            <Icon.Logo />
            <div className="border-l border-white/20 pl-4">
              <h1 className="text-3xl font-black tracking-tighter uppercase leading-none">OTB<span className="text-[#ED117E]">COACH</span></h1>
              <p className="text-[9px] font-black text-gray-500 uppercase tracking-[0.4em] mt-1">Movement Management</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 bg-white/5 p-1 rounded-2xl border border-white/10 shadow-inner">
            <button onClick={() => setSelectedDate(subDays(selectedDate, 1))} className="p-3 hover:bg-white/10 rounded-xl transition-all"><Icon.Chevron /></button>
            <div className="px-6 text-center min-w-[160px]">
              <span className="block text-[9px] font-black uppercase text-gray-500 tracking-[0.3em] mb-1">{format(selectedDate, 'MMMM yyyy')}</span>
              <span className="block text-xl font-bold tracking-tight">{format(selectedDate, 'EEEE do')}</span>
            </div>
            <button onClick={() => setSelectedDate(addDays(selectedDate, 1))} className="p-3 hover:bg-white/10 rounded-xl transition-all rotate-180"><Icon.Chevron /></button>
          </div>
        </div>
        
        <button onClick={() => setIsCreating(true)} className="w-full md:w-auto px-10 py-5 bg-otb-pink rounded-[1.5rem] font-black uppercase text-xs tracking-[0.2em] text-white shadow-2xl shadow-[#ED117E]/40 hover:scale-[1.02] active:scale-95 transition-all">
          Program WOD
        </button>
      </div>

      {/* List */}
      <div className="space-y-16">
        {dayWods.length === 0 ? (
          <div className="py-24 text-center glass rounded-[3rem] border-dashed border-2">
            <div className="mb-6 opacity-20"><Icon.Calendar /></div>
            <p className="text-gray-500 font-bold uppercase tracking-[0.2em] text-xs">No Sessions Programmed Yet</p>
            <button onClick={() => setIsCreating(true)} className="mt-4 text-[#ED117E] text-[10px] font-black uppercase underline tracking-widest">Add your first one</button>
          </div>
        ) : (
          dayWods.map(wod => (
            <div key={wod.id} className="relative group">
              {/* Timeline dot */}
              <div className="absolute -left-3 top-8 w-1 h-12 bg-[#ED117E] rounded-full hidden md:block"></div>
              
              <div className="glass rounded-[3rem] overflow-hidden border border-white/10 hover:border-[#ED117E]/30 transition-all duration-500">
                <div className="p-8 bg-white/[0.04] flex justify-between items-center border-b border-white/5">
                  <div className="flex items-center gap-6">
                    <div className="flex flex-col items-center justify-center bg-[#ED117E] px-4 py-2 rounded-2xl shadow-xl shadow-[#ED117E]/30">
                       <Icon.Clock />
                       <span className="font-black text-sm mt-1">{wod.timeSlot}</span>
                    </div>
                    <h3 className="text-2xl font-black uppercase italic tracking-tighter text-white">{wod.name || 'DAILY WOD'}</h3>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingId(wod.id)} className="p-4 hover:bg-white/10 rounded-2xl text-gray-400 hover:text-white transition-all"><Icon.Plus /></button>
                    <button onClick={() => deleteWod(wod.id)} className="p-4 hover:bg-red-500/20 rounded-2xl text-gray-500 hover:text-red-500 transition-all"><Icon.Trash /></button>
                  </div>
                </div>
                
                <div className="p-10 space-y-10">
                  {(['warmup', 'wod1', 'wod2', 'finisher', 'cooldown'] as const).map(sec => wod[sec].length > 0 && (
                    <div key={sec}>
                      <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-[#ED117E] mb-6 flex items-center gap-4">
                        {sec.replace('warmup', 'Ignite').replace('wod', 'Phase ').replace('cooldown', 'Restore').replace('finisher', 'Finish')}
                        <div className="h-px flex-grow bg-white/5"></div>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {wod[sec].map(ex => (
                          <div key={ex.id} className={`p-6 rounded-[2rem] bg-white/[0.03] border transition-all ${ex.isSuperset ? 'border-[#ED117E]/30 bg-[#ED117E]/5' : 'border-white/5'}`}>
                            <div className="flex justify-between items-start">
                              <span className="font-black text-lg text-white leading-tight uppercase tracking-tight">{ex.name}</span>
                              {ex.videoUrl && (
                                <span className="flex h-2 w-2 rounded-full bg-[#ED117E] shadow-[0_0_10px_#ED117E] animate-pulse"></span>
                              )}
                            </div>
                            <div className="text-[10px] text-gray-500 mt-3 uppercase font-black tracking-widest flex gap-3 flex-wrap">
                              {ex.reps && <span className="bg-white/5 px-2 py-1 rounded-md">{ex.reps} reps</span>} 
                              {ex.time && <span className="bg-white/5 px-2 py-1 rounded-md">{ex.time}</span>}
                              {ex.isSuperset && <span className="text-[#ED117E] font-black italic">SUPERSET</span>}
                            </div>
                            {ex.videoUrl && (
                               <button 
                                 onClick={() => {
                                   const win = window.open("", "_blank");
                                   win?.document.write(`<video src="${ex.videoUrl}" autoplay controls style="width:100%;height:100vh;background:black"></video>`);
                                 }} 
                                 className="mt-4 text-[9px] font-black uppercase text-[#ED117E] tracking-widest hover:underline"
                               >
                                 Play Demo Video
                               </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  
                  {wod.notes && (
                    <div className="mt-10 pt-10 border-t border-white/5">
                      <h5 className="text-[9px] font-black uppercase text-gray-500 tracking-[0.2em] mb-3">Tactical Intent:</h5>
                      <p className="text-base text-gray-400 italic leading-relaxed font-medium">"{wod.notes}"</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const App = () => {
  return (
    <div className="min-h-screen pb-12">
      <Dashboard />
    </div>
  );
};

// --- RENDER ---
const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<App />);
}
