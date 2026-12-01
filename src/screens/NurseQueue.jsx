import { useState } from 'react';
import Icon, { BrandMark } from '../components/Icons.jsx';
import { Avatar, DatePicker, DateTimeFields, Modal, PrepAdvice, useToast } from '../components/ui.jsx';
import { DA_PKGS } from '../data/packages.js';
import { QUEUE, NEW_VISIT, examItems, pkgForAge, pkgLabel } from '../data/mock.js';
import { addDays, thShort, whenText } from '../data/date.js';

const TYPE_TABS = [['all', 'ทั้งหมด'], ['new', 'ตรวจทั่วไป'], ['checkup', 'ตรวจสุขภาพ']];
const STATUS_OPTS = [['all', 'ทุกสถานะ'], ['pending', 'รอยืนยัน'], ['confirmed', 'ยืนยันแล้ว'], ['incomplete', 'ตรวจไม่ครบ · ต้องจองเพิ่ม']];

/** "25 ต.ค. 2569 เวลา 09:40 น." แบบเดียวกับระบบจริง */
function cardWhen(r) {
  if (r.status === 'incomplete') return `ตรวจเมื่อ ${r.examDate}`;
  if (!r.reqIso) return r.when;
  const m = r.when.match(/(\d{2}:\d{2}(?:–\d{2}:\d{2})?)/);
  return `${thShort(r.reqIso)} เวลา ${r.time || (m ? m[1] : '')} น.`;
}

