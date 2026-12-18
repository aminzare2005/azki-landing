import { lazy, Suspense } from 'react';
import AzkiMascotVanilla from './AzkiMascotVanilla.jsx';
import PromptInput from './PromptInput.jsx';

const AzkiMascot = lazy(() => import('./AzkiMascot.jsx'));

export default function Hero({ engine = 'vanilla' }) {
  return (
    <section className="hero" id="categories">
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

        <div className="hero-copy">
          <h1>
            هر سوالی دارید،
            <br />
            <span className="hero-accent">از دستیار هوشمند بپرسید</span>
          </h1>
        </div>

        <PromptInput />
      </div>
    </section>
  );
}
