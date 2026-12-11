import { useState } from 'react';
import Icon from '../components/Icons.jsx';
import StarRate from '../components/StarRate.jsx';
import { DatePicker, DateTimeFields, Modal, PrepAdvice, useToast } from '../components/ui.jsx';
import { DA_PKGS } from '../data/packages.js';
import { ME } from '../data/mock.js';
import { DOW, DOW_S, MON, MON_L, thLong, thShort, toDate, toIso } from '../data/date.js';
import { MY_APPTS, ME_PROFILE, PROVINCES, REG_CFG, RELATIONS, TITLES, bookable, dayState, packageForAge } from '../data/registration.js';

const K = DA_PKGS[ME.pkg];
const STATUS = [
  { id: 'all', label: 'ทั้งหมด', icon: 'grid', bg: '#5B6478', fg: '#fff', dot: '#5B6478' },
  { id: 'pending', label: 'รอยืนยัน', icon: 'hourglass', bg: '#FFF4E5', fg: '#E08A00', dot: '#F29D12' },
  { id: 'ok', label: 'ยืนยันแล้ว', icon: 'checkCircle', bg: '#E6F6EC', fg: '#1F9D55', dot: '#1F9D55' },
  { id: 'done', label: 'ตรวจแล้ว', icon: 'badgeCheck', bg: '#E9F0FD', fg: '#2B50D8', dot: '#2B50D8' },
  { id: 'cancel', label: 'ยกเลิก', icon: 'calX', bg: '#FDECEC', fg: '#E05A5A', dot: '#E05A5A' },
];
const BAR = { pending: '#F29D12', moving: '#F29D12', ok: '#1F9D55', done: '#2B50D8', cancel: '#A0A7BC' };
const PILL = { pending: ['warn', 'รอยืนยัน'], moving: ['info', 'รอยืนยันการเลื่อนนัด'], ok: ['ok', 'ยืนยันแล้ว'], done: ['info', 'ตรวจแล้ว'], cancel: ['muted', 'ยกเลิกแล้ว'] };
const CANCEL_REASONS = ['ติดธุระ / ไม่สะดวกมาตามนัด', 'เจ็บป่วย ยังไม่พร้อมตรวจ', 'ตรวจสุขภาพที่อื่นแล้ว', 'อื่นๆ'];
const tabOf = (a) => (a.status === 'moving' ? 'pending' : a.status);
const maskCid = (c) => `${c.slice(0, 5)}xxxxxx${c.slice(-2)}`;

/* ---------- shared mobile chrome ---------- */
function MHead() {
  return (
    <div className="m-head" style={{ justifyContent: 'space-between' }}>
      <span className="brand" style={{ fontSize: 18 }}><span className="brand-mark" style={{ width: 32, height: 32 }}><Icon name="case" size={18} color="#fff" /></span>Dr.Assist</span>
      <span className="row" style={{ gap: 10 }}>
        <span style={{ fontSize: 14, fontWeight: 600 }}>{ME.short}</span>
        <span className="avatar" style={{ width: 40, height: 40, background: '#E9F0FD', color: 'var(--primary)', border: '1px solid #C9D7F8', position: 'relative' }}>
          ส<span style={{ position: 'absolute', right: -4, bottom: -4, width: 18, height: 18, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="down" size={12} color="#fff" stroke={3} /></span>
        </span>
      </span>
    </div>
  );
}
function BackBar({ onBack }) {
  return <button type="button" className="back-link" onClick={onBack}><Icon name="left" size={22} />ย้อนกลับ</button>;
}
function Stepper({ n, title }) {
  return (
    <div className="m-card stack" style={{ gap: 12, padding: '14px 16px', border: 'none' }}>
      <div className="row" style={{ justifyContent: 'space-between' }}><strong style={{ fontSize: 17 }}>ขั้นตอนที่ {n}</strong><span style={{ color: 'var(--primary)', fontWeight: 600, fontSize: 14 }}>{title}</span></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>{[1, 2, 3].map((i) => <span key={i} style={{ height: 6, borderRadius: 3, background: i <= n ? 'var(--primary)' : '#E3E7F0' }} />)}</div>
    </div>
  );
}
function Footer({ children }) { return <div className="m-foot" style={{ padding: '12px 16px 18px' }}>{children}</div>; }
function Sheet({ onClose, children, title }) {
  return (
    <div className="sheet-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <section className="sheet" role="dialog" aria-modal="true" aria-label={title || 'หน้าต่าง'}>
        <span className="sheet-handle" aria-hidden="true" />
        {title && (
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 14 }}>
            <h2 style={{ fontSize: 20 }}>{title}</h2>
            {onClose && <button type="button" className="icon-btn" aria-label="ปิด" onClick={onClose}><Icon name="close" size={22} /></button>}
          </div>
        )}
        {children}
      </section>
    </div>
  );
}

