/**
 * Matematika va chiziqli algebra / differensial tenglamalar uchun yordamchi funksiyalar
 */

export function fmtNum(value, decimals = 2) {
  if (!Number.isFinite(value)) return 'Aniqlanmagan';
  const rounded = Math.abs(value) < 1e-9 ? 0 : value;
  if (Number.isInteger(rounded)) return String(rounded);
  return Number(rounded.toFixed(decimals)).toString();
}

/**
 * O'nli sonni aniq oddiy kasrga aylantirish (masalan -0.02941 -> "-1/34")
 */
export function toFraction(value, maxDen = 10000) {
  if (!Number.isFinite(value)) return 'Aniqlanmagan';
  if (Math.abs(value) < 1e-9) return '0';
  const sign = value < 0 ? '-' : '';
  const absVal = Math.abs(value);
  if (Math.abs(absVal - Math.round(absVal)) < 1e-8) {
    return `${sign}${Math.round(absVal)}`;
  }

  let h1 = 1;
  let h2 = 0;
  let k1 = 0;
  let k2 = 1;
  let b = absVal;
  for (let i = 0; i < 20; i += 1) {
    const a = Math.floor(b);
    const auxH = h1;
    h1 = a * h1 + h2;
    h2 = auxH;
    const auxK = k1;
    k1 = a * k1 + k2;
    k2 = auxK;
    const frac = b - a;
    if (k1 > maxDen) {
      return `${sign}${fmtNum(absVal, 3)}`;
    }
    if (frac < 1e-9 || Math.abs(absVal - h1 / k1) < 1e-8) {
      break;
    }
    b = 1 / frac;
  }

  if (k1 === 1) return `${sign}${h1}`;
  return `${sign}${h1}/${k1}`;
}

/**
 * O'nli sonni haqiqiy LaTeX kasriga aylantirish: -0.0294 -> -\frac{1}{34}
 */
export function toLatexFrac(value, maxDen = 10000) {
  const frac = toFraction(value, maxDen);
  if (!frac.includes('/')) return frac;
  const isNeg = frac.startsWith('-');
  const clean = isNeg ? frac.slice(1) : frac;
  const [num, den] = clean.split('/');
  return `${isNeg ? '-' : ''}\\frac{${num}}{${den}}`;
}

/**
 * Matritsani LaTeX formatiga o'girish (pmatrix, vmatrix yoki kengaytirilgan array)
 */
export function matrixToLatex(
  matrix,
  { brackets = 'pmatrix', fractionMode = false, augmentCol = -1 } = {},
) {
  if (!matrix || matrix.length === 0) return '';
  const fmtCell = (val) => {
    if (typeof val !== 'number') return String(val);
    return fractionMode ? toLatexFrac(val) : fmtNum(val);
  };

  const rowsTex = matrix.map((row) => row.map(fmtCell).join(' & ')).join(' \\\\ ');

  if (augmentCol > 0) {
    const cols = matrix[0].length;
    const leftCols = 'c'.repeat(augmentCol);
    const rightCols = 'c'.repeat(Math.max(1, cols - augmentCol));
    return `\\left(\\begin{array}{${leftCols}|${rightCols}} ${rowsTex} \\end{array}\\right)`;
  }

  return `\\begin{${brackets}} ${rowsTex} \\end{${brackets}}`;
}

export function det2(m) {
  return m[0][0] * m[1][1] - m[0][1] * m[1][0];
}

export function det3(m) {
  const [a, b, c] = m[0];
  const minorA = m[1][1] * m[2][2] - m[1][2] * m[2][1];
  const minorB = m[1][0] * m[2][2] - m[1][2] * m[2][0];
  const minorC = m[1][0] * m[2][1] - m[1][1] * m[2][0];
  return a * minorA - b * minorB + c * minorC;
}

export function minorMatrix(matrix, skipRow, skipCol) {
  return matrix
    .filter((_, r) => r !== skipRow)
    .map((row) => row.filter((_, c) => c !== skipCol));
}

/**
 * Istalgan N x N matritsa determinantini hisoblash (eng ko'p nol bor qator/ustun bo'yicha Laplas)
 */
