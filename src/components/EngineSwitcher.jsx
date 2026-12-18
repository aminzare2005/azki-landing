export default function EngineSwitcher({ engine, onChange }) {
  return (
    <div className="engine-switcher" role="tablist" aria-label="انتخاب موتور انیمیشن" dir="ltr">
      <button
        type="button"
        role="tab"
        aria-selected={engine === 'rive'}
        className={`engine-tab ${engine === 'rive' ? 'active' : ''}`}
        onClick={() => onChange('rive')}
      >
        <span>Rive</span>
        <span className="engine-size">WASM</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={engine === 'vanilla'}
        className={`engine-tab ${engine === 'vanilla' ? 'active' : ''}`}
        onClick={() => onChange('vanilla')}
      >
        <span>Pure CSS/JS</span>
        <span className="engine-size">~2.8 KB</span>
      </button>
    </div>
  );
}
