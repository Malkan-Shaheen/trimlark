"use client";

import { CSSProperties, useEffect, useRef } from "react";
import styles from "./OrbitalPortrait.module.css";

type Props = {
  src: string;
  alt?: string;
  className?: string;
  particleColor?: string;
};

type Particle = {
  anchorX: number;
  anchorY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
};

const PATHS = [
  "M55 468 C222 244 532 184 828 326",
  "M118 224 C326 86 676 124 830 294 C884 354 861 417 792 456",
  "M74 528 C252 390 568 356 846 500",
  "M202 594 C410 662 696 572 823 385",
];

function random<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

export default function OrbitalPortrait({
  src,
  alt = "Portrait",
  className = "",
  particleColor = "#b8ff19",
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let particles: Particle[] = [];
    let observer: ResizeObserver | undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const sample = document.createElement("canvas");
      const sw = 220;
      const sh = Math.max(1, Math.round((rect.height / rect.width) * sw));
      sample.width = sw;
      sample.height = sh;
      const sctx = sample.getContext("2d", { willReadFrequently: true });
      if (!sctx) return;

      const naturalRatio = image.naturalWidth / image.naturalHeight;
      const boxRatio = rect.width / rect.height;
      let dw = sw;
      let dh = sh;
      if (naturalRatio > boxRatio) dh = sw / naturalRatio;
      else dw = sh * naturalRatio;
      const dx = (sw - dw) / 2;
      const dy = sh - dh;
      sctx.drawImage(image, dx, dy, dw, dh);
      const pixels = sctx.getImageData(0, 0, sw, sh).data;
      const edges: Array<[number, number]> = [];

      for (let y = 2; y < sh - 2; y += 2) {
        for (let x = 2; x < sw - 2; x += 2) {
          const a = pixels[(y * sw + x) * 4 + 3];
          if (a < 80) continue;
          const neighbours = [
            pixels[(y * sw + x - 2) * 4 + 3],
            pixels[(y * sw + x + 2) * 4 + 3],
            pixels[((y - 2) * sw + x) * 4 + 3],
            pixels[((y + 2) * sw + x) * 4 + 3],
          ];
          if (neighbours.some((value) => value < 50)) edges.push([x, y]);
        }
      }

      particles = Array.from({ length: Math.min(560, edges.length) }, () => {
        const [sx, sy] = random(edges);
        const anchorX = (sx / sw) * rect.width;
        const anchorY = (sy / sh) * rect.height;
        const angle = Math.random() * Math.PI * 2;
        const spread = 2 + Math.random() * 23;
        return {
          anchorX,
          anchorY,
          x: anchorX + Math.cos(angle) * spread,
          y: anchorY + Math.sin(angle) * spread,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -0.04 - Math.random() * 0.16,
          radius: 0.55 + Math.random() * 1.35,
          alpha: 0.2 + Math.random() * 0.68,
          phase: Math.random() * Math.PI * 2,
        };
      });
    };

    const draw = (time: number) => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.fillStyle = particleColor;
      ctx.shadowColor = particleColor;
      ctx.shadowBlur = 8;

      for (const p of particles) {
        if (!reduced) {
          p.x += p.vx + Math.sin(time * 0.0007 + p.phase) * 0.045;
          p.y += p.vy + Math.cos(time * 0.0009 + p.phase) * 0.03;
          const distance = Math.hypot(p.x - p.anchorX, p.y - p.anchorY);
          if (distance > 34 + p.radius * 5) {
            p.x = p.anchorX + (Math.random() - 0.5) * 8;
            p.y = p.anchorY + (Math.random() - 0.5) * 8;
          }
        }
        const flicker = reduced ? 1 : 0.62 + Math.sin(time * 0.002 + p.phase) * 0.38;
        ctx.globalAlpha = Math.max(0.08, p.alpha * flicker);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };

    const ready = () => {
      build();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
      observer = new ResizeObserver(build);
      observer.observe(canvas);
    };

    if (image.complete && image.naturalWidth) ready();
    else image.addEventListener("load", ready, { once: true });

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      image.removeEventListener("load", ready);
    };
  }, [src, particleColor]);

  const vars = { "--particle": particleColor } as CSSProperties;

  return (
    <div className={`${styles.stage} ${className}`} style={vars}>
      <svg className={`${styles.orbits} ${styles.orbitsBack}`} viewBox="0 0 900 700" aria-hidden="true">
        <defs>
          <filter id="orbitalGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {PATHS.map((path, index) => <path key={path} id={`orbit-${index}`} d={path} className={styles.orbitPath} />)}
        {Array.from({ length: 9 }, (_, index) => {
          const pathIndex = index % PATHS.length;
          const duration = 11 + (index % 5) * 3.1;
          return (
            <circle key={index} r={index % 4 === 0 ? 4 : 1.65} className={index % 4 === 0 ? styles.node : styles.runner}>
              <animateMotion dur={`${duration}s`} begin={`${-(index * 1.37)}s`} repeatCount="indefinite" path={PATHS[pathIndex]} />
            </circle>
          );
        })}
      </svg>

      <div className={styles.aura} />
      <img ref={imageRef} src={src} alt={alt} className={styles.portrait} draggable={false} />
      <canvas ref={canvasRef} className={styles.edgeParticles} aria-hidden="true" />

      <svg className={`${styles.orbits} ${styles.orbitsFront}`} viewBox="0 0 900 700" aria-hidden="true">
        <defs>
          <filter id="frontOrbitalGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <path d="M42 586 C260 478 598 488 858 616" className={`${styles.orbitPath} ${styles.brightPath}`} />
        {Array.from({ length: 6 }, (_, index) => (
          <circle key={index} r={index === 3 ? 4 : 1.55} className={index === 3 ? styles.node : styles.runner}>
            <animateMotion dur={`${12 + index * 2.1}s`} begin={`${-index * 1.8}s`} repeatCount="indefinite" path="M42 586 C260 478 598 488 858 616" />
          </circle>
        ))}
      </svg>
    </div>
  );
}