export function detN(matrix) {
  const n = matrix.length;
  if (n === 0) return 0;
  if (n === 1) return matrix[0][0];
  if (n === 2) return det2(matrix);
  if (n === 3) return det3(matrix);

  const best = findBestLaplaceLine(matrix);
  let sum = 0;
  for (let i = 0; i < n; i += 1) {
    const r = best.type === 'row' ? best.index : i;
    const c = best.type === 'row' ? i : best.index;
    const val = matrix[r][c];
    if (Math.abs(val) < 1e-12) continue;
    const sign = (r + c) % 2 === 0 ? 1 : -1;
    sum += sign * val * detN(minorMatrix(matrix, r, c));
  }
  return sum;
}

/**
 * Eng ko'p nol (0) qatnashgan satr yoki ustunni topish
 */
export function findBestLaplaceLine(matrix) {
  const n = matrix.length;
  let best = { type: 'row', index: 0, zeros: -1 };

  for (let r = 0; r < n; r += 1) {
    const zeros = matrix[r].filter((v) => Math.abs(v) < 1e-12).length;
    if (zeros > best.zeros) {
      best = { type: 'row', index: r, zeros };
    }
  }

  for (let c = 0; c < n; c += 1) {
    let zeros = 0;
    for (let r = 0; r < n; r += 1) {
      if (Math.abs(matrix[r][c]) < 1e-12) zeros += 1;
    }
    if (zeros > best.zeros) {
      best = { type: 'col', index: c, zeros };
    }
  }

  return best;
}

export function multiplyMatrices(A, B) {
  const rowsA = A.length;
  const colsA = A[0].length;
  const colsB = B[0].length;
  const result = Array.from({ length: rowsA }, () => Array(colsB).fill(0));
  for (let i = 0; i < rowsA; i += 1) {
    for (let j = 0; j < colsB; j += 1) {
      let sum = 0;
      for (let k = 0; k < colsA; k += 1) {
        sum += A[i][k] * B[k][j];
      }
      result[i][j] = sum;
    }
  }
  return result;
}

export function addMatrices(A, B, sign = 1) {
  return A.map((row, i) => row.map((val, j) => val + sign * B[i][j]));
}

export function transposeMatrix(A) {
  return A[0].map((_, colIndex) => A.map((row) => row[colIndex]));
}

/**
 * Gauss-Jordan eliminatsiyasi (RREF) va qadamlarni yozib borish
 */
export function rrefWithSteps(inputMatrix) {
  const m = inputMatrix.map((row) => row.map((v) => Number(v)));
  const rows = m.length;
  const cols = m[0].length;
  const steps = [
    {
      title: "Boshlang'ich matritsa",
      description: "Matritsani pog'onasimon shaklga keltirish uchun boshlaymiz.",
      matrix: m.map((r) => [...r]),
    },
  ];

  let lead = 0;
  for (let r = 0; r < rows; r += 1) {
    if (lead >= cols) break;
    let i = r;
    while (Math.abs(m[i][lead]) < 1e-9) {
      i += 1;
      if (i === rows) {
        i = r;
        lead += 1;
        if (lead === cols) break;
      }
    }
    if (lead === cols) break;

    if (i !== r) {
      [m[i], m[r]] = [m[r], m[i]];
      steps.push({
        title: `${r + 1}- va ${i + 1}-satrlarni almashtirish`,
        description: `R${r + 1} ↔ R${i + 1} (yetakchi element nol bo'lmasligi uchun).`,
        matrix: m.map((row) => [...row]),
      });
    }

    const div = m[r][lead];
    if (Math.abs(div - 1) > 1e-9 && Math.abs(div) > 1e-9) {
      m[r] = m[r].map((val) => val / div);
      steps.push({
        title: `${r + 1}-satrni ${fmtNum(div)} ga bo'lish`,
        description: `R${r + 1} → R${r + 1} / ${fmtNum(div)} (yetakchi elementni 1 ga tenglashtirish).`,
        matrix: m.map((row) => [...row]),
      });
    }

    for (let j = 0; j < rows; j += 1) {
      if (j !== r && Math.abs(m[j][lead]) > 1e-9) {
        const factor = m[j][lead];
        m[j] = m[j].map((val, col) => val - factor * m[r][col]);
        steps.push({
          title: `${j + 1}-satrning ${lead + 1}-ustunini nollash`,
          description: `R${j + 1} → R${j + 1} - (${fmtNum(factor)}) · R${r + 1}.`,
          matrix: m.map((row) => [...row]),
        });
      }
    }
    lead += 1;
  }

  let rank = 0;
  for (let r = 0; r < rows; r += 1) {
    if (m[r].some((val) => Math.abs(val) > 1e-8)) {
      rank += 1;
    }
  }

  return { rref: m, rank, steps };
}

