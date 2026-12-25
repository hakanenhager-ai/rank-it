/**
 * Formats card text into 14-column split-flap rows for Departure Board.
 * Wraps cleanly at word boundaries; if a single word exceeds 14 chars,
 * splits it across rows or increases column count so no character is ever cut off.
 */
export function formatSplitFlapRows(text: string, maxCols = 14): {
  rows: string[][];
  cols: number;
} {
  const upper = text.trim().toUpperCase();
  const words = upper.split(/\s+/).filter(Boolean);
  const longestWord = words.reduce((m, w) => Math.max(m, w.length), 0);
  const cols = longestWord > maxCols ? Math.min(20, longestWord) : maxCols;

  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      if (word.length <= cols) {
        current = word;
      } else {
        // Hard wrap ultra-long word (>20 chars)
        for (let i = 0; i < word.length; i += cols) {
          lines.push(word.slice(i, i + cols));
        }
      }
    } else if (current.length + 1 + word.length <= cols) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      if (word.length <= cols) {
        current = word;
      } else {
        current = '';
        for (let i = 0; i < word.length; i += cols) {
          lines.push(word.slice(i, i + cols));
        }
      }
    }
  }
  if (current) lines.push(current);
  if (lines.length === 0) lines.push('');
  if (lines.length === 1) lines.push('');

  const rows = lines.map((line) => {
    const padded = line.padEnd(cols, ' ');
    return Array.from(padded).slice(0, cols);
  });

  return { rows, cols };
}
