import { useEffect, useRef, useState } from 'react';
import { ArrowUp, MousePointerClick } from 'lucide-react';

/**
 * Adapted from VibeFarsi `prompt-input` component.
 * Minimalist single-row auto-growing RTL textarea with a permanently disabled send button.
 */
export default function PromptInput({
  placeholder = 'آقای ازکی منتظر سوال شما…',
}) {
  const [value, setValue] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  return (
    <div className="prompt-input-wrap" dir="rtl">
      <div className="prompt-input-card prompt-input-inline">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          placeholder={placeholder}
          aria-label="گفتگو با دستیار هوشمند"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
            }
          }}
          className="prompt-textarea"
        />

        <button
          type="button"
          aria-label="ارسال"
          aria-disabled="true"
          disabled
          className="prompt-send-btn"
        >
          <ArrowUp size={16} strokeWidth={2} />
        </button>
      </div>

      <p className="mascot-showcase-hint">
        <MousePointerClick size={14} strokeWidth={1.75} />
        <span className="hint-desktop">
          موس را روی صفحه حرکت دهید و برای واکنش، روی کاراکتر کلیک کنید
        </span>
        <span className="hint-mobile">کاراکتر اینترکتیو هست، روش کلیک کن</span>
      </p>
    </div>
  );
}
