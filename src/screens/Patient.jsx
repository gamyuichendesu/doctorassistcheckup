import { useState } from 'react';
import Icon, { BrandMark } from '../components/Icons.jsx';
import { Avatar, DateTimeFields, Modal, PrepAdvice, useToast } from '../components/ui.jsx';
import { DA_PKGS } from '../data/packages.js';
import { ME } from '../data/mock.js';
import { thLong } from '../data/date.js';

const K = DA_PKGS[ME.pkg];
const NAV = [['calendar', 'การนัดหมาย'], ['pulse', 'รับบริการ'], ['card', 'ชำระเงิน'], ['doc', 'เอกสารออนไลน์'], ['user', 'ข้อมูลส่วนตัว']];
const TABS = [['all', 'ทั้งหมด'], ['pending', 'รอยืนยัน'], ['ok', 'ยืนยันแล้ว'], ['done', 'ตรวจแล้ว'], ['cancel', 'ยกเลิก']];
const PLACES = [
  'โรงพยาบาลทั่วไปขนาดใหญ่กล้วยน้ำไท · อาคาร OPD ชั้น 1',
  'โรงพยาบาลกล้วยน้ำไท 2 (สาขาพระราม 4) · ศูนย์ตรวจสุขภาพ ชั้น 2',
  'ศูนย์บริการสาธารณสุข 41 คลองเตย · ห้องตรวจสุขภาพ',
];
const CANCEL_REASONS = ['ติดธุระ / ไม่สะดวกมาตามนัด', 'เจ็บป่วย ยังไม่พร้อมตรวจ', 'ตรวจสุขภาพที่อื่นแล้ว', 'อื่นๆ'];
const APPTS = [
  { id: 'chk', type: 'checkup', status: 'ok', title: `ตรวจสุขภาพ · ${ME.pkg} ${K.name}`, date: ME.date, time: ME.report, place: PLACES[0] },
  { id: 'new', type: 'new', status: 'pending', title: 'ตรวจใหม่ · ยังไม่ระบุแพทย์', date: 'อังคาร 22 ธ.ค. 2569', time: '13:20 – 13:30 น.', place: PLACES[0] },
];
/** tab a card belongs to: a reschedule request waits for the nurse, so it counts as pending */
const tabOf = (a) => (a.status === 'moving' ? 'pending' : a.status);

function QrCard({ size = 200, compact = false }) {
  return (
    <div className="stack" style={{ alignItems: 'center', gap: 8, textAlign: 'center' }}>
      <div style={{ background: '#fff', padding: compact ? 0 : 12, borderRadius: 12 }}>
        <img src="/qr.svg" alt={`QR นัดตรวจ เลขนัด ${ME.appt}`} width={size} height={size} style={{ display: 'block' }} />
      </div>
      <strong style={{ fontSize: 18 }}>{ME.name}</strong>
      <span className="muted" style={{ fontSize: 14 }}>HN {ME.hn} · เลขนัด {ME.appt}</span>
    </div>
  );
}

