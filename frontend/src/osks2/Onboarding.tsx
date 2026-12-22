import { useState } from 'react';
import { setStorageItem } from './storage';

export default function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [data, setData] = useState<{goal?: string, level?: 'beginner' | 'intermediate' | 'advanced', hours?: number}>({});

  const save = () => {
    // Basic validation
    if (data.level && !['beginner', 'intermediate', 'advanced'].includes(data.level)) return;
    if (data.hours !== undefined && (data.hours < 0 || data.hours > 168)) return;

    setStorageItem('onboardingData', {
        goal: data.goal || '',
        level: data.level || 'beginner',
        hours: data.hours || 0
    });
    setStorageItem('onboardingDone', true);
    onComplete();
  };

  const handleSkip = () => {
    setStorageItem('onboardingDone', true);
    onComplete();
  };

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-[#020617] text-white p-4">
      <h2 className="mb-6 text-2xl font-bold">Onboarding</h2>
      <input className="mb-3 rounded border bg-slate-800 p-2 w-64" placeholder="Learning Goal (optional)" onChange={e => setData({...data, goal: e.target.value})} />
      <select className="mb-3 rounded border bg-slate-800 p-2 w-64" onChange={e => setData({...data, level: e.target.value as any})}>
        <option value="">Select Level (optional)</option>
        <option value="beginner">Beginner</option>
        <option value="intermediate">Intermediate</option>
        <option value="advanced">Advanced</option>
      </select>
      <input type="number" className="mb-6 rounded border bg-slate-800 p-2 w-64" placeholder="Weekly Hours (optional)" onChange={e => setData({...data, hours: parseInt(e.target.value) || undefined})} />
      <div className="flex gap-4">
        <button onClick={save} className="rounded bg-sky-600 px-6 py-2 hover:bg-sky-500">Continue</button>
        <button onClick={handleSkip} className="text-slate-400 hover:text-white">Skip</button>
      </div>
    </div>
  );
}
