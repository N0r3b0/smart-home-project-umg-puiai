import { History } from 'lucide-react';

interface HeaderProps {
  connected: boolean;
  deviceCount: number;
  onOpenActivity: () => void;
}

/** Sticky top app bar with the Jonkler logo, connection status and (on mobile) the activity button. */
export function Header({ connected, deviceCount, onOpenActivity }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src="/icons/apple-touch-icon.png"
            alt="Jonkler"
            className="h-10 w-10 shrink-0 rounded-xl ring-1 ring-slate-700"
          />
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold leading-tight tracking-tight text-white">
              Smart Home
            </h1>
            <p className="text-xs text-slate-400">
              {deviceCount}{' '}
              {deviceCount === 1 ? 'urządzenie' : 'urządzeń'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ring-1 ${
              connected
                ? 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/30'
                : 'bg-rose-500/10 text-rose-400 ring-rose-500/30'
            }`}
          >
            <span className="relative flex h-2.5 w-2.5">
              {connected && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                  connected ? 'bg-emerald-400' : 'bg-rose-500'
                }`}
              />
            </span>
            <span className="hidden xs:inline">
              {connected ? 'Online' : 'Offline'}
            </span>
          </div>

          {/* Activity drawer trigger – mobile only. */}
          <button
            type="button"
            onClick={onOpenActivity}
            aria-label="Pokaż ostatnie aktywności"
            className="flex h-11 w-11 items-center justify-center rounded-full text-slate-300 ring-1 ring-slate-700 hover:bg-slate-800 lg:hidden"
          >
            <History className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
