import { History } from 'lucide-react';
import type { ActivityEntry } from '../types';

interface ActivityFeedProps {
  activity: ActivityEntry[];
}

function formatTime(at: number): string {
  return new Date(at).toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/** Reusable title row for the activity feed. */
export function ActivityHeader() {
  return (
    <div className="flex items-center gap-2">
      <History className="h-5 w-5 text-indigo-400" />
      <h2 className="font-semibold text-white">Ostatnie aktywności</h2>
    </div>
  );
}

/** The scrollable list of events (no surrounding card). */
export function ActivityList({ activity }: ActivityFeedProps) {
  if (activity.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center py-8 text-center text-sm text-slate-500">
        Oczekiwanie na zdarzenia z urządzeń…
      </div>
    );
  }

  return (
    <ul className="scrollbar-thin space-y-2 overflow-y-auto">
      {activity.map((entry) => (
        <li
          key={entry.id}
          className="flex animate-fade-in items-center justify-between gap-3 rounded-lg bg-slate-900/50 px-3 py-3"
        >
          <p className="min-w-0 truncate text-sm text-slate-200">
            <span className="font-medium text-white">{entry.deviceName}</span>{' '}
            <span className="text-slate-400">{entry.message}</span>
          </p>
          <time className="shrink-0 font-mono text-xs text-slate-500">
            {formatTime(entry.at)}
          </time>
        </li>
      ))}
    </ul>
  );
}

/** Desktop sidebar card variant. */
export function ActivityFeed({ activity }: ActivityFeedProps) {
  return (
    <section className="flex max-h-[calc(100vh-7rem)] flex-col rounded-2xl border border-slate-700/60 bg-slate-800 p-5 shadow-lg">
      <div className="mb-4">
        <ActivityHeader />
      </div>
      <div className="min-h-0 flex-1 overflow-hidden">
        <ActivityList activity={activity} />
      </div>
    </section>
  );
}