/* ---------- cancel / reschedule popup (concept เดิม: ยกเลิก หรือ เลื่อนไปที่ไหน วันไหน) ---------- */
const ALL_PLACES = [...new Set(Object.values(PROVINCES).flatMap((p) => Object.values(p).flatMap((d) => [...d.hospital, ...d.clinic])))];
function CancelOrMove({ a, onClose, onDone }) {
  const [mode, setMode] = useState('move');
  const [reason, setReason] = useState(CANCEL_REASONS[0]);
  const [place, setPlace] = useState(a.place);
  const [date, setDate] = useState(a.date);
  const [time, setTime] = useState('09:00');
  const isCheck = a.kind === 'checkup';
  const opt = (id, title, desc) => (
    <label className="opt-card" data-on={mode === id}>
      <input type="radio" name="cm" checked={mode === id} onChange={() => setMode(id)} />
      <span className="stack" style={{ gap: 2 }}><strong>{title}</strong><span className="muted" style={{ fontSize: 14 }}>{desc}</span></span>
    </label>
  );
  return (
    <Modal title="ยกเลิกหรือเลื่อนนัด" onClose={onClose} inPhone
      footer={<>
        <button type="button" className="btn btn-ghost" onClick={onClose}>ปิด</button>
        {mode === 'move'
          ? <button type="button" className="btn btn-primary" disabled={!place || !date || date === a.date && place === a.place} onClick={() => onDone('move', { place, date, time })}>ส่งคำขอเลื่อนนัด</button>
          : <button type="button" className="btn" style={{ background: 'var(--bad)', color: '#fff' }} onClick={() => onDone('cancel', { reason })}>ยืนยันยกเลิก</button>}
      </>}>
      <div className="stack" style={{ gap: 4, background: 'var(--ground)', borderRadius: 12, padding: '12px 14px' }}>
        <strong>{a.title}</strong>
        <span className="muted" style={{ fontSize: 14 }}>{a.person} · นัดปัจจุบัน {thShort(a.date)}{isCheck ? '' : ` · ${a.time} น.`}</span>
        <span className="muted" style={{ fontSize: 14 }}>{a.place}</span>
      </div>
      <fieldset className="stack" style={{ border: 'none', margin: 0, padding: 0, gap: 10 }}>
        <legend className="sr">ต้องการทำอะไรกับนัดนี้</legend>
        {opt('move', 'เลื่อนนัด', 'เลือกสถานที่และวันใหม่ เจ้าหน้าที่จะยืนยันให้อีกครั้ง')}
        {opt('cancel', 'ยกเลิกการรับบริการ', 'ยกเลิกนัดนี้ ไม่มาตรวจตามนัด')}
      </fieldset>
      {mode === 'move' ? (
        <div className="stack" style={{ gap: 14 }}>
          <label className="field">สถานที่รับบริการ
            <select className="select" value={place} onChange={(e) => setPlace(e.target.value)}>{ALL_PLACES.map((p) => <option key={p}>{p}</option>)}</select>
          </label>
          {isCheck
            ? <DatePicker label="วันที่ใหม่" value={date} onChange={setDate} />
            : <DateTimeFields date={date} time={time} onDate={setDate} onTime={setTime} dateLabel="วันที่ใหม่" timeLabel="เวลาที่สะดวก" />}
          {a.status === 'ok' && <p className="note-info small">QR นัดตรวจเดิมจะใช้ได้อีกครั้งเมื่อเจ้าหน้าที่ยืนยันวันใหม่</p>}
        </div>
      ) : (
        <div className="stack" style={{ gap: 12 }}>
          <label className="field">เหตุผลที่ยกเลิก<select className="select" value={reason} onChange={(e) => setReason(e.target.value)}>{CANCEL_REASONS.map((r) => <option key={r}>{r}</option>)}</select></label>
          <p className="note-bad small">เมื่อยกเลิกแล้ว{a.status === 'ok' ? ' QR นัดนี้จะใช้ไม่ได้' : ' คำขอนี้จะถูกยกเลิก'} ถ้าต้องการตรวจภายหลังต้องลงทะเบียนใหม่</p>
        </div>
      )}
    </Modal>
  );
}

/* ---------- appointment card (ตามระบบจริง) ---------- */
const typeText = (a) => (a.kind === 'checkup' ? (a.who === 'family' ? `ลงทะเบียนให้${a.relation || 'คนในครอบครัว'}` : 'ลงทะเบียนให้ตัวเอง') : 'นัดหมายตรวจใหม่');
function ApptCard({ a, onOpen }) {
  const [pc, pt] = PILL[a.status];
  const isCheck = a.kind === 'checkup';
  return (
    <article className="m-card appt" style={{ '--bar': BAR[a.status], padding: '18px 16px 0 22px', gap: 14 }}>
      <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
        <span className="avatar" style={{ width: 56, height: 56, background: isCheck ? '#F1EAFD' : '#E9F0FD', color: isCheck ? '#7445D3' : 'var(--primary)' }}>
          {isCheck
            ? <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.5 1.2 4.3 2.4.8-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" /></svg>
            : <Icon name="pulse" size={26} />}
        </span>
        <div className="stack grow" style={{ gap: 2, minWidth: 0 }}>
          <strong style={{ fontSize: 17 }}>{a.title}</strong>
          <span className="muted" style={{ fontSize: 14 }}>{a.place}</span>
        </div>
        <span className={`pill ${pc}`} style={{ fontSize: 13 }}>{pt}</span>
      </div>
      <div className="stack" style={{ gap: 10, fontSize: 15 }}>
        <span className="row" style={{ gap: 10 }}><Icon name="calendar" size={18} color="#4A5270" /><span className="muted">วันที่:</span>{thShort(a.date)}{!isCheck && ` · ${a.time} น.`}</span>
        {a.who === 'family' && <span className="row" style={{ gap: 10 }}><Icon name="user" size={18} color="#4A5270" /><span className="muted">ผู้รับบริการ:</span><b>{a.person}</b></span>}
        <span className="row" style={{ gap: 10 }}><Icon name="menu" size={18} color="#4A5270" /><span className="muted">ประเภท:</span><b>{typeText(a)}</b></span>
        {isCheck
          ? <span className="row" style={{ gap: 10 }}><Icon name="clipboard" size={18} color="#4A5270" /><span className="muted">แพ็กเกจ:</span><b>{a.pkg}</b></span>
          : <span className="row" style={{ gap: 10, alignItems: 'flex-start' }}><Icon name="doc" size={18} color="#4A5270" style={{ marginTop: 2 }} /><span><span className="muted">อาการ:</span> <b>{a.symptom}</b></span></span>}
      </div>
      <div className="row" style={{ justifyContent: 'flex-end', borderTop: '1px solid #EEF1F7', padding: '6px 0' }}>
        <button type="button" className="btn" style={{ background: 'none', color: 'var(--primary)', paddingRight: 4 }} onClick={onOpen}>ดูรายละเอียด <Icon name="right" size={20} /></button>
      </div>
    </article>
  );
}

