import { createContext, useContext } from 'react';

export type FontScaleOption = 1 | 1.15 | 1.3;
export type ContrastMode = 'museum' | 'aaa';
export type ReadingMode = 'standard' | 'clean';

export interface AccessibilityContextValue {
  fontScale: FontScaleOption;
  setFontScale: (scale: FontScaleOption) => void;
  contrast: ContrastMode;
  toggleContrast: () => void;
  readingMode: ReadingMode;
  toggleReadingMode: () => void;
  muted: boolean;
  toggleMuted: () => void;
  isSpeaking: boolean;
  speakText: (text: string) => void;
  stopSpeaking: () => void;
  speechSupported: boolean;
}

export const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return ctx;
}
