import { useEffect, useRef, useState, useCallback } from 'react';
import Icon from './Icons.jsx';
import { DOW_S, MON_L, TODAY_ISO, toDate, toIso, thLong } from '../data/date.js';
import { daResRows } from '../data/results.js';

/* ---------- click-outside / escape ---------- */
function useDismiss(open, onClose) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open, onClose]);
  return ref;
}

/* ---------- Date picker (calendar) ---------- */
export function DatePicker({ label = 'วันที่ตรวจ', value, onChange, required = true }) {
  const [open, setOpen] = useState(false);
  const base = toDate(value || TODAY_ISO);
  const [ym, setYm] = useState({ y: base.getFullYear(), m: base.getMonth() });
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss(open, close);
  const first = new Date(ym.y, ym.m, 1);
  const daysIn = new Date(ym.y, ym.m + 1, 0).getDate();
  const cells = [];
  for (let b = 0; b < first.getDay(); b += 1) cells.push(null);
  for (let n = 1; n <= daysIn; n += 1) cells.push(toIso(new Date(ym.y, ym.m, n)));
  const move = (d) => setYm(({ y, m }) => (m + d < 0 ? { y: y - 1, m: 11 } : m + d > 11 ? { y: y + 1, m: 0 } : { y, m: m + d }));
  const openCal = () => { const d = toDate(value || TODAY_ISO); setYm({ y: d.getFullYear(), m: d.getMonth() }); setOpen((o) => !o); };
  return (
    <div className="pop-wrap" ref={ref}>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{label} {required && <span className="req">*</span>}</span>
      <button type="button" className="pick-btn" aria-haspopup="dialog" aria-expanded={open} onClick={openCal}>
        <span>{value ? thLong(value) : 'เลือกวันที่'}</span><Icon name="calendar" size={20} color="#4A5270" />
      </button>
      {open && (
        <div className="popover cal" role="dialog" aria-label={`เลือก${label}`}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <button type="button" className="icon-btn" aria-label="เดือนก่อนหน้า" onClick={() => move(-1)}><Icon name="left" /></button>
            <strong>{MON_L[ym.m]} {ym.y + 543}</strong>
            <button type="button" className="icon-btn" aria-label="เดือนถัดไป" onClick={() => move(1)}><Icon name="right" /></button>
          </div>
          <div className="cal-grid" aria-hidden="true">{DOW_S.map((d) => <span key={d} className="cal-dow">{d}</span>)}</div>
          <div className="cal-grid">
            {cells.map((iso, i) => {
              if (!iso) return <span key={`b${i}`} style={{ width: 40, height: 40 }} />;
              const past = iso < TODAY_ISO;
              return (
                <button key={iso} type="button" className={`cal-day${iso === TODAY_ISO ? ' today' : ''}`} aria-label={thLong(iso)}
                  aria-pressed={iso === value} aria-disabled={past} onClick={() => { if (!past) onChange(iso); }}>
                  {toDate(iso).getDate()}
                </button>
              );
            })}
          </div>
          <div className="pop-foot">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { onChange(TODAY_ISO); setYm({ y: 2026, m: 11 }); }}>วันนี้</button>
            <button type="button" className="btn btn-navy btn-sm" onClick={close}>ตกลง</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Time picker (hour / minute columns) ---------- */
const HOURS = Array.from({ length: 15 }, (_, i) => String(i + 6).padStart(2, '0'));
const MINS = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));
export function TimePicker({ label = 'เวลารายงานตัว', value, onChange, required = true }) {
  const [open, setOpen] = useState(false);
  const [tmp, setTmp] = useState(['07', '30']);
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss(open, close);
  const toggle = () => { setTmp((value || '07:30').split(':')); setOpen((o) => !o); };
  const now = () => { const d = new Date(); setTmp([String(Math.min(20, Math.max(6, d.getHours()))).padStart(2, '0'), String((Math.round(d.getMinutes() / 5) * 5) % 60).padStart(2, '0')]); };
  return (
    <div className="pop-wrap" ref={ref}>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{label} {required && <span className="req">*</span>}</span>
      <button type="button" className="pick-btn num" aria-haspopup="dialog" aria-expanded={open} onClick={toggle}>
        <span>{value ? `${value} น.` : 'เลือกเวลา'}</span><Icon name="clock" size={20} color="#4A5270" />
      </button>
      {open && (
        <div className="popover time" role="dialog" aria-label={`เลือก${label}`}>
          <div className="time-cols">
            <div className="time-col" role="listbox" aria-label="ชั่วโมง">
              {HOURS.map((h) => <button key={h} type="button" role="option" className="time-opt" aria-selected={tmp[0] === h} onClick={() => setTmp([h, tmp[1]])}>{h}</button>)}
            </div>
            <div className="time-col" role="listbox" aria-label="นาที">
              {MINS.map((m) => <button key={m} type="button" role="option" className="time-opt" aria-selected={tmp[1] === m} onClick={() => setTmp([tmp[0], m])}>{m}</button>)}
            </div>
          </div>
          <div className="pop-foot">
            <button type="button" className="btn btn-ghost btn-sm" onClick={now}>ตอนนี้</button>
            <button type="button" className="btn btn-navy btn-sm" onClick={() => { onChange(`${tmp[0]}:${tmp[1]}`); close(); }}>ตกลง</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function DateTimeFields({ date, time, onDate, onTime, dateLabel, timeLabel }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 14 }}>
      <DatePicker label={dateLabel} value={date} onChange={onDate} />
      <TimePicker label={timeLabel} value={time} onChange={onTime} />
    </div>
  );
}

/* ---------- Modal ---------- */
export function Modal({ title, onClose, children, footer, width = 800, inPhone = false }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="modal" role="dialog" aria-modal="true" aria-label={title} style={{ maxWidth: width, borderRadius: inPhone ? 0 : 18 }}>
        <div className="modal-head">
          <h2 style={{ fontSize: 21, flex: 1 }}>{title}</h2>
          <button type="button" className="icon-btn" aria-label="ปิดหน้าต่าง" onClick={onClose}><Icon name="close" size={20} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </section>
    </div>
  );
}

/* ---------- Toast ---------- */
export function useToast() {
  const [msg, setMsg] = useState('');
  const t = useRef(0);
  const show = useCallback((m) => { setMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setMsg(''), 3200); }, []);
  useEffect(() => () => clearTimeout(t.current), []);
  const node = msg ? <div className="toast" role="status"><Icon name="check" color="#7FD6A2" stroke={2.5} />{msg}</div> : null;
  return [node, show];
}

