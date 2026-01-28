
import React from 'react';
import { Task } from '../types';
import { CANDY_ICONS, CANDY_COLORS } from '../constants';

interface TaskItemProps {
  task: Task;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onComplete, onDelete }) => {
  return (
    <div className={`flex items-center gap-4 p-4 rounded-2xl bg-white shadow-sm border-2 transition-all ${task.completed ? 'opacity-60 border-gray-100' : 'border-pink-100 hover:border-pink-300'}`}>
      <button
        onClick={() => !task.completed && onComplete(task.id)}
        className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${task.completed ? 'bg-green-500 text-white' : 'bg-pink-50 text-pink-300 hover:bg-pink-100'}`}
      >
        {task.completed ? '✓' : ''}
      </button>
      
      <div className="flex-1">
        <h3 className={`font-semibold text-lg ${task.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
          {task.title}
        </h3>
        <div className="flex items-center gap-2 mt-1">
          <div className={`${CANDY_COLORS[task.candyType]} w-6 h-6 rounded-md flex items-center justify-center scale-75`}>
            {CANDY_ICONS[task.candyType]}
          </div>
          <span className="text-sm font-bold text-gray-500">Worth {task.reward}!</span>
        </div>
      </div>

      <button
        onClick={() => onDelete(task.id)}
        className="p-2 text-gray-300 hover:text-red-400 transition-colors"
      >
        ✕
      </button>
    </div>
  );
};
