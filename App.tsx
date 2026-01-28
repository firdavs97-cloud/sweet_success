
import React, { useState, useEffect } from 'react';
import { Task, UserStats, CandyType, ParentReward, WonPrize, AppSettings } from './types';
import { CandyJar } from './components/CandyJar';
import { TaskItem } from './components/TaskItem';
import { ParentDashboard } from './components/ParentDashboard';
import { getMotivationalMessage } from './services/geminiService';

const JAR_THRESHOLD = 100;

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [pantry, setPantry] = useState<ParentReward[]>([]);
  const [stats, setStats] = useState<UserStats>({
    points: 0,
    totalRedeemed: 0,
    tasksCompleted: 0,
    multiplierWins: 0,
    jarFillCount: 0,
    history: [],
    childAge: 5
  });
  
  const [settings, setSettings] = useState<AppSettings>({
    parentPin: '1234'
  });

  const [isParentMode, setIsParentMode] = useState(false);
  const [showPinEntry, setShowPinEntry] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [aiMessage, setAiMessage] = useState<string>("Hi! I'm Glaze. Ready for some missions? 🍭");
  const [showWinMessage, setShowWinMessage] = useState<string | null>(null);

  // Persistence
  useEffect(() => {
    const savedData = localStorage.getItem('sweet_success_data_v6');
    if (savedData) {
      const data = JSON.parse(savedData);
      setTasks(data.tasks || []);
      setStats(data.stats || { 
        points: 0, 
        totalRedeemed: 0, 
        tasksCompleted: 0, 
        multiplierWins: 0, 
        jarFillCount: 0, 
        history: [],
        childAge: 5
      });
      setPantry(data.pantry || []);
      if (data.settings) setSettings(data.settings);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('sweet_success_data_v6', JSON.stringify({ tasks, stats, pantry, settings }));
  }, [tasks, stats, pantry, settings]);

  const addTask = (title: string, reward?: number) => {
    if (!title.trim()) return;
    const candyTypes = Object.values(CandyType);
    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      reward: reward || Math.floor(Math.random() * 10) + 10,
      completed: false,
      candyType: candyTypes[Math.floor(Math.random() * candyTypes.length)]
    };
    setTasks(prev => [newTask, ...prev]);
    setNewTaskTitle('');
  };

  const completeTask = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task || task.completed) return;

    setStats(prev => ({
      ...prev,
      points: prev.points + task.reward,
      tasksCompleted: prev.tasksCompleted + 1
    }));

    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: true } : t));
    
    const praise = await getMotivationalMessage(task.title);
    setAiMessage(praise);
  };

  const handleRedeem = () => {
    if (stats.points < JAR_THRESHOLD) return;

    const newFillCount = stats.jarFillCount + 1;
    const duePrizes = pantry.filter(p => p.requiredFills === newFillCount);
    
    let prizeName = "A HUGE SMILE! 😊";
    let wonId: string = crypto.randomUUID();

    if (duePrizes.length > 0) {
      const selected = duePrizes[0];
      prizeName = selected.name;
      wonId = selected.id;
      setPantry(prev => prev.filter(p => p.id !== selected.id));
    }

    const newWin: WonPrize = {
      id: wonId,
      name: prizeName,
      wonAt: Date.now(),
      fillNumber: newFillCount
    };

    setShowWinMessage(prizeName);
    setStats(prev => ({
      ...prev,
      points: Math.max(0, prev.points - JAR_THRESHOLD),
      jarFillCount: newFillCount,
      totalRedeemed: prev.totalRedeemed + 1,
      history: [newWin, ...prev.history]
    }));
    
    setAiMessage(`CONGRATS! Fill #${newFillCount} complete! 🎊`);
  };

  const addPantryItem = (name: string, requiredFills: number) => {
    const newItem: ParentReward = { 
      id: crypto.randomUUID(), 
      name, 
      addedAt: Date.now(),
      requiredFills
    };
    setPantry([...pantry, newItem]);
  };

  const removePantryItem = (id: string) => {
    setPantry(prev => prev.filter(p => p.id !== id));
  };

  const clearHistory = () => {
    setStats(prev => ({ ...prev, history: [] }));
  };

  const updateSettings = (age: number, pin: string) => {
    setStats(prev => ({ ...prev, childAge: age }));
    setSettings({ parentPin: pin });
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === settings.parentPin) {
      setIsParentMode(true);
      setShowPinEntry(false);
      setPinInput('');
      setPinError(false);
    } else {
      setPinError(true);
      setPinInput('');
      setTimeout(() => setPinError(false), 1000);
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isParentMode ? 'bg-slate-950' : 'bg-[#fff5f8]'}`}>
      <div className="max-w-md mx-auto flex flex-col pt-8 px-4 pb-32">
        
        {/* Header */}
        <header className="flex justify-between items-center mb-6">
          <div className="text-left">
            <h1 className="font-kids text-3xl text-pink-600 drop-shadow-sm">SweetSuccess</h1>
            <div className="flex gap-2">
              <p className="text-[10px] uppercase font-bold text-pink-400 tracking-tighter">
                {stats.jarFillCount} Fills
              </p>
              <span className="text-[10px] text-pink-200">•</span>
              <p className="text-[10px] uppercase font-bold text-pink-400 tracking-tighter">
                {stats.history.length} Collected
              </p>
            </div>
          </div>
          <button 
            onClick={() => setShowPinEntry(true)}
            className="bg-white border-2 border-pink-100 p-3 rounded-2xl shadow-sm hover:bg-pink-50 transition-colors"
          >
            <span className="text-xl">🔐</span>
          </button>
        </header>

        {/* The Main Jar Interaction */}
        <div 
          className={`cursor-pointer transform transition-transform ${stats.points >= JAR_THRESHOLD ? 'hover:scale-105 active:scale-95' : ''}`}
          onClick={handleRedeem}
        >
          <CandyJar points={stats.points} threshold={JAR_THRESHOLD} />
        </div>

        {/* AI Buddy */}
        <div className="bg-white/80 backdrop-blur-sm border-2 border-pink-100 p-4 rounded-3xl mb-8 relative shadow-lg">
          <div className="absolute -top-3 left-6 w-6 h-6 bg-white border-t-2 border-l-2 border-pink-100 rotate-45" />
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-pink-300 to-purple-400 rounded-full flex items-center justify-center text-2xl shadow-inner">
              ✨
            </div>
            <div className="flex-1">
              <p className="text-gray-700 font-medium italic text-xs leading-relaxed">{aiMessage}</p>
            </div>
          </div>
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-3xl p-4 shadow-md border-2 border-pink-50 mb-8">
          <div className="flex gap-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTask(newTaskTitle)}
              placeholder="Your mission..."
              className="flex-1 bg-pink-50/50 rounded-2xl px-4 py-3 outline-none focus:ring-2 ring-pink-300 text-lg placeholder:text-pink-200"
            />
            <button
              onClick={() => addTask(newTaskTitle)}
              className="bg-pink-500 text-white w-12 h-12 rounded-2xl flex items-center justify-center text-2xl hover:bg-pink-600 transition-colors shadow-lg"
            >
              +
            </button>
          </div>
        </div>

        {/* Tasks */}
        <div className="flex-1 space-y-3 pb-8">
          {tasks.filter(t => !t.completed).length === 0 ? (
            <div className="text-center py-12 text-pink-200 font-kids text-xl animate-pulse">
              No tasks left! <br/> Ask your parents for new missions! 🏠
            </div>
          ) : (
            tasks.map(task => !task.completed && (
              <TaskItem
                key={task.id}
                task={task}
                onComplete={completeTask}
                onDelete={(id) => setTasks(prev => prev.filter(t => t.id !== id))}
              />
            ))
          )}
        </div>

        {/* PIN Entry Modal */}
        {showPinEntry && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-md">
            <div className={`bg-white rounded-[40px] p-10 text-center shadow-2xl w-full max-w-xs transition-transform ${pinError ? 'animate-bounce' : ''}`}>
              <h2 className="text-slate-800 font-bold text-xl mb-2">Parent Access</h2>
              <p className="text-slate-400 text-xs mb-6 uppercase tracking-widest">Enter Parent PIN</p>
              <form onSubmit={handlePinSubmit}>
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="••••"
                  maxLength={4}
                  autoFocus
                  className={`w-full bg-slate-100 rounded-2xl px-4 py-4 text-center text-3xl tracking-widest outline-none border-2 ${pinError ? 'border-red-400' : 'border-transparent focus:border-pink-300'}`}
                />
                <div className="mt-8 flex flex-col gap-2">
                  <button 
                    type="submit"
                    className="w-full bg-slate-800 text-white font-bold py-4 rounded-2xl"
                  >
                    UNLOCK
                  </button>
                  <button 
                    type="button"
                    onClick={() => setShowPinEntry(false)}
                    className="w-full text-slate-400 text-sm py-2"
                  >
                    CANCEL
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {isParentMode && (
          <ParentDashboard 
            pantry={pantry} 
            history={stats.history}
            currentAge={stats.childAge}
            currentPin={settings.parentPin}
            activeTasks={tasks.map(t => t.title)}
            onAddReward={addPantryItem} 
            onRemoveReward={removePantryItem} 
            onClearHistory={clearHistory}
            onUpdateSettings={updateSettings}
            onAddTask={addTask}
            onClose={() => setIsParentMode(false)}
          />
        )}

        {showWinMessage && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-pink-500/90 backdrop-blur-xl animate-in fade-in zoom-in duration-300">
            <div className="bg-white rounded-[40px] p-10 text-center shadow-2xl border-8 border-yellow-300 max-w-sm w-full">
              <p className="text-pink-500 font-kids text-xl mb-2">JAR #{stats.jarFillCount} COMPLETE!</p>
              <h2 className="font-kids text-4xl text-purple-600 mb-4 uppercase">YOU WON!</h2>
              <div className="text-7xl mb-6">🎁</div>
              <h3 className="text-3xl font-kids text-pink-600 mb-8 leading-tight">{showWinMessage}</h3>
              <button 
                onClick={() => setShowWinMessage(null)}
                className="bg-pink-500 text-white font-kids text-xl px-12 py-4 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all"
              >
                YAY!
              </button>
            </div>
          </div>
        )}

        {/* Progress Footer */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#ffe4f0] to-transparent pointer-events-none z-50">
          <div className="max-w-md mx-auto pointer-events-auto bg-white/90 backdrop-blur rounded-full shadow-2xl p-2 flex justify-between items-center border border-pink-100">
             <div className="flex gap-2 ml-4 items-center">
               <span className="text-pink-500 font-kids text-lg">#{stats.jarFillCount + 1}</span>
               <div className="h-4 w-[1px] bg-pink-100" />
               <div className="flex flex-col">
                  {pantry.length > 0 ? (
                    <span className="text-pink-400 font-bold text-[8px] uppercase tracking-tighter">
                      Goal: Fill #{Math.min(...pantry.map(p => p.requiredFills))}
                    </span>
                  ) : (
                    <span className="text-gray-300 font-bold text-[8px] uppercase">
                      Jar Mode: Smile
                    </span>
                  )}
               </div>
             </div>
             <div className="bg-gradient-to-r from-pink-500 to-purple-500 text-white font-kids px-6 py-3 rounded-full shadow-lg">
               {stats.points} / {JAR_THRESHOLD} PTS
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
