/** popup/src/components/MainScreen.jsx */
import { h } from 'preact';
import ToggleSwitch   from './ToggleSwitch';
import SeveritySlider from './SeveritySlider';

const TYPE_LABEL = {
  protanopia:   'Protanopia',
  deuteranopia: 'Deuteranopia',
  tritanopia:   'Tritanopia',
};

export default function MainScreen({ state, onToggle, onSeverity, onRecalibrate }) {
  return (
    <div class="w-72 p-4 font-sans bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">

      {/* Header */}
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-base font-semibold tracking-tight">Daltonize</h1>
        <ToggleSwitch
          checked={state.enabled}
          onChange={onToggle}
        />
      </div>

      {/* Active filter type — read only, set by wizard */}
      <div class="mb-4 px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-between">
        <div>
          <p class="text-xs text-gray-400 dark:text-gray-500 mb-0.5">Bộ lọc đang dùng</p>
          <p class="text-sm font-medium">{TYPE_LABEL[state.filterType] ?? '—'}</p>
        </div>
        <button
          onClick={onRecalibrate}
          class="text-xs text-indigo-500 hover:text-indigo-600 transition-colors"
        >
          Đổi
        </button>
      </div>

      {/* Intensity slider */}
      <section class="mb-4">
        <label class="block text-xs text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">
          Cường độ — {Math.round(state.severity * 100)}%
        </label>
        <SeveritySlider
          value={state.severity}
          onChange={onSeverity}
          disabled={!state.enabled}
        />
      </section>

      {/* Footer */}
      <p class="text-xs text-gray-400 dark:text-gray-600 text-center">
        Toggle: <kbd class="font-mono bg-gray-100 dark:bg-gray-800 px-1 rounded">Ctrl+Shift+L</kbd>
      </p>
    </div>
  );
}
