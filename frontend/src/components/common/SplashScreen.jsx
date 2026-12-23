function SplashScreen() {
  return (
    <div
      role="status"
      aria-label="Loading URL Shortener"
      className="splash-screen fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="splash-glow pointer-events-none absolute"
      />

      <div className="relative z-10 flex flex-col items-center">
        <div className="relative flex items-center justify-center">
          <div aria-hidden="true" className="splash-ring splash-ring-one" />

          <div aria-hidden="true" className="splash-ring splash-ring-two" />

          <div className="splash-logo relative z-10">
            <img
              src="/logo.png"
              alt=""
              width={112}
              height={112}
              fetchPriority="high"
              draggable={false}
              className="h-24 w-24 select-none object-contain sm:h-28 sm:w-28"
            />
          </div>
        </div>

        <div className="mt-7 overflow-hidden">
          <h1 className="splash-title text-[28px] font-extrabold tracking-[-0.055em] text-primary sm:text-[34px]">
            URL<span className="text-accent">Shortener</span>
          </h1>
        </div>

        <div
          aria-hidden="true"
          className="splash-dots mt-8 flex items-center gap-2"
        >
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}

export default SplashScreen;