/* ---------- Switch ---------- */
export function Switch({ on, onChange, label }) {
  return (
    <button type="button" className="switch" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      style={{ background: on ? '#1F9D55' : '#B9C3DD', justifyContent: on ? 'flex-end' : 'flex-start' }}>
      <span />
    </button>
  );
}

/* ---------- Prep + advice lists ---------- */
export function PrepAdvice({ prep, advice, pkgCode, noBlood, columns = true }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: columns ? 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))' : '1fr', gap: 12 }}>
      <div className="card" style={{ padding: '14px 16px' }}>
        <h3 style={{ fontSize: 16, marginBottom: 8 }}>สิ่งที่ต้องเตรียมมา{pkgCode ? ` · ${pkgCode}` : ''}</h3>
        <ul className="list-plain stack" style={{ gap: 6 }}>
          {prep.map((x) => <li key={x} className="row" style={{ gap: 8, alignItems: 'flex-start', lineHeight: 1.45 }}><Icon name="clipboard" color="#2B50D8" style={{ marginTop: 2 }} />{x}</li>)}
        </ul>
      </div>
      <div style={{ background: 'var(--warn-soft)', borderRadius: 14, padding: '14px 16px' }}>
        <h3 style={{ fontSize: 16, marginBottom: 8, color: 'var(--warn)' }}>คำแนะนำก่อนตรวจ</h3>
        <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6, lineHeight: 1.45 }}>
          {advice.map((x) => <li key={x}>{x}</li>)}
        </ol>
        {noBlood && <p className="small" style={{ color: '#6B3A00', marginTop: 8 }}>ไม่มีตรวจเลือด จึงไม่มีคำแนะนำเรื่องงดอาหาร</p>}
      </div>
    </div>
  );
}