export default function NurseQueue() {
  const [rows, setRows] = useState(QUEUE);
  const [type, setType] = useState('all');
  const [status, setStatus] = useState('all');
  const [range, setRange] = useState({ from: '2026-11-26', to: '2026-12-31' });
  const [modal, setModal] = useState(null); // { type, id }
  const [toast, flash] = useToast();

  const inRange = (r) => !range.from || !r.reqIso || (r.reqIso >= range.from && r.reqIso <= (range.to || '9999'));
  const base = rows.filter((r) => inRange(r) && (status === 'all' || r.status === status));
  const count = (t) => base.filter((r) => t === 'all' || r.kind === t).length;
  const visible = base.filter((r) => type === 'all' || r.kind === type)
    .sort((a, b) => (a.reqIso || '0000').localeCompare(b.reqIso || '0000'));
  const update = (id, patch) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const cur = rows.find((r) => r.id === modal?.id);

  return (
    <div>
      <header className="app-head">
        <div className="app-head-in" style={{ maxWidth: 1360 }}>
          <span className="brand"><BrandMark />Doctor Assist</span>
          <nav className="app-nav app-nav-line" aria-label="เมนูหลัก" style={{ justifyContent: 'center' }}>
            <a href="#nav">ตารางนัดหมาย</a>
            <a href="#nav" aria-current="page">จัดการคิว</a>
            <a href="#nav">รายชื่อผู้ป่วย</a>
            <a href="#nav">แดชบอร์ด</a>
            <a href="#nav">ตั้งค่า <Icon name="down" size={16} /></a>
          </nav>
          <div className="row" style={{ gap: 10 }}>
            <span className="avatar" style={{ width: 44, height: 44, background: '#C9CED9', color: '#fff', fontSize: 15 }}>พค</span>
            <div className="stack" style={{ lineHeight: 1.3 }}>
              <strong style={{ fontSize: 14 }}>[ชื่อผู้ใช้]</strong>
              <span style={{ fontSize: 13 }}>โรงพยาบาลทั่วไปขนาดใหญ่กล้วยน้ำไท</span>
              <span style={{ fontSize: 13, color: 'var(--primary)' }}>พยาบาล</span>
            </div>
          </div>
        </div>
      </header>

      <main className="page" style={{ maxWidth: 1360 }}>
        <div className="row wrap" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div className="stack" style={{ gap: 8 }}>
            <h1 className="page-title">จัดการคิว</h1>
            <p className="row muted" style={{ gap: 8 }}><Icon name="calendar" size={18} />ข้อมูล ณ วันที่ {range.from ? `${toSlash(range.from)} – ${toSlash(range.to || range.from)}` : 'ทั้งหมด'}</p>
          </div>
          <div className="row wrap" style={{ gap: 12 }}>
            <label className="row wrap" style={{ gap: 10, fontSize: 15, color: 'var(--ink-2)', whiteSpace: 'nowrap' }}>กรองตามแพทย์ :
              <select className="select" style={{ width: 220, maxWidth: '100%', height: 48 }}><option>ทั้งหมด</option><option>พญ.ศิริพร วงศ์ใหญ่</option><option>นพ.ธนา เจริญสุข</option></select>
            </label>
            <DateRange value={range} onChange={setRange} />
          </div>
        </div>

        <div className="row wrap" style={{ justifyContent: 'space-between', gap: 12 }}>
          <div className="seg" role="group" aria-label="ประเภทการตรวจ">
            {TYPE_TABS.map(([id, label]) => (
              <button key={id} type="button" className="seg-btn" aria-pressed={type === id} onClick={() => setType(id)}>{label} <span className="n">{count(id)}</span></button>
            ))}
          </div>
          <div className="row wrap" style={{ gap: 10 }}>
            <label className="row" style={{ gap: 8, fontSize: 14, color: 'var(--ink-2)' }}>สถานะ
              <select className="select" style={{ height: 42, minWidth: 200 }} value={status} onChange={(e) => setStatus(e.target.value)}>
                {STATUS_OPTS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </label>
            <button type="button" className="btn btn-primary" onClick={() => setModal({ type: 'add' })}><Icon name="plus" stroke={2.5} />เพิ่มนัด (Manual)</button>
          </div>
        </div>

        <div className="stack" style={{ gap: 18 }}>
          {visible.length === 0 && <div className="card" style={{ padding: 48, textAlign: 'center', borderStyle: 'dashed' }}><span className="muted">ไม่มีคิวตามตัวกรองที่เลือก</span></div>}
          {visible.map((r) => <QueueCard key={r.id} r={r} open={(t) => setModal({ type: t, id: r.id })} />)}
        </div>
        <div className="row muted" style={{ justifyContent: 'flex-end', gap: 24, fontSize: 14 }}><span>Rows per page: 10</span><span>1–{visible.length} of {visible.length}</span></div>
      </main>

      {modal?.type === 'confirm' && cur && (
        <ConfirmModal r={cur} onClose={() => setModal(null)} onSave={(visits) => {
          update(cur.id, { status: cur.status === 'pending' ? 'confirmed' : cur.status, by: 'nurse', byText: 'ยืนยันโดยพยาบาล 1 ธ.ค. 2569', when: whenText(visits[0].date, visits[0].time), reqIso: visits[0].date, time: visits[0].time, split: visits.length > 1 ? `แบ่งตรวจ ${visits.length} วัน` : '' });
          setModal(null); flash(`ส่งนัดและ QR ให้ ${cur.name} แล้ว`);
        }} />
      )}
      {modal?.type === 'move' && cur && (
        <MoveModal r={cur} onClose={() => setModal(null)} onSave={(d, t) => { update(cur.id, { when: whenText(d, t), reqIso: d, time: t, moved: true }); setModal(null); flash(`เลื่อนนัด ${cur.name} เป็น ${thShort(d)} แล้ว`); }} />
      )}
      {modal?.type === 'rebook' && cur && (
        <RebookModal r={cur} onClose={() => setModal(null)} onSave={(d, t, n) => { update(cur.id, { rebooked: whenText(d, t) }); setModal(null); flash(`จองนัดตรวจเพิ่ม ${n} รายการ ให้ ${cur.name} แล้ว`); }} />
      )}
      {modal?.type === 'add' && (
        <AddModal onClose={() => setModal(null)} onSave={(row) => { setRows((rs) => [row, ...rs]); setModal(null); flash(`เพิ่มนัดให้ ${row.name} แล้ว`); }} />
      )}
      {toast}
    </div>
  );
}

const toSlash = (iso) => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${Number(y) + 543}`; };

function DateRange({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const text = value.from ? `${toSlash(value.from)} – ${toSlash(value.to || value.from)}` : 'ทุกวันที่';
  return (
    <div className="row wrap" style={{ gap: 10, position: 'relative' }}>
      <span style={{ fontSize: 15, color: 'var(--ink-2)', whiteSpace: 'nowrap' }}>เลือกวันที่ :</span>
      <div className="row" style={{ height: 48, border: '1px solid var(--line-2)', borderRadius: 10, background: '#fff', padding: '0 6px 0 14px', gap: 6 }}>
        <Icon name="calendar" size={20} color="#4A5270" />
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} style={{ border: 'none', background: 'none', fontSize: 15, padding: '0 6px', cursor: 'pointer', minWidth: 0, textAlign: 'left', whiteSpace: 'nowrap' }} className="num">{text}</button>
        {value.from && <button type="button" className="icon-btn" style={{ width: 36, height: 36 }} aria-label="ล้างช่วงวันที่" onClick={() => onChange({ from: '', to: '' })}><Icon name="close" size={16} /></button>}
        <button type="button" className="icon-btn" style={{ width: 36, height: 36 }} aria-label="เปิดตัวเลือกช่วงวันที่" onClick={() => setOpen(!open)}><Icon name="down" size={16} /></button>
      </div>
      {open && (
        <div className="popover" role="dialog" aria-label="เลือกช่วงวันที่" style={{ right: 0, left: 'auto', width: 360 }}>
          <DatePicker label="ตั้งแต่วันที่" required={false} value={value.from || '2026-11-26'} onChange={(d) => onChange({ ...value, from: d })} />
          <DatePicker label="ถึงวันที่" required={false} value={value.to || value.from || '2026-12-31'} onChange={(d) => onChange({ ...value, to: d })} />
          <div className="pop-foot"><span /><button type="button" className="btn btn-navy btn-sm" onClick={() => setOpen(false)}>ตกลง</button></div>
        </div>
      )}
    </div>
  );
}

function IntakeGeneral({ r }) {
  const i = r.intake || {};
  return (
    <dl className="dl" style={{ gridTemplateColumns: 'max-content 1fr' }}>
      <dt>อาการสำคัญ</dt><dd>{i.symptom}</dd>
      <dt>เป็นมานาน</dt><dd>{i.duration}</dd>
      <dt>แผนก</dt><dd>{r.dept}</dd>
      <dt>โรคประจำตัว</dt><dd>{i.disease}</dd>
      <dt>ยาที่ใช้อยู่</dt><dd>{i.meds}</dd>
      <dt>แพ้ยา / อาหาร</dt><dd style={{ color: i.allergy && i.allergy !== 'ไม่มี' ? 'var(--bad)' : undefined, fontWeight: i.allergy && i.allergy !== 'ไม่มี' ? 600 : 400 }}>{i.allergy}</dd>
      <dt>สัญญาณชีพล่าสุด</dt><dd>{r.vitals}</dd>
    </dl>
  );
}

function IntakeCheckup({ r }) {
  const i = r.intake || {};
  const k = DA_PKGS[r.pkgCode];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: '16px 32px' }}>
      <dl className="dl">
        <dt>โรคประจำตัว</dt><dd>{i.disease}</dd>
        <dt>ยาที่ใช้อยู่</dt><dd>{i.meds}</dd>
        <dt>แพ้ยา / อาหาร</dt><dd style={{ color: i.allergy && i.allergy !== 'ไม่มี' ? 'var(--bad)' : undefined, fontWeight: i.allergy && i.allergy !== 'ไม่มี' ? 600 : 400 }}>{i.allergy}</dd>
        <dt>สูบบุหรี่</dt><dd>{i.smoke}</dd>
        <dt>ดื่มแอลกอฮอล์</dt><dd>{i.alcohol}</dd>
        <dt>ประวัติครอบครัว</dt><dd>{i.family}</dd>
        <dt>หมายเหตุ</dt><dd>{i.note}</dd>
      </dl>
      <div className="stack" style={{ gap: 8 }}>
        <strong>แพ็กเกจ {pkgLabel(r.pkgCode)} · {k.items} รายการ</strong>
        <div className="row wrap" style={{ gap: 6 }}>{examItems(r.pkgCode).map((x) => <span key={x} className="tag info">{x}</span>)}</div>
        <span className="muted" style={{ fontSize: 14 }}>สัญญาณชีพล่าสุด {r.vitals}</span>
      </div>
    </div>
  );
}

function QueueCard({ r, open }) {
  const [more, setMore] = useState(false);
  const k = r.pkgCode ? DA_PKGS[r.pkgCode] : null;
  const isNew = r.kind === 'new';
  let st = null; let sub = null; let action;
  if (r.status === 'pending') {
    action = <button type="button" className="btn btn-primary btn-pill" onClick={() => open('confirm')}><Icon name="clipboard" />จัดการคิว</button>;
  } else if (r.status === 'confirmed') {
    st = <span className="pill ok">{r.by === 'auto' ? 'ยืนยันแล้ว · อัตโนมัติ' : 'ยืนยันแล้ว'}</span>;
    sub = r.byText;
    action = <button type="button" className="btn btn-outline btn-pill" onClick={() => open('confirm')}><Icon name="clipboard" />ดู / แก้ไขคิว</button>;
  } else {
    st = r.rebooked ? <span className="pill info">จองนัดตรวจเพิ่มแล้ว</span> : <span className="pill bad">ตรวจไม่ครบ {r.doneItems}/{k.items}</span>;
    sub = r.rebooked ? `นัดเพิ่ม ${r.rebooked}` : `เหลือ ${r.remain.map((x) => x.label).join(', ')}`;
    action = <button type="button" className={`btn btn-pill ${r.rebooked ? 'btn-outline' : 'btn-primary'}`} onClick={() => open('rebook')}><Icon name="calendar" />{r.rebooked ? 'แก้ไขนัดตรวจเพิ่ม' : 'จองนัดตรวจเพิ่ม'}</button>;
  }
  return (
    <article className={`qcard ${isNew ? 'qcard-general' : 'qcard-checkup'}`}>
      <div className="qcard-main">
        <span className="avatar" aria-hidden="true" style={{ width: 64, height: 64, background: '#C9CED9' }}><Icon name="user" size={30} color="#fff" /></span>
        <div className="stack" style={{ flex: '999 1 380px', minWidth: 0, gap: 8 }}>
          <div className="row wrap" style={{ gap: '4px 8px', alignItems: 'baseline', fontSize: 16 }}>
            <h2 style={{ fontSize: 17, fontWeight: 600 }}>{r.name}</h2>
            <span>/ HN :</span><span className="muted">{r.hn || '–'}</span>
            <span className="muted">• {r.age} ปี</span>
            {!r.hn && <span className="tag bad">ต้องสร้าง HN</span>}
          </div>
          <div className="row wrap" style={{ gap: 8 }}>
            <Icon name="clock" size={17} color="#4A5270" />{cardWhen(r)}
            {r.split && <span className="tag pkg" style={{ fontWeight: 600 }}>{r.split}</span>}
            {r.moved && <span className="tag info" style={{ fontWeight: 600 }}>เลื่อนนัดแล้ว</span>}
          </div>
          <div className="row wrap" style={{ gap: 8 }}>
            {isNew ? <span className="chip chip-new">ตรวจใหม่</span> : <span className="chip chip-checkup">ตรวจสุขภาพ</span>}
            {isNew ? <span className="chip chip-dept">{r.dept}</span> : <span className="chip chip-pkg">{pkgLabel(r.pkgCode)}</span>}
            <span className="chip chip-rights">{r.rights}</span>
          </div>
        </div>
        <div className="stack" style={{ alignItems: 'flex-end', gap: 8, flex: '1 0 auto' }}>
          {st}{sub && <span className="small muted" style={{ maxWidth: 320, textAlign: 'right' }}>{sub}</span>}
          <div className="row" style={{ gap: 8 }}>
            {r.status !== 'incomplete' && <button type="button" className="btn btn-ghost btn-pill" onClick={() => open('move')}>เลื่อนนัด</button>}
            {action}
          </div>
        </div>
      </div>
      <button type="button" className="qcard-toggle" aria-expanded={more} onClick={() => setMore(!more)}>
        <span className="row" style={{ gap: 10 }}><Icon name="doc" size={20} />{isNew ? 'ข้อมูลที่คนไข้กรอกมา' : `ข้อมูลที่คนไข้กรอกมา · แบบสอบถามสุขภาพ`}</span>
        <span className="qcard-chev" style={{ transform: more ? 'rotate(180deg)' : 'none' }}><Icon name="down" size={18} /></span>
      </button>
      {more && <div className="qcard-more">{isNew ? <IntakeGeneral r={r} /> : <IntakeCheckup r={r} />}</div>}
    </article>
  );
}

function PatientStrip({ r }) {
  return (
    <div className="row wrap" style={{ gap: 16, background: 'var(--ground)', borderRadius: 14, padding: '14px 18px' }}>
      <Avatar text={r.initial} tint={r.tint} size={50} />
      <div className="stack grow" style={{ gap: 3 }}>
        <strong style={{ fontSize: 18 }}>{r.name}</strong>
        <span className="muted" style={{ fontSize: 14 }}>{r.hn ? `HN ${r.hn}` : 'ยังไม่มี HN'} · {r.sex} {r.age} ปี · {r.rights}</span>
        <span className="muted" style={{ fontSize: 14 }}>{pkgLabel(r.pkgCode)} · นัดปัจจุบัน {r.when}</span>
      </div>
      {!r.hn && <span className="tag warn" style={{ maxWidth: 200, lineHeight: 1.4 }}>ระบบจะสร้าง HN ใหม่ให้อัตโนมัติเมื่อบันทึก</span>}
    </div>
  );
}

function ConfirmModal({ r, onClose, onSave }) {
  const k = r.pkgCode ? DA_PKGS[r.pkgCode] : null;
  const exam = examItems(r.pkgCode);
  const [visits, setVisits] = useState([{ date: r.reqIso || '2026-12-08', time: '07:30' }]);
  const [assign, setAssign] = useState(Object.fromEntries(exam.map((x) => [x, 0])));
  const unassigned = exam.filter((x) => assign[x] == null || assign[x] < 0);
  const countOf = (i) => exam.filter((x) => assign[x] === i).length;
  const emptyVisit = visits.some((_, i) => countOf(i) === 0);
  const setVisit = (i, patch) => setVisits((vs) => vs.map((v, j) => (j === i ? { ...v, ...patch } : v)));
  const removeVisit = (i) => {
    setVisits((vs) => vs.filter((_, j) => j !== i));
    setAssign((a) => Object.fromEntries(exam.map((x) => [x, a[x] === i ? 0 : a[x] > i ? a[x] - 1 : a[x]])));
  };
  return (
    <Modal title={k ? 'ยืนยันนัดตรวจสุขภาพ' : 'ยืนยันนัดตรวจ'} onClose={onClose}
      footer={<>
        <span className="muted" style={{ fontSize: 14 }}>ระบบส่งนัด + QR + สิ่งที่ต้องเตรียม และคำแนะนำประจำแพ็กเกจทันที</span>
        <div className="row" style={{ gap: 10 }}>
          <button type="button" className="btn btn-danger" onClick={onClose}>ยกเลิก</button>
          <button type="button" className="btn btn-primary" disabled={emptyVisit || unassigned.length === exam.length} onClick={() => onSave(visits)}>บันทึกและส่งนัด</button>
        </div>
      </>}>
      <PatientStrip r={r} />
      <label className="field">โรงพยาบาล / หน่วยบริการ
        <select className="select"><option>โรงพยาบาลทั่วไปขนาดใหญ่กล้วยน้ำไท</option><option>โรงพยาบาลกล้วยน้ำไท 2 (สาขาพระราม 4)</option></select>
      </label>
      <div className="stack" style={{ gap: 12 }}>
        <div className="row wrap" style={{ justifyContent: 'space-between', gap: 8 }}>
          <h3 style={{ fontSize: 16 }}>รายการตรวจและวันนัด</h3>
          <span className="muted" role="status" style={{ fontSize: 14 }}>{visits.length > 1 ? `แบ่งตรวจ ${visits.length} วัน · ` : ''}{exam.length - unassigned.length}/{exam.length} รายการ</span>
        </div>
        {visits.map((v, i) => (
          <div key={i} className="card stack" style={{ padding: '14px 16px', gap: 12 }}>
            <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
              <strong>นัดครั้งที่ {i + 1} · {countOf(i)} รายการ</strong>
              {i > 0 && <button type="button" className="btn btn-danger btn-sm" onClick={() => removeVisit(i)}>ลบวันนัดนี้</button>}
            </div>
            <DateTimeFields date={v.date} time={v.time} onDate={(d) => setVisit(i, { date: d })} onTime={(t) => setVisit(i, { time: t })} />
            <div role="group" aria-label={`รายการตรวจในนัดครั้งที่ ${i + 1}`} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 6 }}>
              {exam.map((x) => {
                const a = assign[x] ?? -1; const on = a === i;
                return (
                  <label key={x} className="check" style={{ background: on ? 'var(--primary-soft)' : '#F7F9FD' }}>
                    <input type="checkbox" checked={on} onChange={() => setAssign({ ...assign, [x]: on ? -1 : i })} />
                    <span className="grow" style={{ lineHeight: 1.35 }}>{x}</span>
                    {a > -1 && a !== i && <span className="small muted">ครั้งที่ {a + 1}</span>}
                  </label>
                );
              })}
            </div>
          </div>
        ))}
        {unassigned.length > 0 && <p className="tag warn" role="status" style={{ display: 'block', fontWeight: 400, padding: '8px 12px', borderRadius: 10, whiteSpace: 'normal' }}>ยังไม่ได้นัด: {unassigned.join(', ')}</p>}
        {visits.length < 3 && exam.length > 1 && (
          <button type="button" className="btn btn-dashed" style={{ alignSelf: 'flex-start' }} onClick={() => setVisits([...visits, { date: addDays(visits[visits.length - 1].date, 7), time: '07:30' }])}>+ แบ่งตรวจอีกวัน</button>
        )}
      </div>
      <PrepAdvice prep={k ? k.prep : NEW_VISIT.prep} advice={k ? k.advice : NEW_VISIT.advice} pkgCode={r.pkgCode} noBlood={k && !k.blood} />
      <label className="field">หมายเหตุเพิ่มเติมถึงผู้รับบริการ (ถ้ามี)
        <textarea className="textarea" rows={2} placeholder="พิมพ์ข้อความเพิ่มเติม เช่น ให้มาพบพยาบาลที่จุดลงทะเบียนก่อน" />
      </label>
    </Modal>
  );
}

function MoveModal({ r, onClose, onSave }) {
  const [d, setD] = useState(r.reqIso || '2026-12-08');
  const [t, setT] = useState('07:30');
  return (
    <Modal title="เลื่อนนัด (Manual)" onClose={onClose}
      footer={<>
        <span className="muted" style={{ fontSize: 14 }}>ระบบแจ้งวันเวลาใหม่ให้ผู้รับบริการ และใช้ QR เดิมได้</span>
        <div className="row" style={{ gap: 10 }}>
          <button type="button" className="btn btn-danger" onClick={onClose}>ยกเลิก</button>
          <button type="button" className="btn btn-primary" onClick={() => onSave(d, t)}>บันทึกการเลื่อนนัด</button>
        </div>
      </>}>
      <PatientStrip r={r} />
      <DateTimeFields date={d} time={t} onDate={setD} onTime={setT} dateLabel="วันที่ใหม่" />
      <label className="field">เหตุผลที่เลื่อน
        <select className="select"><option>ผู้รับบริการขอเลื่อน</option><option>หน่วยบริการเต็ม / ปรับตารางแพทย์</option><option>อื่นๆ (ระบุในหมายเหตุ)</option></select>
      </label>
      <label className="field">หมายเหตุ<textarea className="textarea" rows={2} placeholder="ระบุรายละเอียดเพิ่มเติม" /></label>
    </Modal>
  );
}

function RebookModal({ r, onClose, onSave }) {
  const k = DA_PKGS[r.pkgCode];
  const [d, setD] = useState('2026-12-10');
  const [t, setT] = useState('07:30');
  const [pick, setPick] = useState(Object.fromEntries(r.remain.map((x) => [x.label, true])));
  const n = r.remain.filter((x) => pick[x.label]).length;
  return (
    <Modal title="จองนัดตรวจเพิ่ม · รายการที่ยังไม่ได้ตรวจ" onClose={onClose}
      footer={<>
        <span className="muted" style={{ fontSize: 14 }}>ผู้รับบริการได้รับ QR ใหม่สำหรับรายการที่เลือกเท่านั้น</span>
        <div className="row" style={{ gap: 10 }}>
          <button type="button" className="btn btn-danger" onClick={onClose}>ยกเลิก</button>
          <button type="button" className="btn btn-primary" disabled={!n} onClick={() => onSave(d, t, n)}>จองนัดตรวจเพิ่ม ({n} รายการ)</button>
        </div>
      </>}>
      <PatientStrip r={r} />
      <div className="card stack" style={{ padding: '14px 16px', gap: 10 }}>
        <div className="row wrap" style={{ justifyContent: 'space-between', gap: 8 }}>
          <h3 style={{ fontSize: 16 }}>ผลการตรวจครั้งก่อน · {r.examDate}</h3>
          <span className="muted" style={{ fontSize: 14 }}>ตรวจแล้ว {r.doneItems} จาก {k.items} รายการ</span>
        </div>
        <div className="progress" style={{ height: 8 }}><span style={{ width: `${Math.round((r.doneItems / k.items) * 100)}%` }} /></div>
        <span className="muted" style={{ fontSize: 14 }}>เหตุผล: {r.reason}</span>
        <h4 style={{ fontSize: 15, marginTop: 4 }}>เลือกรายการที่จะมาตรวจครั้งหน้า</h4>
        {r.remain.map((x) => (
          <label key={x.label} className="check" style={{ background: 'var(--warn-soft)' }}>
            <input type="checkbox" checked={!!pick[x.label]} onChange={() => setPick({ ...pick, [x.label]: !pick[x.label] })} />
            <span className="grow" style={{ fontWeight: 600 }}>{x.label}</span><span className="muted">{x.place}</span>
          </label>
        ))}
      </div>
      <DateTimeFields date={d} time={t} onDate={setD} onTime={setT} dateLabel="วันที่นัดตรวจเพิ่ม" />
      <div style={{ background: 'var(--ground)', borderRadius: 14, padding: '14px 16px' }}>
        <h3 style={{ fontSize: 15, marginBottom: 6 }}>สิ่งที่ต้องเตรียมสำหรับรายการที่เหลือ</h3>
        <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>{r.remainPrep.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
    </Modal>
  );
}

function AddModal({ onClose, onSave }) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('45');
  const [d, setD] = useState('2026-12-08');
  const [t, setT] = useState('07:30');
  const a = parseInt(age, 10) || 0;
  const code = pkgForAge(a);
  const save = () => {
    const parts = name.trim().split(/\s+/);
    onSave({ id: `n${Date.now()}`, kind: 'checkup', status: 'confirmed', by: 'nurse', byText: 'เพิ่มโดยพยาบาล 1 ธ.ค. 2569', name: name.trim(), initial: (parts[0] || '').charAt(0) + (parts[1] || '').charAt(0),
      tint: 'blue', hn: '', sex: '', age: a, when: whenText(d, t), reqIso: d, pkgCode: code, rights: 'ตรวจสอบสิทธิที่จุดลงทะเบียน', vitals: 'ยังไม่มีข้อมูลสัญญาณชีพ' });
  };
  return (
    <Modal title="เพิ่มนัด (Manual)" onClose={onClose}
      footer={<>
        <span className="muted" style={{ fontSize: 14 }}>นัดที่พยาบาลเพิ่มเองจะยืนยันทันที</span>
        <div className="row" style={{ gap: 10 }}>
          <button type="button" className="btn btn-danger" onClick={onClose}>ยกเลิก</button>
          <button type="button" className="btn btn-primary" disabled={!name.trim()} onClick={save}>เพิ่มนัด</button>
        </div>
      </>}>
      <label className="field">ค้นหาผู้รับบริการ (HN / เลขบัตรประชาชน)<input className="input" type="search" placeholder="เช่น 100458" /></label>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 14 }}>
        <label className="field">ชื่อ-นามสกุล<input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อ นามสกุล" /></label>
        <label className="field">อายุ (ปี)<input className="input" type="number" min="18" max="110" value={age} onChange={(e) => setAge(e.target.value)} /></label>
      </div>
      <div className="card row" style={{ gap: 12, padding: '12px 14px' }}>
        <span className="muted" style={{ fontSize: 14 }}>แพ็กเกจตามอายุ</span>
        <strong style={{ color: 'var(--pkg)' }}>{a ? `${pkgLabel(code)} · ${DA_PKGS[code].items} รายการ` : 'กรอกอายุเพื่อเลือกแพ็กเกจ'}</strong>
      </div>
      <DateTimeFields date={d} time={t} onDate={setD} onTime={setT} />
    </Modal>
  );
}