function useAppts() {
  const [appts, setAppts] = useState(APPTS);
  const update = (id, patch) => setAppts((as) => as.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  const counts = TABS.reduce((c, [id]) => ({ ...c, [id]: id === 'all' ? appts.length : appts.filter((a) => tabOf(a) === id).length }), {});
  return { appts, update, counts };
}

function statusPill(a) {
  if (a.status === 'ok') return <span className="pill ok"><Icon name="check" size={13} stroke={3} />ยืนยันแล้ว</span>;
  if (a.status === 'moving') return <span className="pill info">รอยืนยันการเลื่อนนัด</span>;
  if (a.status === 'cancel') return <span className="pill muted">ยกเลิกแล้ว</span>;
  return <span className="pill warn">รอยืนยัน</span>;
}

/* ---------- popup: cancel or reschedule ---------- */
function CancelOrMove({ a, onClose, onDone, inPhone }) {
  const [mode, setMode] = useState('move');
  const [reason, setReason] = useState(CANCEL_REASONS[0]);
  const [place, setPlace] = useState(PLACES[0]);
  const [date, setDate] = useState('2026-12-22');
  const [time, setTime] = useState('07:30');
  const option = (id, title, desc) => (
    <label className="row" style={{ gap: 12, alignItems: 'flex-start', padding: '14px 16px', borderRadius: 14, cursor: 'pointer',
      border: `1.5px solid ${mode === id ? 'var(--primary)' : 'var(--line-2)'}`, background: mode === id ? 'var(--primary-soft)' : '#fff' }}>
      <input type="radio" name="cm-mode" checked={mode === id} onChange={() => setMode(id)} style={{ width: 20, height: 20, marginTop: 2, accentColor: 'var(--primary)' }} />
      <span className="stack" style={{ gap: 2 }}><strong style={{ fontSize: 16 }}>{title}</strong><span className="muted" style={{ fontSize: 14 }}>{desc}</span></span>
    </label>
  );
  return (
    <Modal title="ยกเลิกหรือเลื่อนนัด" onClose={onClose} width={640} inPhone={inPhone}
      footer={<>
        <button type="button" className="btn btn-ghost" onClick={onClose}>ปิด</button>
        {mode === 'move'
          ? <button type="button" className="btn btn-primary" disabled={!date || !time} onClick={() => onDone('move', { place, date, time })}>ส่งคำขอเลื่อนนัด</button>
          : <button type="button" className="btn btn-danger" style={{ background: 'var(--bad)', color: '#fff', borderColor: 'var(--bad)' }} onClick={() => onDone('cancel', { reason })}>ยืนยันยกเลิกรับบริการ</button>}
      </>}>
      <div className="stack" style={{ gap: 4, background: 'var(--ground)', borderRadius: 12, padding: '12px 14px' }}>
        <strong>{a.title}</strong>
        <span className="muted" style={{ fontSize: 14 }}>นัดปัจจุบัน {a.date} · {a.time}</span>
      </div>
      <fieldset className="stack" style={{ border: 'none', margin: 0, padding: 0, gap: 10 }}>
        <legend className="sr">ต้องการทำอะไรกับนัดนี้</legend>
        {option('move', 'เลื่อนนัด', 'เลือกสถานที่ วันที่ และเวลาใหม่ พยาบาลจะยืนยันให้ภายใน 72 ชม.')}
        {option('cancel', 'ยกเลิกการรับบริการ', 'ยกเลิกนัดนี้ ไม่มาตรวจตามนัด')}
      </fieldset>
      {mode === 'move' ? (
        <div className="stack" style={{ gap: 14 }}>
          <label className="field">สถานที่รับบริการ
            <select className="select" value={place} onChange={(e) => setPlace(e.target.value)}>{PLACES.map((p) => <option key={p}>{p}</option>)}</select>
          </label>
          <DateTimeFields date={date} time={time} onDate={setDate} onTime={setTime} dateLabel="วันที่ใหม่" timeLabel="เวลาที่สะดวก" />
          <p className="note-info small">QR นัดตรวจเดิมยังใช้ได้ ระบบจะแจ้งเตือนเมื่อพยาบาลยืนยันวันใหม่</p>
        </div>
      ) : (
        <div className="stack" style={{ gap: 14 }}>
          <label className="field">เหตุผลที่ยกเลิก
            <select className="select" value={reason} onChange={(e) => setReason(e.target.value)}>{CANCEL_REASONS.map((r) => <option key={r}>{r}</option>)}</select>
          </label>
          <p className="note-bad small">เมื่อยกเลิกแล้ว QR นัดนี้จะใช้ไม่ได้ ถ้าต้องการตรวจภายหลังต้องจองนัดใหม่</p>
        </div>
      )}
    </Modal>
  );
}

function applyChange(update, flash, a) {
  return (action, d) => {
    if (action === 'move') { update(a.id, { status: 'moving', date: thLong(d.date), time: `${d.time} น.`, place: d.place }); flash(`ส่งคำขอเลื่อนนัดเป็น ${thLong(d.date)} แล้ว`); }
    else { update(a.id, { status: 'cancel', reason: d.reason }); flash('ยกเลิกนัดแล้ว'); }
  };
}

/* ================= Desktop ================= */
export function PatientDesktop() {
  const [tab, setTab] = useState('all');
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState(null);
  const { appts, update, counts } = useAppts();
  const [toast, flash] = useToast();
  const list = appts.filter((a) => tab === 'all' || tabOf(a) === tab);
  return (
    <div>
      <header className="app-head">
        <div className="app-head-in">
          <span className="brand"><BrandMark />Doctor Assist</span>
          <nav className="app-nav" aria-label="เมนูผู้ป่วย" style={{ justifyContent: 'center' }}>
            {NAV.map(([ic, t], i) => <a key={t} href="#nav" aria-current={i === 0 ? 'page' : undefined}><Icon name={ic} size={16} />{t}</a>)}
          </nav>
          <Avatar text={ME.initial} size={40} />
        </div>
      </header>
      <main className="page" style={{ maxWidth: 1200 }}>
        <div className="row wrap" style={{ justifyContent: 'space-between', alignItems: 'flex-end', gap: 16 }}>
          <div className="stack" style={{ gap: 6 }}>
            <h1 className="page-title">การนัดหมายของฉัน</h1>
            <p className="muted">ข้อมูล ณ วันที่ 1/12/2569</p>
          </div>
          <a className="btn btn-primary" href="#nav"><Icon name="plus" stroke={2.5} />เพิ่มนัดหมาย</a>
        </div>
        <div className="seg" role="group" aria-label="สถานะนัดหมาย">
          {TABS.map(([id, t]) => <button key={id} type="button" className="seg-btn" aria-pressed={tab === id} onClick={() => setTab(id)}>{t} ({counts[id]})</button>)}
        </div>
        <p className="muted">รายการทั้งหมด <strong style={{ color: 'var(--primary)' }}>{list.length}</strong> รายการ</p>
        {list.length === 0 && <div className="card" style={{ padding: 48, textAlign: 'center', borderStyle: 'dashed' }}><span className="muted">ยังไม่มีนัดหมายในสถานะนี้</span></div>}
        {list.map((a) => (
          <article key={a.id} className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '20px 32px', padding: '24px 28px', alignItems: 'center', opacity: a.status === 'cancel' ? 0.8 : 1 }}>
            <div className="stack" style={{ gap: 10 }}>
              <div className="row wrap" style={{ gap: 10 }}><h2 style={{ fontSize: 19 }}>{a.title}</h2>{statusPill(a)}</div>
              <dl className="dl">
                <dt>{a.status === 'moving' ? 'วันที่ขอเลื่อน' : 'วันที่'}</dt><dd><strong>{a.date}</strong></dd>
                <dt>{a.type === 'checkup' ? 'รายงานตัว' : 'เวลา'}</dt><dd><strong>{a.time}</strong></dd>
                <dt>สถานที่</dt><dd>{a.place}</dd>
              </dl>
            </div>
            <div className="row wrap" style={{ gap: 16, justifyContent: 'space-between' }}>
              <p className="muted" style={{ flex: '1 1 240px', lineHeight: 1.5 }}>
                {a.status === 'cancel' ? `ยกเลิกแล้ว · ${a.reason}`
                  : a.status === 'moving' ? 'ส่งคำขอเลื่อนนัดแล้ว พยาบาลจะยืนยันภายใน 72 ชม.'
                    : a.type === 'checkup' ? `${K.items} รายการตรวจ · งดอาหารหลัง 4 ทุ่ม · นำบัตรประชาชนและยาประจำ`
                      : 'เจ้าหน้าที่กำลังจัดแพทย์และคลินิกให้ จะแจ้งเตือนทันทีเมื่อยืนยันนัด'}
              </p>
              <div className="row wrap" style={{ gap: 8 }}>
                {a.status === 'cancel' ? <a className="btn btn-outline" href="#nav">จองนัดใหม่</a> : (
                  <>
                    <button type="button" className="btn btn-danger" onClick={() => setEdit(a)}>ยกเลิก / เลื่อนนัด</button>
                    {a.type === 'checkup' && <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}><Icon name="qr" />ดู QR และรายละเอียด</button>}
                  </>
                )}
              </div>
            </div>
          </article>
        ))}
      </main>
      {edit && <CancelOrMove a={edit} onClose={() => setEdit(null)} onDone={(act, d) => { applyChange(update, flash, edit)(act, d); setEdit(null); }} />}
      {open && (
        <Modal title="รายละเอียดนัดตรวจสุขภาพ" width={900} onClose={() => setOpen(false)}
          footer={<><span /><button type="button" className="btn btn-primary" onClick={() => setOpen(false)}>ปิด</button></>}>
          <div className="row wrap" style={{ gap: 28, alignItems: 'flex-start' }}>
            <div className="stack" style={{ flex: '1 1 260px', maxWidth: 300, background: 'var(--ground)', borderRadius: 16, padding: 20, gap: 12 }}>
              <span className="muted small" style={{ textAlign: 'center' }}>QR นัดตรวจของคุณ</span>
              <QrCard />
              <p className="note-info small" style={{ textAlign: 'center' }}>แสดง QR นี้ที่จุดลงทะเบียน และใช้ซ้ำได้ทุกจุดตรวจ</p>
              <button type="button" className="btn btn-outline btn-block"><Icon name="download" />บันทึกรูป QR</button>
            </div>
            <div className="stack" style={{ flex: '999 1 380px', minWidth: 0, gap: 18 }}>
              <dl className="dl">
                <dt>วันที่ตรวจ</dt><dd><strong>วัน{ME.date}</strong></dd>
                <dt>เวลารายงานตัว</dt><dd><strong>{ME.report} (ช่วงเช้า)</strong></dd>
                <dt>สถานที่</dt><dd>{ME.hospital} · อาคาร OPD ชั้น 1</dd>
                <dt>แพ็กเกจ</dt><dd>{ME.pkg} {K.name} · {K.items} รายการตรวจ · {K.stations.length} จุดตรวจ</dd>
                <dt>สิทธิการรักษา</dt><dd>{ME.rights}</dd>
              </dl>
              <PrepAdvice prep={K.prep} advice={K.advice} pkgCode={ME.pkg} />
            </div>
          </div>
        </Modal>
      )}
      {toast}
    </div>
  );
}

