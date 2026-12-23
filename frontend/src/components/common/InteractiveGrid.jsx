import watchMotion from "./watchMotion";
import { useEffect, useRef } from "react";

function InteractiveGrid() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const spacing = 40;
    const radius = 180;
    const rippleDuration = 1400;
    const rippleWidth = 85;
    const rippleAmplitude = 24;
    const maxRipples = 5;

    let width;
    let height;
    let frame = null;
    let fadeTimer;
    let fadeStart = null;
    let fadeStrength = 0;
    let strength = 0;
    let ripples = [];

    const pointer = {
      x: -1000,
      y: -1000,
    };

    const container = canvas.parentElement;

    let visible = false;
    let reduced = false;
    let previousX;
    let previousY;

    const draw = (now) => {
      frame = null;
      if (!visible) return;

      const isDark = document.documentElement.classList.contains("dark");

      const color = isDark ? "132, 165, 232" : "43, 89, 180";

      ctx.clearRect(0, 0, width, height);

      if (fadeStart !== null) {
        const progress = Math.max(0, (now - fadeStart) / 350);

        strength = fadeStrength * Math.max(0, 1 - progress);

        if (progress >= 1) {
          fadeStart = null;
          strength = 0;
        }
      }

      ripples = ripples.filter((ripple) => now - ripple.start < rippleDuration);

      const activeRipples = ripples.map((ripple) => {
        const progress = Math.max(0, (now - ripple.start) / rippleDuration);

        const easedProgress = 1 - Math.pow(1 - progress, 1.5);

        return {
          x: ripple.x,
          y: ripple.y,
          radius: ripple.maxRadius * easedProgress,
          opacity: Math.pow(1 - progress, 1.5),
        };
      });

      ctx.lineWidth = 1;

      for (let row = -spacing; row <= height + spacing; row += spacing) {
        let index = 0;
        let leftX;
        let leftY;

        for (let col = -spacing; col <= width + spacing; col += spacing) {
          const dx = col - pointer.x;
          const dy = row - pointer.y;

          const influence =
            strength === 0
              ? 0
              : strength * Math.exp(-(dx * dx + dy * dy) / (radius * radius));

          let x = col - dx * influence * 0.24;
          let y = row - dy * influence * 0.24;

          let rippleGlow = 0;

          for (const ripple of activeRipples) {
            const rippleDx = col - ripple.x;
            const rippleDy = row - ripple.y;

            const distance = Math.sqrt(
              rippleDx * rippleDx + rippleDy * rippleDy,
            );

            const offset = distance - ripple.radius;

            if (Math.abs(offset) > rippleWidth * 3) continue;

            const wave = Math.exp(
              -(offset * offset) / (rippleWidth * rippleWidth),
            );

            const displacement =
              Math.cos(offset * 0.035) *
              wave *
              rippleAmplitude *
              ripple.opacity;

            if (distance > 0) {
              x += (rippleDx / distance) * displacement;
              y += (rippleDy / distance) * displacement;
            }

            rippleGlow += wave * ripple.opacity;
          }

          const brightness = Math.min(1, influence + rippleGlow);

          ctx.strokeStyle = `rgba(${color}, ${0.08 + brightness * 0.48})`;
          ctx.beginPath();

          if (index > 0) {
            ctx.moveTo(x, y);
            ctx.lineTo(leftX, leftY);
          }

          if (row > -spacing) {
            ctx.moveTo(x, y);
            ctx.lineTo(previousX[index], previousY[index]);
          }

          ctx.stroke();

          ctx.fillStyle = `rgba(99, 151, 255, ${0.22 + brightness * 0.75})`;

          ctx.beginPath();
          ctx.arc(x, y, 0.85 + brightness * 1.7, 0, Math.PI * 2);
          ctx.fill();

          previousX[index] = leftX = x;
          previousY[index] = leftY = y;
          index += 1;
        }
      }

      if (ripples.length > 0 || fadeStart !== null) {
        frame = requestAnimationFrame(draw);
      }
    };

    const requestDraw = () => {
      if (visible && frame === null) {
        frame = requestAnimationFrame(draw);
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const columns = Math.floor(canvas.clientWidth / spacing) + 3;
      if (previousX?.length !== columns) {
        previousX = new Float64Array(columns);
        previousY = new Float64Array(columns);
      }

      width = canvas.clientWidth;
      height = canvas.clientHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      requestDraw();
    };

    const updatePointer = (point) => {
      if (!visible || reduced) return;

      const rect = canvas.getBoundingClientRect();

      pointer.x = point.clientX - rect.left;
      pointer.y = point.clientY - rect.top;

      strength = 1;
      fadeStart = null;

      clearTimeout(fadeTimer);

      requestDraw();
    };

    const fadeOut = () => {
      if (!visible || reduced || strength === 0) return;
      clearTimeout(fadeTimer);

      fadeTimer = setTimeout(() => {
        fadeStart = performance.now();
        fadeStrength = strength;

        requestDraw();
      }, 200);
    };

    const createRipple = (event) => {
      if (!visible || reduced) return;

      if (event.detail === 0) return;

      const rect = canvas.getBoundingClientRect();

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const maxRadius = Math.hypot(
        Math.max(x, width - x),
        Math.max(y, height - y),
      );

      if (ripples.length >= maxRipples) {
        ripples.shift();
      }

      ripples.push({
        x,
        y,
        start: performance.now(),
        maxRadius,
      });

      requestDraw();
    };

    const handlePointerMove = (event) => {
      if (event.pointerType !== "touch") {
        updatePointer(event);
      }
    };

    const handlePointerLeave = (event) => {
      if (event.pointerType !== "touch") {
        fadeOut();
      }
    };

    const handleTouch = (event) => {
      if (event.touches.length === 1) {
        updatePointer(event.touches[0]);
      } else {
        fadeOut();
      }
    };

    const observer = new MutationObserver(requestDraw);

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    resize();

    window.addEventListener("resize", resize);

    container.addEventListener("click", createRipple);
    container.addEventListener("pointermove", handlePointerMove);
    container.addEventListener("pointerleave", handlePointerLeave);

    container.addEventListener("touchstart", handleTouch, {
      passive: true,
    });

    container.addEventListener("touchmove", handleTouch, {
      passive: true,
    });

    container.addEventListener("touchend", fadeOut);
    container.addEventListener("touchcancel", fadeOut);

    const stopWatching = watchMotion(canvas, (inView, reduce) => {
      visible = inView;
      reduced = reduce;

      if (!visible || reduced) {
        clearTimeout(fadeTimer);
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        strength = 0;
        fadeStart = null;
        ripples = [];
      }

      requestDraw();
    });

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();

      clearTimeout(fadeTimer);

      if (frame !== null) {
        cancelAnimationFrame(frame);
      }

      window.removeEventListener("resize", resize);

      container.removeEventListener("click", createRipple);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      container.removeEventListener("touchstart", handleTouch);
      container.removeEventListener("touchmove", handleTouch);
      container.removeEventListener("touchend", fadeOut);
      container.removeEventListener("touchcancel", fadeOut);

      stopWatching();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

export default InteractiveGrid;
