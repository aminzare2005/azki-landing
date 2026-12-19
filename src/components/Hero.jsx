import { lazy, Suspense } from 'react';
import AzkiMascotVanilla from './AzkiMascotVanilla.jsx';

const AzkiMascot = lazy(() => import('./AzkiMascot.jsx'));

export default function Hero({ engine = 'vanilla' }) {
  return (
    <section className="hero" aria-label="پیش‌نمایش کاراکتر ازکی">
      <div className="container hero-container">
        <div className="hero-mascot-wrap">
          {engine === 'rive' ? (
            <Suspense fallback={<div className="hero-mascot-canvas" aria-hidden="true" />}>
              <AzkiMascot className="hero-mascot-canvas" width={420} height={420} />
            </Suspense>
          ) : (
            <AzkiMascotVanilla className="hero-mascot-canvas" width={420} height={420} />
          )}
        </div>
      </div>
    </section>
  );
}
