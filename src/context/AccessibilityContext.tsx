import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { AccessibilityContext } from './useAccessibility';
import type { ContrastMode, FontScaleOption, ReadingMode } from './useAccessibility';

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [fontScale, setFontScale] = useState<FontScaleOption>(1);
  const [contrast, setContrast] = useState<ContrastMode>('museum');
  const [readingMode, setReadingMode] = useState<ReadingMode>('standard');
  const [muted, setMuted] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', String(fontScale));
  }, [fontScale]);

  useEffect(() => {
    document.documentElement.dataset.contrast = contrast;
  }, [contrast]);

  useEffect(() => {
    document.documentElement.dataset.reading = readingMode;
  }, [readingMode]);

  const stopSpeaking = useCallback(() => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [speechSupported]);

  const speakText = useCallback(
    (text: string) => {
      if (!speechSupported || !text.trim()) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fr-FR';
      utterance.rate = 1;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [speechSupported]
  );

  useEffect(() => {
    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechSupported]);

  const toggleContrast = useCallback(() => {
    setContrast((prev) => (prev === 'museum' ? 'aaa' : 'museum'));
  }, []);

  const toggleReadingMode = useCallback(() => {
    setReadingMode((prev) => (prev === 'standard' ? 'clean' : 'standard'));
  }, []);

  const toggleMuted = useCallback(() => {
    setMuted((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({
      fontScale,
      setFontScale,
      contrast,
      toggleContrast,
      readingMode,
      toggleReadingMode,
      muted,
      toggleMuted,
      isSpeaking,
      speakText,
      stopSpeaking,
      speechSupported,
    }),
    [
      fontScale,
      contrast,
      toggleContrast,
      readingMode,
      toggleReadingMode,
      muted,
      toggleMuted,
      isSpeaking,
      speakText,
      stopSpeaking,
      speechSupported,
    ]
  );

  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>;
}
