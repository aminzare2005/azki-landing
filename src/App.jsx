import { Phone } from 'lucide-react';
import AzkiBrandLogo from './components/AzkiBrandLogo.jsx';
import GradientMeshBackground from './components/GradientMeshBackground.jsx';
import Hero from './components/Hero.jsx';
import PreviewPopup from './components/PreviewPopup.jsx';

export default function App() {
  return (
    <>
      <header className="navbar">
        <div className="container nav-inner">
          <div className="nav-right">
            <div className="brand-logo" aria-label="ازکی" draggable={false}>
              <AzkiBrandLogo />
            </div>
          </div>
          <div className="nav-left">
            <div className="phone-pill" draggable={false}>
              <span>۰۷۱-۱۲۳۴۵۶۷۸</span>
              <Phone size={15} strokeWidth={1.75} />
            </div>
            <button
              type="button"
              className="btn-login"
              onClick={() => {
                const input = document.querySelector('.prompt-textarea');
                if (input) input.focus();
              }}
            >
              شروع سریع
            </button>
          </div>
        </div>
      </header>

      <main>
        <GradientMeshBackground />
        <Hero />
      </main>

      <PreviewPopup />
    </>
  );
}
