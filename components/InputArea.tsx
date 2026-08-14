import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { Zap } from 'lucide-react';
import { WordToken } from '../types';

interface InputAreaProps {
  onStart: (text: string) => void;
  onTextChange: (text: string) => void;
  isReading: boolean;
  isReaderPlaying: boolean;
  activeIndex: number | null;
  words: WordToken[];
}

const DEFAULT_TEXT = `### 300 WPM
Glance is a speed reading application. Let's kick things off at 350 words per minute.

### 350 WPM
The average person reads around 200 to 250 words per minute, so you are already reading faster than most people anyway. The main trick with this kind of speed reading is all about quieting the voice in your head. This voice shouts every single word aloud. The main habit that slows us all down.

You can also increase and decrease the speed using the control at the bottom right of the reading box.
Feel free to edit or paste your own content you want to read using Glance in the text box.
Or we can just continue with this demo.

### 450 WPM
Now we are at 450 words per minute.
So how does this actually work? The technique we're using is called Rapid Serial Visual Presentation. The idea behind it is really simple. Instead of your eyes having to move across a page, the words are rapidly presented to you one at a time in the same spot.

Your eyes don't move smoothly when you read normally. They make tiny jumps and stops. These small movements are what take up most of your reading time. By getting rid of them, you naturally start to process information much faster.

### 500 WPM
Upping the speed to 500 now.
You'll notice there's a red letter in each word. That's your focal point. It acts as an anchor for your eyes. This helps your brain to lock onto the word and recognize it almost instantly. You don't need to scan the whole thing. It's a cool trick that makes a huge difference.

The goal is not just to see the words but to absorb their meaning effortlessly. Think of this as a complete workout for your brain. We're training several key skills at once.

For starters, you're building serious focus. To keep up with this speed, your brain has to lock in and ignore distractions. It's like a form of meditation. You are literally training your attention muscle.

It also exercises your working memory when you are pushing to connect ideas more rapidly. Your visual processing also gets a massive upgrade. You train your brain to see whole words as pictures, not just letters.

And maybe most importantly, you're practicing self-control by actively telling the reading voice in your head to stay quiet. Yes, You should not be using your inner voice for this! Silencing it can even make reading less tiring over long periods.

But here's the most important thing to remember. It only counts if you understand what you're reading. Speed is great, but comprehension is the real goal. As you push the speed, check in with yourself. After a long paragraph, pause and ask yourself what you have just read. If you can't remember, you're going too fast. The aim is to find that sweet spot where you're reading faster than ever but not missing anything.

### 600 WPM
We are now at 600 words per minute.
If you can read this, then you're doing pretty well. This is more than twice the speed of the average reader. Either you're a genius, or you've had way too much coffee today. Or perhaps you're unlocking a natural ability that has been dormant all this time.

The human brain's capacity for visual processing is immense. It far exceeds the speed at which we can speak. Think about how you recognize company logos or signs. You see them as a whole images. You don't spell out the letters. You see the word STOP, and your brain gets the message instantly.

That's the same principle we're applying to all words now. Training your mind to see them as complete images to be recognized, not as a sequential string of letters to be sounded out. This is the fundamental leap from phonetic reading to ideographic comprehension.

As you get faster, you might enter a state of flow where everything feels automatic. Keep that momentum going. Don't allow your brain to second-guess itself or slip back into old habits. Trust your eyes and let the information flow. Don't worry if you miss a word here and there. Your brain is great at filling in the blanks from context. Let's push it one last time for the final sprint. Are you ready for the final challenge?

### 900 WPM
Welcome to 900 words per minute. This is where reading starts to transform into something else entirely. We are now approaching the very edge of human reading performance. It is completely normal if the text becomes a blur or feels overwhelming. Very few people can truly comprehend new information at this speed on their 1st, 2nd take or even 10th try. Please do not feel discouraged.

The goal here is not perfect understanding. The goal is to push your brain's limits and see what it feels like to operate at this incredible pace. A speed like this has a very specific purpose. You would not use it to enjoy a novel or study a textbook for the first time. Instead, think of it as a specialized tool for skimming. You could load a long report into the app and blast through it at this speed to spot the section you need, or fly through emails to find a specific piece of information.

If you are able to catch even some of these words, it's because your brain has switched from reading to predicting. You are no longer processing each word individually. Instead, you are using the context of the previous word to anticipate what comes next, and your brain confirms its guess as the next word flashes into view. It's the same way you can finish a friend's sentence or know the next note in a song you love. You are witnessing your brain's amazing pattern matching ability operating at an elite level. This is a powerful demonstration of neuroplasticity. Your mind is literally building faster pathways in real time.

### 500 WPM
As a reward for taking on this challenge, I would love to hear about your experience. Was it just a blur, or could you pick out key phrases? At what point did it feel like you were guessing instead of reading? Let Guama know your top speed and any suggestions you have to improve the app.`;

