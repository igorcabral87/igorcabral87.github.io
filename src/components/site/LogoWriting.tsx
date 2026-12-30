import { animate } from "framer-motion";
import { useEffect, useRef } from "react";

// Área do desenho dentro do quadro 16:9 do logotipo (1600 × 900).
const BOX = { x: 170, y: 276, w: 1260, h: 340 };

/**
 * Writes the logotype as if by hand. `/logo-escrita.png` holds, for every pixel of the
 * original logo, when the pen passes over it (red) and its opacity (green).
 */
export function LogoWriting({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    let stopped = false;
    let controls: { stop: () => void } | undefined;
    const img = new Image();
    img.onload = () => {
      const ctx = ref.current?.getContext("2d", { willReadFrequently: true });
      if (stopped || !ctx) return;
      ctx.drawImage(img, 0, 0);
      const map = ctx.getImageData(0, 0, BOX.w, BOX.h).data;
      const frame = ctx.createImageData(BOX.w, BOX.h);
      frame.data.fill(255);
      controls = animate(0, 1.03, {
        duration: 2.2,
        ease: [0.4, 0.15, 0.6, 0.9],
        onUpdate: (p) => {
          for (let i = 0; i < map.length; i += 4) {
            const ink = Math.min(1, Math.max(0, (p - map[i]! / 255) / 0.025));
            frame.data[i + 3] = map[i + 1]! * ink;
          }
          ctx.putImageData(frame, 0, 0);
        },
        onComplete: () => done.current(),
      });
    };
    img.onerror = () => done.current();
    img.src = "/logo-escrita.png";
    return () => { stopped = true; controls?.stop(); };
  }, []);

  return (
    <div role="img" aria-label="Igor Cabral" className="relative aspect-video w-full">
      <canvas
        ref={ref}
        width={BOX.w}
        height={BOX.h}
        className="absolute"
        style={{ left: `${BOX.x / 16}%`, top: `${BOX.y / 9}%`, width: `${BOX.w / 16}%`, height: `${BOX.h / 9}%` }}
      />
    </div>
  );
}
