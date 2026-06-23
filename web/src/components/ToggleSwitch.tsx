interface ToggleSwitchProps {
  on: boolean;
}

/**
 * Presentational on/off switch visual. It is intentionally NOT a button so it
 * can live inside a larger tappable control (see DeviceCard) without nesting
 * interactive elements.
 */
export function ToggleSwitch({ on }: ToggleSwitchProps) {
  return (
    <span
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-300 ${
        on ? 'bg-amber-400' : 'bg-slate-600'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${
          on ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </span>
  );
}
