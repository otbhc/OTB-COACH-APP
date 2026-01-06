
import React, { useMemo, useState } from 'react';
import { Workout } from '../types';
import { format } from 'date-fns';
import { ICONS, OTB_PINK } from '../constants';
import WorkoutViewer from './WorkoutViewer';

interface DashboardProps {
  workouts: Workout[];
  selectedDate: Date;
  onEdit: (workout: Workout) => void;
  onClone: (workout: Workout) => void;
  onSaveToLibrary: (workout: Workout) => void;
  onDelete: (id: string) => void;
  onAddSlot: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ workouts, selectedDate, onEdit, onClone, onSaveToLibrary, onDelete, onAddSlot }) => {
  const [showLaunchGuide, setShowLaunchGuide] = useState(false);
  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  
  const daySessions = useMemo(() => {
    return workouts
      .filter(w => w.date === dateStr)
      .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));
  }, [workouts, dateStr]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10">
        <div>
          <h2 className="text-5xl font-black italic tracking-tighter text-white uppercase leading-none">The Schedule</h2>
          <div className="flex items-center gap-3 mt-2">
            <p className="text-gray-500 font-bold uppercase tracking-[0.2em] text-[10px]">
              Viewing {daySessions.length} sessions for {format(selectedDate, 'EEEE, MMM do')}
            </p>
            <button 
              onClick={() => setShowLaunchGuide(true)}
              className="text-[9px] font-black text-[#ED117E] border border-[#ED117E]/30 px-2 py-0.5 rounded-md hover:bg-[#ED117E]/10 transition-colors uppercase tracking-widest"
            >
              How to launch?
            </button>
          </div>
        </div>
        <button 
          onClick={onAddSlot}
          className="w-full md:w-auto otb-gradient px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest text-white shadow-xl shadow-[#ED117E]/40 active:scale-95 transition-all"
        >
          Schedule from Library
        </button>
      </div>

      {showLaunchGuide && (
        <div className="fixed inset-0 z-[150] bg-black/95 flex items-center justify-center p-6 backdrop-blur-xl">
          <div className="bg-[#0a0a0a] border border-white/10 p-8 rounded-[2.5rem] w-full max-w-lg shadow-2xl relative">
            <button onClick={() => setShowLaunchGuide(false)} className="absolute top-6 right-6 text-gray-500 hover:text-white">✕</button>
            <h3 className="text-3xl font-black italic uppercase text-white mb-6">Launch Protocol</h3>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-[#ED117E] flex-shrink-0 flex items-center justify-center font-black text-xs text-white">1</div>
                <p className="text-sm text-gray-400"><strong className="text-white uppercase block mb-1">Upload Folder</strong> Drag your project folder to <span className="text-[#ED117E]">Netlify Drop</span> to get a live web link.</p>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-[#ED117E] flex-shrink-0 flex items-center justify-center font-black text-xs text-white">2</div>
                <p className="text-sm text-gray-400"><strong className="text-white uppercase block mb-1">Install App</strong> Open the link on iPhone/Android and select <span className="text-white">"Add to Home Screen"</span>.</p>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-[#ED117E] flex-shrink-0 flex items-center justify-center font-black text-xs text-white">3</div>
                <p className="text-sm text-gray-400"><strong className="text-white uppercase block mb-1">Sync WODs</strong> Build the week's workouts, hit <span className="text-white">"Export"</span> in the Library, and send the file to your coaches' WhatsApp.</p>
              </div>
            </div>
            <button 
              onClick={() => setShowLaunchGuide(false)}
              className="w-full mt-8 py-4 bg-white/5 border border-white/10 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] text-white hover:bg-white/10"
            >
              Got it, Coach
            </button>
          </div>
        </div>
      )}

      {daySessions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white/[0.02] rounded-[2rem] border-2 border-dashed border-white/10">
          <div className="p-6 bg-white/5 rounded-full mb-6">
            <ICONS.Calendar />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Empty Schedule</h2>
          <p className="text-gray-500 mb-8 text-center max-w-xs">Nothing programmed for {format(selectedDate, 'EEEE')} yet.</p>
          <button 
            onClick={onAddSlot}
            className="px-8 py-3 bg-[#ED117E] rounded-2xl font-black uppercase text-xs tracking-widest text-white hover:scale-105 transition-all"
          >
            Assign a WOD
          </button>
        </div>
      ) : (
        <div className="space-y-16">
          {daySessions.map(session => (
            <div key={session.id} className="relative group">
              {/* Vertical timeline connector */}
              <div className="absolute -left-4 top-0 bottom-0 w-px bg-white/10 hidden md:block group-last:bg-transparent"></div>
              
              <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-[#ED117E] text-white px-5 py-2 rounded-2xl font-black text-xl shadow-xl shadow-[#ED117E]/30 relative z-10">
                    {session.timeSlot}
                  </div>
                  <h3 className="text-2xl font-black italic text-white uppercase tracking-tighter truncate max-w-[200px] md:max-w-md">
                    {session.name}
                  </h3>
                </div>
                
                <div className="h-px flex-grow bg-white/5 hidden md:block"></div>
                
                <div className="flex items-center gap-1 bg-white/5 p-1.5 rounded-2xl border border-white/5">
                  <button 
                    onClick={() => onEdit(session)} 
                    className="p-3 text-gray-500 hover:text-white transition-all hover:bg-white/5 rounded-xl flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"
                    title="Edit Session"
                  >
                    <ICONS.Edit /> <span className="hidden sm:inline">Edit</span>
                  </button>
                  <button 
                    onClick={() => onClone(session)} 
                    className="p-3 text-gray-500 hover:text-[#ED117E] transition-all hover:bg-[#ED117E]/5 rounded-xl flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"
                    title="Duplicate to this day"
                  >
                    <ICONS.Copy /> <span className="hidden sm:inline">Clone</span>
                  </button>
                  <button 
                    onClick={() => onSaveToLibrary(session)} 
                    className="p-3 text-gray-500 hover:text-blue-400 transition-all hover:bg-blue-400/5 rounded-xl flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"
                    title="Save to Blueprint Library"
                  >
                    <ICONS.Plus /> <span className="hidden sm:inline">Save as Template</span>
                  </button>
                  <button 
                    onClick={() => onDelete(session.id)} 
                    className="p-3 text-gray-500 hover:text-red-500 transition-all hover:bg-red-500/5 rounded-xl"
                    title="Remove from Schedule"
                  >
                    <ICONS.Trash />
                  </button>
                </div>
              </div>
              
              <div className="bg-white/[0.03] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl backdrop-blur-sm group-hover:bg-white/[0.05] transition-all">
                <WorkoutViewer workout={session} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
