import { useState, useEffect } from 'react';
import { setStorageItem } from './storage';

export default function Intro({ onComplete }: { onComplete: () => void }) {
  const [motion, setMotion] = useState(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [packet, setPacket] = useState<number | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = () => setMotion(!mediaQuery.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
        setStorageItem('introDone', true);
        onComplete();
    }, 6000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  const handleComplete = () => {
      setStorageItem('introDone', true);
      onComplete();
  };

  const handleNodeClick = (node: number) => {
      setPacket(node);
      setTimeout(() => setPacket(null), 1000);
  };

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-[#020617] text-white p-4">
      <h1 className="text-4xl font-bold">OSKS 2.0</h1>
      <p className="text-xl text-slate-400 mb-8">Understand. Simulate. Master.</p>

      <div className="relative mb-8 h-64 w-64 border rounded p-4">
        {motion ? (
            <svg className="w-full h-full" viewBox="0 0 100 100">
                <line x1="10" y1="50" x2="90" y2="50" stroke="white" strokeWidth="2" />
                <circle cx="10" cy="50" r="5" fill={packet === 1 ? 'sky' : 'white'} tabIndex={0} role="button" aria-label="Node 1" onClick={() => handleNodeClick(1)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleNodeClick(1)} />
                <circle cx="90" cy="50" r="5" fill={packet === 2 ? 'sky' : 'white'} tabIndex={0} role="button" aria-label="Node 2" onClick={() => handleNodeClick(2)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleNodeClick(2)} />
                {packet && <circle cx={packet === 1 ? 10 : 90} cy="50" r="3" fill="sky" className="animate-ping" />}
            </svg>
        ) : (
            <div className="text-center text-slate-400">Static node graphic showing network simulation.</div>
        )}
      </div>

      <button onClick={handleComplete} className="rounded bg-sky-600 px-6 py-2 hover:bg-sky-500">Skip intro</button>
    </div>
  );
}
