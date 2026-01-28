
import React, { useState } from 'react';
import { ParentReward, WonPrize } from '../types';
import { suggestTasks } from '../services/geminiService';

interface ParentDashboardProps {
  pantry: ParentReward[];
  history: WonPrize[];
  currentAge: number;
  currentPin: string;
  activeTasks: string[];
  onAddReward: (name: string, fills: number) => void;
  onRemoveReward: (id: string) => void;
  onClearHistory: () => void;
  onUpdateSettings: (age: number, pin: string) => void;
  onAddTask: (title: string, reward: number) => void;
  onClose: () => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({ 
  pantry, 
  history, 
  currentAge,
  currentPin,
  activeTasks,
  onAddReward, 
  onRemoveReward, 
  onClearHistory,
  onUpdateSettings,
  onAddTask,
  onClose 
}) => {
  const [itemName, setItemName] = useState('');
  const [fills, setFills] = useState<number>(1);
  const [confirmClear, setConfirmClear] = useState(false);
  const [tempAge, setTempAge] = useState(currentAge);
  const [tempPin, setTempPin] = useState(currentPin);
  const [showSettings, setShowSettings] = useState(false);
  
  // AI Suggestions state
  const [suggestions, setSuggestions] = useState<{task: string, reward: number}[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  const handleSubmitReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (itemName.trim()) {
      onAddReward(itemName.trim(), fills);
      setItemName('');
      setFills(1);
    }
  };

  const handleUpdateSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(tempAge, tempPin);
    setShowSettings(false);
  };

