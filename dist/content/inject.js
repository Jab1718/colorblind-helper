/**
 * content/inject.js
 *
 * Responsibilities:
 *  1. Inject inline SVG filter into the live document
 *  2. Apply / remove CSS filter on <html> tag
 *  3. Re-inject if a SPA replaces DOM nodes (MutationObserver)
 *  4. Listen for state updates from the service worker
 *
 * Intentionally zero dependencies — this file must stay vanilla JS.
 */

const FILTER_ID = 'daltonize-filter';
const CONTAINER_ID = 'daltonize-svg-container';

// ---------------------------------------------------------------------------
// State (populated on init via chrome.storage)
// ---------------------------------------------------------------------------
let currentState = {
  enabled: false,
  type: 'deuteranopia',   // 'protanopia' | 'deuteranopia' | 'tritanopia'
  severity: 1.0,          // 0.0 → 1.0
  filterValues: null,     // pre-computed SVG string, set by service worker
};

// ---------------------------------------------------------------------------
// SVG injection
// ---------------------------------------------------------------------------

function injectFilter() {
  // Guard: don't double-inject
  if (document.getElementById(CONTAINER_ID)) return;

  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.id = CONTAINER_ID;
  svg.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
  svg.setAttribute('aria-hidden', 'true');

  svg.innerHTML = `
    <defs>
      <filter id="${FILTER_ID}" color-interpolation-filters="sRGB">
        <feColorMatrix
          id="daltonize-matrix"
          type="matrix"
          values="${currentState.filterValues ?? identityValues()}"
        />
      </filter>
    </defs>`;

  // Append to <body> if available, fall back to <html>
  (document.body ?? document.documentElement).appendChild(svg);
}

function updateFilterValues(values) {
  const el = document.getElementById('daltonize-matrix');
  if (el) el.setAttribute('values', values);
  else injectFilter(); // SVG was removed — re-inject with new values
}

function applyCSS(enabled) {
  const root = document.documentElement;
  if (enabled) {
    root.style.filter = `url(#${FILTER_ID})`;
  } else {
    // Only remove OUR filter; don't clobber other filters the page may set
    const current = root.style.filter;
    root.style.filter = current.replace(`url(#${FILTER_ID})`, '').trim();
  }
}

function identityValues() {
  return '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0';
}

// ---------------------------------------------------------------------------
// Full render cycle
// ---------------------------------------------------------------------------

function render() {
  if (currentState.enabled) {
    injectFilter();
    if (currentState.filterValues) {
      updateFilterValues(currentState.filterValues);
    }
  }
  applyCSS(currentState.enabled);
}

// ---------------------------------------------------------------------------
// SPA resilience — MutationObserver
// ---------------------------------------------------------------------------

const debounce = (fn, ms) => {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms); };
};

/**
 * Check both conditions:
 *  - SVG container exists in DOM
 *  - CSS filter is applied to <html>
 */
function needsReinject() {
  if (!currentState.enabled) return false;
  const svgMissing = !document.getElementById(CONTAINER_ID);
  const cssMissing = !document.documentElement.style.filter.includes(FILTER_ID);
  return svgMissing || cssMissing;
}

const handleMutation = debounce(() => {
  if (needsReinject()) render();
}, 150); // 150ms debounce — enough to let SPA finish its render cycle

const observer = new MutationObserver(handleMutation);
observer.observe(document.documentElement, { childList: true, subtree: true });

// ---------------------------------------------------------------------------
// Message bus — listen for updates from service worker
// ---------------------------------------------------------------------------

chrome.runtime.onMessage.addListener((message) => {
  switch (message.type) {
    case 'STATE_UPDATE':
      currentState = { ...currentState, ...message.payload };
      render();
      break;

    // TODO (Phase 2): 'HOVER_QUERY', 'CHART_DETECTED'
  }
});

// ---------------------------------------------------------------------------
// Init — read persisted state on page load
// ---------------------------------------------------------------------------

chrome.storage.sync.get(['enabled', 'filterType', 'severity', 'filterValues'], (data) => {
  currentState = {
    enabled:      data.enabled      ?? false,
    type:         data.filterType   ?? 'deuteranopia',
    severity:     data.severity     ?? 1.0,
    filterValues: data.filterValues ?? null,
  };
  render();
});