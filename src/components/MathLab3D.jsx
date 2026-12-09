import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Move3d,
} from 'lucide-react';
import { RichMath } from './MathTex';
import { det2, det3, eigenvalues2x2, fmtNum, solveSystemRK4 } from '../utils/mathHelpers';

const LAB_MODULES = [
  { id: 'vectors', label: "3D Vektorlar & Ko'paytmalar" },
  { id: 'planes', label: 'Fazoda Tekisliklar' },
  { id: 'transforms', label: 'Chiziqli Akslantirishlar' },
  { id: 'ode', label: 'DT Fazaviy Fazo (3D)' },
];

export function getDefault3DModuleForTopic(topicId) {
  const id = Number(topicId);
  if (id === 6 || id === 7) return 'vectors';
  if (id === 16 || id === 4 || id === 5) return 'planes';
  if (id === 17 || (id >= 9 && id <= 15)) return 'ode';
  return 'transforms';
}

// 3D math coordinates (x, y, z) -> screen (sx, sy, depth)
function projectPoint(pt, cam, width, height) {
  const [x, y, z] = pt;
  const ct = Math.cos(cam.theta);
  const st = Math.sin(cam.theta);
  const cp = Math.cos(cam.phi);
  const sp = Math.sin(cam.phi);

  // Rotate around Z axis by theta, then tilt around horizontal axis by phi
  const rx = -x * st + y * ct;
  const ry = -x * ct * sp - y * st * sp + z * cp;
  const rz = x * ct * cp + y * st * cp + z * sp; // depth toward camera

  const fov = 9.5;
  const dist = Math.max(2.5, fov - rz * 0.55);
  const scale = (Math.min(width, height) * 0.135 * cam.zoom * fov) / dist;

  return {
    sx: width / 2 + rx * scale,
    sy: height / 2 - ry * scale,
    depth: rz,
    scale,
  };
}

function drawArrow3D(ctx, fromPt, toPt, cam, w, h, color, lineWidth = 2.6, label = '', dashed = false) {
  const p1 = projectPoint(fromPt, cam, w, h);
  const p2 = projectPoint(toPt, cam, w, h);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  if (dashed) ctx.setLineDash([6, 5]);

  ctx.beginPath();
  ctx.moveTo(p1.sx, p1.sy);
  ctx.lineTo(p2.sx, p2.sy);
  ctx.stroke();
  ctx.setLineDash([]);

  const dx = p2.sx - p1.sx;
  const dy = p2.sy - p1.sy;
  const len = Math.hypot(dx, dy);
  if (len > 8) {
    const ux = dx / len;
    const uy = dy / len;
    const head = Math.min(12, Math.max(7, lineWidth * 3.8));
    ctx.beginPath();
    ctx.moveTo(p2.sx, p2.sy);
    ctx.lineTo(p2.sx - ux * head - uy * head * 0.45, p2.sy - uy * head + ux * head * 0.45);
    ctx.lineTo(p2.sx - ux * head + uy * head * 0.45, p2.sy - uy * head - ux * head * 0.45);
    ctx.closePath();
    ctx.fill();
  }

  if (label) {
    ctx.font = '700 12px Inter, system-ui, sans-serif';
    ctx.fillText(label, p2.sx + 6, p2.sy - 6);
  }
  ctx.restore();
}

function drawLine3D(ctx, a, b, cam, w, h, color, width = 1.2, dashed = false) {
  const p1 = projectPoint(a, cam, w, h);
  const p2 = projectPoint(b, cam, w, h);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  if (dashed) ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(p1.sx, p1.sy);
  ctx.lineTo(p2.sx, p2.sy);
  ctx.stroke();
  ctx.restore();
}

