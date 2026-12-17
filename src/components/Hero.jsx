import AzkiMascot from './AzkiMascot.jsx';
import PromptInput from './PromptInput.jsx';

export default function Hero() {
  return (
    <section className="hero" id="categories">
      <div className="container hero-container">
        <div className="hero-mascot-wrap">
          <AzkiMascot className="hero-mascot-canvas" width={420} height={420} />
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
