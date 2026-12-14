import { useEffect, useRef } from 'react';

interface InteractiveBackgroundProps {
  darkMode: boolean;
}

interface NodeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  colorIndex: number;
  pulsePhase: number;
}

interface ClickRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export function InteractiveBackground({ darkMode }: InteractiveBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const darkModeRef = useRef(darkMode);

  useEffect(() => {
    darkModeRef.current = darkMode;
  }, [darkMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const pointer = {
      x: width * 0.5,
      y: height * 0.35,
      active: false,
    };

    const ripples: ClickRipple[] = [];
    const nodes: NodeParticle[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Keep node density balanced for desktop & mobile
      const targetCount = Math.min(64, Math.max(24, Math.floor((width * height) / 22000)));
      while (nodes.length < targetCount) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          radius: 1.8 + Math.random() * 2.2,
          colorIndex: Math.floor(Math.random() * 3),
          pulsePhase: Math.random() * Math.PI * 2,
        });
      }
      if (nodes.length > targetCount) {
        nodes.length = targetCount;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: 150,
        alpha: 0.65,
      });

      // Gentle radial push on nearby nodes
      for (const node of nodes) {
        const dx = node.x - e.clientX;
        const dy = node.y - e.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 160) {
          const force = (1 - dist / 160) * 1.4;
          node.vx += (dx / dist) * force;
          node.vy += (dy / dist) * force;
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    const darkColors = ['34, 211, 238', '168, 85, 247', '163, 230, 53']; // Cyan, Violet, Lime
    const lightColors = ['8, 145, 178', '126, 34, 206', '22, 163, 74']; // Deep Cyan, Purple, Emerald

    let tick = 0;

    const render = () => {
      tick += 0.02;
      const isDark = darkModeRef.current;
      const palette = isDark ? darkColors : lightColors;

      ctx.clearRect(0, 0, width, height);

      // Subtle interactive cursor spotlight
      if (pointer.active) {
        const grad = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          240,
        );
        if (isDark) {
          grad.addColorStop(0, 'rgba(34, 211, 238, 0.12)');
          grad.addColorStop(0.5, 'rgba(168, 85, 247, 0.05)');
          grad.addColorStop(1, 'rgba(9, 13, 22, 0)');
        } else {
          grad.addColorStop(0, 'rgba(6, 182, 212, 0.12)');
          grad.addColorStop(0.5, 'rgba(168, 85, 247, 0.06)');
          grad.addColorStop(1, 'rgba(248, 250, 252, 0)');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // Update & draw nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];

        if (!prefersReducedMotion) {
          // Gentle attraction toward cursor within range
          if (pointer.active) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 45 && dist < 210) {
              n.vx += (dx / dist) * 0.018;
              n.vy += (dy / dist) * 0.018;
            }
          }

          // Damping so velocity stays smooth
          n.vx *= 0.992;
          n.vy *= 0.992;

          // Clamp min/max speed
          const speed = Math.hypot(n.vx, n.vy);
          if (speed > 1.8) {
            n.vx = (n.vx / speed) * 1.8;
            n.vy = (n.vy / speed) * 1.8;
          } else if (speed < 0.15) {
            n.vx += (Math.random() - 0.5) * 0.04;
            n.vy += (Math.random() - 0.5) * 0.04;
          }

          n.x += n.vx;
          n.y += n.vy;

          if (n.x < -10) n.x = width + 10;
          if (n.x > width + 10) n.x = -10;
          if (n.y < -10) n.y = height + 10;
          if (n.y > height + 10) n.y = -10;
        }

        // Draw peer-to-peer connection lines
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            const alpha = (1 - dist / 135) * (isDark ? 0.22 : 0.16);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(${palette[n.colorIndex]}, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        // Connect node to active pointer
        if (pointer.active) {
          const pdx = n.x - pointer.x;
          const pdy = n.y - pointer.y;
          const pdist = Math.hypot(pdx, pdy);
          if (pdist < 175) {
            const alpha = (1 - pdist / 175) * (isDark ? 0.42 : 0.3);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(${palette[0]}, ${alpha})`;
            ctx.lineWidth = 1.15;
            ctx.stroke();
          }
        }

        // Draw node dot with subtle pulse
        const pulse = 0.7 + 0.3 * Math.sin(tick * 1.5 + n.pulsePhase);
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius * (0.9 + pulse * 0.25), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${palette[n.colorIndex]}, ${isDark ? 0.65 * pulse : 0.45 * pulse})`;
        ctx.fill();
      }

      // Draw click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 3.5;
        r.alpha *= 0.94;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${palette[0]}, ${r.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (r.radius >= r.maxRadius || r.alpha < 0.03) {
          ripples.splice(i, 1);
        }
      }

      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Ambient floating aurora blobs */}
      <div className="absolute -top-36 -left-32 h-[420px] w-[420px] rounded-full bg-cyan-400/15 dark:bg-cyan-500/12 blur-[110px] animate-pulse" />
      <div className="absolute top-1/3 -right-36 h-[460px] w-[460px] rounded-full bg-purple-400/15 dark:bg-purple-500/12 blur-[120px] animate-pulse" />
      <div className="absolute -bottom-40 left-1/4 h-[380px] w-[380px] rounded-full bg-lime-400/12 dark:bg-lime-400/8 blur-[110px]" />

      {/* Subtle dot-matrix grid */}
      <div
        className="absolute inset-0 opacity-[0.35] dark:opacity-[0.22]"
        style={{
          backgroundImage: darkMode
            ? 'radial-gradient(rgba(148, 163, 184, 0.28) 1px, transparent 1px)'
            : 'radial-gradient(rgba(100, 116, 139, 0.25) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Interactive peer-network constellation canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
