import { useState } from 'react';
import Icon from '../components/Icons.jsx';
import { Modal, useToast } from '../components/ui.jsx';
import { HOLIDAYS, REG_CFG, bookedOn, dayState, quotaOf } from '../data/registration.js';
import { DOW, DOW_S, MON, MON_L, TODAY_ISO, thLong, toDate, toIso } from '../data/date.js';

const WEEK = [1, 2, 3, 4, 5, 6, 0];
const REASONS = ['วันหยุดของหน่วยบริการ', 'อบรมเจ้าหน้าที่', 'ปิดปรับปรุงสถานที่', 'ออกหน่วยนอกสถานที่', 'อื่นๆ'];
const clone = (c) => ({ ...c, weekdays: [...c.weekdays], closed: { ...c.closed }, openDay: { ...c.openDay }, quotaDay: { ...c.quotaDay } });

const STATE = {
  open: { label: 'เปิดรับ', bg: '#E6F4EC', fg: '#17683D' },
  closed: { label: 'ปิดรับ', bg: '#E4E7EF', fg: '#4A5270' },
  holiday: { label: 'วันหยุด', bg: '#E4E7EF', fg: '#4A5270' },
  off: { label: 'ไม่เปิด', bg: '#F6F7FB', fg: '#6B7390' },
  range: { label: 'ยังไม่เปิดจอง', bg: '#F6F7FB', fg: '#6B7390' },
};
const short = (iso) => { const d = toDate(iso); return `${DOW_S[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`; };

