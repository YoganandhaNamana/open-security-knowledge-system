import { useState, useEffect } from 'react';
import { getStorageItem, setStorageItem } from './storage';
import Shell from './Shell';
import Intro from './Intro';
import Onboarding from './Onboarding';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getStorageItem('theme') || 'dark');
  const [introDone, setIntroDone] = useState(getStorageItem('introDone') || false);
  const [onboardingDone, setOnboardingDone] = useState(getStorageItem('onboardingDone') || false);

  useEffect(() => {
    document.documentElement.className = theme;
    setStorageItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

  if (!introDone) return <Intro onComplete={() => { setIntroDone(true); }} />;
  if (!onboardingDone) return <Onboarding onComplete={() => { setOnboardingDone(true); }} />;
  return <Shell theme={theme} toggleTheme={toggleTheme} />;
}
