import { useEffect, useRef, useState } from 'react';
import {
  PenTool,
  Highlighter,
  Minus,
  MoveUpRight,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Download,
  Copy,
  Check,
  Users,
  Plus,
  Grid,
  Crosshair,
  Square,
  X,
  Sigma,
} from 'lucide-react';
import { RichMath } from '../components/MathTex';

const BOARD_W = 1120;
const BOARD_H = 620;

const COLORS = [
  { id: '#0f172a', label: 'Qora' },
  { id: '#4f46e5', label: "Ko'k" },
  { id: '#dc2626', label: 'Qizil' },
  { id: '#059669', label: 'Yashil' },
  { id: '#d97706', label: 'Sariq' },
  { id: '#9333ea', label: 'Binafsha' },
];

const QUICK_FORMULAS = [
  '\\det(A) = a_{11}a_{22} - a_{12}a_{21}',
  'AX = B \\implies X = A^{-1}B',
  '\\vec{a} \\cdot \\vec{b} = |\\vec{a}||\\vec{b}|\\cos\\varphi',
  "y' + P(x)y = Q(x)",
  '\\lambda^2 - \\operatorname{tr}(A)\\lambda + \\det(A) = 0',
];

function getInitialRoomCode() {
  if (typeof window === 'undefined') return 'KU-1010';
  const hash = window.location.hash || '';
  const qIndex = hash.indexOf('?');
  if (qIndex !== -1) {
    const params = new URLSearchParams(hash.slice(qIndex + 1));
    const rm = params.get('room');
    if (rm && /^[a-zA-Z0-9_-]{2,20}$/.test(rm.trim())) {
      return rm.trim().toUpperCase();
    }
  }
  return `KU-${Math.floor(1000 + Math.random() * 9000)}`;
}

// Adapter qatlami: hozir BroadcastChannel + localStorage, keyinchalik Firebase/WebSocket ulashga tayyor
function createBoardSyncAdapter(roomId, onRemoteUpdate) {
  const storageKey = `chiziqli-board-state-${roomId}`;
  const channelName = `chiziqli-board-chan-${roomId}`;
  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(channelName) : null;
  const senderId = Math.random().toString(36).slice(2, 9);

  const loadSnapshot = () => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const publish = (state) => {
    const packet = { ...state, senderId, updatedAt: Date.now() };
    try {
      localStorage.setItem(storageKey, JSON.stringify(packet));
    } catch {
      // ignore storage quota errors
    }
    if (channel) {
      try {
        channel.postMessage(packet);
      } catch {
        // ignore channel errors
      }
    }
  };

  const onMessage = (e) => {
    if (e?.data && e.data.senderId !== senderId) {
      onRemoteUpdate(e.data);
    }
  };

  const onStorage = (e) => {
    if (e.key === storageKey && e.newValue) {
      try {
        const parsed = JSON.parse(e.newValue);
        if (parsed.senderId !== senderId) onRemoteUpdate(parsed);
      } catch {
        // ignore
      }
    }
  };

  if (channel) channel.addEventListener('message', onMessage);
  window.addEventListener('storage', onStorage);

  return {
    loadSnapshot,
    publish,
    destroy: () => {
      if (channel) {
        channel.removeEventListener('message', onMessage);
        channel.close();
      }
      window.removeEventListener('storage', onStorage);
    },
  };
}

function drawBackground(ctx, bgType, w, h) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  if (bgType === 'grid' || bgType === 'axes') {
    const step = 28;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y <= h; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
  }

  if (bgType === 'axes') {
    const cx = Math.round(w / 2);
    const cy = Math.round(h / 2);
    ctx.strokeStyle = '#475569';
    ctx.fillStyle = '#475569';
    ctx.lineWidth = 2;

    // X & Y axes
    ctx.beginPath();
    ctx.moveTo(20, cy);
    ctx.lineTo(w - 20, cy);
    ctx.moveTo(cx, h - 20);
    ctx.lineTo(cx, 20);
    ctx.stroke();

    // Arrowheads
    ctx.beginPath();
    ctx.moveTo(w - 16, cy);
    ctx.lineTo(w - 28, cy - 6);
    ctx.lineTo(w - 28, cy + 6);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx, 16);
    ctx.lineTo(cx - 6, 28);
    ctx.lineTo(cx + 6, 28);
    ctx.closePath();
    ctx.fill();

    ctx.font = '700 13px Inter, system-ui, sans-serif';
    ctx.fillText('X', w - 28, cy - 12);
    ctx.fillText('Y', cx + 12, 26);
    ctx.fillText('O', cx - 16, cy + 16);
  }
}