function drawPoly3D(ctx, pts, cam, w, h, fillStyle, strokeStyle, lineWidth = 1.2) {
  if (pts.length < 3) return;
  const proj = pts.map((p) => projectPoint(p, cam, w, h));
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(proj[0].sx, proj[0].sy);
  for (let i = 1; i < proj.length; i += 1) {
    ctx.lineTo(proj[i].sx, proj[i].sy);
  }
  ctx.closePath();
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

function drawPoint3D(ctx, pt, cam, w, h, color, radius = 5, label = '') {
  const p = projectPoint(pt, cam, w, h);
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(p.sx, p.sy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (label) {
    ctx.font = '700 12px Inter, system-ui, sans-serif';
    ctx.fillText(label, p.sx + 8, p.sy - 6);
  }
  ctx.restore();
}

// Build bounded 3D patch grid on plane Ax + By + Cz + D = 0
function buildPlanePatch(A, B, C, D, bound = 3.2) {
  const nLen = Math.hypot(A, B, C);
  if (nLen < 1e-6) return null;
  const n = [A / nLen, B / nLen, C / nLen];
  // Find point on plane closest to origin
  const p0 = [-D * A / (nLen * nLen), -D * B / (nLen * nLen), -D * C / (nLen * nLen)];
  // Pick helper axis not parallel to n
  const helper = Math.abs(n[2]) < 0.85 ? [0, 0, 1] : [1, 0, 0];
  // u = normalize(n x helper)
  const ux = n[1] * helper[2] - n[2] * helper[1];
  const uy = n[2] * helper[0] - n[0] * helper[2];
  const uz = n[0] * helper[1] - n[1] * helper[0];
  const uLen = Math.hypot(ux, uy, uz) || 1;
  const u = [ux / uLen, uy / uLen, uz / uLen];
  // v = n x u
  const v = [
    n[1] * u[2] - n[2] * u[1],
    n[2] * u[0] - n[0] * u[2],
    n[0] * u[1] - n[1] * u[0],
  ];

  const corners = [
    [-bound, -bound],
    [bound, -bound],
    [bound, bound],
    [-bound, bound],
  ].map(([su, sv]) => [
    p0[0] + su * u[0] + sv * v[0],
    p0[1] + su * u[1] + sv * v[1],
    p0[2] + su * u[2] + sv * v[2],
  ]);

  return { p0, n, u, v, corners };
}

export default function MathLab3D({ topicId = 1, projectorMode = false }) {
  const [activeModule, setActiveModule] = useState(() => getDefault3DModuleForTopic(topicId));
  const [cam, setCam] = useState({ theta: 0.72, phi: 0.45, zoom: 1.0 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Module 1: 3D Vectors
  const [vecA, setVecA] = useState([2.5, 1.0, 1.5]);
  const [vecB, setVecB] = useState([0.5, 2.5, 1.0]);
  const [showSum, setShowSum] = useState(true);
  const [showCross, setShowCross] = useState(true);

  // Module 2: Planes
  const [plane1, setPlane1] = useState([1, 1, 2, -2]);
  const [pointM, setPointM] = useState([2.0, 1.5, 2.5]);
  const [showPlane2, setShowPlane2] = useState(true);
  const [plane2, setPlane2] = useState([1, -1, 0.5, 0]);

  // Module 3: Linear transforms (2D & 3D)
  const [transformDim, setTransformDim] = useState('3d');
  const [mat3, setMat3] = useState([
    [1.3, 0.4, 0],
    [0, 1.1, 0.3],
    [0, 0, 1.0],
  ]);

  // Module 4: ODE 3D Phase space
  const [odeParams, setOdeParams] = useState({ a: -0.35, b: 1.4, c: -1.4, d: -0.35 });
  const [odeStart, setOdeStart] = useState([2.4, 0.8]);
  const [showSurface, setShowSurface] = useState(true);

  const canvasRef = useRef(null);
  const viewportRef = useRef(null);
  const dragRef = useRef({ active: false, x: 0, y: 0 });

  useEffect(() => {
    setActiveModule(getDefault3DModuleForTopic(topicId));
  }, [topicId]);

  const handleToggleFullscreen = async () => {
    const el = viewportRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      try {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } catch {
        setIsFullscreen((v) => !v);
      }
    } else {
      try {
        await document.exitFullscreen();
      } catch {
        // ignore
      }
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Computed metrics for active module
  const vecStats = useMemo(() => {
    const dot = vecA[0] * vecB[0] + vecA[1] * vecB[1] + vecA[2] * vecB[2];
    const cross = [
      vecA[1] * vecB[2] - vecA[2] * vecB[1],
      vecA[2] * vecB[0] - vecA[0] * vecB[2],
      vecA[0] * vecB[1] - vecA[1] * vecB[0],
    ];
    const lenA = Math.hypot(...vecA);
    const lenB = Math.hypot(...vecB);
    const crossLen = Math.hypot(...cross);
    const cosPhi = lenA > 1e-6 && lenB > 1e-6 ? Math.max(-1, Math.min(1, dot / (lenA * lenB))) : 1;
    const angleDeg = (Math.acos(cosPhi) * 180) / Math.PI;
    return {
      dot,
      cross,
      sum: [vecA[0] + vecB[0], vecA[1] + vecB[1], vecA[2] + vecB[2]],
      crossLen,
      angleDeg,
    };
  }, [vecA, vecB]);

  const planeStats = useMemo(() => {
    const [A1, B1, C1, D1] = plane1;
    const n1Len = Math.hypot(A1, B1, C1);
    const dist =
      n1Len > 1e-6
        ? Math.abs(A1 * pointM[0] + B1 * pointM[1] + C1 * pointM[2] + D1) / n1Len
        : 0;
    const signed = n1Len > 1e-6 ? (A1 * pointM[0] + B1 * pointM[1] + C1 * pointM[2] + D1) / (n1Len * n1Len) : 0;
    const foot = [pointM[0] - A1 * signed, pointM[1] - B1 * signed, pointM[2] - C1 * signed];

    // Intersection line of plane1 & plane2
    const [A2, B2, C2, D2] = plane2;
    const dir = [
      B1 * C2 - C1 * B2,
      C1 * A2 - A1 * C2,
      A1 * B2 - B1 * A2,
    ];
    const dirLen = Math.hypot(...dir);
    let linePts = null;
    if (showPlane2 && dirLen > 1e-4) {
      // Solve 2x2 by dropping coordinate with max |dir|
      let pInt = [0, 0, 0];
      if (Math.abs(dir[2]) >= Math.abs(dir[0]) && Math.abs(dir[2]) >= Math.abs(dir[1])) {
        const d = A1 * B2 - B1 * A2;
        pInt = [(-D1 * B2 + D2 * B1) / d, (-A1 * D2 + A2 * D1) / d, 0];
      } else if (Math.abs(dir[1]) >= Math.abs(dir[0])) {
        const d = A1 * C2 - C1 * A2;
        pInt = [(-D1 * C2 + D2 * C1) / d, 0, (-A1 * D2 + A2 * D1) / d];
      } else {
        const d = B1 * C2 - C1 * B2;
        pInt = [0, (-D1 * C2 + D2 * C1) / d, (-B1 * D2 + B2 * D1) / d];
      }
      const uDir = dir.map((v) => v / dirLen);
      linePts = [
        [pInt[0] - 3.6 * uDir[0], pInt[1] - 3.6 * uDir[1], pInt[2] - 3.6 * uDir[2]],
        [pInt[0] + 3.6 * uDir[0], pInt[1] + 3.6 * uDir[1], pInt[2] + 3.6 * uDir[2]],
      ];
    }

    const n2Len = Math.hypot(A2, B2, C2);
    const cosAng =
      n1Len > 1e-6 && n2Len > 1e-6
        ? Math.min(1, Math.abs(A1 * A2 + B1 * B2 + C1 * C2) / (n1Len * n2Len))
        : 1;
    const planeAngle = (Math.acos(cosAng) * 180) / Math.PI;

    return { dist, foot, linePts, planeAngle, parallel: dirLen <= 1e-4 };
  }, [plane1, plane2, pointM, showPlane2]);

  const transformDet = useMemo(() => {
    if (transformDim === '2d') {
      return det2([
        [mat3[0][0], mat3[0][1]],
        [mat3[1][0], mat3[1][1]],
      ]);
    }
    return det3(mat3);
  }, [mat3, transformDim]);

  const odeData = useMemo(() => {
    const { a, b, c, d } = odeParams;
    const sol = solveSystemRK4(
      (t, x, y) => a * x + b * y,
      (t, x, y) => c * x + d * y,
      0,
      odeStart[0],
      odeStart[1],
      9.0,
      180,
    );
    const eig = eigenvalues2x2([
      [a, b],
      [c, d],
    ]);
    return { sol, eig };
  }, [odeParams, odeStart]);

  // 60fps / reactive canvas render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, rect.width || 720);
    const h = Math.max(320, rect.height || 440);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isDark = document.documentElement.classList.contains('dark') && !projectorMode;
    const effCam = cam;

    ctx.fillStyle = isDark ? '#0b1220' : '#f8fafc';
    ctx.fillRect(0, 0, w, h);

    // Subtle XY base floor grid at z = 0 (or z = -2 in ODE mode)
    const gridZ = activeModule === 'ode' ? -2.0 : 0;
    const gridColor = isDark ? 'rgba(148,163,184,0.16)' : 'rgba(100,116,139,0.18)';
    for (let g = -3; g <= 3; g += 1) {
      drawLine3D(ctx, [g, -3, gridZ], [g, 3, gridZ], effCam, w, h, gridColor, 1);
      drawLine3D(ctx, [-3, g, gridZ], [3, g, gridZ], effCam, w, h, gridColor, 1);
    }

    // X, Y, Z Coordinate Axes
    const axisLen = 3.8;
    const originZ = activeModule === 'ode' ? -2.0 : 0;
    drawArrow3D(ctx, [0, 0, originZ], [axisLen, 0, originZ], effCam, w, h, '#ef4444', 2.0, 'X');
    drawArrow3D(ctx, [0, 0, originZ], [0, axisLen, originZ], effCam, w, h, '#10b981', 2.0, 'Y');
    drawArrow3D(
      ctx,
      [0, 0, originZ],
      [0, 0, activeModule === 'ode' ? 2.4 : axisLen],
      effCam,
      w,
      h,
      '#3b82f6',
      2.0,
      activeModule === 'ode' ? 't' : 'Z',
    );

    if (activeModule === 'vectors') {
      if (showSum) {
        drawPoly3D(
          ctx,
          [[0, 0, 0], vecA, vecStats.sum, vecB],
          effCam,
          w,
          h,
          'rgba(56, 189, 248, 0.22)',
          'rgba(56, 189, 248, 0.75)',
          1.4,
        );
        drawArrow3D(ctx, vecA, vecStats.sum, effCam, w, h, 'rgba(16,185,129,0.55)', 1.5, '', true);
        drawArrow3D(ctx, vecB, vecStats.sum, effCam, w, h, 'rgba(16,185,129,0.55)', 1.5, '', true);
      }
      // Drop shadows onto XY floor
      drawLine3D(ctx, vecA, [vecA[0], vecA[1], 0], effCam, w, h, 'rgba(99,102,241,0.4)', 1.2, true);
      drawLine3D(ctx, vecB, [vecB[0], vecB[1], 0], effCam, w, h, 'rgba(245,158,11,0.4)', 1.2, true);

      drawArrow3D(ctx, [0, 0, 0], vecA, effCam, w, h, '#6366f1', 3.4, `a(${vecA.join(',')})`);
      drawArrow3D(ctx, [0, 0, 0], vecB, effCam, w, h, '#f59e0b', 3.4, `b(${vecB.join(',')})`);

      if (showSum) {
        drawArrow3D(ctx, [0, 0, 0], vecStats.sum, effCam, w, h, '#10b981', 3.0, 'a+b');
      }
      if (showCross && vecStats.crossLen > 1e-4) {
        const displayScale = vecStats.crossLen > 4.2 ? 4.2 / vecStats.crossLen : 1;
        const cPt = vecStats.cross.map((v) => v * displayScale);
        drawArrow3D(ctx, [0, 0, 0], cPt, effCam, w, h, '#a855f7', 3.4, 'a×b');
      }
    } else if (activeModule === 'planes') {
      const p1 = buildPlanePatch(...plane1, 3.0);
      if (p1) {
        drawPoly3D(ctx, p1.corners, effCam, w, h, 'rgba(99, 102, 241, 0.24)', 'rgba(99, 102, 241, 0.85)', 1.8);
        const nTip = [p1.p0[0] + p1.n[0] * 1.8, p1.p0[1] + p1.n[1] * 1.8, p1.p0[2] + p1.n[2] * 1.8];
        drawArrow3D(ctx, p1.p0, nTip, effCam, w, h, '#6366f1', 2.8, 'n₁');
      }
      if (showPlane2) {
        const p2 = buildPlanePatch(...plane2, 2.8);
        if (p2) {
          drawPoly3D(ctx, p2.corners, effCam, w, h, 'rgba(16, 185, 129, 0.20)', 'rgba(16, 185, 129, 0.8)', 1.6);
          const n2Tip = [p2.p0[0] + p2.n[0] * 1.6, p2.p0[1] + p2.n[1] * 1.6, p2.p0[2] + p2.n[2] * 1.6];
          drawArrow3D(ctx, p2.p0, n2Tip, effCam, w, h, '#10b981', 2.6, 'n₂');
        }
        if (planeStats.linePts) {
          drawLine3D(ctx, planeStats.linePts[0], planeStats.linePts[1], effCam, w, h, '#f43f5e', 3.2);
        }
      }

      drawLine3D(ctx, pointM, planeStats.foot, effCam, w, h, '#f59e0b', 2.4, true);
      drawPoint3D(ctx, planeStats.foot, effCam, w, h, '#f59e0b', 4.5, 'H');
      drawPoint3D(ctx, pointM, effCam, w, h, '#ef4444', 6, `M₀(${pointM.join(',')})`);
    } else if (activeModule === 'transforms') {
      const mulVec = ([x, y, z]) => [
        mat3[0][0] * x + mat3[0][1] * y + (transformDim === '3d' ? mat3[0][2] * z : 0),
        mat3[1][0] * x + mat3[1][1] * y + (transformDim === '3d' ? mat3[1][2] * z : 0),
        transformDim === '3d' ? mat3[2][0] * x + mat3[2][1] * y + mat3[2][2] * z : 0,
      ];

      if (transformDim === '2d') {
        const origSq = [[0, 0, 0], [1.5, 0, 0], [1.5, 1.5, 0], [0, 1.5, 0]];
        drawPoly3D(ctx, origSq, effCam, w, h, 'rgba(148,163,184,0.14)', 'rgba(148,163,184,0.65)', 1.2);
        const transSq = origSq.map(mulVec);
        const collapsed = Math.abs(transformDet) < 0.02;
        drawPoly3D(
          ctx,
          transSq,
          effCam,
          w,
          h,
          collapsed ? 'rgba(244,63,94,0.28)' : 'rgba(79,70,229,0.28)',
          collapsed ? '#f43f5e' : '#4f46e5',
          2.2,
        );
        drawArrow3D(ctx, [0, 0, 0], mulVec([1.5, 0, 0]), effCam, w, h, '#ef4444', 3.0, 'Ae₁');
        drawArrow3D(ctx, [0, 0, 0], mulVec([0, 1.5, 0]), effCam, w, h, '#10b981', 3.0, 'Ae₂');
      } else {
        const unitVerts = [
          [0, 0, 0], [1.5, 0, 0], [1.5, 1.5, 0], [0, 1.5, 0],
          [0, 0, 1.5], [1.5, 0, 1.5], [1.5, 1.5, 1.5], [0, 1.5, 1.5],
        ];
        const edges = [
          [0, 1], [1, 2], [2, 3], [3, 0],
          [4, 5], [5, 6], [6, 7], [7, 4],
          [0, 4], [1, 5], [2, 6], [3, 7],
        ];
        const faces = [
          [0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4],
          [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4],
        ];
        // Original ghost cube
        edges.forEach(([i, j]) =>
          drawLine3D(ctx, unitVerts[i], unitVerts[j], effCam, w, h, 'rgba(148,163,184,0.4)', 1, true),
        );
        const tv = unitVerts.map(mulVec);
        const collapsed = Math.abs(transformDet) < 0.02;
        const sortedFaces = faces
          .map((f) => {
            const pts = f.map((idx) => tv[idx]);
            const avgD =
              pts.reduce((sum, p) => sum + projectPoint(p, effCam, w, h).depth, 0) / 4;
            return { pts, avgD };
          })
          .sort((a, b) => a.avgD - b.avgD);

        sortedFaces.forEach((f) =>
          drawPoly3D(
            ctx,
            f.pts,
            effCam,
            w,
            h,
            collapsed ? 'rgba(244,63,94,0.22)' : 'rgba(99,102,241,0.22)',
            collapsed ? '#f43f5e' : '#6366f1',
            1.8,
          ),
        );
        drawArrow3D(ctx, [0, 0, 0], mulVec([1.5, 0, 0]), effCam, w, h, '#ef4444', 3.0, 'Ae₁');
        drawArrow3D(ctx, [0, 0, 0], mulVec([0, 1.5, 0]), effCam, w, h, '#10b981', 3.0, 'Ae₂');
        drawArrow3D(ctx, [0, 0, 0], mulVec([0, 0, 1.5]), effCam, w, h, '#3b82f6', 3.0, 'Ae₃');
      }
    } else if (activeModule === 'ode') {
      // Optional 3D Lyapunov-like integral bowl/saddle surface
      if (showSurface) {
        const step = 0.85;
        const { a, d } = odeParams;
        const surfPts = (x, y) => {
          const val = 0.12 * (a * x * x + d * y * y);
          return Math.max(-2.0, Math.min(2.0, val));
        };
        for (let x = -2.55; x < 2.5; x += step) {
          for (let y = -2.55; y < 2.5; y += step) {
            const quad = [
              [x, y, surfPts(x, y)],
              [x + step, y, surfPts(x + step, y)],
              [x + step, y + step, surfPts(x + step, y + step)],
              [x, y + step, surfPts(x, y + step)],
            ];
            drawPoly3D(ctx, quad, effCam, w, h, 'rgba(56,189,248,0.10)', 'rgba(56,189,248,0.25)', 0.9);
          }
        }
      }

      // Draw XY phase floor projection + 3D time evolution (x(t), y(t), -2 + t/2.2)
      const pts = odeData.sol;
      for (let i = 1; i < pts.length; i += 1) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        const clampV = (v) => Math.max(-3.8, Math.min(3.8, v));
        // Floor shadow on z = -2
        drawLine3D(
          ctx,
          [clampV(p0.x), clampV(p0.y), -2.0],
          [clampV(p1.x), clampV(p1.y), -2.0],
          effCam,
          w,
          h,
          'rgba(16,185,129,0.55)',
          1.8,
        );
        // 3D curve rising along t
        drawLine3D(
          ctx,
          [clampV(p0.x), clampV(p0.y), -2.0 + p0.t * 0.45],
          [clampV(p1.x), clampV(p1.y), -2.0 + p1.t * 0.45],
          effCam,
          w,
          h,
          '#f59e0b',
          3.0,
        );
      }
      drawPoint3D(ctx, [odeStart[0], odeStart[1], -2.0], effCam, w, h, '#ef4444', 5.5, 't=0');
    }
  }, [
    activeModule,
    cam,
    projectorMode,
    vecA,
    vecB,
    vecStats,
    showSum,
    showCross,
    plane1,
    plane2,
    pointM,
    showPlane2,
    planeStats,
    mat3,
    transformDim,
    transformDet,
    odeData,
    odeParams,
    odeStart,
    showSurface,
  ]);

  const handlePointerDown = (e) => {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    setCam((prev) => ({
      ...prev,
      theta: prev.theta - dx * 0.01,
      phi: Math.max(-1.35, Math.min(1.35, prev.phi + dy * 0.01)),
    }));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.08 : 0.08;
    setCam((prev) => ({ ...prev, zoom: Math.max(0.55, Math.min(2.2, prev.zoom + delta)) }));
  };

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return undefined;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  return (
    <section className="rounded-2xl border border-indigo-200/80 bg-white p-5 shadow-sm dark:border-indigo-900/60 dark:bg-slate-900 sm:p-6">
      {/* Sarlavha va Fullscreen 3D tugmasi */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            <Box className="h-3.5 w-3.5" />
            <span>60fps Katta Ekranli Interaktiv 3D Motor</span>
          </div>
          <h3 className="mt-1.5 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            3D Matematik Laboratoriya
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Sichqoncha yoki sensorli doska bilan 360° aylantiring, g&apos;ildirak bilan masshtablang va slayderlarda tajriba o&apos;tkazing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-indigo-700"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            <span>{isFullscreen ? 'Oddiy rejimga qaytish' : "To'liq ekranli 3D"}</span>
          </button>
        </div>
      </div>

      {/* 4 ta 3D modul tanlovi */}
      <div className="mt-4 flex flex-wrap gap-2">
        {LAB_MODULES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setActiveModule(m.id)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-extrabold transition ${
              activeModule === m.id
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Asosiy 3D sahna + boshqaruv paneli */}
      <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Chap: Katta 3D Canvas Viewport */}
        <div
          ref={viewportRef}
          className={`relative overflow-hidden overscroll-contain rounded-2xl border border-slate-200 bg-slate-950 lg:col-span-7 xl:col-span-8 ${
            isFullscreen ? 'fixed inset-0 z-50 rounded-none border-0' : 'h-[440px] xl:h-[520px]'
          }`}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative z-10 h-full w-full cursor-grab touch-none active:cursor-grabbing"
          />

          {/* Yuqori chap burchak ko'rsatmasi */}
          <div className="pointer-events-none absolute left-3 top-3 z-20 flex items-center gap-2 rounded-lg bg-slate-900/75 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
            <Move3d className="h-3.5 w-3.5 text-sky-400" />
            <span>360° aylantirish uchun torting · Zoom uchun g&apos;ildirak</span>
          </div>

          {/* Kamera zoom va reset tugmalari */}
          <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 rounded-xl bg-slate-900/80 p-1.5 text-white backdrop-blur">
            <button
              type="button"
              onClick={() => setCam((c) => ({ ...c, zoom: Math.max(0.55, c.zoom - 0.15) }))}
              className="rounded-lg p-1.5 hover:bg-white/15"
              title="Uzoqlashtirish"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCam((c) => ({ ...c, zoom: Math.min(2.2, c.zoom + 0.15) }))}
              className="rounded-lg p-1.5 hover:bg-white/15"
              title="Yaqinlashtirish"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCam({ theta: 0.72, phi: 0.45, zoom: 1.0 })}
              className="rounded-lg p-1.5 hover:bg-white/15"
              title="Burchakni tiklash"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            {isFullscreen && (
              <button
                type="button"
                onClick={handleToggleFullscreen}
                className="rounded-lg bg-rose-600/90 px-2.5 py-1 text-xs font-bold hover:bg-rose-600"
              >
                Yopish
              </button>
            )}
          </div>
        </div>

        {/* O'ng: Parametrlar va Jonli KaTeX xulosalari */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60 lg:col-span-5 xl:col-span-4">
          {activeModule === 'vectors' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                  Vektor a = ({vecA.join(', ')})
                </p>
                {['x', 'y', 'z'].map((axis, idx) => (
                  <label key={axis} className="flex items-center gap-2 text-xs">
                    <span className="w-5 font-bold uppercase">{axis}:</span>
                    <input
                      type="range"
                      min="-3.5"
                      max="3.5"
                      step="0.5"
                      value={vecA[idx]}
                      onChange={(e) => {
                        const next = [...vecA];
                        next[idx] = Number(e.target.value);
                        setVecA(next);
                      }}
                      className="flex-1 accent-indigo-600"
                    />
                    <span className="w-8 text-right font-mono font-bold">{vecA[idx]}</span>
                  </label>
                ))}
              </div>

              <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                <p className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
                  Vektor b = ({vecB.join(', ')})
                </p>
                {['x', 'y', 'z'].map((axis, idx) => (
                  <label key={axis} className="flex items-center gap-2 text-xs">
                    <span className="w-5 font-bold uppercase">{axis}:</span>
                    <input
                      type="range"
                      min="-3.5"
                      max="3.5"
                      step="0.5"
                      value={vecB[idx]}
                      onChange={(e) => {
                        const next = [...vecB];
                        next[idx] = Number(e.target.value);
                        setVecB(next);
                      }}
                      className="flex-1 accent-amber-500"
                    />
                    <span className="w-8 text-right font-mono font-bold">{vecB[idx]}</span>
                  </label>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 text-xs font-bold">
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={showSum} onChange={(e) => setShowSum(e.target.checked)} />
                  <span>a + b va parallelogramm</span>
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={showCross} onChange={(e) => setShowCross(e.target.checked)} />
                  <span>a × b vektor ko&apos;paytma</span>
                </label>
              </div>

              <div className="space-y-1.5 rounded-xl border border-indigo-200 bg-white p-3 text-xs dark:border-indigo-900 dark:bg-slate-900">
                <RichMath
                  text={`$\\vec{a}\\cdot\\vec{b} = ${fmtNum(vecStats.dot)}$ · Burchak $\\varphi = ${fmtNum(vecStats.angleDeg, 1)}^\\circ$`}
                />
                <br />
                <RichMath
                  text={`$\\vec{a}\\times\\vec{b} = (${vecStats.cross.map((v) => fmtNum(v)).join(',\\;')})$`}
                />
                <br />
                <RichMath
                  text={`Parallelogramm yuzi: $S = |\\vec{a}\\times\\vec{b}| = ${fmtNum(vecStats.crossLen)}$`}
                />
              </div>
            </div>
          )}

          {activeModule === 'planes' && (
            <div className="space-y-3">
              <p className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                1-tekislik: {plane1[0]}x + {plane1[1]}y + {plane1[2]}z + ({plane1[3]}) = 0
              </p>
              {['A₁', 'B₁', 'C₁', 'D₁'].map((lbl, idx) => (
                <label key={lbl} className="flex items-center gap-2 text-xs">
                  <span className="w-6 font-bold">{lbl}:</span>
                  <input
                    type="range"
                    min="-4"
                    max="4"
                    step="0.5"
                    value={plane1[idx]}
                    onChange={(e) => {
                      const next = [...plane1];
                      next[idx] = Number(e.target.value);
                      setPlane1(next);
                    }}
                    className="flex-1 accent-indigo-600"
                  />
                  <span className="w-8 text-right font-mono font-bold">{plane1[idx]}</span>
                </label>
              ))}

              <div className="border-t border-slate-200 pt-2 dark:border-slate-800">
                <p className="text-xs font-extrabold text-rose-700 dark:text-rose-300">
                  Nuqta M₀ = ({pointM.join(', ')})
                </p>
                {['x₀', 'y₀', 'z₀'].map((lbl, idx) => (
                  <label key={lbl} className="flex items-center gap-2 text-xs">
                    <span className="w-6 font-bold">{lbl}:</span>
                    <input
                      type="range"
                      min="-3"
                      max="3"
                      step="0.5"
                      value={pointM[idx]}
                      onChange={(e) => {
                        const next = [...pointM];
                        next[idx] = Number(e.target.value);
                        setPointM(next);
                      }}
                      className="flex-1 accent-rose-600"
                    />
                    <span className="w-8 text-right font-mono font-bold">{pointM[idx]}</span>
                  </label>
                ))}
              </div>

              <label className="flex items-center gap-2 text-xs font-bold">
                <input type="checkbox" checked={showPlane2} onChange={(e) => setShowPlane2(e.target.checked)} />
                <span>2-tekislik va kesishish chizig&apos;i (qizil)</span>
              </label>

              {showPlane2 && (
                <div className="grid grid-cols-2 gap-2">
                  {['A₂', 'B₂', 'C₂', 'D₂'].map((lbl, idx) => (
                    <label key={lbl} className="flex items-center gap-1.5 text-[11px]">
                      <span className="w-5 font-bold">{lbl}:</span>
                      <input
                        type="range"
                        min="-3"
                        max="3"
                        step="0.5"
                        value={plane2[idx]}
                        onChange={(e) => {
                          const next = [...plane2];
                          next[idx] = Number(e.target.value);
                          setPlane2(next);
                        }}
                        className="w-full accent-emerald-600"
                      />
                    </label>
                  ))}
                </div>
              )}

              <div className="space-y-1 rounded-xl border border-indigo-200 bg-white p-3 text-xs dark:border-indigo-900 dark:bg-slate-900">
                <RichMath text={`Nuqtadan masofa: $d(M_0, P_1) = ${fmtNum(planeStats.dist)}$`} />
                {showPlane2 && (
                  <>
                    <br />
                    <RichMath
                      text={
                        planeStats.parallel
                          ? 'Tekisliklar parallel (kesishish chizig‘i yo‘q).'
                          : `Tekisliklar orasidagi burchak: $\\varphi = ${fmtNum(planeStats.planeAngle, 1)}^\\circ$`
                      }
                    />
                  </>
                )}
              </div>
            </div>
          )}

          {activeModule === 'transforms' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
                  {['2d', '3d'].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setTransformDim(d)}
                      className={`rounded-md px-2.5 py-1 text-xs font-extrabold uppercase ${
                        transformDim === d
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => setMat3([[1, 0, 0], [0, 1, 0], [0, 0, 1]])}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold dark:border-slate-700 dark:bg-slate-800"
                  >
                    E
                  </button>
                  <button
                    type="button"
                    onClick={() => setMat3([[0.7, -0.7, 0], [0.7, 0.7, 0], [0, 0, 1]])}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold dark:border-slate-700 dark:bg-slate-800"
                  >
                    Burish 45°
                  </button>
                  <button
                    type="button"
                    onClick={() => setMat3([[1, 0.8, 0], [0.5, 0.4, 0], [0, 0, 1]])}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
                  >
                    det = 0
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                {(transformDim === '2d' ? [0, 1] : [0, 1, 2]).map((r) => (
                  <div key={r} className="grid grid-cols-3 gap-2">
                    {(transformDim === '2d' ? [0, 1] : [0, 1, 2]).map((c) => (
                      <div key={c} className="rounded-lg border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex justify-between text-[10px] font-bold text-slate-500">
                          <span>a{r + 1}{c + 1}</span>
                          <span className="text-slate-900 dark:text-white">{mat3[r][c]}</span>
                        </div>
                        <input
                          type="range"
                          min="-2"
                          max="2"
                          step="0.2"
                          value={mat3[r][c]}
                          onChange={(e) => {
                            const next = mat3.map((row) => [...row]);
                            next[r][c] = Number(e.target.value);
                            setMat3(next);
                          }}
                          className="w-full accent-indigo-600"
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-indigo-200 bg-white p-3 text-xs dark:border-indigo-900 dark:bg-slate-900">
                <RichMath
                  text={`$\\det(A) = ${fmtNum(transformDet)}$ — ${
                    Math.abs(transformDet) < 0.02
                      ? 'Fazo siqildi (singulyar, teskari matritsa mavjud emas)!'
                      : `${transformDim === '2d' ? 'Yuza' : 'Hajm'} koeffitsiyenti $|\\det A| = ${fmtNum(Math.abs(transformDet))}$`
                  }`}
                />
              </div>
            </div>
          )}

          {activeModule === 'ode' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Barqaror spiral', p: { a: -0.35, b: 1.4, c: -1.4, d: -0.35 } },
                  { label: 'Markaz', p: { a: 0, b: 1.2, c: -1.2, d: 0 } },
                  { label: 'Egar (Saddle)', p: { a: 0.7, b: 0.2, c: 0.2, d: -0.7 } },
                  { label: 'Barqaror tugun', p: { a: -0.9, b: 0.2, c: 0.1, d: -0.6 } },
                ].map((pr) => (
                  <button
                    key={pr.label}
                    type="button"
                    onClick={() => setOdeParams(pr.p)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800"
                  >
                    {pr.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {['a', 'b', 'c', 'd'].map((key) => (
                  <label key={key} className="rounded-lg border border-slate-200 bg-white p-2 text-xs dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex justify-between font-bold">
                      <span>{key}</span>
                      <span>{odeParams[key]}</span>
                    </div>
                    <input
                      type="range"
                      min="-1.8"
                      max="1.8"
                      step="0.1"
                      value={odeParams[key]}
                      onChange={(e) => setOdeParams((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                      className="mt-1 w-full accent-amber-500"
                    />
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="text-xs font-bold">
                  x(0) = {odeStart[0]}
                  <input
                    type="range"
                    min="-3"
                    max="3"
                    step="0.2"
                    value={odeStart[0]}
                    onChange={(e) => setOdeStart([Number(e.target.value), odeStart[1]])}
                    className="w-full accent-rose-600"
                  />
                </label>
                <label className="text-xs font-bold">
                  y(0) = {odeStart[1]}
                  <input
                    type="range"
                    min="-3"
                    max="3"
                    step="0.2"
                    value={odeStart[1]}
                    onChange={(e) => setOdeStart([odeStart[0], Number(e.target.value)])}
                    className="w-full accent-rose-600"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-xs font-bold">
                <input type="checkbox" checked={showSurface} onChange={(e) => setShowSurface(e.target.checked)} />
                <span>3D integral/potensial sirt to&apos;rini ko&apos;rsatish</span>
              </label>

              <div className="rounded-xl border border-indigo-200 bg-white p-3 text-xs dark:border-indigo-900 dark:bg-slate-900">
                <p className="font-extrabold text-slate-800 dark:text-slate-200">
                  Sariq chiziq: 3D evolutsiya (x(t), y(t), t) · Yashil chiziq: XY faza proyeksiyasi
                </p>
                <p className="mt-1 text-slate-600 dark:text-slate-400">
                  {odeData.eig.type === 'complex'
                    ? `Kompleks ildizlar: ${fmtNum(odeData.eig.re)} ± ${fmtNum(odeData.eig.im)}i`
                    : `Haqiqiy ildizlar: λ₁ = ${fmtNum(odeData.eig.l1)}, λ₂ = ${fmtNum(odeData.eig.l2)}`}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
