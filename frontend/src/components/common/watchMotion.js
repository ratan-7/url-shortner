export default function watchMotion(element, update) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let disposed = false;

  function sync() {
    if (!disposed) update(visible && !document.hidden, motion.matches);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[entries.length - 1];
      visible = entry.isIntersecting && entry.intersectionRatio > 0;
      sync();
    },
    { threshold: [0, 0.00001] },
  );

  observer.observe(element);
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);
  sync();

  return () => {
    disposed = true;
    observer.disconnect();
    document.removeEventListener("visibilitychange", sync);
    motion.removeEventListener("change", sync);
  };
}
