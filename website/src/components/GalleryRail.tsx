import { useEffect, useRef, useState } from "react";

export interface Slide {
  src: string;
  title: string;
  blurb: string;
}

export default function GalleryRail({ slides }: { slides: Slide[] }) {
  const railRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const lockRef = useRef(false);

  const scrollTo = (i: number, behavior: ScrollBehavior = "smooth") => {
    const rail = railRef.current;
    const el = rail?.children[i] as HTMLElement | undefined;
    if (!rail || !el) return;
    lockRef.current = true;
    setActive(i);
    rail.scrollTo({ left: el.offsetLeft - rail.offsetLeft - 4, behavior });
    window.setTimeout(() => { lockRef.current = false; }, 650);
  };

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const onScroll = () => {
      if (lockRef.current) return;
      let best = 0;
      let bestDist = Infinity;
      Array.from(rail.children).forEach((child, i) => {
        const el = child as HTMLElement;
        const d = Math.abs(el.offsetLeft - rail.offsetLeft - 4 - rail.scrollLeft);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      setActive(best);
    };
    rail.addEventListener("scroll", onScroll, { passive: true });
    return () => rail.removeEventListener("scroll", onScroll);
  }, []);

  const slide = slides[active];

  return (
    <div>
      <div
        ref={railRef}
        className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-1"
      >
        {slides.map((s, i) => (
          <figure
            key={s.src}
            className={
              "snap-start shrink-0 w-[84%] sm:w-[520px] rounded-2xl border overflow-hidden transition-all duration-500 " +
              (i === active ? "border-app/50 shadow-[0_20px_60px_rgba(58,215,222,0.25)]" : "border-line/70 opacity-70")
            }
          >
            <img src={s.src} alt={s.title} className="w-full h-auto block aspect-[16/10] object-cover object-top" loading={i === 0 ? "eager" : "lazy"} />
          </figure>
        ))}
      </div>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="min-w-0">
          <div className="font-display font-semibold text-lg text-cream truncate">{slide.title}</div>
          <div className="text-sm text-sand">{slide.blurb}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          <button
            type="button"
            aria-label="Previous screenshot"
            onClick={() => scrollTo(Math.max(0, active - 1))}
            disabled={active === 0}
            className="w-10 h-10 rounded-full glass text-app disabled:opacity-35 hover:text-cream transition flex items-center justify-center shrink-0"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
          </button>
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              onClick={() => scrollTo(i)}
              aria-label={"Show " + s.title}
              className={
                "h-9 px-3 rounded-full text-xs font-medium transition border " +
                (i === active
                  ? "bg-gradient-to-br from-app-soft to-app text-[#06202a] border-transparent shadow-[0_4px_18px_rgba(58,215,222,0.5)]"
                  : "border-line text-sand hover:text-cream hover:border-app/40")
              }
            >
              {s.title}
            </button>
          ))}
          <button
            type="button"
            aria-label="Next screenshot"
            onClick={() => scrollTo(Math.min(slides.length - 1, active + 1))}
            disabled={active === slides.length - 1}
            className="w-10 h-10 rounded-full glass text-app disabled:opacity-35 hover:text-cream transition flex items-center justify-center shrink-0"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" stroke-linecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}