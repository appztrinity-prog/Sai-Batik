import './BatikAnimatedArtifacts.css';

const LotusMandalaSvg = ({ className = '' }) => (
  <svg
    viewBox="0 0 160 160"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="80" cy="80" r="68" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 6" />
    <circle cx="80" cy="80" r="50" stroke="currentColor" strokeWidth="1" />
    <circle cx="80" cy="80" r="14" stroke="currentColor" strokeWidth="1.5" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
      <g key={angle} transform={`rotate(${angle} 80 80)`}>
        <path
          d="M80 16C88 32 88 46 80 60C72 46 72 32 80 16Z"
          stroke="currentColor"
          strokeWidth="1.3"
          fill="currentColor"
          fillOpacity="0.06"
        />
        <circle cx="80" cy="10" r="2.2" fill="currentColor" />
      </g>
    ))}
  </svg>
);

const BatikPaisleySvg = ({ className = '' }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M60 14C86 14 102 36 98 64C94 90 74 106 54 104C34 102 22 84 26 64C30 46 46 36 60 38C70 40 76 48 74 58C72 68 62 72 54 68"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M60 24C79 24 91 40 88 61C85 81 70 94 55 92C40 90 32 77 35 62"
      stroke="currentColor"
      strokeWidth="1"
      strokeDasharray="3 4"
    />
    <circle cx="56" cy="56" r="4" fill="currentColor" fillOpacity="0.25" />
    <circle cx="76" cy="30" r="2" fill="currentColor" />
    <circle cx="88" cy="48" r="2" fill="currentColor" />
    <circle cx="82" cy="76" r="2" fill="currentColor" />
  </svg>
);

const WaxDotRingSvg = ({ className = '' }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="50" cy="50" r="42" stroke="currentColor" strokeWidth="1" strokeDasharray="2 7" />
    <circle cx="50" cy="50" r="28" stroke="currentColor" strokeWidth="1.2" strokeDasharray="6 4" />
    <polygon points="50,28 72,50 50,72 28,50" stroke="currentColor" strokeWidth="1.2" />
    <circle cx="50" cy="50" r="4" fill="currentColor" />
  </svg>
);

const BatikCircleDesignSvg = ({ className = '' }) => (
  <svg
    viewBox="0 0 280 280"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Outer wax-resist dotted ring */}
    <g className="batik-circle-ring batik-circle-ring--outer">
      <circle cx="140" cy="140" r="130" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 8" />
      <circle cx="140" cy="140" r="120" stroke="currentColor" strokeWidth="1" />
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = i * 15;
        return (
          <g key={`outer-${angle}`} transform={`rotate(${angle} 140 140)`}>
            <circle cx="140" cy="12" r="2.5" fill="currentColor" />
            <path
              d="M140 20C145 28 145 35 140 42C135 35 135 28 140 20Z"
              stroke="currentColor"
              strokeWidth="1.2"
              fill="currentColor"
              fillOpacity="0.12"
            />
          </g>
        );
      })}
    </g>

    {/* Middle counter-rotating batik petal & diamond ring */}
    <g className="batik-circle-ring batik-circle-ring--mid">
      <circle cx="140" cy="140" r="92" stroke="currentColor" strokeWidth="1.4" strokeDasharray="8 5" />
      <circle cx="140" cy="140" r="74" stroke="currentColor" strokeWidth="1.1" />
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = i * 30;
        return (
          <g key={`mid-${angle}`} transform={`rotate(${angle} 140 140)`}>
            <path
              d="M140 46C150 62 150 76 140 90C130 76 130 62 140 46Z"
              stroke="currentColor"
              strokeWidth="1.4"
              fill="currentColor"
              fillOpacity="0.1"
            />
            <polygon points="140,94 145,100 140,106 135,100" fill="currentColor" fillOpacity="0.55" />
          </g>
        );
      })}
    </g>

    {/* Inner lotus core */}
    <g className="batik-circle-ring batik-circle-ring--inner">
      <circle cx="140" cy="140" r="46" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="140" cy="140" r="32" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 5" />
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = i * 45;
        return (
          <g key={`inner-${angle}`} transform={`rotate(${angle} 140 140)`}>
            <path
              d="M140 98C146 110 146 122 140 132C134 122 134 110 140 98Z"
              stroke="currentColor"
              strokeWidth="1.3"
              fill="currentColor"
              fillOpacity="0.16"
            />
          </g>
        );
      })}
      <circle cx="140" cy="140" r="9" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.28" />
    </g>
  </svg>
);

export const HeroBatikArtifacts = () => (
  <div className="hero-batik-artifacts" aria-hidden="true">
    <div className="hero-batik-circle-main">
      <BatikCircleDesignSvg className="batik-svg" />
    </div>
    <div className="hero-batik-circle-secondary">
      <BatikCircleDesignSvg className="batik-svg" />
    </div>
    <span className="hero-batik-spark hero-batik-spark--1" />
    <span className="hero-batik-spark hero-batik-spark--2" />
    <span className="hero-batik-spark hero-batik-spark--3" />
    <span className="hero-batik-spark hero-batik-spark--4" />
  </div>
);

export const BatikFloatingArtifacts = () => (
  <div className="batik-artifacts-layer" aria-hidden="true">
    <div className="batik-artifact batik-artifact--top-right">
      <LotusMandalaSvg className="batik-svg batik-svg--spin" />
    </div>
    <div className="batik-artifact batik-artifact--mid-left">
      <BatikPaisleySvg className="batik-svg batik-svg--sway" />
    </div>
    <div className="batik-artifact batik-artifact--mid-right">
      <WaxDotRingSvg className="batik-svg batik-svg--float" />
    </div>
    <div className="batik-artifact batik-artifact--lower-left">
      <LotusMandalaSvg className="batik-svg batik-svg--spin-reverse" />
    </div>
  </div>
);

const RIBBON_ITEMS = [
  'Handcrafted Wax-Resist Artistry',
  'Authentic Sri Lankan Batik',
  'Vibrant Natural Dyes',
  'Timeless Silk & Cotton',
  'Traditional Artisanal Heritage',
];

export const BatikHeritageRibbon = () => (
  <section className="batik-heritage-ribbon" aria-label="Sai Batik craftsmanship highlights">
    <div className="batik-ribbon-track">
      {[0, 1].map((dup) => (
        <div key={dup} className="batik-ribbon-group" aria-hidden={dup === 1}>
          {RIBBON_ITEMS.map((label, idx) => (
            <span key={`${dup}-${idx}`} className="batik-ribbon-item">
              <WaxDotRingSvg className="batik-ribbon-icon" />
              <span>{label}</span>
            </span>
          ))}
        </div>
      ))}
    </div>
  </section>
);
