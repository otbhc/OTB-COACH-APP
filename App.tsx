
import React, { useState, useEffect } from 'react';
import { Workout, AppState, WorkoutTemplate, LibraryExercise } from './types';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Library from './components/Library';
import ExerciseLibrary from './components/ExerciseLibrary';
import WorkoutEditor from './components/WorkoutEditor';
import { format } from 'date-fns';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const savedWorkouts = localStorage.getItem('otb_workouts');
    const savedTemplates = localStorage.getItem('otb_templates');
    const savedExLibrary = localStorage.getItem('otb_exercises');
    return {
      workouts: savedWorkouts ? JSON.parse(savedWorkouts) : [],
      templates: savedTemplates ? JSON.parse(savedTemplates) : [],
      exerciseLibrary: savedExLibrary ? JSON.parse(savedExLibrary) : [],
      selectedDate: new Date(),
      viewMode: 'dashboard',
    };
  });

  const [editingTemplate, setEditingTemplate] = useState<WorkoutTemplate | null>(null);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);

  useEffect(() => {
    localStorage.setItem('otb_workouts', JSON.stringify(state.workouts));
  }, [state.workouts]);

  useEffect(() => {
    localStorage.setItem('otb_templates', JSON.stringify(state.templates));
  }, [state.templates]);

  useEffect(() => {
    localStorage.setItem('otb_exercises', JSON.stringify(state.exerciseLibrary));
  }, [state.exerciseLibrary]);

  const setView = (mode: AppState['viewMode']) => {
    setState(prev => ({ ...prev, viewMode: mode }));
    if (mode !== 'editor') {
      setEditingTemplate(null);
      setEditingWorkout(null);
    }
  };

  return (
    <div className="min-h-screen pb-24 dark-bg">
      <Header 
        viewMode={state.viewMode} 
        onSetView={setView} 
        onDateChange={(d) => setState(prev => ({ ...prev, selectedDate: d }))} 
        selectedDate={state.selectedDate} 
      />
      
      <main className="max-w-4xl mx-auto px-4 mt-8">
        {state.viewMode === 'dashboard' && (
          <Dashboard 
            workouts={state.workouts}
            selectedDate={state.selectedDate}
            onEdit={(w) => { setEditingWorkout(w); setView('editor'); }}
            onClone={(w) => {
               const newW = { ...JSON.parse(JSON.stringify(w)), id: Math.random().toString(36).substr(2, 9) };
               setState(p => ({ ...p, workouts: [...p.workouts, newW] }));
            }}
            onSaveToLibrary={(w) => {
               const t = { ...w, id: Math.random().toString(36).substr(2, 9) };
               setState(p => ({ ...p, templates: [...p.templates, t] }));
               alert('Saved to Library!');
            }}
            onDelete={(id) => setState(prev => ({ ...prev, workouts: prev.workouts.filter(w => w.id !== id) }))}
            onAddSlot={() => setView('library')}
          />
        )}

        {state.viewMode === 'library' && (
          <Library 
            templates={state.templates}
            onSelectTemplate={(t) => {
              const newW: Workout = { 
                ...t, 
                id: Math.random().toString(36).substr(2, 9), 
                date: format(state.selectedDate, 'yyyy-MM-dd'),
                timeSlot: '06:00',
                month: format(state.selectedDate, 'MMMM'),
                week: 1,
                day: format(state.selectedDate, 'EEEE')
              };
              setEditingWorkout(newW);
              setView('editor');
            }}
            onEditTemplate={(t) => { setEditingTemplate(t); setView('editor'); }}
            onDeleteTemplate={(id) => setState(prev => ({ ...prev, templates: prev.templates.filter(t => t.id !== id) }))}
            onCreateTemplate={() => setView('editor')}
            onExport={() => {}}
            onImport={() => {}}
          />
        )}

        {state.viewMode === 'exercises' && (
          <ExerciseLibrary 
            exercises={state.exerciseLibrary}
            onSaveExercise={(ex) => setState(p => ({ ...p, exerciseLibrary: [...p.exerciseLibrary.filter(item => item.id !== ex.id), ex] }))}
            onDeleteExercise={(id) => setState(p => ({ ...p, exerciseLibrary: p.exerciseLibrary.filter(ex => ex.id !== id) }))}
          />
        )}

        {state.viewMode === 'editor' && (
          <WorkoutEditor 
            initialWorkout={editingWorkout || undefined}
            initialTemplate={editingTemplate || undefined}
            exerciseLibrary={state.exerciseLibrary}
            selectedDate={state.selectedDate}
            onSaveWorkout={(w) => {
               setState(p => ({ ...p, workouts: [...p.workouts.filter(item => item.id !== w.id), w], viewMode: 'dashboard' }));
            }}
            onSaveTemplate={(t) => {
               setState(p => ({ ...p, templates: [...p.templates.filter(item => item.id !== t.id), t], viewMode: 'library' }));
            }}
            onCancel={() => setView('dashboard')}
          />
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 glass border-t border-white/10 px-6 py-4 flex justify-between items-center z-[100] lg:hidden">
        {[
          { id: 'dashboard', label: 'Schedule', icon: '📅' },
          { id: 'library', label: 'Library', icon: '📚' },
          { id: 'exercises', label: 'Lab', icon: '🦁' },
        ].map((item) => (
          <button key={item.id} onClick={() => setView(item.id as any)} className="flex flex-col items-center gap-1">
            <span className="text-xl">{item.icon}</span>
            <span className={`text-[9px] font-black uppercase tracking-widest ${state.viewMode === item.id ? 'text-[#ED117E]' : 'text-gray-500'}`}>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
