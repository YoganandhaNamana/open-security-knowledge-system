type OnboardingData = {
  goal?: string;
  level?: 'beginner' | 'intermediate' | 'advanced';
  hours?: number;
};

type StorageSchema = {
  version: string;
  theme: 'light' | 'dark';
  onboardingDone: boolean;
  onboardingData: OnboardingData;
  introDone: boolean;
};

const SCHEMA_VERSION = '1';

const getInitialState = <K extends keyof StorageSchema>(key: K): StorageSchema[K] | null => {
  if (key === 'theme') return 'dark' as StorageSchema[K];
  if (key === 'version') return SCHEMA_VERSION as StorageSchema[K];
  if (key === 'onboardingDone') return false as StorageSchema[K];
  if (key === 'introDone') return false as StorageSchema[K];
  return null;
};

const isValidSchema = (data: any): data is StorageSchema => {
    return data && data.version === SCHEMA_VERSION;
};

const validateValue = <K extends keyof StorageSchema>(key: K, value: any): value is StorageSchema[K] => {
    if (key === 'theme') return value === 'light' || value === 'dark';
    if (key === 'onboardingDone' || key === 'introDone') return typeof value === 'boolean';
    if (key === 'version') return typeof value === 'string';
    if (key === 'onboardingData') {
        if (typeof value !== 'object') return false;
        if (value.level && !['beginner', 'intermediate', 'advanced'].includes(value.level)) return false;
        if (value.hours && typeof value.hours !== 'number') return false;
        return true;
    }
    return false;
};

export const getStorageItem = <K extends keyof StorageSchema>(key: K): StorageSchema[K] | null => {
  try {
    const item = localStorage.getItem(`osks2_${key}`);
    if (!item) return getInitialState(key);
    const parsed = JSON.parse(item);
    if (validateValue(key, parsed)) {
        return parsed;
    }
    return getInitialState(key);
  } catch (e) {
    console.error('Storage read error:', e);
    return getInitialState(key);
  }
};

export const setStorageItem = <K extends keyof StorageSchema>(key: K, value: StorageSchema[K]): void => {
  try {
    if (validateValue(key, value)) {
        localStorage.setItem(`osks2_${key}`, JSON.stringify(value));
    }
  } catch (e) {
    console.error('Storage write error:', e);
  }
};
