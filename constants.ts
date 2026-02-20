
export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const transposeChord = (chord: string, semitones: number): string => {
  if (semitones === 0) return chord;
  
  // Regex to find the root note (e.g., "F#", "Bb", "C")
  const regex = /^([A-G][#b]?)(.*)$/;
  const match = chord.match(regex);
  if (!match) return chord;

  const [_, root, suffix] = match;
  
  // Normalize root (e.g., Bb to A#)
  let normalizedRoot = root;
  if (root === 'Bb') normalizedRoot = 'A#';
  if (root === 'Db') normalizedRoot = 'C#';
  if (root === 'Eb') normalizedRoot = 'D#';
  if (root === 'Gb') normalizedRoot = 'F#';
  if (root === 'Ab') normalizedRoot = 'G#';

  const index = NOTES.indexOf(normalizedRoot);
  if (index === -1) return chord;

  const newIndex = (index + semitones + 12) % 12;
  return NOTES[newIndex] + suffix;
};
