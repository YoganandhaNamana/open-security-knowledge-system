export default function Shell({ theme, toggleTheme }: { theme: 'light' | 'dark', toggleTheme: () => void }) {
  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950 text-white' : 'bg-white text-slate-900'} transition-colors duration-300`}>
      <header className="flex items-center justify-between p-4 border-b">
        <h1 className="text-xl font-bold">OSKS 2.0</h1>
        <button
            onClick={toggleTheme}
            className="rounded border p-3 flex items-center justify-center min-h-[44px] min-w-[44px] focus:outline-none focus:ring-2 focus:ring-sky-500"
            aria-pressed={theme === 'dark'}
            aria-label="Toggle Theme"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </header>
      <main className="p-4">
        <h2 className="text-2xl mb-4 font-bold">Dashboard</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border p-4 rounded focus-within:ring-2 focus-within:ring-sky-500 min-h-[44px]">Continue Learning</div>
          <div className="border p-4 rounded focus-within:ring-2 focus-within:ring-sky-500 min-h-[44px]">Today's Mission</div>
          <div className="border p-4 rounded focus-within:ring-2 focus-within:ring-sky-500 min-h-[44px]">Quick-launch</div>
        </div>
        <h3 className="text-xl mt-6 mb-2 font-bold">Flagship Lessons</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border p-4 rounded opacity-50 cursor-not-allowed">TCP vs UDP (Coming soon)</div>
          <div className="border p-4 rounded opacity-50 cursor-not-allowed">DNS (Coming soon)</div>
          <div className="border p-4 rounded opacity-50 cursor-not-allowed">Phishing (Coming soon)</div>
        </div>
      </main>
    </div>
  );
}
