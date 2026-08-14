import React, { useState } from 'react';
import { WordToken } from './types';
import { processText } from './utils/rsvpEngine';
import { InputArea } from './components/InputArea';
import { Reader } from './components/Reader';
import { Logo } from './components/Logo';

const App: React.FC = () => {
  const [isReading, setIsReading] = useState(false);
  const [isReaderPlaying, setIsReaderPlaying] = useState(false);
  const [words, setWords] = useState<WordToken[]>([]);
  const [currentReaderIndex, setCurrentReaderIndex] = useState<number>(0);

  const handleStartReading = (rawText: string) => {
    const processedWords = processText(rawText);
    setWords(processedWords);
    setIsReading(true);
  };

  const handleTextUpdate = (newText: string) => {
    const processedWords = processText(newText);
    setWords(processedWords);
  };

  const handleExitReader = () => {
    setIsReading(false);
    setIsReaderPlaying(false);
  };

  return (
    <div className={`min-h-screen bg-background text-text flex flex-col font-sans selection:bg-accent selection:text-white overflow-x-hidden`}>
      <main className="flex-grow flex flex-col items-center pt-8 pb-8 px-4 md:px-8 w-full max-w-5xl mx-auto">
        
        <div className="mb-10 w-full flex justify-center">
          <Logo onClick={handleExitReader} />
        </div>

        {/* 
            Reader Panel 
        */}
        <div 
          className={`w-full transition-all duration-700 ease-in-out overflow-hidden will-change-[max-height,opacity,margin] ${
            isReading 
              ? 'max-h-[500px] opacity-100 mb-8' 
              : 'max-h-0 opacity-0 mb-0'
          }`}
        >
          <div className="w-full">
            <Reader 
              words={words} 
              initialWpm={350} 
              onExit={handleExitReader}
              onWordChange={setCurrentReaderIndex}
              isActive={isReading}
              onPlayStateChange={setIsReaderPlaying}
            />
          </div>
        </div>

        <InputArea 
          onStart={handleStartReading}
          onTextChange={handleTextUpdate}
          isReading={isReading}
          isReaderPlaying={isReaderPlaying}
          activeIndex={isReading ? currentReaderIndex : null}
          words={words}
        />

      </main>
    </div>
  );
};

export default App;