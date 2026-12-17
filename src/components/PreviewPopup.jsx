import { useState } from 'react';
import { X } from 'lucide-react';

/**
 * Floating bottom-right preview notice styled after hq4.ir's tactile card.
 */
export default function PreviewPopup() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <aside className="hq-preview-popup" aria-label="اطلاعیه پیش‌نمایش">
      <div className="hq-popup-top">
        <span className="hq-preview-pill" dir="ltr">
          <span className="hq-preview-dot" aria-hidden="true" />
          <span>PREVIEW</span>
        </span>

        <button
          type="button"
          className="hq-popup-close"
          aria-label="بستن اطلاعیه"
          onClick={() => setVisible(false)}
        >
          <X size={14} strokeWidth={2.5} />
        </button>
      </div>

      <h2>این نسخه پیش‌نمایش انیمیشن است!</h2>
      <p>
        این صفحه صرفاً برای نمایش انیمیشن طراحی شده و هیچ ارتباط رسمی با شرکت مربوطه ندارد.
      </p>
    </aside>
  );
}
