/**
 * popup/src/App.jsx
 *
 * Router logic:
 *  - wizardDone === false (or missing) → show WizardScreen
 *  - wizardDone === true               → show MainScreen
 *  - onRecalibrate                     → reset wizardDone → show WizardScreen again
 */

import { h } from 'preact';
import { useState, useEffect, useRef } from 'preact/hooks';

import WizardScreen from './components/WizardScreen';
import MainScreen   from './components/MainScreen';

export default function App() {
  const [state, setState]           = useState(null);   // null = loading
  const [wizardDone, setWizardDone] = useState(null);   // null = loading
  const severityTimer               = useRef(null);

  // ── Load state on mount ──────────────────────────────────────────────────
  useEffect(() => {
    chrome.runtime.sendMessage({ type: 'GET_STATE' }, (response) => {
      setState(response);
    });

    chrome.storage.local.get(['wizardDone'], (data) => {
      setWizardDone(data.wizardDone ?? false);
    });
  }, []);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const send = (type, payload) => {
    chrome.runtime.sendMessage({ type, payload });
  };

  const handleToggle = (v) => {
    send('SET_ENABLED', v);
    setState((s) => ({ ...s, enabled: v }));
  };

  const handleSeverity = (v) => {
    // Optimistic UI update immediately, debounce the actual message
    // 600ms debounce → max ~100 writes/min, under chrome.storage.sync quota (120/min)
    setState((s) => ({ ...s, severity: v }));
    clearTimeout(severityTimer.current);
    severityTimer.current = setTimeout(() => send('SET_SEVERITY', v), 600);
  };

  const handleRecalibrate = () => {
    chrome.storage.local.set({ wizardDone: false });
    setWizardDone(false);
  };

  const handleWizardDone = (filterType) => {
    // 1. Disable trước để clear filter cũ
    send('SET_ENABLED', false);

    // 2. Apply type mới sau 50ms để service worker xử lý kịp
    setTimeout(() => {
      send('SET_FILTER_TYPE', filterType);
      send('SET_ENABLED', true);
    }, 50);

    // 3. Mark wizard done
    chrome.storage.local.set({ wizardDone: true });

    // 4. Update local state
    setState((s) => ({ ...s, filterType, enabled: true }));
    setWizardDone(true);
  };

  // ── Loading ───────────────────────────────────────────────────────────────
  if (state === null || wizardDone === null) {
    return (
      <div class="flex items-center justify-center h-24 w-72
                  bg-white dark:bg-gray-900 text-gray-400 text-sm">
        Đang tải…
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────
  if (!wizardDone) {
    return <WizardScreen onDone={handleWizardDone} />;
  }

  return (
    <MainScreen
      state={state}
      onToggle={handleToggle}
      onSeverity={handleSeverity}
      onRecalibrate={handleRecalibrate}
    />
  );
}