const RESUME_DELAY_MS = 750;

export const InputArea: React.FC<InputAreaProps> = ({ onStart, onTextChange, isReading, isReaderPlaying, activeIndex, words }) => {
  const [text, setText] = useState('');
  const [isEditing, setIsEditing] = useState(true);
  
  const [contentHeight, setContentHeight] = useState<number>(0);
  const [windowHeight, setWindowHeight] = useState<number>(typeof window !== 'undefined' ? window.innerHeight : 800);

  const [isAutoScrollPaused, setIsAutoScrollPaused] = useState(false);
  const resumeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHoveringRef = useRef(false);
  
  const contentRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const activeWordRef = useRef<HTMLSpanElement>(null);
  const contentOverlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleResize = () => setWindowHeight(window.innerHeight);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    setIsEditing(!isReading);
    if (!isReading) {
      setIsAutoScrollPaused(false);
      if (resumeTimeoutRef.current) {
        clearTimeout(resumeTimeoutRef.current);
        resumeTimeoutRef.current = null;
      }
      isHoveringRef.current = false;
    }
  }, [isReading]);

  useLayoutEffect(() => {
    if (!contentRef.current) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto'; 
            const h = textareaRef.current.scrollHeight;
            setContentHeight(h);
            textareaRef.current.style.height = '100%';
        } else {
            setContentHeight(entry.contentRect.height);
        }
      }
    });

    observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, [text, isReading]); 

  const getContainerHeight = () => {
    const minH = isReading ? 160 : 256; 
    if (isReading) {
      // Increased to ensure we don't overflow with the reader + padding
      const reservedSpace = 580; 
      const availableHeight = windowHeight - reservedSpace;
      return `${Math.max(minH, availableHeight)}px`;
    }
    // Increased to ensure Start Button and Logo and Padding fit without scrolling
    const reservedSpace = 320; 
    const availableHeight = windowHeight - reservedSpace;
    const maxH = Math.max(minH, availableHeight);
    const calculated = Math.max(minH, Math.min(contentHeight, maxH));
    return `${calculated}px`;
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setText(val);
    if (isReading) onTextChange(val);
  };

  const handleMainButton = () => {
    const trimmed = text.trim();
    if (trimmed.length === 0) {
      setText(DEFAULT_TEXT);
      onStart(DEFAULT_TEXT);
    } else {
      onStart(text);
    }
  };

  const jumpToCursor = (index: number) => {
    const currentScrollTop = contentOverlayRef.current?.scrollTop || 0;
    
    setIsEditing(true);
    
    setTimeout(() => {
        if (textareaRef.current) {
            textareaRef.current.scrollTop = currentScrollTop;
            textareaRef.current.focus({ preventScroll: true });
            textareaRef.current.setSelectionRange(index, index);
        }
    }, 0);
  };

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const currentScrollTop = contentOverlayRef.current?.scrollTop || 0;
    
    // 1. Calculate Cursor Position from Click using document.caretRangeFromPoint
    const x = e.clientX;
    const y = e.clientY;
    
    let targetNode: Node | null = null;
    let rangeOffset = 0;

    // Standard Browser API
    if (document.caretRangeFromPoint) {
        const range = document.caretRangeFromPoint(x, y);
        if (range) {
            targetNode = range.startContainer;
            rangeOffset = range.startOffset;
        }
    } 
    // Firefox Fallback
    else if ((document as any).caretPositionFromPoint) {
        const range = (document as any).caretPositionFromPoint(x, y);
        if (range) {
            targetNode = range.offsetNode;
            rangeOffset = range.offset;
        }
    }

    // 2. Resolve to Global Index
    let finalIndex = -1;

    if (targetNode) {
        // Find the parent span that holds the 'data-start' attribute
        // caretRangeFromPoint often returns the text node, so check parent
        let element = (targetNode.nodeType === Node.TEXT_NODE ? targetNode.parentNode : targetNode) as HTMLElement;
        
        // Traverse up slightly in case of nesting, though structure is mostly flat
        while (element && element !== contentOverlayRef.current && !element.getAttribute('data-start')) {
            element = element.parentElement as HTMLElement;
        }

        const dataStart = element?.getAttribute('data-start');
        if (dataStart) {
            const startIndex = parseInt(dataStart, 10);
            finalIndex = startIndex + rangeOffset;
        }
    }

    // 3. Switch to Editing Mode
    setIsEditing(true);
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.scrollTop = currentScrollTop;
        textareaRef.current.focus({ preventScroll: true });
        // If we found a valid index, set cursor there. 
        if (finalIndex !== -1) {
            textareaRef.current.setSelectionRange(finalIndex, finalIndex);
        }
      }
    }, 0);
  };

  const handleMouseEnter = () => {
    isHoveringRef.current = true;
    if (resumeTimeoutRef.current) {
      clearTimeout(resumeTimeoutRef.current);
      resumeTimeoutRef.current = null;
    }
  };

  const handleMouseLeave = () => {
    isHoveringRef.current = false;
    if (isAutoScrollPaused) {
      if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
      resumeTimeoutRef.current = setTimeout(() => {
        setIsAutoScrollPaused(false);
      }, RESUME_DELAY_MS);
    }
  };

  const handleUserScrollActivity = () => {
    if (!isReading) return;
    setIsAutoScrollPaused(true);
    if (resumeTimeoutRef.current) {
      clearTimeout(resumeTimeoutRef.current);
      resumeTimeoutRef.current = null;
    }
    if (!isHoveringRef.current) {
      resumeTimeoutRef.current = setTimeout(() => {
        setIsAutoScrollPaused(false);
      }, RESUME_DELAY_MS);
    }
  };

  const handleBlur = () => {
    if (isReading) {
        // Sync scroll from Edit (Textarea) back to Preview (Overlay)
        if (textareaRef.current && contentOverlayRef.current) {
            contentOverlayRef.current.scrollTop = textareaRef.current.scrollTop;
        }

        setIsEditing(false);
        // On blur (done editing), we want to pause auto-scroll for 2x the normal duration
        // to let the user re-orient before the view jumps.
        setIsAutoScrollPaused(true);
        if (resumeTimeoutRef.current) {
            clearTimeout(resumeTimeoutRef.current);
        }
        resumeTimeoutRef.current = setTimeout(() => {
            setIsAutoScrollPaused(false);
        }, RESUME_DELAY_MS * 2);
    }
  };

  useEffect(() => {
    if (
      isReading && 
      isReaderPlaying && // Only scroll if reader is actually playing
      !isEditing &&      // Don't scroll if user is editing
      !isAutoScrollPaused && 
      activeWordRef.current && 
      contentOverlayRef.current
    ) {
      // Replaced scrollIntoView with manual scrollTop to prevent window jumping
      // specifically for mobile landscape modes.
      const container = contentOverlayRef.current;
      const element = activeWordRef.current;
      
      const elementTop = element.offsetTop;
      const elementHeight = element.offsetHeight;
      const containerHeight = container.clientHeight;
      
      // Calculate target to center the element
      const targetScrollTop = elementTop - (containerHeight / 2) + (elementHeight / 2);
      
      container.scrollTo({
        top: Math.max(0, targetScrollTop),
        behavior: 'smooth'
      });
    }
  }, [activeIndex, isReading, isReaderPlaying, isEditing, isAutoScrollPaused]);

  const showTextarea = isEditing || !isReading;
  const transitionClass = isReading 
    ? 'transition-[height] duration-300 ease-in-out delay-0' 
    : 'transition-[height] duration-700 ease-in-out delay-200';

  return (
    <div className="w-full flex flex-col items-center">
      <div 
        className={`w-full bg-surface rounded-2xl border border-white/10 shadow-2xl relative overflow-hidden will-change-[height] ${transitionClass}`}
        style={{ height: getContainerHeight() }}
      >
        <div 
           ref={contentRef}
           className="relative w-full h-full"
        >
          {/* TEXTAREA LAYER */}
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            onBlur={handleBlur}
            placeholder="Paste text or click button to load demo..."
            className={`w-full h-full bg-transparent text-text placeholder:text-gray-400 p-6 text-lg leading-relaxed font-reader resize-none focus:outline-hidden whitespace-pre-wrap transition-opacity duration-300 block ${
              showTextarea ? 'opacity-100 z-10' : 'opacity-0 z-0 absolute inset-0 pointer-events-none'
            }`}
            spellCheck={false}
          />

          {/* READER OVERLAY LAYER */}
          <div 
            ref={contentOverlayRef}
            onClick={handleOverlayClick}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onWheel={handleUserScrollActivity}
            onTouchMove={handleUserScrollActivity}
            className={`absolute inset-0 w-full h-full p-6 text-lg leading-relaxed font-reader whitespace-pre-wrap transition-opacity duration-300 cursor-text overflow-y-auto ${
              !showTextarea ? 'opacity-100 z-20 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {words.map((token, idx) => {
              const isActive = activeIndex !== null && idx === activeIndex;
              const isPast = activeIndex !== null && idx < activeIndex;
              const showSpeedHeader = token.setSpeed !== undefined;
              
              const prevToken = idx > 0 ? words[idx - 1] : null;
              // Calculate gap start index (end of previous token including its whitespace)
              const gapStart = prevToken ? (prevToken.index + prevToken.original.length + prevToken.whitespace.length) : 0;

              return (
                <React.Fragment key={idx}>
                  {/* 1. Structural Gap (Newlines) */}
                  {idx > 0 && (
                     <span data-start={gapStart} className="whitespace-pre-wrap">{
                        token.isParagraphStart ? '\n\n' : 
                        token.isNewline ? '\n' : ''
                     }</span>
                  )}
                  
                  {/* 2. Speed Header - Styled to match Textarea line-height (text-lg * leading-relaxed = ~1.828rem) */}
                  {showSpeedHeader && (
                    <div 
                        className="flex items-center w-full select-none cursor-text"
                        style={{ height: '1.828125rem' }} 
                        onClick={(e) => {
                            e.stopPropagation();
                            if (token.headerIndex !== undefined) {
                                jumpToCursor(token.headerIndex);
                            }
                        }}
                    >
                      <span className="text-white font-bold font-mono text-sm">
                        [{token.setSpeed} WPM]
                      </span>
                    </div>
                  )}

                  {/* 3. Word Token */}
                  <span 
                    data-start={token.index}
                    ref={isActive ? activeWordRef : null}
                    className={`transition-colors duration-200 cursor-text rounded-sm px-0.5 -mx-0.5 ${
                      isActive ? 'text-accent bg-accent/10 relative z-10' : 
                      isPast ? 'text-accent bg-transparent' : 
                      'text-gray-500 hover:text-gray-300 bg-transparent'
                    }`}
                  >{token.original}</span><span
                    data-start={token.index + token.original.length}
                    className="select-text cursor-text"
                  >{token.whitespace}</span>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      <div className={`transition-all duration-500 ease-in-out ${
        isReading 
          ? 'opacity-0 h-0 overflow-hidden mt-0' 
          : 'opacity-100 h-16 mt-8'
      }`}>
        <button
          onClick={handleMainButton}
          className="relative inline-flex items-center justify-center px-8 py-4 bg-accent rounded-full font-bold text-white hover:bg-red-500 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,68,68,0.3)] hover:shadow-[0_0_30px_rgba(255,68,68,0.5)]"
        >
          <span className="mr-2">{text.trim().length > 0 ? 'Start Reading' : 'Load Demo'}</span>
          {text.trim().length > 0 && <Zap size={18} fill="currentColor" />}
        </button>
      </div>

    </div>
  );
};