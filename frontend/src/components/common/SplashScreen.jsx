function HexagonPattern({ className }) {
  return (
    <svg
      viewBox="0 0 210 210"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute ${className}`}
    >
      <g stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M55 10 L100 36 L100 88 L55 114 L10 88 L10 36 Z" />

        <path d="M145 10 L190 36 L190 88 L145 114 L100 88 L100 36 Z" />

        <path d="M100 88 L145 114 L145 166 L100 192 L55 166 L55 114 Z" />
      </g>

      <g fill="currentColor">
        <circle cx="55" cy="10" r="2.5" />
        <circle cx="100" cy="36" r="2.5" />
        <circle cx="100" cy="88" r="3" />
        <circle cx="145" cy="114" r="2.5" />
        <circle cx="55" cy="166" r="2.5" />
        <circle cx="190" cy="88" r="2.5" />
      </g>
    </svg>
  );
}

function SplashScreen() {
  return (
    <div
      role="status"
      aria-label="Loading URL Shortener"
      className="splash-screen fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden"
    >
      <HexagonPattern className="-left-8 -top-6 w-48 -rotate-12 text-blue-500/20 sm:w-64 lg:w-80" />

      <HexagonPattern className="-bottom-10 -right-8 w-52 rotate-12 text-blue-500/20 sm:w-64 lg:w-80" />

      <div className="splash-glow pointer-events-none absolute h-72 w-72 rounded-full bg-blue-500/15 blur-[100px]" />

      <div className="relative z-10 flex flex-col items-center">
        <div className="splash-logo">
          <img
            src="/logo.png"
            alt=""
            width={104}
            height={104}
            fetchPriority="high"
            className="h-24 w-24 select-none object-contain sm:h-28 sm:w-28"
            draggable={false}
          />
        </div>

        <h1 className="splash-title mt-5 text-2xl font-extrabold tracking-[-0.045em] text-primary sm:text-3xl">
          URL<span className="text-accent">Shortener</span>
        </h1>

        <div
          aria-hidden="true"
          className="splash-progress mt-8 h-1 w-36 overflow-hidden rounded-full bg-blue-500/15"
        >
          <div className="splash-progress-bar h-full w-1/2 rounded-full bg-gradient-to-r from-blue-400 to-blue-600" />
        </div>
      </div>
    </div>
  );
}

export default SplashScreen;
