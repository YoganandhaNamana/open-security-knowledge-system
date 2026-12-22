import {StrictMode, Suspense, lazy, useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
const Shell = lazy(() => import('./osks2/App.tsx'));
import './index.css';

const Root = () => {
  const [isV2, setIsV2] = useState(window.location.hash.match(/^#\/v2(\/|\?|$)/) !== null);
  useEffect(() => {
    const handleHashChange = () => setIsV2(window.location.hash.match(/^#\/v2(\/|\?|$)/) !== null);
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);
  return isV2 ? (
    <Suspense fallback={<div className="flex h-screen items-center justify-center bg-[#020617] text-white">Loading OSKS 2.0...</div>}>
      <Shell />
    </Suspense>
  ) : <App />;
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
