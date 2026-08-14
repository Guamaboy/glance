import React, { useMemo } from 'react';
import { getPivotIndex } from '../utils/rsvpEngine';

interface WordDisplayProps {
  word: string;
}

export const WordDisplay: React.FC<WordDisplayProps> = ({ word }) => {
  const { left, pivot, right } = useMemo(() => {
    if (!word) return { left: '', pivot: '', right: '' };

    const pivotIndex = getPivotIndex(word);
    
    const leftStr = word.slice(0, pivotIndex);
    const pivotChar = word[pivotIndex];
    const rightStr = word.slice(pivotIndex + 1);

    return { left: leftStr, pivot: pivotChar, right: rightStr };
  }, [word]);

  return (
    <div className="flex items-baseline justify-center w-full select-none" aria-label={word}>
      {/* 
        Layout Strategy:
        We use flex-1 for the left and right segments. This forces them to take up equal 
        available space, ensuring the central Pivot element remains perfectly centered 
        in the container.
      */}
      
      {/* Left Part: Aligns content to the right (end) */}
      <div className="flex-1 text-right font-reader text-2xl sm:text-2xl md:text-3xl text-text opacity-80 whitespace-pre">
        {left}
      </div>

      {/* Pivot: Auto width to fit character tightly. */}
      <div className="w-auto text-center font-reader text-2xl sm:text-2xl md:text-3xl text-accent relative">
        {pivot}
      </div>

      {/* Right Part: Aligns content to the left (start) */}
      <div className="flex-1 text-left font-reader text-2xl sm:text-2xl md:text-3xl text-text opacity-80 whitespace-pre">
        {right}
      </div>
    </div>
  );
};