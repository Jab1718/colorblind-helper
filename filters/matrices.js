/**
 * filters/matrices.js
 * 
 * Source of truth for all color transformation matrices.
 * Based on Brettel (1997) model, simplified to single half-plane (D65 white point).
 *
 * Format: flat array [a11,a12,a13, a21,a22,a23, a31,a32,a33]
 * matching feColorMatrix `type="matrix"` values order (row-major, 4x5 — alpha/bias cols = identity).
 *
 * Full feColorMatrix values string = 20 values:
 *   R' = a11*R + a12*G + a13*B + 0*A + 0
 *   G' = a21*R + a22*G + a23*B + 0*A + 0
 *   B' = a31*R + a32*G + a33*B + 0*A + 0
 *   A' = 0    + 0    + 0    + 1*A + 0
 */

/** Identity — no transformation */
export const IDENTITY = [
  1, 0, 0,
  0, 1, 0,
  0, 0, 1,
];

/**
 * Full-severity simulation matrices (s = 1.0)
 * These represent what a person with complete cone absence would see.
 * Source: Viénot, Brettel & Mollon (1999) — sRGB approximations
 */
export const FULL_SEVERITY = {
  /** Protanopia — L-cone absent (red-blind) */
  protanopia: [
    0.56667, 0.43333, 0,
    0.55833, 0.44167, 0,
    0,       0.24167, 0.75833,
  ],

  /** Deuteranopia — M-cone absent (green-blind) */
  deuteranopia: [
    0.625,   0.375,   0,
    0.70,    0.30,    0,
    0,       0.30,    0.70,
  ],

  /** Tritanopia — S-cone absent (blue-blind) */
  tritanopia: [
    0.95,  0.05,   0,
    0,     0.43333, 0.56667,
    0,     0.475,  0.525,
  ],
};

/**
 * Interpolates between identity and a full-severity matrix.
 *
 * M_current = (1 - s) * I + s * M_full
 *
 * @param {'protanopia'|'deuteranopia'|'tritanopia'} type
 * @param {number} severity - scalar in [0, 1]
 * @returns {number[]} 9-element matrix (row-major, 3x3 RGB block)
 */
export function buildMatrix(type, severity) {
  const full = FULL_SEVERITY[type];
  return IDENTITY.map((id_val, i) => (1 - severity) * id_val + severity * full[i]);
}

/**
 * Converts a 3x3 RGB matrix to a valid feColorMatrix `values` string (4x5, 20 values).
 * Alpha channel is passed through unchanged; bias column is 0.
 *
 * @param {number[]} m - 9-element matrix
 * @returns {string}
 */
export function toSVGFilterValues(m) {
  // prettier-ignore
  return [
    m[0], m[1], m[2], 0, 0,   // R'
    m[3], m[4], m[5], 0, 0,   // G'
    m[6], m[7], m[8], 0, 0,   // B'
    0,    0,    0,    1, 0,   // A' (passthrough)
  ].join(' ');
}
