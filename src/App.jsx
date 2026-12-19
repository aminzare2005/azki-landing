import { useState } from 'react';
import { Github } from 'lucide-react';
import EngineSwitcher from './components/EngineSwitcher.jsx';
import GradientMeshBackground from './components/GradientMeshBackground.jsx';
import Hero from './components/Hero.jsx';

function XLogoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function App() {
  const [engine, setEngine] = useState('vanilla');

  return (
    <>
      <header className="navbar">
        <div className="container nav-inner">
          <nav className="nav-left nav-socials" aria-label="لینک‌های شبکه اجتماعی" dir="ltr">
            <a
              href="https://x.com/aminzarex"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon-btn"
              aria-label="X (Twitter)"
              title="X (Twitter)"
            >
              <XLogoIcon />
            </a>

            <a
              href="https://github.com/aminzare2005"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon-btn"
              aria-label="GitHub"
              title="GitHub"
            >
              <Github size={17} strokeWidth={1.9} />
            </a>
          </nav>
        </div>
      </header>

      <main>
        <GradientMeshBackground />
        <Hero engine={engine} />
      </main>

      <EngineSwitcher engine={engine} onChange={setEngine} />
    </>
  );
}
