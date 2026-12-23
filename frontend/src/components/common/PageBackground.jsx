import { useEffect, useRef } from "react";

const clusters = [
  {
    id: 1,
    position: "-left-12 top-[12%] xl:left-[3%]",
    size: "w-48 xl:w-64",
    rotation: "-rotate-12",
    delay: "0s",
  },
  {
    id: 2,
    position: "-right-16 top-[42%] xl:right-[2%]",
    size: "w-52 xl:w-72",
    rotation: "rotate-12",
    delay: "2s",
  },
  {
    id: 3,
    position: "-left-10 bottom-[4%] xl:left-[7%]",
    size: "hidden w-52 md:block",
    rotation: "rotate-[18deg]",
    delay: "4s",
  },
];

function HexagonCluster({ cluster }) {
  return (
    <div
      data-hexagon
      className={`dashboard-hexagon absolute ${cluster.position} ${cluster.size} ${cluster.rotation}`}
      style={{ "--delay": cluster.delay }}
    >
      <svg
        viewBox="0 0 220 220"
        fill="none"
        className="h-auto w-full overflow-visible"
      >
        <defs>
          <linearGradient
            id={`hex-gradient-${cluster.id}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#818CF8" />
          </linearGradient>
        </defs>

        <g
          stroke={`url(#hex-gradient-${cluster.id})`}
          strokeWidth="1.2"
          strokeLinejoin="round"
        >
          <polygon
            points="60,10 110,39 110,97 60,126 10,97 10,39"
            fill="#3B82F6"
            fillOpacity="0.045"
          />

          <polygon
            points="160,10 210,39 210,97 160,126 110,97 110,39"
            fill="#6366F1"
            fillOpacity="0.025"
          />

          <polygon
            points="110,97 160,126 160,184 110,213 60,184 60,126"
            fill="#60A5FA"
            fillOpacity="0.035"
          />
        </g>

        <g fill="#60A5FA" className="dashboard-hexagon-dots">
          <circle cx="110" cy="39" r="2.5" />
          <circle cx="110" cy="97" r="3" />
          <circle cx="60" cy="126" r="2" />
          <circle cx="160" cy="126" r="2.5" />
          <circle cx="110" cy="213" r="2" />
        </g>
      </svg>
    </div>
  );
}

function PageBackground() {
  const backgroundRef = useRef(null);

  useEffect(() => {
    const background = backgroundRef.current;
    const hexagons = background.querySelectorAll("[data-hexagon]");

    let frame;
    let timer;

    const resetGlow = () => {
      cancelAnimationFrame(frame);

      hexagons.forEach((hexagon) => {
        hexagon.style.setProperty("--hover", "0");
      });
    };

    const handlePointer = (event) => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        hexagons.forEach((hexagon) => {
          const rect = hexagon.getBoundingClientRect();

          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;

          const distance = Math.hypot(
            event.clientX - centerX,
            event.clientY - centerY,
          );

          const influence = Math.max(0, 1 - distance / 320);

          hexagon.style.setProperty("--hover", influence);
        });
      });

      if (event.pointerType === "touch") {
        timer = setTimeout(resetGlow, 1000);
      }
    };

    window.addEventListener("pointermove", handlePointer, {
      passive: true,
    });

    window.addEventListener("pointerdown", handlePointer, {
      passive: true,
    });

    document.documentElement.addEventListener("pointerleave", resetGlow);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);

      window.removeEventListener("pointermove", handlePointer);
      window.removeEventListener("pointerdown", handlePointer);

      document.documentElement.removeEventListener("pointerleave", resetGlow);
    };
  }, []);

  return (
    <div
      ref={backgroundRef}
      aria-hidden="true"
      className="dashboard-background pointer-events-none fixed inset-0 overflow-hidden"
    >
      {clusters.map((cluster) => (
        <HexagonCluster key={cluster.id} cluster={cluster} />
      ))}
    </div>
  );
}

export default PageBackground;