/* ---------- appointment detail (ตามระบบจริง) ---------- */
const BANNER = {
  pending: ['#2563EB', 'hourglass', 'ส่งคำขอแล้ว รอเจ้าหน้าที่ยืนยัน', 'จะส่ง QR นัดตรวจทาง LINE หมอพร้อม ภายใน 24 ชม.'],
  moving: ['#2563EB', 'hourglass', 'ส่งคำขอเลื่อนนัดแล้ว รอเจ้าหน้าที่ยืนยัน', 'จะแจ้งวันนัดใหม่ทาง LINE หมอพร้อม ภายใน 24 ชม.'],
  ok: ['#1F8A4C', 'checkCircle', 'ยืนยันนัดแล้ว', 'แสดง QR นี้ที่จุดลงทะเบียนในวันตรวจ'],
  done: ['#2B50D8', 'badgeCheck', 'ตรวจเรียบร้อยแล้ว', 'ดูผลตรวจได้ที่เมนูเอกสารออนไลน์'],
  cancel: ['#6B7390', 'calX', 'ยกเลิกนัดแล้ว', ''],
};
function ApptDetail({ a, onBack, onEdit, onGoDayOf }) {
  const [bg, ic, t1, t2] = BANNER[a.status];
  const d = toDate(a.date);
  const isCheck = a.kind === 'checkup';
  const canEdit = a.status === 'pending' || a.status === 'moving' || a.status === 'ok';
  return (
    <>
      <MHead />
      <div className="m-body">
        <h1 style={{ fontSize: 26 }}>รายละเอียดนัดตรวจ</h1>
        <section className="m-card" style={{ padding: 0, overflow: 'hidden', border: 'none' }}>
          <div className="row" style={{ gap: 14, background: bg, color: '#fff', padding: '16px 18px' }}>
            <span className="avatar" style={{ width: 52, height: 52, background: 'rgba(255,255,255,.18)' }}><Icon name={ic} size={26} color="#fff" /></span>
            <span className="stack" style={{ gap: 2 }}><strong style={{ fontSize: 17 }}>{t1}</strong>{(t2 || a.reason) && <span style={{ fontSize: 13, opacity: 0.92 }}>{a.status === 'cancel' ? `เหตุผล: ${a.reason}` : t2}</span>}</span>
          </div>
          <div className="stack" style={{ padding: 18, gap: 14 }}>
            <div className="row" style={{ gap: 16 }}>
              <span className="stack" style={{ width: 70, borderRadius: 12, overflow: 'hidden', border: '1px solid #DCE3F5', textAlign: 'center', flex: 'none' }}>
                <span style={{ background: 'var(--primary)', color: '#fff', fontSize: 13, fontWeight: 600, padding: '4px 0' }}>{MON[d.getMonth()]}</span>
                <strong style={{ fontSize: 28, padding: '6px 0' }} className="num">{String(d.getDate()).padStart(2, '0')}</strong>
              </span>
              <span className="stack" style={{ gap: 2 }}>
                <span className="muted" style={{ fontSize: 14 }}>{a.status === 'ok' || a.status === 'done' ? 'วันที่ตรวจ' : 'วันที่ขอตรวจ'}</span>
                <strong style={{ fontSize: 19 }}>วัน{DOW[d.getDay()]}ที่ {d.getDate()} {MON[d.getMonth()]} {d.getFullYear() + 543}</strong>
                {!isCheck && <span className="muted" style={{ fontSize: 14 }}>เวลา {a.time} น.</span>}
              </span>
            </div>
            <hr style={{ border: 'none', borderTop: '1px dashed #D5DBE8', margin: 0 }} />
            <span className="row" style={{ gap: 12 }}><Icon name="pin" size={20} color="#4A5270" />{a.place}</span>
            {a.who === 'family' && <span className="row" style={{ gap: 12 }}><Icon name="user" size={20} color="#4A5270" />{a.person} ({a.relation})</span>}
            {isCheck
              ? <span className="row" style={{ gap: 12 }}><Icon name="clipboard" size={20} color="#4A5270" /><span className="grow">แพ็กเกจ: {a.pkg}</span><span className="pill ok">ฟรี</span></span>
              : <span className="row" style={{ gap: 12, alignItems: 'flex-start' }}><Icon name="doc" size={20} color="#4A5270" style={{ marginTop: 2 }} /><span>อาการ: {a.symptom} · {a.detail}</span></span>}
            {a.status === 'ok' && isCheck && (
              <div className="stack" style={{ alignItems: 'center', gap: 8, background: 'var(--ground)', borderRadius: 14, padding: 16, textAlign: 'center' }}>
                <img src={`${import.meta.env.BASE_URL}qr.svg`} alt={`QR นัดตรวจของ ${a.person}`} width={180} height={180} />
                <strong>{a.person}</strong>
                <span className="muted small">แสดง QR นี้ได้ทุกจุดตรวจ</span>
                <div className="row" style={{ gap: 8, width: '100%' }}>
                  <button type="button" className="btn btn-outline" style={{ flex: 1, padding: '0 8px' }}><Icon name="download" />บันทึกรูป QR</button>
                  {a.who === 'self' && onGoDayOf && <button type="button" className="btn btn-primary" style={{ flex: 1, padding: '0 8px' }} onClick={onGoDayOf}><Icon name="pulse" />วันตรวจ</button>}
                </div>
              </div>
            )}
            {canEdit && (
              <button type="button" className="btn btn-danger btn-lg btn-block" style={{ borderRadius: 14 }} onClick={onEdit}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></svg>
                ยกเลิก / เลื่อนนัดตรวจ
              </button>
            )}
          </div>
        </section>
        {a.status === 'ok' && isCheck && a.who === 'self' && <PrepAdvice prep={K.prep} advice={K.advice} pkgCode={ME.pkg} columns={false} />}
      </div>
      <Footer><button type="button" className="btn btn-primary btn-lg btn-block" style={{ height: 58 }} onClick={onBack}><Icon name="left" size={22} />กลับหน้าการนัดหมาย</button></Footer>
    </>
  );
}
/* ================= Patient mobile app ================= */
export function PatientMobile({ onGoDayOf }) {
  const [appts, setAppts] = useState(MY_APPTS);
  const [kind, setKind] = useState('checkup');
  const [status, setStatus] = useState('all');
  const [who, setWho] = useState('self');
  const [view, setView] = useState('home');
  const [sheet, setSheet] = useState(null); // who | success
  const [edit, setEdit] = useState(null);
  const [reg, setReg] = useState(null); // registration draft
  const [toast, flash] = useToast();
  const [okBar, setOkBar] = useState(false);
  const [detailId, setDetailId] = useState(null);

  const scoped = appts.filter((a) => a.kind === kind && (kind === 'new' || a.who === who));
  const count = (id) => scoped.filter((a) => id === 'all' || tabOf(a) === id).length;
  const list = scoped.filter((a) => status === 'all' || tabOf(a) === status);

  const startReg = (w) => {
    setSheet(null);
    if (w === 'self') { const p = ME_PROFILE; setReg({ who: 'self', title: p.title, first: p.first, last: p.last, cid: p.cid, dobText: p.dobText, age: p.age, phone: p.phone }); setView('step1'); }
    else { setReg({ who: 'family', title: '', first: '', last: '', cid: '', d: '', m: '', y: '', relation: '', phone: ME_PROFILE.phone }); setView('family'); }
  };

  const applyEdit = (act, d) => {
    setAppts((as) => as.map((x) => (x.id !== edit.id ? x : act === 'move' ? { ...x, status: 'moving', date: d.date, place: d.place, time: x.kind === 'checkup' ? x.time : `${d.time} – ${d.time}` } : { ...x, status: 'cancel', reason: d.reason })));
    flash(act === 'move' ? `ส่งคำขอเลื่อนนัดเป็น ${thShort(d.date)} แล้ว` : 'ยกเลิกนัดแล้ว'); setEdit(null);
  };
  const popup = edit && <CancelOrMove a={edit} onClose={() => setEdit(null)} onDone={applyEdit} />;
  const detail = appts.find((x) => x.id === detailId);
  if (view === 'detail' && detail) return (<>{<ApptDetail a={detail} onBack={() => setView('home')} onEdit={() => setEdit(detail)} onGoDayOf={onGoDayOf} />}{popup}{toast}</>);
  if (view === 'family') return <FamilyForm reg={reg} setReg={setReg} onBack={() => setView('home')} onNext={() => setView('consent')} />;
  if (view === 'consent') return <Consent onBack={() => setView('family')} onNext={() => setView('step1')} />;
  if (view === 'step1') return <Step1 reg={reg} onBack={() => setView(reg.who === 'family' ? 'consent' : 'home')} onNext={() => setView('step2')} />;
  if (view === 'step2') return <Step2 reg={reg} setReg={setReg} onBack={() => setView('step1')} onNext={() => setView('step3')} />;
  if (view === 'step3') {
    return (
      <Step3 reg={reg} onBack={() => setView('step2')} done={sheet === 'success'} okBar={okBar} setOkBar={setOkBar}
        onSubmit={() => {
          const pk = packageForAge(reg.age);
          setAppts((as) => [{ id: `r${Date.now()}`, kind: 'checkup', title: 'ลงทะเบียนตรวจสุขภาพ · Basic', who: reg.who, relation: reg.relation, person: `${reg.title}${reg.first} ${reg.last}`, status: 'pending', date: reg.date, time: '', place: reg.hospital, pkg: pk.name.replace('แพ็กเกจ', ''), items: pk.items.length }, ...as]);
          setSheet('success'); setOkBar(true);
        }}
        onFinish={() => { setSheet(null); setOkBar(false); setKind('checkup'); setWho(reg.who); setStatus('pending'); setView('home'); }} />
    );
  }

  const isCheck = kind === 'checkup';
  return (
    <>
      <MHead />
      <div className="m-body" style={{ gap: 16 }}>
        <h1 style={{ fontSize: 28 }}>การนัดหมาย</h1>
        <div className="seg2" role="tablist" aria-label="ประเภทนัดหมาย">
          {[['checkup', 'ลงทะเบียนตรวจสุขภาพ'], ['new', 'นัดหมายตรวจใหม่']].map(([id, t]) => (
            <button key={id} type="button" role="tab" aria-selected={kind === id} disabled={id === 'new'} aria-disabled={id === 'new'} onClick={() => { setKind(id); setStatus('all'); }}>{t}</button>
          ))}
        </div>
        <button type="button" className="btn btn-lg" style={{ background: isCheck ? '#7445D3' : 'var(--primary)', color: '#fff', height: 58, fontSize: 18 }}
          onClick={() => (isCheck ? setSheet('who') : flash('การนัดหมายตรวจใหม่ยังไม่อยู่ใน prototype นี้'))}>
          <Icon name="plusCircle" size={22} />{isCheck ? 'ลงทะเบียนตรวจสุขภาพ' : 'นัดหมายตรวจใหม่'}
        </button>
        <div className="stack" style={{ gap: 10 }}>
          <h2 style={{ fontSize: 18 }}>สถานะการนัดหมาย</h2>
          <div className="tiles" role="tablist" aria-label="สถานะการนัดหมาย">
            {STATUS.map((s) => (
              <button key={s.id} type="button" role="tab" aria-selected={status === s.id} className="tile" onClick={() => setStatus(s.id)}>
                <span className="tile-ic" style={{ background: s.bg, color: s.fg }}><Icon name={s.icon} size={24} /></span>
                <span className="tile-badge" style={{ background: s.dot }}>{count(s.id)}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
          <p className="note-info small row" style={{ justifyContent: 'center', gap: 8, padding: '10px 12px' }}><span aria-hidden="true">‹ ›</span>ปัดซ้ายหรือขวา เพื่อดูสถานะเพิ่มเติม</p>
        </div>
        {isCheck && (
          <div className="stack" style={{ gap: 10 }}>
            <h2 style={{ fontSize: 16 }}>แสดงประเภทการลงทะเบียน</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }} role="group" aria-label="ประเภทการลงทะเบียน">
              {[['self', 'user', 'ส่วนตัว'], ['family', 'users', 'ครอบครัว']].map(([id, ic, t]) => (
                <button key={id} type="button" className="who-btn" aria-pressed={who === id} onClick={() => setWho(id)}><Icon name={ic} size={18} />{t}</button>
              ))}
            </div>
          </div>
        )}
        <p className="muted">รายการนัดหมาย <strong style={{ color: 'var(--primary)' }}>{list.length}</strong> รายการ</p>
        {list.length === 0 ? (
          <div className="stack" style={{ alignItems: 'center', gap: 8, padding: '20px 0 30px', textAlign: 'center' }}>
            <span className="avatar" style={{ width: 96, height: 96, background: '#EEF2FD' }}><Icon name="calendar" size={40} color="#2B50D8" /></span>
            <strong style={{ fontSize: 18 }}>ไม่พบรายการนัดหมาย</strong>
            <span className="muted">ยังไม่มีรายการนัดหมายในสถานะนี้</span>
          </div>
        ) : (<>{list.map((a) => <ApptCard key={a.id} a={a} onOpen={() => { setDetailId(a.id); setView('detail'); }} />)}<p className="muted" style={{ textAlign: 'center' }}>แสดง {list.length} จาก {list.length} รายการ</p></>)}
      </div>
      <nav className="tabbar" aria-label="เมนูหลัก" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', borderRadius: '20px 20px 0 0' }}>
        <a href="#nav" aria-current="page"><Icon name="calendar" size={24} />การนัดหมาย</a>
        <a href="#nav"><Icon name="doc" size={24} />เอกสารออนไลน์</a>
        <a href="#nav"><Icon name="user" size={24} />ข้อมูลส่วนตัว</a>
      </nav>
      {sheet === 'who' && (
        <Sheet title="ลงทะเบียนตรวจสุขภาพให้ใคร?" onClose={() => setSheet(null)}>
          <div className="stack" style={{ gap: 12 }}>
            {[['self', 'user', '#F1EAFD', '#7445D3', 'ลงทะเบียนให้ตัวเอง', 'ใช้ข้อมูลจาก Health ID ของคุณ'], ['family', 'users', '#E6F6EC', '#1F9D55', 'ลงทะเบียนให้คนในครอบครัว', 'กรอกข้อมูลบุคคลในครอบครัว']].map(([id, ic, bg, fg, t, d]) => (
              <button key={id} type="button" className="choice" onClick={() => startReg(id)}>
                <span className="choice-ic" style={{ background: bg, color: fg }}><Icon name={ic} size={26} /></span>
                <span className="stack grow" style={{ gap: 2, textAlign: 'left' }}><strong style={{ fontSize: 17 }}>{t}</strong><span className="muted" style={{ fontSize: 14 }}>{d}</span></span>
                <Icon name="right" size={20} color="#4A5270" />
              </button>
            ))}
          </div>
        </Sheet>
      )}
      {popup}
      {toast}
    </>
  );
}

/* ---------- register a family member ---------- */
function FamilyForm({ reg, setReg, onBack, onNext }) {
  const set = (k) => (e) => setReg({ ...reg, [k]: e.target.value });
  const cidOk = reg.cid.replace(/\D/g, '').length === 13;
  const ok = cidOk && reg.title && reg.first.trim() && reg.last.trim() && reg.d && reg.m && reg.y && reg.relation;
  const years = Array.from({ length: 100 }, (_, i) => 2569 - i);
  const next = () => {
    const age = 2569 - Number(reg.y) - (Number(reg.m) === 12 && Number(reg.d) > 1 ? 1 : 0);
    setReg({ ...reg, cid: reg.cid.replace(/\D/g, ''), age, dobText: `${reg.d} ${MON[Number(reg.m) - 1]} ${reg.y}` });
    onNext();
  };
  return (
    <>
      <MHead />
      <div className="m-body">
        <BackBar onBack={onBack} />
        <div className="stack" style={{ gap: 4 }}><h1 style={{ fontSize: 22 }}>ลงทะเบียนให้คนในครอบครัว</h1><span className="muted">กรอกข้อมูลของผู้ที่จะเข้ารับการตรวจ</span></div>
        <section className="m-card stack" style={{ gap: 16, padding: 20 }}>
          <label className="field"><span>เลขบัตรประชาชน 13 หลัก <span className="req" aria-hidden="true">*</span></span>
            <input className="input" inputMode="numeric" maxLength={17} placeholder="X XXXX XXXXX XX X" value={reg.cid} onChange={set('cid')} aria-describedby="cid-h" />
            {reg.cid && !cidOk && <span id="cid-h" className="small" style={{ color: 'var(--bad)', fontWeight: 400 }}>กรอกให้ครบ 13 หลัก</span>}
          </label>
          <label className="field"><span>คำนำหน้า <span className="req" aria-hidden="true">*</span></span>
            <select className="select" value={reg.title} onChange={set('title')}><option value="">เลือก</option>{TITLES.map((t) => <option key={t}>{t}</option>)}</select>
          </label>
          <label className="field"><span>ชื่อ <span className="req" aria-hidden="true">*</span></span><input className="input" placeholder="ชื่อ" value={reg.first} onChange={set('first')} /></label>
          <label className="field"><span>นามสกุล <span className="req" aria-hidden="true">*</span></span><input className="input" placeholder="นามสกุล" value={reg.last} onChange={set('last')} /></label>
          <fieldset className="field" style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={{ marginBottom: 6 }}>วันเดือนปีเกิด <span className="req">*</span></legend>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              <select className="select" aria-label="วัน" value={reg.d} onChange={set('d')}><option value="">วัน</option>{Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select>
              <select className="select" aria-label="เดือน" value={reg.m} onChange={set('m')}><option value="">เดือน</option>{MON.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select>
              <select className="select" aria-label="ปี พ.ศ." value={reg.y} onChange={set('y')}><option value="">ปี พ.ศ.</option>{years.map((y) => <option key={y}>{y}</option>)}</select>
            </div>
          </fieldset>
          <label className="field"><span>ความสัมพันธ์กับคุณ <span className="req" aria-hidden="true">*</span></span>
            <select className="select" value={reg.relation} onChange={set('relation')}><option value="">เลือกความสัมพันธ์</option>{RELATIONS.map((r) => <option key={r}>{r}</option>)}</select>
          </label>
        </section>
      </div>
      <Footer><button type="button" className="btn btn-primary btn-lg btn-block" disabled={!ok} onClick={next}>ถัดไป</button></Footer>
    </>
  );
}

/* ---------- PDPA consent ---------- */
function Consent({ onBack, onNext }) {
  const [ok, setOk] = useState(false);
  return (
    <>
      <MHead />
      <div className="m-body">
        <BackBar onBack={onBack} />
        <section className="m-card stack" style={{ gap: 14, padding: 20 }}>
          <h1 style={{ fontSize: 20, lineHeight: 1.4 }}>หนังสือให้ความยินยอมในการเก็บรวบรวม ใช้ และเปิดเผยข้อมูลส่วนบุคคล</h1>
          <div tabIndex={0} aria-label="เนื้อหาหนังสือให้ความยินยอม" style={{ maxHeight: 300, overflowY: 'auto', background: 'var(--ground)', borderRadius: 14, padding: 16, lineHeight: 1.65, border: '1px solid var(--line)' }}>
            <p>ข้าพเจ้ารับทราบว่าระบบ Dr.Assist จะเก็บรวบรวม ใช้ และเปิดเผยข้อมูลส่วนบุคคลของข้าพเจ้า ตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 ดังนี้</p>
            <p style={{ marginTop: 14 }}><strong>1. วัตถุประสงค์</strong><br />เพื่อตรวจสอบสิทธิการรักษา ลงทะเบียนและนัดหมายตรวจสุขภาพ ส่งผลตรวจให้แพทย์อ่านผล และติดตามดูแลต่อเมื่อผลตรวจผิดปกติ</p>
            <p style={{ marginTop: 14 }}><strong>2. ข้อมูลที่เก็บ</strong><br />เลขบัตรประชาชน ชื่อ-นามสกุล วันเดือนปีเกิด เบอร์โทรศัพท์ และข้อมูลสุขภาพ เช่น ผลการตรวจและประวัติการรักษา</p>
            <p style={{ marginTop: 14 }}><strong>3. การเปิดเผยข้อมูล</strong><br />เปิดเผยเฉพาะแก่หน่วยบริการที่ท่านเลือก และหน่วยงานที่เกี่ยวข้องกับสิทธิการรักษาตามกฎหมาย</p>
            <p style={{ marginTop: 14 }}><strong>4. สิทธิของเจ้าของข้อมูล</strong><br />ท่านขอเข้าถึง แก้ไข หรือถอนความยินยอมได้ตลอดเวลาที่เมนูข้อมูลส่วนตัว</p>
          </div>
          <span className="muted small" style={{ textAlign: 'center' }}>เลื่อนในกรอบเพื่ออ่านเพิ่มเติม</span>
        </section>
        <label className="opt-card" data-on={ok} style={{ alignItems: 'center' }}>
          <input type="checkbox" checked={ok} onChange={() => setOk(!ok)} style={{ width: 24, height: 24 }} />
          <span style={{ fontSize: 15, lineHeight: 1.5 }}>ข้าพเจ้าได้อ่านและยินยอมให้เก็บ ใช้ และเปิดเผยข้อมูลส่วนบุคคลตามที่ระบุ</span>
        </label>
      </div>
      <Footer><button type="button" className="btn btn-primary btn-lg btn-block" disabled={!ok} onClick={onNext}>ยินยอม</button></Footer>
    </>
  );
}

/* ---------- step 1: package by age ---------- */
function Step1({ reg, onBack, onNext }) {
  const pk = packageForAge(reg.age);
  return (
    <>
      <MHead />
      <div className="m-body">
        <BackBar onBack={onBack} />
        <Stepper n={1} title="แพ็กเกจตรวจสุขภาพของคุณ" />
        <section className="m-card row" style={{ gap: 14, border: 'none' }}>
          <span className="pkg-ic"><Icon name="clipboard" size={30} color="#fff" /></span>
          <div className="stack grow" style={{ gap: 4 }}>
            <span className="muted small">แพ็กเกจ{reg.who === 'family' ? ` · ${reg.title}${reg.first} (${reg.age} ปี)` : ''}</span>
            <strong style={{ fontSize: 17 }}>{pk.name}</strong>
            <span className="pill ok" style={{ alignSelf: 'flex-start' }}>ฟรี</span>
          </div>
          <span className="stack" style={{ alignItems: 'center', background: '#EEF2FD', borderRadius: 12, padding: '10px 14px', color: 'var(--primary)' }}><strong style={{ fontSize: 28, lineHeight: 1 }}>{pk.items.length}</strong><span className="small">รายการ</span></span>
        </section>
        <ul className="m-card list-plain" style={{ border: 'none', padding: '4px 16px' }}>
          {pk.items.map((x) => <li key={x} className="row" style={{ gap: 12, padding: '14px 0', borderBottom: '1px solid #EEF1F7' }}><Icon name="check" color="#1F9D55" />{x}</li>)}
        </ul>
      </div>
      <Footer><button type="button" className="btn btn-primary btn-lg btn-block" onClick={onNext}>ถัดไป <Icon name="right" /></button></Footer>
    </>
  );
}

/* ---------- step 2: facility + date ---------- */
function Step2({ reg, setReg, onBack, onNext }) {
  const [type, setType] = useState(reg.ftype || 'clinic');
  const [prov, setProv] = useState(reg.prov || '');
  const [dist, setDist] = useState(reg.dist || '');
  const [hosp, setHosp] = useState(reg.hospital || '');
  const [date, setDate] = useState(reg.date || '');
  const [ym, setYm] = useState(() => { const b = toDate(reg.date || '2026-12-01'); return { y: b.getFullYear(), m: b.getMonth() }; });
  const districts = prov ? Object.keys(PROVINCES[prov]) : [];
  const allNames = Object.values(PROVINCES).flatMap((p) => Object.values(p).flatMap((d) => d[type]));
  const names = prov && dist ? PROVINCES[prov][dist][type] : prov ? Object.values(PROVINCES[prov]).flatMap((d) => d[type]) : allNames;
  const first = new Date(ym.y, ym.m, 1); const daysIn = new Date(ym.y, ym.m + 1, 0).getDate();
  const cells = [...Array(first.getDay()).fill(null), ...Array.from({ length: daysIn }, (_, i) => toIso(new Date(ym.y, ym.m, i + 1)))];
  const minYm = { y: 2026, m: 11 };
  const canPrev = ym.y > minYm.y || ym.m > minYm.m;
  const pickType = (t) => { setType(t); setHosp(''); setDate(''); };
  return (
    <>
      <MHead />
      <div className="m-body">
        <BackBar onBack={onBack} />
        <Stepper n={2} title="เลือกสถานที่และวันที่" />
        <h2 style={{ fontSize: 16 }}>เลือกประเภทสถานพยาบาล</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }} role="radiogroup" aria-label="ประเภทสถานพยาบาล">
          {[['clinic', 'clinic', 'รพ.สต.', 'ใกล้บ้าน เดินทางสะดวก'], ['hospital', 'hospital', 'โรงพยาบาล', 'เลือกตรวจที่โรงพยาบาล']].map(([id, ic, t, d]) => (
            <button key={id} type="button" role="radio" aria-checked={type === id} className="ftype" onClick={() => pickType(id)}>
              <span className="row" style={{ justifyContent: 'space-between', width: '100%' }}>
                <span className="ftype-ic"><Icon name={ic} size={22} /></span>
                {type === id ? <Icon name="check" color="var(--primary)" size={22} /> : <span className="ftype-radio" />}
              </span>
              <strong style={{ fontSize: 17 }}>{t}</strong><span className="small muted" style={{ fontWeight: 400 }}>{d}</span>
            </button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label className="field">จังหวัด<select className="select" value={prov} onChange={(e) => { setProv(e.target.value); setDist(''); setHosp(''); }}><option value="">เลือกจังหวัด (ไม่บังคับ)</option>{Object.keys(PROVINCES).map((p) => <option key={p}>{p}</option>)}</select></label>
          <label className="field">อำเภอ/เขต<select className="select" value={dist} disabled={!prov} onChange={(e) => { setDist(e.target.value); setHosp(''); }}><option value="">เลือกอำเภอ (ไม่บังคับ)</option>{districts.map((d) => <option key={d}>{d}</option>)}</select></label>
        </div>
        <label className="field">ชื่อ{type === 'clinic' ? 'สถานพยาบาล' : 'โรงพยาบาล'}
          <select className="select" value={hosp} onChange={(e) => { setHosp(e.target.value); setDate(''); }}><option value="">ค้นหาชื่อ{type === 'clinic' ? 'สถานพยาบาล' : 'โรงพยาบาล'}</option>{names.map((n) => <option key={n}>{n}</option>)}</select>
        </label>
        <section className="m-card stack" style={{ gap: 10, border: 'none' }} aria-label="เลือกวันที่ตรวจ">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <button type="button" className="cal-nav" aria-label="เดือนก่อนหน้า" disabled={!canPrev} onClick={() => setYm(({ y, m }) => (m === 0 ? { y: y - 1, m: 11 } : { y, m: m - 1 }))}><Icon name="left" /></button>
            <strong style={{ fontSize: 18 }}>{MON_L[ym.m]} {ym.y + 543}</strong>
            <button type="button" className="cal-nav" aria-label="เดือนถัดไป" onClick={() => setYm(({ y, m }) => (m === 11 ? { y: y + 1, m: 0 } : { y, m: m + 1 }))}><Icon name="right" /></button>
          </div>
          <div className="cal2" aria-hidden="true">{DOW_S.map((d, i) => <span key={d} style={{ textAlign: 'center', fontSize: 14, color: i === 0 ? '#E05A5A' : i === 6 ? '#2B50D8' : 'var(--ink-2)' }}>{d}</span>)}</div>
          <div className="cal2">
            {cells.map((iso, i) => {
              if (!iso) return <span key={`b${i}`} />;
              const can = !!hosp && bookable(iso);
              const full = !!hosp && REG_CFG.open && dayState(iso) === 'full';
              return <button key={iso} type="button" className="cal2-day" data-can={can} aria-pressed={date === iso} aria-disabled={!can} aria-label={`${thLong(iso)}${full ? ' · เต็ม' : ''}`} title={full ? 'เต็มแล้ว' : undefined} style={full ? { textDecoration: 'line-through' } : undefined} onClick={() => { if (can) setDate(iso); }}>{toDate(iso).getDate()}</button>;
            })}
          </div>
          {!REG_CFG.open && <p className="note-bad small" style={{ margin: 0 }}>สถานพยาบาลยังไม่เปิดรับลงทะเบียนออนไลน์ในช่วงนี้</p>}
          {!hosp && <span className="muted small" style={{ textAlign: 'center' }}>เลือกสถานพยาบาลก่อน แล้ววันที่รับตรวจจะขึ้นเป็นสีเขียว</span>}
          {hosp && REG_CFG.open && <span className="muted small" style={{ textAlign: 'center' }}>วันที่มีขีดฆ่า = รับครบจำนวนแล้ว</span>}
        </section>
      </div>
      <Footer><button type="button" className="btn btn-primary btn-lg btn-block" disabled={!hosp || !date} onClick={() => { setReg({ ...reg, ftype: type, prov, dist, hospital: hosp, date }); onNext(); }}>ถัดไป</button></Footer>
    </>
  );
}

/* ---------- step 3: review + submit ---------- */
/* ---------- แบบประเมินหลังลงทะเบียน: inline ใน Sheet สำเร็จ ไม่บังคับ แตะครั้งเดียวคือส่ง ---------- */
const SURVEY_SKIP_DAYS = 90; // เคยตอบภายใน 90 วัน ไม่ถามซ้ำ (prototype จำไว้เฉพาะ session นี้)
let regSurveyAt = null;
const SAT_WORDS = ['', 'ไม่พึงพอใจมาก', 'ไม่พึงพอใจ', 'ปานกลาง', 'พึงพอใจ', 'พึงพอใจมาก'];
const IMPROVE = ['ขั้นตอนยาว', 'หาสถานพยาบาลยาก', 'วันที่ว่างน้อย', 'ข้อความไม่ชัด', 'อื่นๆ'];
function RegSurvey() {
  const [score, setScore] = useState(0);
  const [why, setWhy] = useState([]);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const tog = (t) => setWhy((w) => (w.includes(t) ? w.filter((x) => x !== t) : [...w, t]));
  const otherPicked = score <= 2 && why.includes('อื่นๆ');
  return (
    <section className="reg-survey" aria-labelledby="reg-survey-h">
      <strong id="reg-survey-h" style={{ fontSize: 16, textWrap: 'balance' }}>คุณพึงพอใจกับการลงทะเบียนครั้งนี้ <span style={{ whiteSpace: 'nowrap' }}>มากน้อยแค่ไหน</span></strong>
      <span className="muted small">ความคิดเห็นของคุณช่วยให้เราพัฒนาได้ดีขึ้น (ไม่บังคับ)</span>
      <StarRate label="คุณพึงพอใจกับการลงทะเบียนครั้งนี้มากน้อยแค่ไหน" words={SAT_WORDS} value={score} onChange={(n) => { setScore(n); regSurveyAt = Date.now(); }} />
      {score > 0 && score <= 2 && (
        <fieldset className="improve">
          <legend>เรื่องไหนควรปรับ (เลือกได้หลายข้อ · ไม่บังคับ)</legend>
          <div className="improve-chips">
            {IMPROVE.map((t) => <button key={t} type="button" className="improve-chip" aria-pressed={why.includes(t)} onClick={() => { tog(t); setSent(false); }}>{why.includes(t) && <Icon name="check" size={16} stroke={2.5} />}{t}</button>)}
          </div>
        </fieldset>
      )}
      {score > 0 && (
        <div className="feedback">
          <label htmlFor="reg-feedback" className="feedback-label">{otherPicked ? 'โปรดระบุเรื่องอื่นๆ ที่ควรปรับ' : 'ข้อเสนอแนะเพิ่มเติม'} <span className="muted" style={{ fontWeight: 400 }}>(ไม่บังคับ)</span></label>
          <textarea id="reg-feedback" className="input feedback-input" rows={3} maxLength={500} value={note} aria-describedby="reg-feedback-n"
            placeholder={otherPicked ? 'เช่น ไม่พบสถานพยาบาลใกล้บ้าน' : 'บอกเราได้ว่าควรปรับอะไร หรือชอบอะไร'}
            onChange={(e) => { setNote(e.target.value); setSent(false); }} />
          <div className="row" style={{ justifyContent: 'space-between', width: '100%', gap: 8 }}>
            <span id="reg-feedback-n" className="muted small num">{note.length}/500</span>
            <button type="button" className="btn btn-outline btn-sm" disabled={!note.trim() || sent} onClick={() => setSent(true)}>{sent ? <><Icon name="check" size={16} stroke={2.5} />ส่งแล้ว</> : 'ส่งข้อเสนอแนะ'}</button>
          </div>
        </div>
      )}
      <span role="status" className="small" style={{ minHeight: 20, color: 'var(--ok)', fontWeight: 600 }}>{sent ? 'ได้รับข้อเสนอแนะแล้ว ขอบคุณค่ะ' : score ? 'ขอบคุณสำหรับความเห็น · แตะดาวเพื่อเปลี่ยนได้' : ''}</span>
    </section>
  );
}

function Step3({ reg, onBack, onSubmit, onFinish, done, okBar, setOkBar }) {
  const [show, setShow] = useState(false);
  const [showSurvey] = useState(() => !regSurveyAt || Date.now() - regSurveyAt > SURVEY_SKIP_DAYS * 864e5);
  const pk = packageForAge(reg.age);
  const d = toDate(reg.date);
  const rows = [
    ['user', 'ชื่อ-นามสกุล', `${reg.title}${reg.first} ${reg.last}`],
    ['doc', 'เลขบัตรประชาชน', show ? reg.cid : maskCid(reg.cid), true],
    ['calendar', 'วันเกิด / อายุ', `${reg.dobText} · ${reg.age} ปี`],
    ['phone', 'เบอร์โทรศัพท์', reg.phone],
  ];
  return (
    <>
      <MHead />
      <div className="m-body">
        <BackBar onBack={onBack} />
        <Stepper n={3} title="ตรวจสอบและยืนยัน" />
        <section className="row" style={{ gap: 16, background: 'var(--primary)', color: '#fff', borderRadius: 16, padding: 18 }}>
          <span className="stack" style={{ alignItems: 'center', background: '#fff', borderRadius: 14, width: 70, padding: '8px 0', flex: 'none' }}>
            <span style={{ color: '#E05A5A', fontSize: 13, fontWeight: 600 }}>{MON[d.getMonth()]}</span><strong style={{ color: 'var(--ink)', fontSize: 28, lineHeight: 1.1 }}>{d.getDate()}</strong>
          </span>
          <span className="stack" style={{ gap: 2 }}><span style={{ fontSize: 14, color: '#DCE2FA' }}>วันและสถานที่ตรวจ</span><strong style={{ fontSize: 19 }}>วัน{DOW[d.getDay()]} {d.getDate()} {MON[d.getMonth()]} {d.getFullYear() + 543}</strong><span style={{ color: '#EEF2FD' }}>{reg.hospital}</span></span>
        </section>
        <section className="m-card row" style={{ gap: 14, border: 'none' }}>
          <span className="pkg-ic"><Icon name="clipboard" size={30} color="#fff" /></span>
          <span className="stack" style={{ gap: 2 }}><span className="muted small">แพ็กเกจ Basic ตรวจที่ {reg.hospital}</span><strong style={{ fontSize: 17 }}>{pk.name}</strong><span style={{ color: '#1F9D55', fontWeight: 600, fontSize: 14 }}>{pk.items.length} รายการ · ไม่มีค่าใช้จ่าย</span></span>
        </section>
        <section className="m-card" style={{ border: 'none', padding: '4px 16px' }}>
          {rows.map(([ic, l, v, eye]) => (
            <div key={l} className="row" style={{ gap: 12, padding: '14px 0', borderBottom: '1px solid #EEF1F7', alignItems: 'flex-start' }}>
              <Icon name={ic} color="#4A5270" style={{ marginTop: 2 }} />
              <span className="stack grow" style={{ gap: 2 }}><span className="muted small">{l}</span><strong className="num">{v}</strong></span>
              {eye && <button type="button" className="icon-btn" aria-label={show ? 'ซ่อนเลขบัตร' : 'แสดงเลขบัตร'} onClick={() => setShow(!show)}><Icon name="eye" size={22} /></button>}
            </div>
          ))}
        </section>
        <p className="note-info row" style={{ gap: 10, alignItems: 'flex-start' }}><Icon name="info" style={{ marginTop: 3 }} />หลังลงทะเบียน เจ้าหน้าที่จะยืนยันนัด และส่ง QR นัดตรวจทาง LINE หมอพร้อม</p>
      </div>
      <Footer><button type="button" className="btn btn-primary btn-lg btn-block" disabled={done} onClick={onSubmit}>ลงทะเบียน</button></Footer>
      {okBar && (
        <div className="ok-bar" role="status"><Icon name="checkCircle" size={22} />ลงทะเบียนสำเร็จ<button type="button" className="icon-btn" aria-label="ปิดแจ้งเตือน" style={{ marginLeft: 'auto', color: '#fff', width: 36, height: 36 }} onClick={() => setOkBar(false)}><Icon name="close" /></button></div>
      )}
      {done && (
        <Sheet>
          <div className="stack" style={{ alignItems: 'center', gap: 8, textAlign: 'center', paddingBottom: 4 }}>
            <span className="avatar" style={{ width: 88, height: 88, background: '#E6F6EC' }}><span className="avatar" style={{ width: 48, height: 48, background: '#1F9D55' }}><Icon name="check" size={28} color="#fff" stroke={3} /></span></span>
            <h2 style={{ fontSize: 24, marginTop: 6 }}>ลงทะเบียนสำเร็จ</h2>
            <strong>{reg.hospital}</strong>
            <span className="muted">วัน{DOW[d.getDay()]} {d.getDate()} {MON[d.getMonth()]} {d.getFullYear() + 543}</span>
            <span className="row" style={{ gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#F29D12' }} />สถานะ: รอเจ้าหน้าที่ยืนยันนัด</span>
            {showSurvey && <RegSurvey />}
            <button type="button" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 12 }} onClick={onFinish}>ไปหน้าการนัดหมาย</button>
          </div>
        </Sheet>
      )}
    </>
  );
}

/* ================= Day of check-up (mobile only) ================= */
export function PatientDayOf() {
  const [big, setBig] = useState(false);
  return (
    <>
      <div className="m-head">
        <div className="stack" style={{ lineHeight: 1.3, paddingLeft: 4 }}>
          <h1 style={{ fontSize: 18 }}>วันตรวจสุขภาพ</h1>
          <span className="muted small">{ME.date} · {ME.name}</span>
        </div>
      </div>
      <div className="m-body">
        <section className="m-card stack" style={{ alignItems: 'center', gap: 10, textAlign: 'center' }}>
          <strong style={{ fontSize: 16 }}>แสดง QR นี้ที่ทุกจุดตรวจ</strong>
          <img src={`${import.meta.env.BASE_URL}qr.svg`} alt={`QR นัดตรวจ เลขนัด ${ME.appt}`} width={184} height={184} />
          <span className="muted" style={{ fontSize: 14 }}>HN {ME.hn} · เลขนัด {ME.appt}</span>
          <button type="button" className="btn btn-outline btn-block" onClick={() => setBig(true)}>ขยาย QR</button>
        </section>
        <section style={{ background: 'var(--primary)', color: '#fff', borderRadius: 18, padding: '16px 18px' }} className="stack">
          <span style={{ fontSize: 14, color: '#DCE2FA' }}>รายงานตัว</span>
          <strong style={{ fontSize: 22 }}>{ME.report}</strong>
          <span style={{ color: '#EEF2FD' }}>{ME.place}</span>
        </section>
        <section className="m-card">
          <h2 style={{ fontSize: 16, marginBottom: 6 }}>จุดตรวจของคุณวันนี้ · {ME.pkg} {K.name}</h2>
          <ul className="list-plain">
            {K.stations.map(([n, p]) => <li key={n} className="row" style={{ justifyContent: 'space-between', gap: 10, padding: '9px 0', borderBottom: '1px solid #EEF1F7' }}><span>{n}</span><span className="muted">{p}</span></li>)}
          </ul>
          <p className="muted small" style={{ marginTop: 8 }}>เจ้าหน้าที่จะแนะนำจุดถัดไปให้ที่หน้างาน</p>
        </section>
        <PrepAdvice prep={K.prep} advice={K.advice} pkgCode={ME.pkg} columns={false} />
      </div>
      {big && (
        <div role="dialog" aria-modal="true" aria-label="QR ขนาดใหญ่" style={{ position: 'absolute', inset: 0, background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, zIndex: 5 }}>
          <img src={`${import.meta.env.BASE_URL}qr.svg`} alt={`QR นัดตรวจ เลขนัด ${ME.appt}`} width={300} height={300} />
          <strong style={{ fontSize: 20 }}>{ME.name}</strong>
          <span className="muted">HN {ME.hn} · เลขนัด {ME.appt}</span>
          <button type="button" className="btn btn-outline btn-lg btn-block" onClick={() => setBig(false)}>ปิด</button>
        </div>
      )}
    </>
  );
}
