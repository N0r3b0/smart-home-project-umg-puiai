import { useState } from 'react';
import { Loader2, ServerCrash } from 'lucide-react';
import { useSmartHome } from './hooks/useSmartHome';
import { Header } from './components/Header';
import { DeviceCard } from './components/DeviceCard';
import { ActivityFeed } from './components/ActivityFeed';
import { ActivityDrawer } from './components/ActivityDrawer';

function App() {
  const { devices, connected, loading, error, activity, toggleDevice } =
    useSmartHome();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <Header
        connected={connected}
        deviceCount={devices.length}
        onOpenActivity={() => setDrawerOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:py-6">
        <div className="lg:flex lg:items-start lg:gap-6">
          <section className="min-w-0 flex-1">
            {loading && devices.length === 0 ? (
              <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-700/60 bg-slate-800 py-20 text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin" />
                Ładowanie urządzeń…
              </div>
            ) : error && devices.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/5 py-20 text-center text-rose-300">
                <ServerCrash className="h-8 w-8" />
                <div>
                  <p className="font-medium">Nie można połączyć z serwerem</p>
                  <p className="mt-1 text-sm text-rose-400/80">{error}</p>
                </div>
              </div>
            ) : devices.length === 0 ? (
              <div className="rounded-2xl border border-slate-700/60 bg-slate-800 py-20 text-center text-slate-400">
                Brak urządzeń.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                {devices.map((device) => (
                  <DeviceCard
                    key={device.id}
                    device={device}
                    onToggle={toggleDevice}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Desktop sidebar. */}
          <aside className="hidden lg:sticky lg:top-24 lg:block lg:w-80 lg:shrink-0">
            <ActivityFeed activity={activity} />
          </aside>
        </div>
      </main>

      {/* Mobile bottom-sheet drawer. */}
      <ActivityDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activity={activity}
      />
    </div>
  );
}

export default App;