/* ================= Mobile ================= */
export function PatientMobile({ onGoDayOf }) {
  const [view, setView] = useState('list');
  const [tab, setTab] = useState('all');
  const [more, setMore] = useState(false);
  const [edit, setEdit] = useState(null);
  const { appts, update, counts } = useAppts();
  const [toast, flash] = useToast();
  const popup = edit && <CancelOrMove inPhone a={edit} onClose={() => setEdit(null)} onDone={(act, d) => { applyChange(update, flash, edit)(act, d); setEdit(null); setView('list'); }} />;
  if (view === 'detail') {
    return (
      <>
        <div className="m-head">
          <button type="button" className="icon-btn" aria-label="กลับไปการนัดหมาย" onClick={() => setView('list')}><Icon name="left" size={22} /></button>
          <h1 style={{ fontSize: 18 }}>รายละเอียดนัดหมาย</h1>
        </div>
        <div className="m-body">
          <section className="m-card stack" style={{ alignItems: 'center', gap: 12 }}>
            <span className="pill ok"><Icon name="check" size={13} stroke={3} />ยืนยันนัดแล้ว</span>
            <QrCard size={196} compact />
            <span className="note-info small" style={{ textAlign: 'center' }}>แสดง QR นี้ได้ทุกจุดตรวจ · ใช้ได้แม้ไม่มีอินเทอร์เน็ต</span>
            <button type="button" className="btn btn-primary btn-lg btn-block" onClick={onGoDayOf}><Icon name="pulse" />เข้ารับบริการ (วันตรวจ)</button>
            <button type="button" className="btn btn-outline btn-block"><Icon name="download" />บันทึกรูป QR</button>
            <button type="button" className="btn btn-danger btn-block" onClick={() => setEdit(appts[0])}>ยกเลิก / เลื่อนนัด</button>
          </section>
          <section className="m-card" style={{ padding: 0, overflow: 'hidden' }}>
            <button type="button" aria-expanded={more} onClick={() => setMore(!more)} style={{ width: '100%', minHeight: 54, padding: '0 16px', border: 'none', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 600, cursor: 'pointer' }}>
              รายละเอียดนัดหมาย <span className="row" style={{ gap: 4, color: 'var(--primary)', fontWeight: 500, fontSize: 14 }}>{more ? 'ซ่อน' : 'ดูรายละเอียด'}<Icon name="down" size={16} /></span>
            </button>
            {more && (
              <dl className="dl" style={{ padding: '0 16px 16px' }}>
                <dt>วันที่</dt><dd><strong>{ME.date}</strong></dd><dt>รายงานตัว</dt><dd><strong>{ME.report}</strong></dd>
                <dt>สถานที่</dt><dd>รพ.ทั่วไปขนาดใหญ่กล้วยน้ำไท OPD ชั้น 1</dd><dt>แพ็กเกจ</dt><dd>{ME.pkg} · {K.items} รายการ</dd><dt>สิทธิ</dt><dd>ประกันสังคม</dd>
              </dl>
            )}
          </section>
          <PrepAdvice prep={K.prep} advice={K.advice} pkgCode={ME.pkg} columns={false} />
        </div>
        {popup}{toast}
      </>
    );
  }
  const list = appts.filter((a) => tab === 'all' || tabOf(a) === tab);
  return (
    <>
      <div className="m-head" style={{ justifyContent: 'space-between' }}>
        <span className="brand" style={{ fontSize: 17 }}><BrandMark size={30} />Dr.Assist</span>
        <span className="pill info">{ME.short}</span>
      </div>
      <div className="m-body">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h1 style={{ fontSize: 26 }}>การนัดหมาย</h1>
          <a className="btn btn-primary" href="#nav"><Icon name="plus" size={16} stroke={2.5} />นัดใหม่</a>
        </div>
        <div className="row" style={{ gap: 8, overflowX: 'auto', flex: 'none' }} role="group" aria-label="สถานะนัดหมาย">
          {TABS.map(([id, t]) => <button key={id} type="button" className="seg-btn" style={{ flex: 'none', height: 40, fontSize: 14 }} aria-pressed={tab === id} onClick={() => setTab(id)}>{t} {counts[id]}</button>)}
        </div>
        {list.length === 0 && <div className="m-card" style={{ textAlign: 'center', borderStyle: 'dashed' }}><span className="muted">ยังไม่มีนัดหมายในสถานะนี้</span></div>}
        {list.map((a) => (
          <article key={a.id} className="m-card stack" style={{ gap: 12 }}>
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <div className="stack"><strong style={{ fontSize: 17 }}>{a.type === 'checkup' ? 'ตรวจสุขภาพ' : 'ตรวจใหม่'}</strong><span className="muted" style={{ fontSize: 14 }}>{a.type === 'checkup' ? `${ME.pkg} ${K.name} · ${K.items} รายการ` : 'ยังไม่ระบุแพทย์'}</span></div>
              {statusPill(a)}
            </div>
            <div className="stack" style={{ gap: 6 }}>
              <span className="row" style={{ gap: 8 }}><Icon name="calendar" size={16} color="#4A5270" />{a.date}</span>
              <span className="row" style={{ gap: 8 }}><Icon name="clock" size={16} color="#4A5270" />{a.type === 'checkup' ? 'รายงานตัว ' : ''}{a.time}</span>
              <span className="row muted" style={{ gap: 8, alignItems: 'flex-start' }}><Icon name="pin" size={16} style={{ marginTop: 2 }} />{a.place}</span>
            </div>
            {a.status === 'ok' && a.type === 'checkup' && <span className="tag warn" style={{ fontWeight: 400, padding: '8px 12px', borderRadius: 10 }}>งดอาหารหลัง 4 ทุ่ม คืนวันพุธที่ 16 ธ.ค.</span>}
            {a.status === 'moving' && <span className="tag info" style={{ fontWeight: 400, padding: '8px 12px', borderRadius: 10, whiteSpace: 'normal' }}>ส่งคำขอเลื่อนนัดแล้ว พยาบาลจะยืนยันภายใน 72 ชม.</span>}
            {a.status === 'cancel' ? <span className="muted small">ยกเลิกแล้ว · {a.reason}</span> : (
              <div className="row" style={{ gap: 8 }}>
                <button type="button" className="btn btn-danger" style={{ flex: 1, padding: '0 10px' }} onClick={() => setEdit(a)}>ยกเลิก / เลื่อนนัด</button>
                {a.type === 'checkup' && a.status === 'ok' && <button type="button" className="btn btn-primary" style={{ flex: 1, padding: '0 10px' }} onClick={() => setView('detail')}><Icon name="qr" />ดู QR</button>}
              </div>
            )}
          </article>
        ))}
      </div>
      <nav className="tabbar" aria-label="เมนูหลัก" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
        {[['calendar', 'การนัดหมาย'], ['card', 'ชำระเงิน'], ['doc', 'เอกสาร'], ['user', 'ข้อมูลส่วนตัว']].map(([ic, t], i) => (
          <a key={t} href="#nav" aria-current={i === 0 ? 'page' : undefined}><Icon name={ic} size={22} />{t}</a>
        ))}
      </nav>
      {popup}{toast}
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
          <img src="/qr.svg" alt={`QR นัดตรวจ เลขนัด ${ME.appt}`} width={184} height={184} />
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
          <img src="/qr.svg" alt={`QR นัดตรวจ เลขนัด ${ME.appt}`} width={300} height={300} />
          <strong style={{ fontSize: 20 }}>{ME.name}</strong>
          <span className="muted">HN {ME.hn} · เลขนัด {ME.appt}</span>
          <button type="button" className="btn btn-outline btn-lg btn-block" onClick={() => setBig(false)}>ปิด</button>
        </div>
      )}
    </>
  );
}