  const handleGenerateMissions = async () => {
    setIsLoadingSuggestions(true);
    try {
      const result = await suggestTasks(activeTasks, currentAge);
      setSuggestions(result);
    } catch (error) {
      console.error("Failed to fetch suggestions", error);
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  const handleApproveTask = (task: {task: string, reward: number}) => {
    onAddTask(task.task, task.reward);
    setSuggestions(prev => prev.filter(s => s.task !== task.task));
  };

  return (
    <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-md z-[100] p-6 overflow-y-auto">
      <div className="max-w-md mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div className="flex flex-col">
            <h2 className="text-white font-kids text-3xl">Parent's Control 🔐</h2>
            <p className="text-slate-400 text-xs font-bold uppercase mt-1">Age: {currentAge} • PIN: ****</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowSettings(!showSettings)} 
              className={`p-2 rounded-xl transition-colors ${showSettings ? 'bg-blue-500 text-white' : 'bg-white/10 text-slate-300 hover:text-white'}`}
            >
              ⚙️
            </button>
            <button onClick={onClose} className="bg-white/10 p-2 rounded-full text-slate-400 hover:text-white">✕</button>
          </div>
        </div>

        {showSettings ? (
          <section className="bg-white/10 rounded-3xl p-6 mb-8 border border-white/10 shadow-2xl animate-in slide-in-from-right duration-300">
            <h3 className="text-blue-300 font-bold mb-4 uppercase tracking-wider text-xs">Security & Child Settings</h3>
            <form onSubmit={handleUpdateSettings} className="space-y-6">
              <div className="flex flex-col gap-2">
                <label className="text-slate-400 text-[10px] font-bold uppercase">Child's Age (for AI missions)</label>
                <input
                  type="number"
                  min="2"
                  max="18"
                  value={tempAge}
                  onChange={(e) => setTempAge(parseInt(e.target.value) || 5)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white outline-none focus:ring-2 ring-blue-500"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-slate-400 text-[10px] font-bold uppercase">Parent Mode PIN</label>
                <input
                  type="text"
                  maxLength={4}
                  value={tempPin}
                  onChange={(e) => setTempPin(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white outline-none focus:ring-2 ring-blue-500 tracking-widest text-center text-xl font-bold"
                />
              </div>
              <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg">
                SAVE SETTINGS
              </button>
            </form>
          </section>
        ) : (
          <>
            {/* AI Mission Generator Section */}
            <section className="bg-white/5 rounded-3xl p-6 mb-8 border border-white/5 shadow-xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-purple-300 font-bold uppercase tracking-wider text-xs">AI Mission Generator 🪄</h3>
                <button 
                  onClick={handleGenerateMissions}
                  disabled={isLoadingSuggestions}
                  className="text-[10px] font-bold bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full border border-purple-500/30 hover:bg-purple-500/40 disabled:opacity-50"
                >
                  {isLoadingSuggestions ? 'Generating...' : 'RE-GENERATE'}
                </button>
              </div>

              {suggestions.length === 0 && !isLoadingSuggestions && (
                <div className="text-center py-6 border-2 border-dashed border-white/5 rounded-3xl">
                   <button 
                    onClick={handleGenerateMissions}
                    className="text-purple-400 font-bold text-sm hover:underline"
                   >
                     Click to generate age-specific tasks
                   </button>
                </div>
              )}

              {isLoadingSuggestions && (
                <div className="flex justify-center py-12">
                   <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                {suggestions.map((s, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-white/5 p-3 rounded-2xl border border-white/5 animate-in fade-in duration-300">
                    <div className="flex flex-col">
                      <span className="text-white text-sm font-medium">{s.task}</span>
                      <span className="text-purple-400 text-[9px] font-bold">Reward: {s.reward} pts</span>
                    </div>
                    <button 
                      onClick={() => handleApproveTask(s)}
                      className="bg-purple-600 text-white text-[10px] font-bold px-3 py-2 rounded-xl hover:bg-purple-500 active:scale-95 transition-all"
                    >
                      APPROVE
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Add Reward Section */}
            <section className="bg-white/10 rounded-3xl p-6 mb-8 border border-white/10 shadow-2xl">
              <h3 className="text-pink-300 font-bold mb-4 uppercase tracking-wider text-xs">Plan a Future Treat</h3>
              <form onSubmit={handleSubmitReward} className="space-y-4">
                <div className="flex flex-col gap-2">
                  <label className="text-slate-400 text-[10px] font-bold uppercase">Prize Name</label>
                  <input
                    type="text"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder="e.g. iPad, Extra Dessert..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white outline-none focus:ring-2 ring-pink-500"
                  />
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className="text-slate-400 text-[10px] font-bold uppercase">Unlock at Jar Fill Count:</label>
                  <div className="flex items-center gap-4">
                    <input
                      type="number"
                      min="1"
                      value={fills}
                      onChange={(e) => setFills(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-24 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white font-bold outline-none focus:ring-2 ring-pink-500 text-center"
                    />
                    <span className="text-slate-500 text-sm italic">fills</span>
                  </div>
                </div>

                <button className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 rounded-2xl font-bold hover:scale-[1.02] active:scale-95 transition-all shadow-lg">
                  ADD TO PANTRY
                </button>
              </form>
            </section>

            {/* Upcoming Rewards */}
            <section className="mb-8">
              <h3 className="text-pink-300 font-bold mb-4 uppercase tracking-wider text-xs flex justify-between">
                Upcoming Rewards <span>{pantry.length} items</span>
              </h3>
              <div className="space-y-2">
                {pantry.length === 0 ? (
                  <div className="text-slate-600 text-center py-6 border-2 border-dashed border-white/5 rounded-3xl text-sm italic">
                    No custom rewards set.
                  </div>
                ) : (
                  pantry.sort((a, b) => a.requiredFills - b.requiredFills).map(item => (
                    <div key={item.id} className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5">
                      <div className="flex flex-col">
                        <span className="text-white font-medium">{item.name}</span>
                        <span className="text-pink-400 text-[10px] font-bold uppercase">Fill #{item.requiredFills}</span>
                      </div>
                      <button onClick={() => onRemoveReward(item.id)} className="text-slate-600 hover:text-red-400 p-2">
                        Remove
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* History Section */}
            <section className="pb-24">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-blue-300 font-bold uppercase tracking-wider text-xs">Collection 🏆</h3>
                {history.length > 0 && (
                  <button onClick={() => setConfirmClear(true)} className="text-red-400 text-[10px] font-bold uppercase hover:text-red-300">
                    Clear History
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {history.length === 0 ? (
                  <div className="text-slate-600 text-center py-6 border-2 border-dashed border-white/5 rounded-3xl text-sm italic">
                    Nothing won yet!
                  </div>
                ) : (
                  history.map(win => (
                    <div key={win.id} className="flex justify-between items-center bg-blue-500/5 p-4 rounded-2xl border border-blue-500/10">
                      <div className="flex flex-col text-left">
                        <span className="text-slate-200 font-medium">{win.name}</span>
                        <span className="text-slate-500 text-[10px] font-bold">Won on Fill #{win.fillNumber}</span>
                      </div>
                      <span className="text-xl">✨</span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}

        {/* Clear History Confirmation Modal */}
        {confirmClear && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
            <div className="bg-slate-800 rounded-3xl p-8 max-w-sm w-full text-center border border-white/10">
              <h4 className="text-white font-bold text-xl mb-2 text-left">Clear history?</h4>
              <p className="text-slate-400 text-sm mb-6 text-left">This will delete all records of prizes already earned by your child.</p>
              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => { onClearHistory(); setConfirmClear(false); }}
                  className="bg-red-500 text-white font-bold py-3 rounded-2xl hover:bg-red-600"
                >
                  YES, DELETE COLLECTION
                </button>
                <button 
                  onClick={() => setConfirmClear(false)}
                  className="text-slate-400 font-bold py-3"
                >
                  CANCEL
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="fixed bottom-6 left-0 right-0 text-center px-6">
           <button 
            onClick={onClose}
            className="w-full max-w-md mx-auto bg-slate-800 text-slate-400 py-3 rounded-2xl font-bold hover:text-white transition-all border border-white/5"
          >
            Back to Kid Mode
          </button>
        </div>
      </div>
    </div>
  );
};
