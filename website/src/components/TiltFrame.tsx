import { useRef, useState } from "react";

interface Props {
  src: string;
  alt: string;
  titleBar?: string;
}

export default function TiltFrame({ src, alt, titleBar = "CodeScope" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});
  const [glare, setGlare] = useState({ x: 50, y: 50, o: 0 });

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const rx = (0.5 - py) * 7;
    const ry = (px - 0.5) * 9;
    setGlare({ x: px * 100, y: py * 100, o: 1 });
    setStyle({
      transform: "perspective(1200px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) scale(1.015)",
      transition: "transform 0.12s ease-out",
    });
  };

  const onLeave = () => {
    setGlare((g) => ({ ...g, o: 0 }));
    setStyle({
      transform: "perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)",
      transition: "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)",
    });
  };

  const glareBg = "radial-gradient(600px circle at " + glare.x + "% " + glare.y + "%, rgba(110,231,240,0.16), transparent 60%)";

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={style}
      className="relative rounded-2xl border border-app/25 bg-panel shadow-[0_40px_120px_rgba(0,0,0,0.55),0_0_80px_rgba(58,215,222,0.18)] will-change-transform"
    >
      <div className="flex items-center gap-2 px-4 py-3 border-b border-line/70 rounded-t-2xl bg-coal-2/80">
        <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
        <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
        <span className="w-3 h-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 text-xs font-mono text-muted truncate">{titleBar}</span>
        <span className="ml-auto hidden sm:inline-flex text-[10px] font-mono px-2 py-0.5 rounded-full border border-app/30 text-app">C# / WPF</span>
      </div>
      <div className="relative overflow-hidden rounded-b-2xl">
        <img src={src} alt={alt} className="w-full h-auto block" loading="eager" />
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{ opacity: glare.o, background: glareBg }}
        />
      </div>
    </div>
  );
}