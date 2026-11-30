import { useMemo, useState } from 'react';
import Icon, { BrandMark } from '../components/Icons.jsx';
import { Avatar, DateTimeFields, Modal, PrepAdvice, Switch, useToast } from '../components/ui.jsx';
import { DA_PKGS } from '../data/packages.js';
import { QUEUE, NEW_VISIT, examItems, pkgForAge, pkgLabel } from '../data/mock.js';
import { addDays, thShort, whenText } from '../data/date.js';

const TABS = [['all', 'ทั้งหมด'], ['pending', 'รอยืนยัน'], ['confirmed', 'ยืนยันแล้ว'], ['incomplete', 'ตรวจไม่ครบ · ต้องจองเพิ่ม']];

export default function NurseQueue() {
  const [rows, setRows] = useState(QUEUE);
  const [tab, setTab] = useState('all');
  const [sel, setSel] = useState({});
  const [auto, setAuto] = useState(true);
  const [modal, setModal] = useState(null); // { type, id }
  const [toast, flash] = useToast();

  const counts = useMemo(() => rows.reduce((a, r) => ({ ...a, [r.status]: (a[r.status] || 0) + 1 }), { all: rows.length }), [rows]);
  const visible = rows.filter((r) => tab === 'all' || r.status === tab);
  const pendVis = visible.filter((r) => r.status === 'pending');
  const selIds = pendVis.filter((r) => sel[r.id]).map((r) => r.id);
  const urgent = rows.filter((r) => r.status === 'pending' && r.left < 24).length;
  const update = (id, patch) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const cur = rows.find((r) => r.id === modal?.id);

  const approveSelected = () => {
    setRows((rs) => rs.map((r) => (selIds.includes(r.id) ? { ...r, status: 'confirmed', by: 'nurse', byText: 'ยืนยันโดยพยาบาล 1 ธ.ค. 2569 (อนุมัติแบบกลุ่ม)' } : r)));
    setSel({});
    flash(`อนุมัติ ${selIds.length} ราย และส่ง QR พร้อมคำแนะนำแล้ว`);
  };

  return (
    <div>
      <header className="app-head">
        <div className="app-head-in">
          <span className="brand"><BrandMark />Doctor Assist</span>
          <nav className="app-nav" aria-label="เมนูหลัก">
            <a href="#nav">ตารางนัดหมาย</a>
            <a href="#nav" aria-current="page">จัดการคิว</a>
            <a href="#nav">รายชื่อผู้ป่วย</a>
            <a href="#nav">แดชบอร์ด</a>
            <a href="#nav">ตั้งค่า</a>
          </nav>
          <div className="row" style={{ gap: 10 }}>
            <Avatar text="พค" size={40} />
            <div className="stack" style={{ lineHeight: 1.3 }}><strong style={{ fontSize: 14 }}>[ชื่อผู้ใช้]</strong><span className="small muted">พยาบาลคัดกรอง</span></div>
          </div>
        </div>
      </header>

      <main className="page">
        <div className="row wrap" style={{ justifyContent: 'space-between', alignItems: 'flex-end', gap: 16 }}>
          <div className="stack" style={{ gap: 6 }}>
            <h1 className="page-title">จัดการคิว</h1>
            <p className="muted">ข้อมูล ณ 1 ธ.ค. 2569 14:00 น. · นัด 26/11/2569 – 31/12/2569</p>
          </div>
          <div className="row wrap" style={{ gap: 12, alignItems: 'flex-end' }}>
            <label className="field" style={{ fontWeight: 400, fontSize: 13, color: 'var(--ink-2)' }}>กรองตามแพทย์
              <select className="select" style={{ minWidth: 190, height: 44 }}><option>ทั้งหมด</option><option>พญ.ศิริพร วงศ์ใหญ่</option><option>นพ.ธนา เจริญสุข</option></select>
            </label>
            <button type="button" className="btn btn-primary" onClick={() => setModal({ type: 'add' })}><Icon name="plus" stroke={2.5} />เพิ่มนัด (Manual)</button>
          </div>
        </div>

        <section className="card row wrap" aria-label="อนุมัติอัตโนมัติ" style={{ gap: '14px 20px', padding: '14px 18px' }}>
          <Switch on={auto} onChange={setAuto} label="อนุมัติอัตโนมัติ" />
          <div className="stack" style={{ flex: '1 1 420px', gap: 2 }}>
            <strong style={{ fontSize: 16 }}>อนุมัติอัตโนมัติภายใน 72 ชั่วโมง · {auto ? 'เปิดอยู่' : 'ปิดอยู่'}</strong>
            <span className="muted" style={{ fontSize: 14 }}>นัดที่พยาบาลยังไม่ยืนยันภายใน 72 ชม. หลังผู้รับบริการจอง ระบบจะอนุมัติให้ พร้อมส่ง QR และคำแนะนำประจำแพ็กเกจ</span>
          </div>
          <span className="pill warn" style={{ fontSize: 14, padding: '6px 12px' }}>ใกล้ครบกำหนด (ไม่ถึง 24 ชม.) {urgent} ราย</span>
        </section>

        <div className="seg" role="group" aria-label="สถานะนัด">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" className="seg-btn" aria-pressed={tab === id} onClick={() => setTab(id)}>{label} <span className="n">{counts[id] || 0}</span></button>
          ))}
        </div>

        {pendVis.length > 0 && (
          <div className="row wrap" style={{ gap: 12, background: 'var(--primary-soft)', borderRadius: 12, padding: '8px 14px' }}>
            <label className="check" style={{ padding: 0 }}>
              <input type="checkbox" checked={selIds.length === pendVis.length}
                onChange={() => { const all = selIds.length !== pendVis.length; setSel({ ...sel, ...Object.fromEntries(pendVis.map((r) => [r.id, all])) }); }} />
              เลือกทั้งหมดที่รอยืนยัน ({pendVis.length})
            </label>
            <span className="grow" style={{ fontSize: 14, color: 'var(--primary-ink)' }}>เลือกแล้ว {selIds.length} ราย · อนุมัติพร้อมคำแนะนำประจำแพ็กเกจของแต่ละคน</span>
            <button type="button" className="btn btn-primary" disabled={!selIds.length} onClick={approveSelected}>อนุมัติที่เลือก ({selIds.length})</button>
          </div>
        )}

        <div className="stack" style={{ gap: 12 }}>
          {visible.map((r) => <QueueRow key={r.id} r={r} auto={auto} sel={!!sel[r.id]} onSel={() => setSel({ ...sel, [r.id]: !sel[r.id] })} open={(type) => setModal({ type, id: r.id })} />)}
        </div>
        <div className="row muted" style={{ justifyContent: 'flex-end', gap: 24, fontSize: 14 }}><span>แสดงต่อหน้า 10</span><span>1–{visible.length} จาก {visible.length}</span></div>
      </main>

      {modal?.type === 'confirm' && cur && (
        <ConfirmModal r={cur} onClose={() => setModal(null)} onSave={(visits) => {
          update(cur.id, { status: cur.status === 'pending' ? 'confirmed' : cur.status, by: 'nurse', byText: 'ยืนยันโดยพยาบาล 1 ธ.ค. 2569', when: whenText(visits[0].date, visits[0].time), reqIso: visits[0].date, split: visits.length > 1 ? `แบ่งตรวจ ${visits.length} วัน` : '' });
          setModal(null); flash(`ส่งนัดและ QR ให้ ${cur.name} แล้ว`);
        }} />
      )}
      {modal?.type === 'move' && cur && (
        <MoveModal r={cur} onClose={() => setModal(null)} onSave={(d, t) => { update(cur.id, { when: whenText(d, t), reqIso: d, moved: true }); setModal(null); flash(`เลื่อนนัด ${cur.name} เป็น ${thShort(d)} แล้ว`); }} />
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

function QueueRow({ r, auto, sel, onSel, open }) {
  const k = r.pkgCode ? DA_PKGS[r.pkgCode] : null;
  const isNew = r.kind === 'new';
  let st; let sub; let action;
  if (r.status === 'pending') {
    st = <span className="pill warn">รอพยาบาลยืนยัน</span>;
    sub = <span className="small" style={{ color: auto && r.left < 24 ? 'var(--bad)' : 'var(--ink-2)' }}>{auto ? `อนุมัติอัตโนมัติในอีก ${r.left} ชม.` : 'อนุมัติอัตโนมัติปิดอยู่'}</span>;
    action = <button type="button" className="btn btn-primary" onClick={() => open('confirm')}>จัดการคิว</button>;
  } else if (r.status === 'confirmed') {
    st = <span className="pill ok">{r.by === 'auto' ? 'ยืนยันแล้ว · อัตโนมัติ' : 'ยืนยันแล้ว'}</span>;
    sub = <span className="small muted">{r.byText}</span>;
    action = <button type="button" className="btn btn-outline" onClick={() => open('confirm')}>ดู / แก้ไข</button>;
  } else {
    st = r.rebooked ? <span className="pill info">จองนัดตรวจเพิ่มแล้ว</span> : <span className="pill bad">ตรวจไม่ครบ {r.doneItems}/{k.items}</span>;
    sub = <span className="small muted">{r.rebooked ? `นัดเพิ่ม ${r.rebooked}` : `เหลือ ${k.items - r.doneItems} รายการ · ยังไม่มีนัดครั้งถัดไป`}</span>;
    action = <button type="button" className={`btn ${r.rebooked ? 'btn-outline' : 'btn-primary'}`} onClick={() => open('rebook')}>{r.rebooked ? 'แก้ไขนัดตรวจเพิ่ม' : 'จองนัดตรวจเพิ่ม'}</button>;
  }
  return (
    <article className="qrow">
      <div className="qrow-main">
        <div style={{ width: 24, display: 'flex', justifyContent: 'center' }}>
          {r.status === 'pending' && <label style={{ display: 'flex', padding: 10, margin: -10, cursor: 'pointer' }}><span className="sr">เลือก {r.name}</span><input type="checkbox" checked={sel} onChange={onSel} style={{ width: 20, height: 20, accentColor: 'var(--primary)' }} /></label>}
        </div>
        <Avatar text={r.initial} tint={r.tint} size={52} />
        <div className="stack" style={{ flex: '999 1 380px', minWidth: 0, gap: 7 }}>
          <div className="row wrap" style={{ gap: '6px 12px', alignItems: 'baseline' }}>
            <h2 style={{ fontSize: 19 }}>{r.name}</h2>
            <span className="muted" style={{ fontSize: 14 }}>{r.hn ? `HN ${r.hn}` : 'ยังไม่มี HN'} · {r.sex} {r.age} ปี</span>
            {!r.hn && <span className="tag bad">ต้องสร้าง HN</span>}
          </div>
          <div className="row wrap" style={{ gap: 8 }}>
            <Icon name="clock" size={16} color="#4A5270" />{r.when}
            {r.split && <span className="tag pkg" style={{ fontWeight: 600 }}>{r.split}</span>}
            {r.moved && <span className="tag info" style={{ fontWeight: 600 }}>เลื่อนนัดแล้ว</span>}
          </div>
          <div className="row wrap" style={{ gap: 8 }}>
            <span className={`tag ${isNew ? 'warn' : 'ok'}`}>{isNew ? 'ตรวจใหม่' : 'ตรวจสุขภาพ'}</span>
            <span className="tag pkg">{k ? pkgLabel(r.pkgCode) : 'อายุรกรรม · ไอเรื้อรัง 2 สัปดาห์'}</span>
            <span className="tag info">{r.rights}</span>
          </div>
        </div>
        <div className="stack" style={{ alignItems: 'flex-end', gap: 8, flex: '1 0 auto' }}>
          {st}{sub}
          <div className="row" style={{ gap: 8 }}>
            {r.status !== 'incomplete' && <button type="button" className="btn btn-ghost" onClick={() => open('move')}>เลื่อนนัด</button>}
            {action}
          </div>
        </div>
      </div>
      <div className="qrow-foot">
        <span className="row" style={{ gap: 6, color: 'var(--ink)' }}><Icon name="clipboard" size={16} color="#4A5270" />{k ? `${k.items} รายการตรวจ` : 'นัดพบแพทย์ 15 นาที'}</span>
        <span>{r.vitals}</span>
        {r.status === 'incomplete' && <strong style={{ color: 'var(--warn)' }}>เหลือ: {r.remain.map((x) => x.label).join(', ')}</strong>}
      </div>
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
