
import React from 'react';

interface CandyJarProps {
  points: number;
  threshold: number;
}

export const CandyJar: React.FC<CandyJarProps> = ({ points, threshold }) => {
  const fillPercentage = Math.min((points / threshold) * 100, 100);
  const candyCount = Math.floor(points / 2); // Visual representation

  return (
    <div className="relative w-48 h-64 mx-auto mb-12">
      {/* Fill Level Indicator Background */}
      <div className="absolute -left-12 bottom-0 h-full w-2 flex flex-col justify-end bg-pink-100 rounded-full overflow-hidden border border-pink-200">
        <div 
          className="bg-gradient-to-t from-pink-500 to-yellow-400 w-full transition-all duration-1000 ease-out"
          style={{ height: `${fillPercentage}%` }}
        />
      </div>
      <div className="absolute -left-16 bottom-0 text-[10px] font-bold text-pink-400 uppercase vertical-text">
        Jar Fill
      </div>

      {/* Jar Body */}
      <div className={`absolute inset-0 border-4 ${points >= threshold ? 'border-yellow-400 animate-pulse' : 'border-pink-200'} bg-white/40 rounded-b-[40px] rounded-t-lg overflow-hidden flex flex-wrap-reverse content-start justify-center gap-1 p-2 shadow-inner transition-colors duration-500`}>
        {Array.from({ length: candyCount }).map((_, i) => (
          <div
            key={i}
            className="w-4 h-4 rounded-full shadow-sm animate-bounce"
            style={{
              backgroundColor: ['#f472b6', '#fb923c', '#fbbf24', '#4ade80', '#60a5fa'][i % 5],
              animationDelay: `${i * 0.05}s`,
              animationDuration: '3s'
            }}
          />
        ))}
        
        {points >= threshold && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/20 backdrop-blur-[1px]">
             <span className="text-4xl animate-bounce">🎁</span>
          </div>
        )}
      </div>

      {/* Jar Lid */}
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-32 h-6 bg-pink-300 rounded-full shadow-md z-10" />
      
      {/* Count Label */}
      <div className={`absolute -bottom-6 left-1/2 -translate-x-1/2 ${points >= threshold ? 'bg-yellow-500 scale-110' : 'bg-pink-500'} text-white font-kids px-6 py-2 rounded-full shadow-lg whitespace-nowrap transition-all duration-500 z-20`}>
        {points >= threshold ? 'TAP TO UNWRAP!' : `${Math.round(fillPercentage)}% FULL`}
      </div>
    </div>
  );
};
