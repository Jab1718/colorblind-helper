/** popup/src/components/FilterSelector.jsx */
import { h } from 'preact';

const LABELS = {
  protanopia:   'Protan',
  deuteranopia: 'Deutan',
  tritanopia:   'Tritan',
};

export default function FilterSelector({ types, selected, onSelect, disabled }) {
  return (
    <div class="flex gap-2">
      {types.map((t) => (
        <button
          key={t}
          onClick={() => !disabled && onSelect(t)}
          class={`flex-1 py-1 text-xs rounded-md border transition-colors
            ${selected === t
              ? 'bg-indigo-500 text-white border-indigo-500'
              : 'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400'}
            ${disabled ? 'opacity-40 cursor-not-allowed' : 'hover:border-indigo-400'}`}
        >
          {LABELS[t]}
        </button>
      ))}
    </div>
  );
}
