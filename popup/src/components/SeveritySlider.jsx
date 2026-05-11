/** popup/src/components/SeveritySlider.jsx */
import { h } from 'preact';

export default function SeveritySlider({ value, onChange, disabled }) {
  const handleChange = (e) => {
    onChange(Number(e.target.value) / 100);
  };

  return (
    <input
      type="range"
      min="0"
      max="100"
      value={Math.round(value * 100)}
      onInput={handleChange}
      disabled={disabled}
      class="w-full accent-indigo-500 disabled:opacity-40"
    />
  );
}
