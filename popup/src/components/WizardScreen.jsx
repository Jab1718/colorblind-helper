/** popup/src/components/WizardScreen.jsx */
import { h } from 'preact';
import { useState } from 'preact/hooks';

const PAIRS = [
  {
    id: 'pair1',
    colorA: '#C83200',
    colorB: '#32C800',
    labelA: 'Đỏ cam',
    labelB: 'Xanh lá',
    type: 'deuteranopia',
  },
  {
    id: 'pair2',
    colorA: '#8B0000',
    colorB: '#3D1C02',
    labelA: 'Đỏ đậm',
    labelB: 'Nâu đen',
    type: 'protanopia',
  },
  {
    id: 'pair3',
    colorA: '#0047AB',
    colorB: '#FFD700',
    labelA: 'Xanh lam',
    labelB: 'Vàng',
    type: 'tritanopia',
  },
];

export default function WizardScreen({ onDone }) {
  const [selected, setSelected] = useState(null);

  const handleConfirm = () => {
    if (!selected) return;
    const pair = PAIRS.find((p) => p.id === selected);
    onDone(pair.type);
  };

  return (
    <div class="w-72 p-4 font-sans bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">

      {/* Header */}
      <h1 class="text-base font-semibold mb-1">Thiết lập bộ lọc</h1>
      <p class="text-xs text-gray-500 dark:text-gray-400 mb-4">
        Cặp màu nào dưới đây bạn thấy <span class="font-medium text-gray-700 dark:text-gray-300">khó phân biệt nhất</span>?
      </p>

      {/* Color pairs */}
      <div class="flex flex-col gap-2 mb-4">
        {PAIRS.map((pair) => (
          <button
            key={pair.id}
            onClick={() => setSelected(pair.id)}
            class={`flex items-center gap-3 p-3 rounded-lg border transition-all text-left
              ${selected === pair.id
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-500'
              }`}
          >
            {/* Color swatches */}
            <div class="flex items-center gap-1 shrink-0">
              <span
                class="w-7 h-7 rounded"
                style={{ backgroundColor: pair.colorA }}
              />
              <span class="text-gray-400 text-xs">vs</span>
              <span
                class="w-7 h-7 rounded"
                style={{ backgroundColor: pair.colorB }}
              />
            </div>

            {/* Labels */}
            <span class="text-xs text-gray-600 dark:text-gray-300">
              {pair.labelA} &amp; {pair.labelB}
            </span>

            {/* Selected indicator */}
            <span class={`ml-auto w-4 h-4 rounded-full border-2 shrink-0
              ${selected === pair.id
                ? 'border-indigo-500 bg-indigo-500'
                : 'border-gray-300 dark:border-gray-600'
              }`}
            />
          </button>
        ))}
      </div>

      {/* Confirm button */}
      <button
        onClick={handleConfirm}
        disabled={!selected}
        class={`w-full py-2 rounded-lg text-sm font-medium transition-colors
          ${selected
            ? 'bg-indigo-500 hover:bg-indigo-600 text-white'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
          }`}
      >
        Áp dụng bộ lọc
      </button>
    </div>
  );
}
