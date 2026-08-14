import React from 'react';
import { getPivotIndex } from '../utils/rsvpEngine';

interface LogoProps {
  onClick?: () => void;
}

export const Logo: React.FC<LogoProps> = ({ onClick }) => {
  const name = "Glance";
  const pivotIndex = getPivotIndex(name);
  
  return (
    <div 
      className={`flex items-center justify-center select-none ${onClick ? 'cursor-pointer hover:opacity-80 transition-opacity' : 'cursor-default'}`}
      onClick={onClick}
    >
      <h1 className="text-4xl font-bold tracking-tight font-sans flex">
        {name.split('').map((char, idx) => (
          <span 
            key={idx} 
            className={idx === pivotIndex ? "text-accent" : "text-white"}
          >
            {char}
          </span>
        ))}
      </h1>
    </div>
  );
};