/** ตั้งค่า › ปฏิทินลงทะเบียนตรวจสุขภาพ (ฝั่งโรงพยาบาล) · เลือกวันในตาราง แล้วจัดการด้านล่าง */
export default function CalendarSettings({ unit, readOnly = false, compact = false, onGoQueue }) {
  const [cfg, setCfg] = useState(() => clone(REG_CFG));
  const [saved, setSaved] = useState(() => JSON.stringify(REG_CFG));
  const [ym, setYm] = useState({ y: 2026, m: 11 });
  const [sel, setSel] = useState(['2026-12-23']);
  const [reason, setReason] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [block, setBlock] = useState(null); // วันที่มีคนจองแล้ว ปิดรับไม่ได้
  const [toast, flash] = useToast();
  const dirty = JSON.stringify(cfg) !== saved;

  const save = () => { Object.assign(REG_CFG, clone(cfg)); setSaved(JSON.stringify(cfg)); setConfirm(false); flash('บันทึกแล้ว · มีผลกับการลงทะเบียนใหม่ทันที นัดเดิมไม่เปลี่ยน'); };
  const reset = () => setCfg(JSON.parse(saved));

  const stateOf = (iso) => {
    const st = dayState(iso, cfg);
    return st === 'full' ? 'open' : st;
  };
  // สรุปสิ่งที่เปลี่ยน (เทียบกับค่าที่บันทึกล่าสุด) สำหรับหน้าต่างยืนยัน
  const changes = () => {
    const old = JSON.parse(saved);
    const keys = [...new Set([...Object.keys(old.closed), ...Object.keys(cfg.closed), ...Object.keys(old.openDay), ...Object.keys(cfg.openDay), ...Object.keys(old.quotaDay), ...Object.keys(cfg.quotaDay)])].sort();
    const lab = (c, iso) => { const st = dayState(iso, c); return ['open', 'full', 'range'].includes(st) ? 'เปิดรับ' : st === 'closed' ? `ปิดรับ (${c.closed[iso]})` : STATE[st].label; };
    return keys.map((iso) => {
      const a = lab(old, iso); const b = lab(cfg, iso); const qa = quotaOf(iso, old); const qb = quotaOf(iso, cfg);
      const closing = a === 'เปิดรับ' && b !== 'เปิดรับ';
      return { iso, a, b, qa, qb, closing, n: bookedOn(iso) };
    }).filter((x) => x.a !== x.b || x.qa !== x.qb);
  };
  const isOpen = (iso) => ['open', 'range'].includes(stateOf(iso));

  // ตารางเดือน (เริ่มวันจันทร์)
  const first = new Date(ym.y, ym.m, 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(ym.y, ym.m + 1, 0).getDate();
  const monthDays = Array.from({ length: days }, (_, i) => toIso(new Date(ym.y, ym.m, i + 1)));
  const cells = [...Array(lead).fill(null), ...monthDays];
  const editable = (iso) => iso > TODAY_ISO;

  const toggle = (iso) => setSel((s) => (s.includes(iso) ? s.filter((x) => x !== iso) : [...s, iso].sort()));
  const pickWeekday = (w) => {
    const list = monthDays.filter((iso) => toDate(iso).getDay() === w && editable(iso));
    const all = list.every((iso) => sel.includes(iso));
    setSel((s) => (all ? s.filter((x) => !list.includes(x)) : [...new Set([...s, ...list])].sort()));
  };

  // การจัดการวันที่เลือก
  const booked = sel.reduce((n, iso) => n + bookedOn(iso), 0);
  const allOpen = sel.length > 0 && sel.every(isOpen);
  const allClosed = sel.length > 0 && sel.every((iso) => !isOpen(iso));
  const quotas = [...new Set(sel.map((iso) => quotaOf(iso, cfg)))];
  const update = (fn) => setCfg((c) => { const n = clone(c); sel.forEach((iso) => fn(n, iso)); return n; });
  const openDays = () => update((n, iso) => { delete n.closed[iso]; if (HOLIDAYS[iso] || !n.weekdays.includes(toDate(iso).getDay())) n.openDay[iso] = true; });
  const closeDaysFor = (days) => setCfg((c) => { const n = clone(c); days.forEach((iso) => { delete n.openDay[iso]; if (!HOLIDAYS[iso] && n.weekdays.includes(toDate(iso).getDay())) n.closed[iso] = reason || 'วันหยุดของหน่วยบริการ'; }); return n; });
  const closeDays = (r) => update((n, iso) => { delete n.openDay[iso]; if (HOLIDAYS[iso] || !n.weekdays.includes(toDate(iso).getDay())) delete n.closed[iso]; else n.closed[iso] = r; });
  const setQuota = (v) => update((n, iso) => { if (v === '' || Number(v) === n.quota) delete n.quotaDay[iso]; else n.quotaDay[iso] = Math.max(0, Number(v)); });

  const pad = compact ? 16 : 24;
  const table = (
    <section className="card" style={{ padding: pad, display: 'flex', flexDirection: 'column', gap: 14 }} aria-labelledby="cs-cal">
      <div className="row wrap" style={{ justifyContent: 'space-between', gap: 10 }}>
        <div className="row" style={{ gap: 4 }}>
          <button type="button" className="cal-nav" aria-label="เดือนก่อน" onClick={() => setYm(({ y, m }) => (m === 0 ? { y: y - 1, m: 11 } : { y, m: m - 1 }))}><Icon name="left" /></button>
          <h2 id="cs-cal" style={{ fontSize: compact ? 18 : 20, margin: 0, minWidth: compact ? 140 : 170, textAlign: 'center' }}>{MON_L[ym.m]} {ym.y + 543}</h2>
          <button type="button" className="cal-nav" aria-label="เดือนถัดไป" onClick={() => setYm(({ y, m }) => (m === 11 ? { y: y + 1, m: 0 } : { y, m: m + 1 }))}><Icon name="right" /></button>
        </div>
      </div>
      <div role="grid" aria-label="ตารางรับลงทะเบียน" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: compact ? 4 : 8 }}>
        {WEEK.map((w) => (
          <button key={w} type="button" disabled={readOnly} onClick={() => pickWeekday(w)} aria-label={`เลือกทุกวัน${DOW[w]}ในเดือนนี้`}
            style={{ height: 36, border: 'none', background: 'transparent', borderRadius: 8, fontSize: 14, fontWeight: 700, color: 'var(--ink-2)', cursor: readOnly ? 'default' : 'pointer' }}>
            {compact ? DOW_S[w] : DOW[w]}
          </button>
        ))}
        {cells.map((iso, i) => {
          if (!iso) return <span key={`e${i}`} />;
          const st = stateOf(iso); const S = STATE[st]; const past = !editable(iso);
          const q = quotaOf(iso, cfg); const n = bookedOn(iso); const on = sel.includes(iso);
          const counts = st === 'open' || st === 'range';
          const custom = cfg.quotaDay[iso] !== undefined || cfg.openDay[iso] || cfg.closed[iso];
          return (
            <button key={iso} type="button" aria-pressed={on} disabled={past || readOnly} onClick={() => toggle(iso)}
              aria-label={`${thLong(iso)} · ${counts ? `ลงทะเบียนแล้ว ${n} จาก ${q} คน` : S.label}`}
              style={{ position: 'relative', minHeight: compact ? 54 : 84, borderRadius: 12, border: on ? '2px solid var(--primary)' : '2px solid transparent', background: on ? '#EEF2FD' : S.bg, color: S.fg, cursor: past || readOnly ? 'default' : 'pointer', padding: compact ? '4px 2px' : '8px 10px', display: 'flex', flexDirection: 'column', alignItems: compact ? 'center' : 'flex-start', justifyContent: compact ? 'center' : 'space-between', gap: 2, opacity: past ? 0.5 : 1, textAlign: 'left' }}>
              <strong style={{ fontSize: compact ? 15 : 18, fontVariantNumeric: 'tabular-nums', textDecoration: st === 'closed' || st === 'holiday' ? 'line-through' : 'none' }}>{toDate(iso).getDate()}</strong>
              {!past && (
                <span style={{ fontSize: compact ? 10 : 13, lineHeight: 1.2, fontVariantNumeric: 'tabular-nums' }}>
                  {counts ? (compact ? `${n}/${q}` : `${n}/${q} คน`) : S.label}
                </span>
              )}
              {custom && !past && <span aria-hidden="true" title="ตั้งค่าเฉพาะวัน" style={{ position: 'absolute', top: compact ? 4 : 8, right: compact ? 4 : 8, width: 7, height: 7, borderRadius: '50%', background: 'var(--primary)' }} />}
              {on && !compact && <span aria-hidden="true" style={{ position: 'absolute', bottom: compact ? 3 : 8, right: compact ? 3 : 8 }}><Icon name="check" size={compact ? 12 : 16} color="#2B50D8" /></span>}
            </button>
          );
        })}
      </div>
      <p className="muted" style={{ margin: 0, fontSize: 14 }}>ตัวเลขในแต่ละวัน = ลงทะเบียนแล้ว / จำนวนรับ · กดวันเพื่อเลือก กดได้หลายวัน · กดชื่อวันเพื่อเลือกทั้งคอลัมน์ · จุดสีน้ำเงิน = ตั้งค่าเฉพาะวัน</p>
    </section>
  );

  const manage = (
    <section className="card" style={{ padding: pad, display: 'flex', flexDirection: 'column', gap: 16 }} aria-labelledby="cs-manage" aria-live="polite">
      <div className="row wrap" style={{ justifyContent: 'space-between', gap: 8 }}>
        <h2 id="cs-manage" style={{ fontSize: compact ? 17 : 18, margin: 0 }}>{sel.length === 0 ? 'จัดการวันที่เลือก' : sel.length === 1 ? thLong(sel[0]) : `เลือก ${sel.length} วัน`}</h2>
        {sel.length > 0 && <button type="button" className="btn btn-ghost" style={{ height: 40 }} onClick={() => setSel([])}><Icon name="close" size={18} />ล้างที่เลือก</button>}
      </div>
      {sel.length === 0 ? (
        <p className="muted" style={{ margin: 0 }}>เลือกวันในตารางด้านบนเพื่อเปิด/ปิดรับ หรือกำหนดจำนวนรับ</p>
      ) : (
        <>
          {sel.length > 1 && (
            <div className="row wrap" style={{ gap: 6 }}>
              {sel.map((iso) => (
                <button key={iso} type="button" className="pill info" style={{ border: 'none', cursor: 'pointer', height: 32 }} aria-label={`เอา ${thLong(iso)} ออก`} onClick={() => toggle(iso)}>
                  {short(iso)}<Icon name="close" size={14} />
                </button>
              ))}
            </div>
          )}
          <span style={{ fontSize: 15 }}>ลงทะเบียนแล้ว{sel.length > 1 ? 'รวม' : ''} <strong className="num">{booked}</strong> คน
            {sel.length === 1 && HOLIDAYS[sel[0]] && <> · วันหยุดราชการ: {HOLIDAYS[sel[0]]}</>}
            {sel.length === 1 && cfg.closed[sel[0]] && <> · ปิดรับ: {cfg.closed[sel[0]]}</>}
          </span>

          <div style={{ display: 'grid', gridTemplateColumns: compact ? '1fr' : 'minmax(0, 1.3fr) minmax(0, 1fr)', gap: compact ? 16 : 24, alignItems: 'start' }}>
            <fieldset style={{ border: 'none', padding: 0, margin: 0 }} className="stack">
              <legend style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>สถานะการรับลงทะเบียน</legend>
              <div className="seg">
                <button type="button" className="seg-btn" aria-pressed={allOpen} disabled={readOnly} onClick={openDays}>{allOpen && <Icon name="check" size={14} />}เปิดรับ</button>
                <button type="button" className="seg-btn" aria-pressed={allClosed} disabled={readOnly} onClick={() => { const busy = sel.filter((iso) => isOpen(iso) && bookedOn(iso) > 0); if (busy.length) setBlock(busy); else closeDays(reason || 'วันหยุดของหน่วยบริการ'); }}>{allClosed && <Icon name="check" size={14} />}ปิดรับ</button>
              </div>
              {allClosed && sel.some((iso) => cfg.closed[iso]) && (
                <label className="field" style={{ marginTop: 12 }}>เหตุผลที่ปิดรับ
                  <select className="select" style={{ maxWidth: 320 }} value={reason || cfg.closed[sel.find((iso) => cfg.closed[iso])]} disabled={readOnly}
                    onChange={(e) => { setReason(e.target.value); closeDays(e.target.value); }}>
                    {REASONS.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </label>
              )}
              {!allOpen && !allClosed && <span className="muted" style={{ fontSize: 14, marginTop: 8 }}>วันที่เลือกมีทั้งเปิดและปิด · กดเพื่อตั้งให้เหมือนกันทั้งหมด</span>}
            </fieldset>

            <div className="stack" style={{ gap: 6 }}>
              <label htmlFor="cs-q" style={{ fontSize: 15, fontWeight: 600 }}>จำนวนรับต่อวัน</label>
              <div className="row" style={{ gap: 10 }}>
                <input id="cs-q" className="input num" type="number" min={0} style={{ width: 120 }} disabled={readOnly || allClosed} aria-describedby="cs-q-h"
                  value={quotas.length === 1 ? quotas[0] : ''} placeholder={quotas.length > 1 ? 'หลายค่า' : ''} onChange={(e) => setQuota(e.target.value)} />
                <span>คน / วัน</span>
              </div>
              <span id="cs-q-h" className="muted" style={{ fontSize: 14 }}>ค่าปกติ {cfg.quota} คน · รับครบแล้วผู้รับบริการเลือกวันนั้นไม่ได้</span>
            </div>
          </div>

          {!allClosed && sel.some((iso) => isOpen(iso) && bookedOn(iso) > 0) && (
            <p className="row" style={{ gap: 8, margin: 0, fontSize: 14, color: 'var(--ink-2)', alignItems: 'flex-start' }}>
              <Icon name="info" size={18} color="#4A5270" style={{ marginTop: 2, flex: 'none' }} />
              <span>วันที่มีผู้ลงทะเบียนแล้วปิดรับไม่ได้ ต้องเลื่อนนัดที่ “จัดการคิว” ให้หมดก่อน</span>
            </p>
          )}
        </>
      )}
    </section>
  );

  return (
    <main className={compact ? 'stack' : 'page'} style={compact ? { gap: 14, padding: 16 } : { maxWidth: 1400 }}>
      <div className="row wrap" style={{ justifyContent: 'space-between', alignItems: 'flex-end', gap: 12 }}>
        <div className="stack" style={{ gap: 4 }}>
          <h1 className={compact ? '' : 'page-title'} style={compact ? { fontSize: 22 } : undefined}>ปฏิทินลงทะเบียนตรวจสุขภาพ</h1>
          <span style={{ fontSize: compact ? 14 : 16, color: 'var(--ink-2)' }}>{unit.name} · วันที่ผู้รับบริการเลือกได้ในหน้าลงทะเบียน</span>
        </div>
        {!compact && !readOnly && (
          <div className="row" style={{ gap: 10 }}>
            {dirty && <span className="row" style={{ gap: 6, fontSize: 14, color: 'var(--warn)' }}><Icon name="info" size={16} color="#8A4B00" />ยังไม่บันทึก</span>}
            <button type="button" className="btn btn-outline" disabled={!dirty} onClick={reset}>คืนค่าเดิม</button>
            <button type="button" className="btn btn-primary" disabled={!dirty} onClick={() => setConfirm(true)}>บันทึกการตั้งค่า</button>
          </div>
        )}
      </div>
      {readOnly && <p className="note-info" style={{ margin: 0 }}>Role นี้ดูได้อย่างเดียว · แก้ไขได้เฉพาะพยาบาลและเจ้าหน้าที่รพ.</p>}
      {table}
      {manage}
      {compact && !readOnly && (
        <div className="row" style={{ gap: 10, position: 'sticky', bottom: 0, background: '#fff', padding: '12px 0' }}>
          <button type="button" className="btn btn-outline" style={{ flex: 1 }} disabled={!dirty} onClick={reset}>คืนค่าเดิม</button>
          <button type="button" className="btn btn-primary" style={{ flex: 1.4 }} disabled={!dirty} onClick={() => setConfirm(true)}>บันทึก</button>
        </div>
      )}
      {block && (() => {
        const free = sel.filter((iso) => !block.includes(iso));
        return (
          <Modal title="ปิดรับไม่ได้ · มีผู้ลงทะเบียนแล้ว" inPhone={compact} width={560} onClose={() => setBlock(null)}
            footer={<div className="row wrap" style={{ gap: 10, justifyContent: 'flex-end', width: '100%' }}>
              {free.length > 0 && <button type="button" className="btn btn-outline" style={compact ? { flex: '1 1 100%' } : undefined} onClick={() => { setSel(free); setBlock(null); setTimeout(() => closeDaysFor(free), 0); }}>ปิดเฉพาะ {free.length} วันที่ยังไม่มีคนจอง</button>}
              <button type="button" className="btn btn-ghost" style={compact ? { flex: 1 } : undefined} onClick={() => setBlock(null)}>ปิดหน้าต่าง</button>
              {onGoQueue && <button type="button" className="btn btn-primary" style={compact ? { flex: 1.4 } : undefined} onClick={() => { setBlock(null); onGoQueue(); }}><Icon name="clipboard" />ไปจัดการคิว</button>}
            </div>}>
            <div className="stack" style={{ gap: 14 }}>
              <p className="row" style={{ gap: 10, margin: 0, alignItems: 'flex-start', background: '#FFF6E9', color: 'var(--warn)', borderRadius: 10, padding: '12px 14px' }}>
                <Icon name="alert" size={20} color="#8A4B00" style={{ marginTop: 2, flex: 'none' }} />
                <span>วันที่มีผู้ลงทะเบียนแล้วปิดรับไม่ได้ · ต้องเลื่อนนัดของทุกคนที่ “จัดการคิว” ก่อน (ระบบแจ้งผู้รับบริการทาง LINE) แล้วจึงกลับมาปิดรับ</span>
              </p>
              <ul className="list-plain stack" style={{ gap: 0, border: '1px solid var(--line)', borderRadius: 12 }}>
                {block.map((iso, i) => (
                  <li key={iso} className="row" style={{ justifyContent: 'space-between', gap: 10, padding: '10px 14px', borderTop: i ? '1px solid var(--line)' : 'none' }}>
                    <strong style={{ fontSize: 15 }}>{thLong(iso)}</strong>
                    <span className="num" style={{ fontSize: 15 }}>ลงทะเบียนแล้ว {bookedOn(iso)} คน</span>
                  </li>
                ))}
              </ul>
            </div>
          </Modal>
        );
      })()}
      {confirm && (() => {
        const list = changes(); const affected = list.filter((x) => x.closing && x.n > 0); const people = affected.reduce((n, x) => n + x.n, 0);
        return (
          <Modal title="ยืนยันบันทึกการตั้งค่าปฏิทิน" inPhone={compact} width={620} onClose={() => setConfirm(false)}
            footer={<div className="row" style={{ gap: 10, justifyContent: 'flex-end', width: '100%' }}>
              <button type="button" className="btn btn-outline" style={compact ? { flex: 1 } : undefined} onClick={() => setConfirm(false)}>กลับไปแก้ไข</button>
              <button type="button" className="btn btn-primary" style={compact ? { flex: 1.4 } : undefined} onClick={save}>ยืนยันบันทึก</button>
            </div>}>
            <div className="stack" style={{ gap: 14 }}>
              <p style={{ margin: 0 }}>มีการเปลี่ยนแปลง <strong>{list.length}</strong> วัน · มีผลกับการลงทะเบียนใหม่ทันทีหลังบันทึก</p>
              <ul className="list-plain stack" style={{ gap: 0, border: '1px solid var(--line)', borderRadius: 12, maxHeight: 300, overflow: 'auto' }}>
                {list.map((x, i) => (
                  <li key={x.iso} className="stack" style={{ gap: 4, padding: '10px 14px', borderTop: i ? '1px solid var(--line)' : 'none' }}>
                    <strong style={{ fontSize: 15 }}>{thLong(x.iso)}</strong>
                    {x.a !== x.b && <span style={{ fontSize: 14 }}>สถานะ: {x.a} → <strong style={{ color: x.closing ? 'var(--bad)' : 'var(--ok)' }}>{x.b}</strong></span>}
                    {x.qa !== x.qb && <span style={{ fontSize: 14 }}>จำนวนรับ: {x.qa} → <strong>{x.qb}</strong> คน{x.qb < x.n ? ` (ลงทะเบียนแล้ว ${x.n} คน เกินจำนวนใหม่)` : ''}</span>}
                  </li>
                ))}
              </ul>
              {affected.length > 0 && (
                <p className="row" style={{ gap: 8, margin: 0, fontSize: 14, color: 'var(--warn)', background: '#FFF6E9', borderRadius: 10, padding: '10px 12px', alignItems: 'flex-start' }}>
                  <Icon name="alert" size={18} color="#8A4B00" style={{ marginTop: 2, flex: 'none' }} />
                  <span>วันที่ปิดรับ {affected.length} วัน มีผู้ลงทะเบียนแล้ว {people} คน · นัดเดิมไม่ถูกยกเลิกอัตโนมัติ ต้องเลื่อนนัดที่ “จัดการคิว”</span>
                </p>
              )}
            </div>
          </Modal>
        );
      })()}
      {toast}
    </main>
  );
}
