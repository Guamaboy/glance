export interface WordToken {
  original: string;
  word: string; // The stripped word for display logic
  punctuation: string; // The trailing punctuation if any
  delayMultiplier: number;
  isParagraphStart: boolean;
  isNewline?: boolean;
  setSpeed?: number; // Optional: triggers a WPM change when this word is reached
  index: number; // The starting character index of this word in the original text
  headerIndex?: number; // The starting character index of the speed header associated with this word
  whitespace: string; // The actual whitespace characters following this word in the source line
}
