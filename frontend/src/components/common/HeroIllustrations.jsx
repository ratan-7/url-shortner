import { useEffect, useRef } from "react";
import { Globe, ChartNoAxesCombined, ArrowUpRight } from "lucide-react";
import watchMotion from "./watchMotion";

function YoutubeIcon() {
  return (
    <svg viewBox="0 0 32 32" className="h-9 w-9">
      <rect x="1" y="5" width="30" height="22" rx="7" fill="#ff354a" />
      <path d="M13 11V21L22 16Z" fill="white" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 32 32"
      className="h-9 w-9"
      fill="none"
      stroke="#bc8aff"
      strokeWidth="2.5"
    >
      <rect x="3" y="3" width="26" height="26" rx="8" />
      <circle cx="16" cy="16" r="6" />
      <circle cx="24" cy="8" r="1.5" fill="#bc8aff" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg viewBox="0 0 32 32" className="h-9 w-9">
      <path fill="#38bdf8" d="M2 15L30 3L25 29L15 21L10 26L10 19L25 8L7 17Z" />
    </svg>
  );
}

function FloatingIcon({ children, position, delay, rotation }) {
  return (
    <div className={`absolute ${position} -translate-x-1/2 -translate-y-1/2`}>
      <div
        className="hero-float"
        style={{
          animationDelay: delay,
        }}
      >
        <div
          className={`flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-surface/95 shadow-xl shadow-blue-500/10 backdrop-blur-xl 2xl:h-20 2xl:w-20 2xl:rounded-3xl ${rotation}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function ConnectionLines({ reverse = false }) {
  const paths = [
    "M 0 75 H 140 C 300 75 220 250 400 250",
    "M 0 250 H 400",
    "M 0 425 H 140 C 300 425 220 250 400 250",
  ];

  return (
    <svg
      data-connection=""
      viewBox="0 0 400 500"
      preserveAspectRatio="none"
      className={`absolute inset-0 h-full w-full overflow-visible ${
        reverse ? "-scale-x-100" : ""
      }`}
      fill="none"
    >
      {paths.map((path, index) => (
        <g key={index}>
          <path
            d={path}
            stroke="currentColor"
            strokeWidth="1.2"
            className="text-blue-500/30 dark:text-blue-400/30"
            vectorEffect="non-scaling-stroke"
          />

          <circle r="4" fill="#60a5fa" className="hero-travel-dot">
            <animateMotion
              dur={`${4 + index * 0.7}s`}
              repeatCount="indefinite"
              begin={`${-index * 1.5}s`}
              path={path}
              keyPoints={reverse ? "1;0" : "0;1"}
              keyTimes="0;1"
              calcMode="linear"
            />
          </circle>

          <circle r="2" fill="#93c5fd" className="hero-travel-dot">
            <animateMotion
              dur={`${4 + index * 0.7}s`}
              repeatCount="indefinite"
              begin={`${-index * 1.5 - 2}s`}
              path={path}
              keyPoints={reverse ? "1;0" : "0;1"}
              keyTimes="0;1"
              calcMode="linear"
            />
          </circle>
        </g>
      ))}
    </svg>
  );
}

function HeroIllustrations() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;

    const lines = root.querySelectorAll("svg[data-connection]");
    const icons = root.querySelectorAll(".hero-float");
    const dots = root.querySelectorAll(".hero-travel-dot");

    return watchMotion(root, (visible, reduced) => {
      const play = visible && !reduced;

      for (const svg of lines) {
        if (play) {
          svg.unpauseAnimations();
        } else {
          svg.pauseAnimations();
        }
      }

      for (const icon of icons) {
        icon.style.animationPlayState = play ? "running" : "paused";
      }

      for (const dot of dots) {
        dot.style.visibility = reduced ? "hidden" : "";
        dot.style.animationPlayState = play ? "running" : "paused";
      }
    });
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden select-none overflow-hidden xl:block"
    >
      <div className="absolute left-0 top-1/2 h-[480px] w-[calc(50%-330px)] -translate-y-1/2 2xl:h-[540px]">
        <ConnectionLines />

        <FloatingIcon
          position="left-[35%] top-[15%]"
          delay="0s"
          rotation="-rotate-12"
        >
          <YoutubeIcon />
        </FloatingIcon>

        <FloatingIcon
          position="left-[55%] top-[50%]"
          delay="-2s"
          rotation="rotate-6"
        >
          <InstagramIcon />
        </FloatingIcon>

        <FloatingIcon
          position="left-[35%] top-[85%]"
          delay="-4s"
          rotation="-rotate-6"
        >
          <TelegramIcon />
        </FloatingIcon>
      </div>

      <div className="absolute right-0 top-1/2 h-[480px] w-[calc(50%-330px)] -translate-y-1/2 2xl:h-[540px]">
        <ConnectionLines reverse />

        <FloatingIcon
          position="left-[65%] top-[15%]"
          delay="-1s"
          rotation="rotate-12"
        >
          <Globe size={35} strokeWidth={1.7} className="text-blue-400" />
        </FloatingIcon>

        <FloatingIcon
          position="left-[45%] top-[50%]"
          delay="-3s"
          rotation="-rotate-6"
        >
          <ChartNoAxesCombined
            size={35}
            strokeWidth={2}
            className="text-emerald-400"
          />
        </FloatingIcon>

        <FloatingIcon
          position="left-[65%] top-[85%]"
          delay="-5s"
          rotation="rotate-6"
        >
          <ArrowUpRight size={38} strokeWidth={2} className="text-orange-400" />
        </FloatingIcon>
      </div>
    </div>
  );
}

export default HeroIllustrations;
