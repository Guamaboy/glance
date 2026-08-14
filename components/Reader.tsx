import React, { useState, useEffect, useCallback, useRef } from 'react';
import { WordToken } from '../types';
import { calculateDelay } from '../utils/rsvpEngine';
import { WordDisplay } from './WordDisplay';
import { Controls } from './Controls';
import { Plus, Minus } from 'lucide-react';

interface ReaderProps {
  words: WordToken[];
  initialWpm: number;
  onExit: () => void;
  onWordChange: (index: number) => void;
  isActive: boolean;
  onPlayStateChange: (isPlaying: boolean) => void;
}

export const Reader: React.FC<ReaderProps> = ({ 
  words, 
  initialWpm, 
  onExit, 
  onWordChange,
  isActive,
  onPlayStateChange
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [wpm, setWpm] = useState(initialWpm);
  
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const totalWords = words.length;

  // Timing accuracy refs
  const expectedTimeRef = useRef<number>(0);
  const lastProcessedIndexRef = useRef<number>(-1);

  // Notify parent of play state changes
  useEffect(() => {
    onPlayStateChange(isPlaying);
  }, [isPlaying, onPlayStateChange]);

  // Read the latest words without making them an effect dependency — the array
  // identity changes on every keystroke while editing mid-read.
  const wordsRef = useRef(words);
  wordsRef.current = words;

  // Initialize/Reset State on Activation
  useEffect(() => {
    if (isActive) {
      const firstWord = wordsRef.current[0];
      if (firstWord) {
          setCurrentIndex(0);
          // Check if the very first word has a speed override (from the demo text)
          if (firstWord.setSpeed) {
            setWpm(firstWord.setSpeed);
          }
      }
      // Ensure we start paused so the user can click play manually
      setIsPlaying(false);
    } else {
      setIsPlaying(false);
      lastProcessedIndexRef.current = -1; // Reset processed tracker
    }
  }, [isActive]);

  // Safety Clamp
  useEffect(() => {
    if (currentIndex >= totalWords && totalWords > 0) {
      setCurrentIndex(totalWords - 1);
    }
  }, [totalWords, currentIndex]);

  const currentToken = words[currentIndex] || { word: '', punctuation: '', delayMultiplier: 1 };

  // Sync with parent
  useEffect(() => {
    onWordChange(currentIndex);
  }, [currentIndex, onWordChange]);

  // --- DRIFT CORRECTED ENGINE ---
  const scheduleNextWord = useCallback(() => {
    if (!isActive) return;

    if (currentIndex >= totalWords - 1) {
      setIsPlaying(false);
      return;
    }

    const token = words[currentIndex];
    if (!token) return;

    // --- DYNAMIC SPEED CHANGE LOGIC ---
    // If the current word has a specific speed instruction, apply it immediately.
    // We use a local variable for the calculation to ensure the delay 
    // for *this specific word* uses the new speed.
    let currentEffectiveWpm = wpm;
    
    if (token.setSpeed && token.setSpeed !== wpm) {
        setWpm(token.setSpeed);
        currentEffectiveWpm = token.setSpeed;
    }

    const delay = calculateDelay(currentEffectiveWpm, token.delayMultiplier);
    const now = Date.now();

    // If this is a new word (or we just resumed), add its duration to our timeline
    if (lastProcessedIndexRef.current !== currentIndex) {
        // If we just started/resumed, anchor the timeline to Now
        if (expectedTimeRef.current === 0 || !isPlaying) {
             expectedTimeRef.current = now;
        }
        
        expectedTimeRef.current += delay;
        lastProcessedIndexRef.current = currentIndex;
    }

    // Calculate how long to wait to hit the target time
    // This automatically subtracts render time drift (Now is later than previous expected time)
    let waitTime = expectedTimeRef.current - now;

    // Safety: If tab was backgrounded and we drifted huge amounts (e.g. > 300ms lag),
    // reset the anchor to avoid fast-forwarding through 100 words instantly.
    if (waitTime < -300) {
        expectedTimeRef.current = now + delay;
        waitTime = delay;
    }

    timeoutRef.current = setTimeout(() => {
      setCurrentIndex((prev) => prev + 1);
    }, Math.max(0, waitTime));

  }, [currentIndex, totalWords, wpm, words, isActive, isPlaying]);

  useEffect(() => {
    // Reset timing logic when pausing
    if (!isPlaying) {
        expectedTimeRef.current = 0;
        lastProcessedIndexRef.current = -1;
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        return;
    }

    if (isActive) {
      scheduleNextWord();
    }
    
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [isPlaying, isActive, scheduleNextWord]);

  // --- CONTROLS ---

  const handleNextParagraph = () => {
    // Manually moving index resets the timing loop anchor
    lastProcessedIndexRef.current = -1; 
    expectedTimeRef.current = 0;
    
    let nextIndex = currentIndex + 1;
    while (nextIndex < totalWords) {
      if (words[nextIndex].isParagraphStart) {
        setCurrentIndex(nextIndex);
        return;
      }
      nextIndex++;
    }
    setCurrentIndex(totalWords - 1);
  };

  const handlePrevParagraph = () => {
    lastProcessedIndexRef.current = -1;
    expectedTimeRef.current = 0;

    // 1. Find the start of the current paragraph
    let currentParaStart = 0;
    for (let i = currentIndex; i >= 0; i--) {
        if (words[i].isParagraphStart) {
            currentParaStart = i;
            break;
        }
    }

    // 2. Determine target
    // If we are deep into the paragraph (> 10 words), restart current paragraph.
    // Otherwise, go to start of previous paragraph.
    const REWIND_THRESHOLD = 10;
    
    if (currentIndex - currentParaStart > REWIND_THRESHOLD) {
        // Restart current paragraph
        setCurrentIndex(currentParaStart);
    } else {
        // Find previous paragraph start
        let prevParaStart = 0; // Default to 0 (start of text)
        // Start searching from immediately before the current paragraph start
        for (let i = currentParaStart - 1; i >= 0; i--) {
            if (words[i].isParagraphStart) {
                prevParaStart = i;
                break;
            }
        }
        setCurrentIndex(prevParaStart);
    }
  };

  const handleTogglePlay = () => {
    if (currentIndex >= totalWords - 1) {
        setCurrentIndex(0);
        setIsPlaying(true);
    } else {
        setIsPlaying(!isPlaying);
    }
  };

  const changeWpm = (delta: number) => {
    setWpm(prev => {
        const newVal = prev + delta;
        // Limit WPM between 100 and 1000
        return Math.min(1000, Math.max(100, newVal));
    });
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isActive) return;

      const tagName = document.activeElement?.tagName.toLowerCase();
      if (tagName === 'textarea' || (tagName === 'input' && (document.activeElement as HTMLInputElement).type === 'text')) return;

      if (e.code === 'Space') {
        e.preventDefault(); 
        handleTogglePlay();
      } else if (e.code === 'ArrowLeft') {
        setCurrentIndex((prev) => Math.max(0, prev - 10));
        lastProcessedIndexRef.current = -1; 
      } else if (e.code === 'ArrowRight') {
        setCurrentIndex((prev) => Math.min(totalWords - 1, prev + 10));
        lastProcessedIndexRef.current = -1;
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        changeWpm(50);
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        changeWpm(-50);
      } else if (e.key === '+' || e.code === 'Equal' || e.code === 'NumpadAdd') {
        e.preventDefault();
        changeWpm(50);
      } else if (e.key === '-' || e.code === 'Minus' || e.code === 'NumpadSubtract') {
        e.preventDefault();
        changeWpm(-50);
      } else if (e.code === 'Escape') {
        onExit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, onExit, totalWords, words, currentIndex, isPlaying]);

  const handleSeek = (percentage: number) => {
    const newIndex = Math.floor(percentage * (totalWords - 1));
    setCurrentIndex(newIndex);
    lastProcessedIndexRef.current = -1; // Reset timing anchor on seek
    expectedTimeRef.current = 0;
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setIsPlaying(true);
    lastProcessedIndexRef.current = -1;
    expectedTimeRef.current = 0;
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-5xl">
      
      {/* The Visual Display */}
      <div className="relative w-full h-32 flex items-center justify-center mb-4 border-y border-white/5 bg-white/5 backdrop-blur-xs rounded-xl transition-all duration-500 group">
         {/* Top Vertical Guide */}
         <div className="absolute top-0 left-1/2 w-0.5 h-1/4 bg-accent opacity-20 transform -translate-x-1/2 pointer-events-none"></div>
         
         {/* Bottom Vertical Guide */}
         <div className="absolute bottom-0 left-1/2 w-0.5 h-1/4 bg-accent opacity-20 transform -translate-x-1/2 pointer-events-none"></div>

         <WordDisplay word={currentToken.word} />

         {/* WPM Control - Compact & Bottom Right - Text ALWAYS visible, buttons hover on desktop, visible on mobile */}
         <div className="absolute bottom-2 right-4 flex items-center gap-0 z-10 transition-all duration-300 group/wpm">
            <button 
                onClick={() => changeWpm(-50)}
                className="w-6 h-6 flex items-center justify-center rounded-full text-gray-500 hover:text-accent active:scale-95 transition-all opacity-100 md:opacity-0 md:group-hover/wpm:opacity-100"
                title="Decrease Speed (-)"
            >
                <Minus size={14} />
            </button>
            
            <div className="w-16 text-center">
                <span className="font-mono text-xs text-gray-500 group-hover/wpm:text-accent transition-colors duration-300 select-none whitespace-nowrap">
                {wpm} WPM
                </span>
            </div>

            <button 
                onClick={() => changeWpm(50)}
                className="w-6 h-6 flex items-center justify-center rounded-full text-gray-500 hover:text-accent active:scale-95 transition-all opacity-100 md:opacity-0 md:group-hover/wpm:opacity-100"
                title="Increase Speed (+)"
            >
                <Plus size={14} />
            </button>
         </div>
      </div>

      {/* Controls */}
      <Controls 
        isPlaying={isPlaying && isActive}
        onTogglePlay={handleTogglePlay}
        onRestart={handleRestart}
        onSkipForward={handleNextParagraph}
        onSkipBackward={handlePrevParagraph}
        progress={totalWords > 0 ? currentIndex / (totalWords - 1) : 0}
        onSeek={handleSeek}
        currentWordIndex={currentIndex + 1}
        totalWords={totalWords}
      />
    </div>
  );
};