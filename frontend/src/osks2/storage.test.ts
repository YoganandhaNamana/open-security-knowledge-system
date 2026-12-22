import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getStorageItem, setStorageItem } from './storage';

// Mock localStorage directly without window
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value.toString(); },
    clear: () => { store = {}; },
    removeItem: (key: string) => { delete store[key]; }
  };
})();

// Provide the mock to the environment
vi.stubGlobal('localStorage', localStorageMock);

describe('storage.ts', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('should return default theme when nothing is stored', () => {
    expect(getStorageItem('theme')).toBe('dark');
  });

  it('should persist and retrieve theme', () => {
    setStorageItem('theme', 'light');
    expect(getStorageItem('theme')).toBe('light');
  });

  it('should return default for invalid storage value', () => {
    localStorage.setItem('osks2_theme', JSON.stringify('invalid'));
    expect(getStorageItem('theme')).toBe('dark');
  });

  it('should handle malformed JSON gracefully', () => {
    localStorage.setItem('osks2_theme', 'invalid-json');
    expect(getStorageItem('theme')).toBe('dark');
  });

  it('should validate onboarding data', () => {
      const data = { goal: 'test', level: 'beginner' as const, hours: 10 };
      setStorageItem('onboardingData', data);
      expect(getStorageItem('onboardingData')).toEqual(data);
  });

  it('should invalidate incorrect onboarding data', () => {
      localStorage.setItem('osks2_onboardingData', JSON.stringify({ level: 'invalid' }));
      expect(getStorageItem('onboardingData')).toBeNull();
  });
});
