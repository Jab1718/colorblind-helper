/** popup/src/components/ToggleSwitch.jsx */
import { h } from 'preact';

export default function ToggleSwitch({ checked, onChange }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      class={`relative inline-flex w-10 h-5 rounded-full transition-colors
        ${checked ? 'bg-indigo-500' : 'bg-gray-300 dark:bg-gray-700'}`}
    >
      <span class={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow
        transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  );
}
