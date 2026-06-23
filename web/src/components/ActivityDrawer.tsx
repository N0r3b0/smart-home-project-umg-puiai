import { X } from 'lucide-react';
import type { ActivityEntry } from '../types';
import { ActivityHeader, ActivityList } from './ActivityFeed';

interface ActivityDrawerProps {
  open: boolean;
  onClose: () => void;
  activity: ActivityEntry[];
}

/** Bottom-sheet drawer holding the activity feed on mobile (<lg). */
export function ActivityDrawer({ open, onClose, activity }: ActivityDrawerProps) {
  return (
    <div
      className={`fixed inset-0 z-40 lg:hidden ${
        open ? '' : 'pointer-events-none'
      }`}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Zamknij"
        onClick={onClose}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Sheet */}
      <div
        className={`absolute inset-x-0 bottom-0 flex max-h-[80vh] flex-col rounded-t-3xl border-t border-slate-700 bg-slate-800 pb-[env(safe-area-inset-bottom)] shadow-2xl transition-transform duration-300 ${
          open ? 'translate-y-0' : 'translate-y-full'
        }`}
        role="dialog"
        aria-modal="true"
      >
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-slate-600" />

        <div className="flex items-center justify-between px-5 py-4">
          <ActivityHeader />
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij"
            className="flex h-11 w-11 items-center justify-center rounded-full text-slate-400 hover:bg-slate-700/50 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
          <ActivityList activity={activity} />
        </div>
      </div>
    </div>
  );
}
