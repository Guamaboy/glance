import { WordToken } from '../types';

export const processText = (text: string): WordToken[] => {
  // Regex to detect the format: ### 300 WPM
  const speedHeaderRegex = /^###\s+(\d+)\s+WPM$/i;

  const lines = text.split(/\n/);
  
  let allTokens: WordToken[] = [];
  let pendingSpeed: number | null = null;
  let pendingHeaderIndex: number | null = null;
  let expectingParagraph = true; 
  
  let cursor = 0; // Tracks the absolute character index

  lines.forEach((line) => {
    const lineLengthWithNewline = line.length + 1;
    const trimmedLine = line.trim();
    
    // 1. Empty Line / Paragraph Break
    if (!trimmedLine) {
      expectingParagraph = true;
      cursor += lineLengthWithNewline;
      return; 
    }

    // 2. Speed Command Header
    const speedMatch = trimmedLine.match(speedHeaderRegex);
    if (speedMatch) {
      const newSpeed = parseInt(speedMatch[1], 10);
      if (!isNaN(newSpeed)) {
        pendingSpeed = newSpeed;
        const matchIndex = line.indexOf(trimmedLine);
        pendingHeaderIndex = cursor + (matchIndex >= 0 ? matchIndex : 0);
      }
      cursor += lineLengthWithNewline;
      return;
    }

    // 3. Process Words with Whitespace capture
    const wordRegex = /\S+/g;
    let match;
    const matches: RegExpExecArray[] = [];
    
    // First pass: gather all matches in this line
    while ((match = wordRegex.exec(line)) !== null) {
        matches.push(match);
    }

    matches.forEach((match, mIdx) => {
      const raw = match[0];
      const wordStartInLine = match.index;
      const absoluteIndex = cursor + wordStartInLine;
      const wordEndInLine = wordStartInLine + raw.length;

      // Calculate trailing whitespace
      let whitespace = '';
      if (mIdx < matches.length - 1) {
          // Whitespace is everything between end of this word and start of next
          const nextStart = matches[mIdx + 1].index;
          whitespace = line.slice(wordEndInLine, nextStart);
      } else {
          // Last word in line, grab any trailing spaces
          whitespace = line.slice(wordEndInLine);
      }

      // Basic punctuation detection
      const lastChar = raw.slice(-1);
      const hasPause = ['.', ',', ';', '!', '?', ':'].includes(lastChar);
      
      let multiplier = 1;
      if (hasPause) {
        if (lastChar === ',') multiplier = 2.0;
        else multiplier = 3.0;
      }

      const isFirstWordOfLine = mIdx === 0;

      const token: WordToken = {
        original: raw,
        word: raw, 
        punctuation: hasPause ? lastChar : '',
        delayMultiplier: multiplier,
        isParagraphStart: isFirstWordOfLine && expectingParagraph,
        isNewline: isFirstWordOfLine && !expectingParagraph, 
        index: absoluteIndex,
        whitespace: whitespace
      };

      if (pendingSpeed !== null) {
        token.setSpeed = pendingSpeed;
        if (pendingHeaderIndex !== null) {
            token.headerIndex = pendingHeaderIndex;
        }
        pendingSpeed = null;
        pendingHeaderIndex = null;
      }

      allTokens.push(token);

      // Reset paragraph expectation after first word found
      expectingParagraph = false;
    });

    cursor += lineLengthWithNewline;
  });

  return allTokens;
};

export const calculateDelay = (wpm: number, multiplier: number): number => {
  const safeWpm = Math.max(1, wpm);
  const baseDelay = 60000 / safeWpm;
  return baseDelay * multiplier;
};

export const getPivotIndex = (word: string): number => {
  const length = word.length;
  let index = Math.floor((length + 2) / 4);
  if (index >= length) index = length - 1;
  if (index < 0) index = 0;
  return index;
};