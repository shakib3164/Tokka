import { useEffect, useRef, useState } from 'react';
import { MAX_DPR } from './constants';
import { StageController } from './StageController';

export interface CanvasStageProps {
  onSelectAttacker?: (playerId: string) => void;
  onStageImpact?: () => void;
  interactive?: boolean;
}

export function CanvasStage({ onSelectAttacker, onStageImpact, interactive = false }: CanvasStageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<StageController | null>(null);
  const impactCbRef = useRef(onStageImpact);
  impactCbRef.current = onStageImpact;
  const [pointerActive, setPointerActive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const controller = new StageController(canvas, () => impactCbRef.current?.());
    controllerRef.current = controller;
    controller.start();

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      controller.resize(rect.width, rect.height, Math.min(window.devicePixelRatio || 1, MAX_DPR));
    };
    syncSize();

    const observer = new ResizeObserver(syncSize);
    observer.observe(wrap);

    return () => {
      observer.disconnect();
      controller.stop();
      controllerRef.current = null;
    };
  }, []);

  const readLogical = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !controllerRef.current) return null;
    return controllerRef.current.clientToStage(clientX, clientY, canvas.getBoundingClientRect());
  };

  return (
    <div
      ref={wrapRef}
      className="w-full h-full min-h-[220px] sm:min-h-0 sm:h-auto sm:aspect-video sm:max-h-[68dvh] rounded-2xl border-[3px] border-ink shadow-cartoon-lg overflow-hidden bg-soil-warm"
    >
      <canvas
        ref={canvasRef}
        className={`w-full h-full block ${interactive && pointerActive ? 'cursor-pointer' : 'cursor-default'}`}
        onPointerMove={(e) => {
          if (!interactive || !controllerRef.current) return;
          const pt = readLogical(e.clientX, e.clientY);
          controllerRef.current.updateHover(pt);
          setPointerActive(Boolean(pt && controllerRef.current.pickAttacker(pt)));
        }}
        onPointerLeave={() => {
          controllerRef.current?.updateHover(null);
          setPointerActive(false);
        }}
        onClick={(e) => {
          if (!interactive || !onSelectAttacker || !controllerRef.current) return;
          const pt = readLogical(e.clientX, e.clientY);
          const id = pt ? controllerRef.current.pickAttacker(pt) : null;
          if (id) onSelectAttacker(id);
        }}
      />
    </div>
  );
}
