import React, { useState } from 'react';
import { Play, Pause, RotateCcw, Rewind, FastForward } from 'lucide-react';

interface ControlsProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onRestart: () => void;
  onSkipForward: () => void;
  onSkipBackward: () => void;
  progress: number; // 0 to 1
  onSeek: (value: number) => void;
  currentWordIndex: number;
  totalWords: number;
}

export const Controls: React.FC<ControlsProps> = ({
  isPlaying,
  onTogglePlay,
  onRestart,
  onSkipForward,
  onSkipBackward,
  progress,
  onSeek,
  currentWordIndex,
  totalWords,
}) => {
  // State to disable transition while user is manually dragging
  const [isDragging, setIsDragging] = useState(false);

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6 mt-6 p-4">
      
      {/* Progress Timeline with Custom Smooth Slider */}
      <div className="w-full group select-none">
        <div className="flex justify-end text-xs text-gray-500 mb-2 font-mono">
          <span>{currentWordIndex} / {totalWords}</span>
        </div>
        
        <div className="relative h-6 flex items-center cursor-pointer group/slider">
          {/* Track */}
          <div className="absolute w-full h-1 bg-surface rounded-full overflow-hidden">
             {/* Fill - Faster transition for snappy feel */}
             <div 
               className="h-full bg-accent"
               style={{ 
                 width: `${progress * 100}%`,
                 // 100ms is fast enough to look smooth at 600 WPM (100ms/word) without lagging behind significantly
                 transition: isDragging ? 'none' : 'width 100ms linear' 
               }}
             />
          </div>

          {/* Thumb Visual - Transitions position */}
          <div 
             className="absolute h-5 w-1.5 bg-accent rounded-xs shadow-[0_0_10px_rgba(255,68,68,0.5)] pointer-events-none group-hover/slider:scale-110 group-active/slider:scale-125 transition-transform"
             style={{ 
               left: `calc(${progress * 100}% - 3px)`, // -3px centers the 6px wide thumb
               transition: isDragging ? 'transform 0.1s' : 'left 100ms linear' 
             }}
          />

          {/* Hidden Input for Logic/Interaction */}
          <input
            type="range"
            min="0"
            max="1"
            step="0.0001"
            value={progress}
            onMouseDown={() => setIsDragging(true)}
            onMouseUp={() => setIsDragging(false)}
            onTouchStart={() => setIsDragging(true)}
            onTouchEnd={() => setIsDragging(false)}
            onChange={(e) => {
              onSeek(parseFloat(e.target.value));
            }}
            className="absolute w-full h-full opacity-0 cursor-pointer z-10"
          />
        </div>
      </div>

      {/* Main Controls Row */}
      <div className="flex items-center justify-center gap-4 sm:gap-6 md:gap-8">
        <button
          onClick={onRestart}
          className="w-12 h-12 flex items-center justify-center text-gray-500 hover:text-white transition-colors hover:bg-white/5 rounded-full"
          title="Restart"
        >
          <RotateCcw size={20} />
        </button>

        <button
          onClick={onSkipBackward}
          className="w-12 h-12 flex items-center justify-center text-gray-400 hover:text-white transition-colors hover:bg-white/5 rounded-full"
          title="Previous Paragraph"
        >
          <Rewind size={24} />
        </button>
        
        <button
          onClick={onTogglePlay}
          className="w-16 h-16 flex items-center justify-center bg-white text-black rounded-full hover:scale-105 transition-transform shadow-lg shadow-white/10 mx-2"
          title={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
        </button>

        <button
          onClick={onSkipForward}
          className="w-12 h-12 flex items-center justify-center text-gray-400 hover:text-white transition-colors hover:bg-white/5 rounded-full"
          title="Next Paragraph"
        >
          <FastForward size={24} />
        </button>

        {/* Spacer to balance the layout was previous 44px, now matching w-12 (48px) to be safe or just empty div */}
        <div className="w-12 h-12"></div>
      </div>
    </div>
  );
};