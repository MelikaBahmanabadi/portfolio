import { useEffect, useRef } from "react";

/**
 * A quiet field of drifting points that link when they come close: an
 * abstract nod to networks, without robots. Pauses off-screen and stays
 * still for visitors who prefer reduced motion.
 */
export function NeuralField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    const count = window.innerWidth < 640 ? 26 : 54;
    const points = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00035,
      vy: (Math.random() - 0.5) * 0.00035,
      r: 0.8 + Math.random() * 1.6,
    }));

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function draw() {
      if (!ctx) return;
      const styles = getComputedStyle(document.documentElement);
      const dot = styles.getPropertyValue("--electric").trim() || "#7aa2ff";
      const warm = styles.getPropertyValue("--ember").trim() || "#ff9a4d";
      ctx.clearRect(0, 0, width, height);
      const reach = Math.min(width, height) * 0.24;

      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        if (!a) continue;
        for (let j = i + 1; j < points.length; j++) {
          const b = points[j];
          if (!b) continue;
          const dx = (a.x - b.x) * width;
          const dy = (a.y - b.y) * height;
          const distance = Math.hypot(dx, dy);
          if (distance < reach) {
            ctx.globalAlpha = (1 - distance / reach) * 0.22;
            ctx.strokeStyle = dot;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x * width, a.y * height);
            ctx.lineTo(b.x * width, b.y * height);
            ctx.stroke();
          }
        }
      }
      for (const [index, point] of points.entries()) {
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = index % 9 === 0 ? warm : dot;
        ctx.beginPath();
        ctx.arc(point.x * width, point.y * height, point.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function tick() {
      if (visible) {
        for (const point of points) {
          point.x += point.vx;
          point.y += point.vy;
          if (point.x < 0 || point.x > 1) point.vx *= -1;
          if (point.y < 0 || point.y > 1) point.vy *= -1;
        }
        draw();
      }
      frame = requestAnimationFrame(tick);
    }

    resize();
    draw();
    const observer = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    observer.observe(canvas);
    const onResize = () => {
      resize();
      draw();
    };
    window.addEventListener("resize", onResize);
    if (!reduce) frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
