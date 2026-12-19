import { useRef, useState } from 'react';

/**
 * Pointer-aware ink-flood pill button adapted from aminzareme's FillButton.
 * On pointer enter, a circle floods from the entry coordinates; on leave, it drains out.
 */
export default function FillButton({
  href,
  target,
  rel,
  className = '',
  children,
  ...rest
}) {
  const ref = useRef(null);
  const [fill, setFill] = useState({ x: 50, y: 50, on: false });

  const updateFill = (e, on) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setFill({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      on,
    });
  };

  const sharedProps = {
    ref,
    className: `fill-btn ${fill.on ? 'is-filled' : ''} ${className}`.trim(),
    onPointerEnter: (e) => updateFill(e, true),
    onPointerLeave: (e) => updateFill(e, false),
    onFocus: (e) => {
      if (e.currentTarget.matches(':focus-visible')) {
        setFill({ x: 50, y: 50, on: true });
      }
    },
    onBlur: () => setFill((prev) => ({ ...prev, on: false })),
  };

  const floodCircle = (
    <span
      aria-hidden="true"
      className="fill-btn-circle"
      style={{
        left: `${fill.x}%`,
        top: `${fill.y}%`,
        transform: `translate(-50%, -50%) scale(${fill.on ? 1 : 0})`,
      }}
    />
  );

  if (href) {
    return (
      <a href={href} target={target} rel={rel} {...sharedProps} {...rest}>
        {floodCircle}
        {children}
      </a>
    );
  }

  return (
    <button type="button" {...sharedProps} {...rest}>
      {floodCircle}
      {children}
    </button>
  );
}