function drawSingleStroke(ctx, stroke) {
  const pts = stroke.points || [];
  if (pts.length === 0) return;

  ctx.save();
  const isMarker = stroke.tool === 'marker';
  const isEraser = stroke.tool === 'eraser';

  ctx.strokeStyle = isEraser ? '#ffffff' : stroke.color || '#0f172a';
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = isEraser ? (stroke.width || 4) * 3.5 : isMarker ? (stroke.width || 4) * 2.8 : stroke.width || 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = isMarker ? 0.35 : 1;

  if (stroke.tool === 'line' || stroke.tool === 'arrow') {
    const p1 = pts[0];
    const p2 = pts[pts.length - 1];
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    if (stroke.tool === 'arrow') {
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy);
      if (len > 8) {
        const ux = dx / len;
        const uy = dy / len;
        const head = Math.max(11, ctx.lineWidth * 3.4);
        ctx.beginPath();
        ctx.moveTo(p2.x, p2.y);
        ctx.lineTo(p2.x - ux * head - uy * head * 0.45, p2.y - uy * head + ux * head * 0.45);
        ctx.lineTo(p2.x - ux * head + uy * head * 0.45, p2.y - uy * head - ux * head * 0.45);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i += 1) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    if (pts.length === 1) {
      ctx.lineTo(pts[0].x + 0.1, pts[0].y + 0.1);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export default function WhiteboardPage({ projectorMode = false }) {
  const [roomId, setRoomId] = useState(getInitialRoomCode);
  const [joinInput, setJoinInput] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const [tool, setTool] = useState('pen');
  const [color, setColor] = useState('#4f46e5');
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [bgType, setBgType] = useState('grid');

  const [strokes, setStrokes] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [activeStroke, setActiveStroke] = useState(null);

  const [formulaInput, setFormulaInput] = useState('\\det(A) = ad - bc');
  const [stickers, setStickers] = useState([]);
  const [syncPulse, setSyncPulse] = useState(false);

  const canvasRef = useRef(null);
  const adapterRef = useRef(null);
  const stickerDragRef = useRef(null);

  // Sync adapter lifecycle per room
  useEffect(() => {
    window.location.hash = `doska?room=${roomId}`;
    const adapter = createBoardSyncAdapter(roomId, (remote) => {
      setStrokes(Array.isArray(remote.strokes) ? remote.strokes : []);
      setStickers(Array.isArray(remote.stickers) ? remote.stickers : []);
      if (remote.bgType) setBgType(remote.bgType);
      setSyncPulse(true);
      setTimeout(() => setSyncPulse(false), 900);
    });
    adapterRef.current = adapter;

    const existing = adapter.loadSnapshot();
    if (existing) {
      setStrokes(Array.isArray(existing.strokes) ? existing.strokes : []);
      setStickers(Array.isArray(existing.stickers) ? existing.stickers : []);
      if (existing.bgType) setBgType(existing.bgType);
    } else {
      setStrokes([]);
      setStickers([]);
    }
    setRedoStack([]);

    return () => adapter.destroy();
  }, [roomId]);

  const broadcastState = (nextStrokes, nextStickers, nextBg = bgType) => {
    adapterRef.current?.publish({
      strokes: nextStrokes,
      stickers: nextStickers,
      bgType: nextBg,
    });
  };

  // Render canvas whenever strokes, activeStroke, or bgType changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    drawBackground(ctx, bgType, BOARD_W, BOARD_H);
    strokes.forEach((s) => drawSingleStroke(ctx, s));
    if (activeStroke) drawSingleStroke(ctx, activeStroke);
  }, [strokes, activeStroke, bgType]);

  const toBoardCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * BOARD_W,
      y: ((e.clientY - rect.top) / rect.height) * BOARD_H,
    };
  };

  const handleCanvasDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const pt = toBoardCoords(e);
    setActiveStroke({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tool,
      color,
      width: strokeWidth,
      points: [pt],
    });
  };

  const handleCanvasMove = (e) => {
    if (!activeStroke) return;
    const pt = toBoardCoords(e);
    setActiveStroke((prev) => {
      if (!prev) return null;
      if (prev.tool === 'line' || prev.tool === 'arrow') {
        return { ...prev, points: [prev.points[0], pt] };
      }
      return { ...prev, points: [...prev.points, pt] };
    });
  };

  const handleCanvasUp = () => {
    if (!activeStroke) return;
    const nextStrokes = [...strokes, activeStroke];
    setStrokes(nextStrokes);
    setRedoStack([]);
    setActiveStroke(null);
    broadcastState(nextStrokes, stickers);
  };

  const handleUndo = () => {
    if (strokes.length === 0) return;
    const last = strokes[strokes.length - 1];
    const next = strokes.slice(0, -1);
    setStrokes(next);
    setRedoStack((r) => [...r, last]);
    broadcastState(next, stickers);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const item = redoStack[redoStack.length - 1];
    const next = [...strokes, item];
    setStrokes(next);
    setRedoStack((r) => r.slice(0, -1));
    broadcastState(next, stickers);
  };

  const handleClear = () => {
    setStrokes([]);
    setStickers([]);
    setRedoStack([]);
    broadcastState([], []);
  };

  const handleBgChange = (nextBg) => {
    setBgType(nextBg);
    broadcastState(strokes, stickers, nextBg);
  };

  const handleAddSticker = (e) => {
    e.preventDefault();
    const cleaned = formulaInput.trim();
    if (!cleaned) return;
    const tex = cleaned.startsWith('$') ? cleaned : `$${cleaned}$`;
    const newSticker = {
      id: `stk-${Date.now()}`,
      tex,
      raw: cleaned,
      xPct: 18 + (stickers.length * 7) % 50,
      yPct: 18 + (stickers.length * 9) % 50,
    };
    const nextStickers = [...stickers, newSticker];
    setStickers(nextStickers);
    broadcastState(strokes, nextStickers);
  };

  const handleStickerDown = (e, id) => {
    e.stopPropagation();
    const container = canvasRef.current?.parentElement;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const st = stickers.find((s) => s.id === id);
    if (!st) return;
    stickerDragRef.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      origX: st.xPct,
      origY: st.yPct,
      w: rect.width,
      h: rect.height,
    };

    const onMove = (ev) => {
      const d = stickerDragRef.current;
      if (!d) return;
      const dxPct = ((ev.clientX - d.startX) / d.w) * 100;
      const dyPct = ((ev.clientY - d.startY) / d.h) * 100;
      const nx = Math.max(2, Math.min(82, d.origX + dxPct));
      const ny = Math.max(2, Math.min(84, d.origY + dyPct));
      setStickers((prev) => prev.map((item) => (item.id === d.id ? { ...item, xPct: nx, yPct: ny } : item)));
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      if (stickerDragRef.current) {
        stickerDragRef.current = null;
        setStickers((latest) => {
          broadcastState(strokes, latest);
          return latest;
        });
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleDeleteSticker = (id) => {
    const next = stickers.filter((s) => s.id !== id);
    setStickers(next);
    broadcastState(strokes, next);
  };

  const handleDownloadPng = () => {
    const offscreen = document.createElement('canvas');
    offscreen.width = BOARD_W;
    offscreen.height = BOARD_H;
    const ctx = offscreen.getContext('2d');
    drawBackground(ctx, bgType, BOARD_W, BOARD_H);
    strokes.forEach((s) => drawSingleStroke(ctx, s));

    // Overlay formula sticker boxes cleanly in PNG export
    stickers.forEach((stk) => {
      const px = (stk.xPct / 100) * BOARD_W;
      const py = (stk.yPct / 100) * BOARD_H;
      const text = stk.raw || stk.tex;
      ctx.save();
      ctx.font = '700 15px monospace';
      const tw = ctx.measureText(text).width + 24;
      ctx.fillStyle = 'rgba(238, 242, 255, 0.96)';
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 2;
      ctx.fillRect(px, py, tw, 34);
      ctx.strokeRect(px, py, tw, 34);
      ctx.fillStyle = '#1e1b4b';
      ctx.fillText(text, px + 12, py + 22);
      ctx.restore();
    });

    const link = document.createElement('a');
    link.download = `doska-${roomId}.png`;
    link.href = offscreen.toDataURL('image/png');
    link.click();
  };

  const handleCopyRoomLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleJoinRoom = (e) => {
    e.preventDefault();
    const cleaned = joinInput.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (cleaned) {
      setRoomId(cleaned);
      setJoinInput('');
    }
  };

  const toolsList = [
    { id: 'pen', label: 'Qalam', icon: PenTool },
    { id: 'marker', label: 'Marker', icon: Highlighter },
    { id: 'line', label: 'Chiziq', icon: Minus },
    { id: 'arrow', label: 'Vektor', icon: MoveUpRight },
    { id: 'eraser', label: "O'chirg'ich", icon: Eraser },
  ];

  return (
    <div className="space-y-5">
      {/* Yuqori sarlavha va xona sinxronizatsiyasi */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              <Users className="h-3.5 w-3.5" />
              <span>Jamoaviy Matematik Doska · Xona: {roomId}</span>
              {syncPulse && <span className="h-2 w-2 rounded-full bg-emerald-500" />}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
              Hamkorlikda yechish va formulalar doskasi
            </h1>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              Bir xil xona kodi bilan bir nechta brauzer oynasida bir vaqtning o&apos;zida chizing va KaTeX stikerlar joylang.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <form onSubmit={handleJoinRoom} className="flex items-center gap-1.5">
              <input
                type="text"
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value)}
                placeholder="Xona kodi (KU-...)"
                className="w-32 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold uppercase text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Kirish
              </button>
            </form>

            <button
              type="button"
              onClick={() => setRoomId(`KU-${Math.floor(1000 + Math.random() * 9000)}`)}
              className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200"
            >
              Yangi xona
            </button>

            <button
              type="button"
              onClick={handleCopyRoomLink}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-indigo-700"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedLink ? 'Nusxalandi' : 'Havolani ulashish'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Asosiy ish maydoni: chapda Asboblar paneli, o'ngda Doska */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        {/* Chap tomondagi vertikal Asboblar paneli (sensor doskada qulay foydalanish uchun) */}
        <aside className="w-full shrink-0 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-20 lg:w-64 xl:w-72 space-y-4">
          {/* Chizish asboblari */}
          <div className="space-y-2">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Chizish asboblari
            </p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5 lg:grid-cols-2">
              {toolsList.map((item, idx) => {
                const Icon = item.icon;
                const isLastOdd = idx === toolsList.length - 1;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTool(item.id)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-xs font-extrabold transition cursor-pointer ${
                      isLastOdd ? 'col-span-2 sm:col-span-1 lg:col-span-2' : ''
                    } ${
                      tool === item.id
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rang va qalinlik */}
          <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Rang va qalinlik
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColor(c.id)}
                    aria-label={c.label}
                    className={`h-7 w-7 rounded-full border-2 transition cursor-pointer ${
                      color === c.id ? 'scale-110 border-slate-900 dark:border-white' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c.id }}
                  />
                ))}
              </div>

              <select
                value={strokeWidth}
                onChange={(e) => setStrokeWidth(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                aria-label="Chiziq qalinligi"
              >
                <option value={2}>Ingichka (2px)</option>
                <option value={4}>O&apos;rta (4px)</option>
                <option value={8}>Qalin (8px)</option>
                <option value={14}>Juda qalin (14px)</option>
              </select>
            </div>
          </div>

          {/* Fon, Undo/Redo, Tozalash, PNG eksport */}
          <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Fon va amallar
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'plain', label: 'Oq', icon: Square },
                { id: 'grid', label: 'Katak', icon: Grid },
                { id: 'axes', label: 'X/Y', icon: Crosshair },
              ].map((b) => {
                const Icon = b.icon;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleBgChange(b.id)}
                    className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2 py-2 text-xs font-bold cursor-pointer ${
                      bgType === b.id
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{b.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={strokes.length === 0}
                className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-2 text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                title="Ortga (Undo)"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-2 text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                title="Oldinga (Redo)"
              >
                <Redo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 py-2 text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300 cursor-pointer"
                title="Doskani tozalash"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
                title="PNG yuklab olish"
              >
                <Download className="h-3.5 w-3.5" />
                <span>PNG</span>
              </button>
            </div>
          </div>

          {/* KaTeX formula stiker qo'shish */}
          <form
            onSubmit={handleAddSticker}
            className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800"
          >
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
              <Sigma className="h-4 w-4" />
              <span>KaTeX formula:</span>
            </span>
            <input
              type="text"
              value={formulaInput}
              onChange={(e) => setFormulaInput(e.target.value)}
              placeholder="Masalan: \det(A) = ad - bc"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Doskaga qo&apos;shish</span>
            </button>

            <div className="flex flex-wrap gap-1 pt-1">
              {QUICK_FORMULAS.map((qf, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setFormulaInput(qf)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
                >
                  <RichMath text={`$${qf}$`} />
                </button>
              ))}
            </div>
          </form>
        </aside>

        {/* O'ng tomonda keng Chizish maydoni va sudraluvchi KaTeX stikerlar */}
        <section
          className={`min-w-0 flex-1 relative overflow-hidden rounded-2xl border-2 bg-white shadow-sm ${
            projectorMode ? 'border-slate-900' : 'border-slate-200 dark:border-slate-700'
          }`}
        >
          <div className="relative aspect-[1120/620] w-full select-none">
            <canvas
              ref={canvasRef}
              width={BOARD_W}
              height={BOARD_H}
              onPointerDown={handleCanvasDown}
              onPointerMove={handleCanvasMove}
              onPointerUp={handleCanvasUp}
              onPointerCancel={handleCanvasUp}
              className="h-full w-full cursor-crosshair touch-none"
            />

            {/* Sudraluvchi KaTeX formula stikerlari */}
            {stickers.map((stk) => (
              <div
                key={stk.id}
                onPointerDown={(e) => handleStickerDown(e, stk.id)}
                style={{ left: `${stk.xPct}%`, top: `${stk.yPct}%` }}
                className="group absolute z-10 cursor-move touch-none rounded-xl border-2 border-indigo-400 bg-indigo-50/95 px-3 py-1.5 text-sm font-bold text-slate-900 shadow-md backdrop-blur"
              >
                <RichMath text={stk.tex} />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteSticker(stk.id);
                  }}
                  aria-label="Stikerni o'chirish"
                  className="ml-2 inline-flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] text-white opacity-80 hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
