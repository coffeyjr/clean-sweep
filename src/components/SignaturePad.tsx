import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

type SignaturePadProps = {
  onChange: (dataUrl: string | null) => void;
};

export const SignaturePad = ({ onChange }: SignaturePadProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasInk, setHasInk] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  useEffect(() => {
    if (!confirmClearOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setConfirmClearOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [confirmClearOpen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(ratio, ratio);
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#013662';
      }
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const getPoint = (event: PointerEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawing.current = true;
    const { x, y } = getPoint(event.nativeEvent, canvas);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(event.nativeEvent, canvas);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const finishDrawing = () => {
    if (!drawing.current) return;
    drawing.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    setHasInk(true);
    onChange(dataUrl);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasInk(false);
    onChange(null);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <canvas
        ref={canvasRef}
        className="h-40 w-full touch-none rounded-lg bg-white"
        role="img"
        aria-label={hasInk ? 'Signature captured' : 'Signature pad — use mouse or finger to sign'}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrawing}
        onPointerLeave={finishDrawing}
      />
      <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
        <span>{hasInk ? 'Signature captured' : 'Use mouse or finger to sign'}</span>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={() => setConfirmClearOpen(true)}
          disabled={!hasInk}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 6V4h8v2" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l1 16h10l1-16" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 11v6" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M14 11v6" />
          </svg>
          Clear signature
        </button>
      </div>

      {confirmClearOpen && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6"
              role="dialog"
              aria-modal="true"
              aria-label="Clear signature"
              onClick={() => setConfirmClearOpen(false)}
            >
              <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-ink">Clear signature?</h3>
                    <p className="mt-2 text-sm text-slate-600">
                      This will remove your current signature. You can re-sign after clearing.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="text-slate-500 transition hover:text-slate-700"
                    onClick={() => setConfirmClearOpen(false)}
                    aria-label="Close"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" className="button-outline" onClick={() => setConfirmClearOpen(false)}>
                    Keep signature
                  </button>
                  <button
                    type="button"
                    className="button"
                    onClick={() => {
                      clearSignature();
                      setConfirmClearOpen(false);
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
};