/**
 * 2x2 yoki 3x3 teskari matritsa (Gauss-Jordan orqali)
 */
export function invertMatrix(matrix) {
  const n = matrix.length;
  const augmented = matrix.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ]);
  const { rref, steps } = rrefWithSteps(augmented);
  const leftIsIdentity = rref.every((row, i) =>
    row.slice(0, n).every((val, j) => Math.abs(val - (i === j ? 1 : 0)) < 1e-7),
  );

  if (!leftIsIdentity) {
    return { invertible: false, inverse: null, steps };
  }

  const inverse = rref.map((row) => row.slice(n));
  return { invertible: true, inverse, steps };
}

/**
 * 2x2 matritsa xos qiymatlari (haqiqiy yoki kompleks)
 */
export function eigenvalues2x2(A) {
  const trace = A[0][0] + A[1][1];
  const det = det2(A);
  const disc = trace * trace - 4 * det;
  if (disc >= -1e-9) {
    const sqrtD = Math.sqrt(Math.max(0, disc));
    const l1 = (trace + sqrtD) / 2;
    const l2 = (trace - sqrtD) / 2;
    return { type: 'real', trace, det, disc, l1, l2 };
  }
  const realPart = trace / 2;
  const imagPart = Math.sqrt(-disc) / 2;
  return { type: 'complex', trace, det, disc, realPart, imagPart };
}

/**
 * 4-tartibli Runge-Kutta (RK4) usuli: y' = f(x, y)
 */
export function solveODE_RK4(f, x0, y0, xEnd, stepSize = 0.05) {
  const points = [{ x: x0, y: y0 }];
  const direction = xEnd >= x0 ? 1 : -1;
  const h = Math.abs(stepSize) * direction;
  let x = x0;
  let y = y0;
  const maxSteps = 400;

  for (let i = 0; i < maxSteps; i += 1) {
    if ((direction > 0 && x >= xEnd - 1e-9) || (direction < 0 && x <= xEnd + 1e-9)) {
      break;
    }
    const currH =
      direction > 0 ? Math.min(h, xEnd - x) : Math.max(h, xEnd - x);

    const k1 = f(x, y);
    const k2 = f(x + currH / 2, y + (currH * k1) / 2);
    const k3 = f(x + currH / 2, y + (currH * k2) / 2);
    const k4 = f(x + currH, y + currH * k3);

    y += (currH / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    x += currH;

    if (!Number.isFinite(y) || Math.abs(y) > 1e4) break;
    points.push({ x, y });
  }
  return points;
}

/**
 * 2 o'zgaruvchili normal ODT sistemasi uchun RK4: dx/dt = f(x,y), dy/dt = g(x,y)
 */
export function solveSystemRK4(f, g, x0, y0, tEnd = 4, dt = 0.04) {
  const points = [{ x: x0, y: y0, t: 0 }];
  let x = x0;
  let y = y0;
  let t = 0;
  const steps = Math.min(300, Math.floor(Math.abs(tEnd) / Math.abs(dt)));
  const h = tEnd >= 0 ? Math.abs(dt) : -Math.abs(dt);

  for (let i = 0; i < steps; i += 1) {
    const kx1 = f(x, y);
    const ky1 = g(x, y);

    const kx2 = f(x + (h * kx1) / 2, y + (h * ky1) / 2);
    const ky2 = g(x + (h * kx1) / 2, y + (h * ky1) / 2);

    const kx3 = f(x + (h * kx2) / 2, y + (h * ky2) / 2);
    const ky3 = g(x + (h * kx2) / 2, y + (h * ky2) / 2);

    const kx4 = f(x + h * kx3, y + h * ky3);
    const ky4 = g(x + h * kx3, y + h * ky3);

    x += (h / 6) * (kx1 + 2 * kx2 + 2 * kx3 + kx4);
    y += (h / 6) * (ky1 + 2 * ky2 + 2 * ky3 + ky4);
    t += h;

    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 50 || Math.abs(y) > 50) {
      break;
    }
    points.push({ x, y, t });
  }
  return points;
}
