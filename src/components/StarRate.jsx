import { useState } from 'react';

/**
 * StarRate — ให้คะแนน 1–5 ดาว
 * หน้าตาตาม RatingButtonGroup (ดาวเส้น lucide · เติมสีเหลืองอำพัน · เด้งเล็กน้อยเมื่อเติม · hover ดูตัวอย่าง)
 * ดัดแปลงให้ใช้ได้ในโปรเจกต์ React + JS + CSS (ไม่ใช้ shadcn / Tailwind / motion)
 * - radiogroup: ลูกศร / Home / End เปลี่ยนคะแนน · Tab เข้า-ออกเป็นกลุ่มเดียว
 * - ปุ่มกดได้ 44×44 px · aria-label เป็นตัวเลข + ความหมาย · คำกำกับใต้ดาวหลังเลือก
 * - ปิดแอนิเมชันเมื่อ prefers-reduced-motion
 */
const STARS = [1, 2, 3, 4, 5];
const WORDS = ['', 'แย่', 'พอใช้', 'ดี', 'ดีมาก', 'ดีเยี่ยม'];

export default function StarRate({ value, defaultValue = 0, onChange, label = 'ให้คะแนน', words = WORDS, className = '' }) {
  const [inner, setInner] = useState(defaultValue);
  const rating = value ?? inner;
  const [hovered, setHovered] = useState(0);
  const active = hovered || rating;
  const set = (n) => {
    if (value === undefined) setInner(n);
    if (onChange) onChange(n);
  };
  const onKey = (e) => {
    const m = { ArrowRight: rating + 1, ArrowUp: rating + 1, ArrowLeft: rating - 1, ArrowDown: rating - 1, Home: 1, End: 5 };
    if (!(e.key in m)) return;
    e.preventDefault();
    const n = Math.max(1, Math.min(5, m[e.key]));
    set(n);
    const el = e.currentTarget.querySelector(`[data-n="${n}"]`);
    if (el) el.focus();
  };
  return (
    <div className={`srate ${className}`}>
      <div role="radiogroup" aria-label={label} className="srate__stars" onKeyDown={onKey} onMouseLeave={() => setHovered(0)}>
        {STARS.map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            data-n={n}
            aria-checked={rating === n}
            aria-label={`${n} จาก 5 ดาว · ${words[n]}`}
            tabIndex={rating ? (rating === n ? 0 : -1) : n === 1 ? 0 : -1}
            className="srate__star"
            data-on={n <= active ? '' : undefined}
            onMouseEnter={() => setHovered(n)}
            onClick={() => set(n)}
          >
            <span className="srate__icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </span>
          </button>
        ))}
      </div>
      <p className="srate__word" aria-live="polite">{words[active] ?? ''}</p>
    </div>
  );
}
