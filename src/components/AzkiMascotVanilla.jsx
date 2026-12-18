import { useEffect, useRef, useState } from 'react';

/**
 * Zero-dependency Pure CSS + Vanilla JS interactive Azki mascot.
 * Uses rAF lerp + CSS custom properties (--mx, --my) for 60fps cursor tracking
 * and CSS keyframes for idle float, blink, and click celebration.
 */
export default function AzkiMascotVanilla({ className = '', width = 420, height = 420 }) {
  const wrapRef = useRef(null);
  const [celebrating, setCelebrating] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;

    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;
    let rafId = 0;

    const tick = () => {
      currX += (targetX - currX) * 0.14;
      currY += (targetY - currY) * 0.14;
      el.style.setProperty('--mx', currX.toFixed(3));
      el.style.setProperty('--my', currY.toFixed(3));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      targetX = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(window.innerWidth * 0.45, 220)));
      targetY = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(window.innerHeight * 0.45, 220)));
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const handleCelebrate = () => {
    setCelebrating(false);
    requestAnimationFrame(() => setCelebrating(true));
    setTimeout(() => setCelebrating(false), 750);
  };

  return (
    <div
      ref={wrapRef}
      onClick={handleCelebrate}
      className={`vanilla-mascot-wrap ${className} ${celebrating ? 'is-celebrating' : ''}`}
      role="button"
      tabIndex={0}
      aria-label="کاراکتر تعاملی ازکی (نسخه Pure CSS/JS)"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCelebrate();
        }
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 400 400"
        width={width}
        height={height}
        className="vanilla-mascot-svg"
      >
        <defs>
          <linearGradient id="azkiV-skinGrad" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#ffe1d1" />
            <stop offset="65%" stopColor="#f8bca8" />
            <stop offset="100%" stopColor="#ee9e88" />
          </linearGradient>
          <radialGradient id="azkiV-cheekBlush" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#ff8e7a" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ff8e7a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="azkiV-hairGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1a6cff" />
            <stop offset="100%" stopColor="#0044e0" />
          </linearGradient>
          <linearGradient id="azkiV-hairDarkGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0d58f5" />
            <stop offset="100%" stopColor="#0033b8" />
          </linearGradient>
          <linearGradient id="azkiV-mustacheGrad" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#227bff" />
            <stop offset="55%" stopColor="#0a52f0" />
            <stop offset="100%" stopColor="#0034b8" />
          </linearGradient>
          <linearGradient id="azkiV-noseGrad" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#ffd0be" />
            <stop offset="100%" stopColor="#eb937c" />
          </linearGradient>
        </defs>

        <g className="confetti-layer" style={{ opacity: 0 }}>
          <circle cx="72" cy="94" r="5" fill="#008fff" />
          <circle cx="328" cy="88" r="6" fill="#f59e0b" />
          <circle cx="62" cy="230" r="5" fill="#10b981" />
          <circle cx="338" cy="220" r="5" fill="#8b5cf6" />
          <rect x="114" y="64" width="9" height="9" rx="2" fill="#f43f5e" transform="rotate(25 118 68)" />
          <rect x="284" y="64" width="8" height="8" rx="2" fill="#008fff" transform="rotate(-20 288 68)" />
        </g>

        <g transform="translate(200, 212)">
          <g className="head-root">
            <g transform="rotate(-4)">
              <g>
                <ellipse cx="-88" cy="24" rx="14" ry="18" fill="#f0a892" />
                <ellipse cx="-87" cy="25" rx="7" ry="10" fill="#dc8973" />
              </g>
              <g>
                <ellipse cx="88" cy="14" rx="13" ry="17" fill="#f0a892" />
                <ellipse cx="87" cy="15" rx="6.5" ry="9" fill="#dc8973" />
              </g>

              <path d="M -86,-42 C -94,-20 -92,14 -82,30 L 82,24 C 90,8 90,-26 84,-46 Z" fill="#0036bf" />

              <path
                d="M -76,-52 C -78,-10 -78,28 -72,56 C -66,80 -44,88 -22,86 C -10,85 -4,83 0,83 C 4,83 10,85 22,86 C 46,88 68,78 74,54 C 80,26 80,-14 76,-54 Z"
                fill="url(#azkiV-skinGrad)"
              />
              <path
                d="M -76,-52 C -30,-56 26,-56 76,-54 L 76,-42 C 26,-44 -30,-44 -76,-40 Z"
                fill="#d98b76"
                opacity="0.28"
              />
              <ellipse cx="-46" cy="16" rx="28" ry="20" fill="url(#azkiV-cheekBlush)" />
              <ellipse cx="46" cy="16" rx="28" ry="20" fill="url(#azkiV-cheekBlush)" />

              <g className="features-layer">
                <g transform="translate(-26, -6)">
                  <g className="eye-blink">
                    <ellipse cx="0" cy="0" rx="5.5" ry="6.2" fill="#181a20" />
                    <circle cx="-1.8" cy="-2" r="1.8" fill="#ffffff" />
                  </g>
                </g>
                <g transform="translate(26, -6)">
                  <g className="eye-blink">
                    <ellipse cx="0" cy="0" rx="5.5" ry="6.2" fill="#181a20" />
                    <circle cx="-1.8" cy="-2" r="1.8" fill="#ffffff" />
                  </g>
                </g>

                <g className="brows-layer">
                  <rect x="-42" y="-29" width="28" height="10" rx="5" fill="#0d58f5" transform="rotate(-11, -28, -24)" />
                  <rect x="14" y="-29" width="28" height="10" rx="5" fill="#0d58f5" transform="rotate(2, 28, -24)" />
                </g>

                <g transform="translate(0, 42)">
                  <path d="M -22,-6 C -20,16 -10,22 0,22 C 10,22 20,16 22,-6 Z" fill="#e6927c" />
                  <path d="M -17,-5 C -15,12 -7,17 0,17 C 7,17 15,12 17,-5 Z" fill="#6d2222" />
                  <ellipse cx="0" cy="9" rx="10" ry="6" fill="#b85656" />
                  <path d="M -13,-5 L 13,-5 C 12,-1 7,0 0,0 C -7,0 -12,-1 -13,-5 Z" fill="#ffffff" />
                </g>

                <g transform="translate(-1, 20)">
                  <path
                    d="M 2,4 C -10,4 -24,10 -44,10 C -66,10 -78,2 -86,6 C -94,10 -94,26 -82,36 C -68,48 -38,48 -18,36 C -6,29 2,18 2,10 C 2,6 2,4 2,4 Z"
                    fill="url(#azkiV-mustacheGrad)"
                  />
                </g>
                <g transform="translate(1, 20)">
                  <path
                    d="M -2,4 C 10,4 24,10 44,10 C 66,10 78,2 86,6 C 94,10 94,26 82,36 C 68,48 38,48 18,36 C 6,29 -2,18 -2,10 C -2,6 -2,4 -2,4 Z"
                    fill="url(#azkiV-mustacheGrad)"
                  />
                </g>

                <g transform="translate(0, 6)">
                  <path
                    d="M 0,-16 C 4,-16 7,-4 9,8 C 11,10 12,13 9,15 C 7,16 5,15 3,17 C 1,19 -1,19 -3,17 C -5,15 -7,16 -9,15 C -12,13 -11,10 -9,8 C -7,-4 -4,-16 0,-16 Z"
                    fill="url(#azkiV-noseGrad)"
                  />
                  <ellipse cx="-1.5" cy="-2" rx="2.2" ry="7" fill="#ffe6d9" opacity="0.55" />
                </g>
              </g>

              <g transform="translate(0, -68)">
                <rect x="-92" y="16" width="54" height="19" rx="9.5" fill="url(#azkiV-hairDarkGrad)" />
                <rect x="-102" y="-6" width="166" height="26" rx="13" fill="url(#azkiV-hairGrad)" />
                <path
                  d="M -90,-30 L 58,-30 C 86,-30 104,-10 104,12 C 104,32 88,46 66,46 C 46,46 32,32 32,14 C 32,-2 44,-12 58,-12 L -90,-6 C -98,-6 -104,-11 -104,-18 C -104,-25 -98,-30 -90,-30 Z"
                  fill="url(#azkiV-hairGrad)"
                />
                <g transform="translate(66, 14)">
                  <circle cx="0" cy="0" r="30" fill="url(#azkiV-hairDarkGrad)" />
                  <path
                    d="M 2,0 C 2,-5 -5,-5 -6,0 C -7,8 2,12 9,8 C 17,3 17,-10 8,-16 C -3,-23 -18,-16 -21,-3 C -24,13 -11,26 6,26"
                    fill="none"
                    stroke="#002b99"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
