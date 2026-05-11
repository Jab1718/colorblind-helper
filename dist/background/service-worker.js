/**
 * background/service-worker.js
 *
 * Responsibilities:
 *  1. Single source of truth for extension state
 *  2. Compute filterValues (matrix string) whenever type/severity changes
 *     — keeps matrix math OUT of the content script
 *  3. Broadcast STATE_UPDATE to all relevant tabs
 *  4. Handle keyboard shortcut (toggle)
 *  5. Persist state to chrome.storage.sync
 *
 * NOTE: Service workers are stateless between events in MV3.
 * Always read from storage before writing; never rely on in-memory vars
 * surviving across separate event invocations.
 */

import { buildMatrix, toSVGFilterValues } from '../filters/matrices.js';

// ---------------------------------------------------------------------------
// Storage helpers
// ---------------------------------------------------------------------------

const DEFAULT_STATE = {
  enabled: false,
  filterType: 'deuteranopia',
  severity: 1.0,
  whitelist: [],           // domains where filter is never applied
};

async function getState() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(DEFAULT_STATE, resolve);
  });
}

async function saveState(partial) {
  return new Promise((resolve) => {
    chrome.storage.sync.set(partial, resolve);
  });
}

// ---------------------------------------------------------------------------
// Matrix computation
// ---------------------------------------------------------------------------

function computeFilterValues(type, severity) {
  const matrix = buildMatrix(type, severity);
  return toSVGFilterValues(matrix);
}

// ---------------------------------------------------------------------------
// Broadcast to tabs
// ---------------------------------------------------------------------------

async function broadcastToTabs(payload) {
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (!tab.id || !tab.url?.startsWith('http')) continue; // skip chrome:// etc.

    // Check whitelist
    const { whitelist } = await getState();
    const hostname = new URL(tab.url).hostname;
    if (whitelist.some((domain) => hostname.endsWith(domain))) continue;

    chrome.tabs.sendMessage(tab.id, { type: 'STATE_UPDATE', payload }).catch(() => {
      // Tab may not have content script — ignore silently
    });
  }
}

// ---------------------------------------------------------------------------
// Public action: update state and push to all tabs
// ---------------------------------------------------------------------------

async function applyStateChange(partial) {
  const state = await getState();
  const next = { ...state, ...partial };

  // Always recompute filterValues when type or severity changes
  if ('filterType' in partial || 'severity' in partial) {
    next.filterValues = computeFilterValues(next.filterType, next.severity);
  }

  await saveState(next);

  await broadcastToTabs({
    enabled:      next.enabled,
    type:         next.filterType,
    severity:     next.severity,
    filterValues: next.filterValues,
  });
}

// ---------------------------------------------------------------------------
// Event: keyboard shortcut
// ---------------------------------------------------------------------------

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'toggle-filter') return;
  const { enabled } = await getState();
  await applyStateChange({ enabled: !enabled });
});

// ---------------------------------------------------------------------------
// Event: messages from popup
// ---------------------------------------------------------------------------

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  switch (message.type) {

    case 'GET_STATE':
      getState().then(sendResponse);
      return true; // keep channel open for async response

    case 'SET_ENABLED':
      applyStateChange({ enabled: message.payload }).then(() => sendResponse({ ok: true }));
      return true;

    case 'SET_FILTER_TYPE':
      applyStateChange({ filterType: message.payload }).then(() => sendResponse({ ok: true }));
      return true;

    case 'SET_SEVERITY':
      applyStateChange({ severity: message.payload }).then(() => sendResponse({ ok: true }));
      return true;

    case 'SET_WHITELIST':
      applyStateChange({ whitelist: message.payload }).then(() => sendResponse({ ok: true }));
      return true;

    // TODO (Phase 3): 'SET_CUSTOM_MATRIX'
  }
});

// ---------------------------------------------------------------------------
// Init: compute filterValues on fresh install if missing
// ---------------------------------------------------------------------------

chrome.runtime.onInstalled.addListener(async () => {
  const state = await getState();
  if (!state.filterValues) {
    await saveState({
      ...DEFAULT_STATE,
      filterValues: computeFilterValues(DEFAULT_STATE.filterType, DEFAULT_STATE.severity),
    });
  }
});
