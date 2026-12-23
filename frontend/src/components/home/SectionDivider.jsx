function SectionDivider() {
  return (
    <div aria-hidden="true" className="section-divider relative w-full">
      <div className="section-divider-inner relative mx-auto h-full max-w-6xl">
        <span className="section-cross section-cross-left" />
        <span className="section-cross section-cross-right" />
      </div>
    </div>
  );
}

export default SectionDivider;