/* ---------- Result entry form ---------- */
export function useResults(keys, sex, initial = {}) {
  const [vals, setVals] = useState(initial);
  const res = daResRows(keys, vals, sex, (k, v) => setVals((o) => ({ ...o, [k]: v })));
  return [res, setVals];
}

function ResultControl({ r }) {
  if (r.isNum) {
    return (
      <label className="res-input" style={{ flex: 1 }}>
        <span className="sr">ผล {r.label}</span>
        <input type="number" inputMode="decimal" step="any" value={r.val} onChange={r.set} placeholder="กรอกผล" />
        <span className="small muted" style={{ whiteSpace: 'nowrap' }}>{r.unit}</span>
      </label>
    );
  }
  if (r.isSel) {
    return (
      <label style={{ flex: 1, display: 'flex' }}>
        <span className="sr">ผล {r.label}</span>
        <select className="select" value={r.val} onChange={r.set} style={{ borderColor: '#C9D1E3' }}>
          <option value="">เลือกผล</option>
          {r.opts.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </label>
    );
  }
  return <label className="check" style={{ padding: 0 }}><input type="checkbox" checked={r.on} onChange={r.toggle} style={{ accentColor: '#1F9D55' }} />ตรวจสอบแล้ว</label>;
}

export function ResultForm({ res, compact = false }) {
  return (
    <div className="stack" style={{ gap: 6 }}>
      {res.abnCount > 0 && (
        <div className="note-bad row" role="status" style={{ gap: 10, alignItems: 'flex-start', marginBottom: 4 }}>
          <Icon name="alert" size={20} style={{ marginTop: 2 }} />
          <span><strong>นอกเกณฑ์ {res.abnCount} รายการ:</strong> {res.abnText}</span>
        </div>
      )}
      {res.rows.map((r) => (
        <div key={r.key} className="stack" style={{ gap: 6 }}>
          {r.groupStart && <h3 style={{ fontSize: compact ? 14 : 15, color: 'var(--ink-2)', margin: '8px 0 0' }}>{r.group}</h3>}
          {compact ? (
            <div className="res-row stack" style={{ alignItems: 'stretch', gap: 6, background: r.rowBg }}>
              <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontWeight: 600 }}>{r.label}</span>
                <span className="pill" style={{ color: r.stInk, background: r.stBg, fontSize: 12 }}>{r.st}</span>
              </div>
              <div className="row"><ResultControl r={r} /></div>
              {r.ref && <span className="small muted">เกณฑ์ {r.ref}</span>}
            </div>
          ) : (
            <div className="res-row" style={{ background: r.rowBg }}>
              <div className="stack" style={{ flex: '1 1 240px', gap: 1 }}>
                <span style={{ fontSize: 16, fontWeight: 600 }}>{r.label}</span>
                {r.ref && <span className="small muted">เกณฑ์ {r.ref}</span>}
              </div>
              <div className="row" style={{ flex: '0 1 240px' }}><ResultControl r={r} /></div>
              <span className="pill" style={{ color: r.stInk, background: r.stBg, minWidth: 104, justifyContent: 'center' }}>{r.st}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ---------- Rebook (book remaining items) ---------- */
export function RebookPanel({ missing, sel, setSel, date, time, setDate, setTime }) {
  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="stack" style={{ gap: 6 }}>
        <h3 style={{ fontSize: 16 }}>รายการที่จะนัดมาตรวจ</h3>
        {missing.map((m) => (
          <label key={m} className="check" style={{ background: 'var(--warn-soft)' }}>
            <input type="checkbox" checked={sel[m] !== false} onChange={() => setSel({ ...sel, [m]: sel[m] === false })} />{m}
          </label>
        ))}
      </div>
      <DateTimeFields date={date} time={time} onDate={setDate} onTime={setTime} dateLabel="วันที่มาตรวจเพิ่ม" />
    </div>
  );
}

export function Avatar({ text, tint = 'blue', size = 48 }) {
  return <span aria-hidden="true" className={`avatar tint-${tint}`} style={{ width: size, height: size, fontSize: size * 0.33 }}>{text}</span>;
}

export function PhoneFrame({ children, label }) {
  return (
    <div className="phone" aria-label={label}>
      <div className="phone-screen">{children}</div>
    </div>
  );
}
