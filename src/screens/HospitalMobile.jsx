import { useState } from 'react';
import Icon from '../components/Icons.jsx';
import { Avatar, RebookPanel, ResultForm, useToast } from '../components/ui.jsx';
import { SKIP_REASONS, sexCode, statusOf } from './Hospital.jsx';
import CalendarSettings from './CalendarSettings.jsx';
import NurseQueue from './NurseQueue.jsx';
import { DA_PKGS } from '../data/packages.js';
import { daResRows } from '../data/results.js';
import { CHECKUP_TODAY, GENERAL_APPTS, GENERAL_STATUS, ROLES, STAFF_UNITS, STAFF_USER, TODAY_LIST } from '../data/mock.js';
import { resKeysOf, roleItems } from '../data/station.js';
import { thLong, thShort } from '../data/date.js';

/* ---------- chrome ---------- */
function SHead({ unit, onSwitchUnit }) {
  return (
    <div className="m-head staff" style={{ justifyContent: 'space-between' }}>
      <span className="row" style={{ gap: 8, fontWeight: 700, fontSize: 17 }}><span className="brand-mark" style={{ width: 32, height: 32 }}><Icon name="case" size={18} color="#fff" /></span>Dr.Assist</span>
      {unit ? (
        <button type="button" className="row s-user" onClick={onSwitchUnit} aria-label="เปลี่ยนหน่วยบริการ / Role">
          <span className="stack" style={{ lineHeight: 1.25, textAlign: 'right' }}><strong style={{ fontSize: 13 }}>{STAFF_USER.short}</strong><span style={{ fontSize: 12, color: '#C5CDF0' }}>{ROLES[unit.role].label}</span></span>
          <span className="avatar" style={{ width: 36, height: 36, background: 'var(--navy-2)', fontSize: 13 }}>{STAFF_USER.initial}</span>
        </button>
      ) : null}
    </div>
  );
}
const Back = ({ onClick, label = 'กลับรายชื่อ' }) => <button type="button" className="back-link" onClick={onClick}><Icon name="left" size={22} />{label}</button>;
function PCard({ p }) {
  return (
    <div className="m-card row" style={{ gap: 12, padding: 14 }}>
      <Avatar text={p.initial} size={44} />
      <span className="stack" style={{ gap: 2, minWidth: 0 }}>
        <strong style={{ fontSize: 16 }}>{p.name}</strong>
        <span className="small muted">HN {p.hn} · {p.sex} {p.age} ปี · {p.appt}</span>
        <span><span className="tag pkg">{p.pkg} · {DA_PKGS[p.pkg].range}</span></span>
      </span>
    </div>
  );
}

/* ---------- เลือกหน่วยบริการ (มือถือ) ---------- */
export function MobileUnitSelect({ onEnter }) {
  return (
    <>
      <SHead />
      <div className="m-body">
        <div className="stack" style={{ gap: 2 }}><span className="muted">ยินดีต้อนรับ !</span><strong style={{ fontSize: 18 }}>{STAFF_USER.name}</strong></div>
        <h1 style={{ fontSize: 20 }}>เลือกหน่วยบริการ</h1>
        {STAFF_UNITS.main.map((u) => (
          <button key={u.id} type="button" className="unit-item" style={{ padding: 14, gap: 12, flexWrap: 'wrap' }} onClick={() => onEnter(u)}>
            <span className="unit-ic" style={{ width: 40, height: 40 }}><Icon name="building" size={20} color="#fff" /></span>
            <span className="stack grow" style={{ gap: 2, textAlign: 'left', flex: '1 1 150px' }}><strong style={{ fontSize: 15, fontWeight: 500 }}>{u.name}</strong><span className="muted small num">{u.code}</span></span>
            <span className="unit-role" style={{ fontSize: 13, padding: '2px 12px' }}>{ROLES[u.role].label}</span>
          </button>
        ))}
      </div>
    </>
  );
}

/* ---------- จุดตรวจ (มือถือ มีกล้อง) ---------- */
const TABS = [['wait', 'รอเข้าตรวจ'], ['in', 'รอบันทึกผล'], ['done', 'บันทึกแล้ว']];
const tabOf = (rec) => (!rec ? 'wait' : rec.status === 'in' ? 'in' : 'done');

export function HospitalMobile({ unit, store, onSwitchUnit }) {
  const R = ROLES[unit.role];
  const { station, recs, setRecs } = store; // station = Role
  const [view, setView] = useState('list'); // list | scan | select | record | rebook | view
  const [id, setId] = useState(null);
  const [tab, setTab] = useState('wait');
  const [q, setQ] = useState('');
  const [chosen, setChosen] = useState([]);
  const [vals, setVals] = useState({});
  const [missing, setMissing] = useState([]);
  const [rb, setRb] = useState({ sel: {}, date: '2026-12-22', time: '07:30' });
  const [kind, setKind] = useState('checkup'); // นัดตรวจใหม่ ปิดไว้ก่อน
  const [page, setPage] = useState('schedule'); // schedule | queue
  const [menu, setMenu] = useState(false);
  const [toast, flash] = useToast();
  const map = recs[station] || {};
  const itemsOf = (p) => roleItems(station, p.pkg);
  const need = TODAY_LIST.filter((p) => itemsOf(p).length);
  const put = (pid, rec) => setRecs((r) => ({ ...r, [station]: { ...(r[station] || {}), [pid]: { ...((r[station] || {})[pid] || {}), ...rec } } }));
  const p = TODAY_LIST.find((x) => x.id === id);
  const go = (v) => setView(v);

  const open = (x) => {
    const items = itemsOf(x); const rec = map[x.id];
    if (!items.length) { flash(`${x.name} ไม่มีรายการตรวจของ ${R.label}`); go('list'); return; }
    setId(x.id);
    if (!rec) { setChosen(items.map((i) => i.key)); go('select'); }
    else if (rec.status === 'in') { setVals(rec.vals || {}); go('record'); }
    else go('view');
  };

  /* ----- scan ----- */
  if (view === 'scan') {
    return (
      <>
        <div className="m-head staff" style={{ justifyContent: 'space-between' }}>
          <button type="button" className="row s-user" onClick={() => go('list')}><Icon name="left" size={22} color="#fff" />ปิด</button>
          <strong>สแกน QR ผู้รับบริการ</strong><span style={{ width: 48 }} />
        </div>
        <div className="m-cam" aria-hidden="true"><span className="scan-frame" /><span className="scan-line" /><span className="scan-hint">วาง QR นัดตรวจในกรอบ</span></div>
        <div className="m-foot stack" style={{ gap: 8 }}>
          <span className="small muted">จำลองการสแกน — เลือก QR ของ:</span>
          <div className="row wrap" style={{ gap: 6 }}>
            {TODAY_LIST.slice(0, 6).map((x) => <button key={x.id} type="button" className="btn btn-outline btn-sm" onClick={() => open(x)}><Icon name="qr" size={14} />{x.name.split(' ')[0]}</button>)}
          </div>
        </div>
        {toast}
      </>
    );
  }

  /* ----- select items before entering the room ----- */
  if (view === 'select' && p) {
    const items = itemsOf(p); const skipped = items.filter((i) => !chosen.includes(i.key));
    const tog = (k) => setChosen((c) => (c.includes(k) ? c.filter((x) => x !== k) : [...c, k]));
    return (
      <>
        <SHead unit={unit} onSwitchUnit={onSwitchUnit} />
        <div className="m-body">
          <Back onClick={() => go('list')} />
          <PCard p={p} />
          <div className="stack" style={{ gap: 2 }}><h2 style={{ fontSize: 18 }}>เลือกตรวจ</h2><span className="small muted">ผลตรวจกรอกภายหลังเมื่อผลออก</span></div>
          <div className="stack" style={{ gap: 6 }}>
            {items.map((i) => (
              <label key={i.key} className="check" style={{ border: '1px solid var(--line)', background: chosen.includes(i.key) ? 'var(--primary-soft)' : '#fff' }}>
                <input type="checkbox" checked={chosen.includes(i.key)} onChange={() => tog(i.key)} />{i.label}
              </label>
            ))}
          </div>
          {skipped.length > 0 && (
            <div className="note-warn stack" style={{ gap: 8 }}>
              <strong style={{ color: 'var(--warn)' }}>ไม่ตรวจวันนี้ {skipped.length} รายการ</strong>
              <label className="field" style={{ color: 'var(--ink)' }}>เหตุผล<select className="select">{SKIP_REASONS.map((r) => <option key={r}>{r}</option>)}</select></label>
            </div>
          )}
        </div>
        <div className="m-foot"><button type="button" className="btn btn-primary btn-block" disabled={!chosen.length}
          onClick={() => { put(p.id, { status: 'in', chosen, at: '09:12', vals: {} }); go('list'); setTab('in'); flash(`${p.name} เข้าตรวจ ${chosen.length} รายการแล้ว`); }}>
          <Icon name="check" stroke={2.5} />ยืนยันเข้าตรวจ {chosen.length} รายการ</button></div>
        {toast}
      </>
    );
  }

  /* ----- record results ----- */
  if (view === 'record' && p) {
    const items = itemsOf(p); const rec = map[p.id]; const keys = resKeysOf(items, rec.chosen);
    const res = daResRows(keys, vals, sexCode(p), (k, v) => setVals((o) => ({ ...o, [k]: v })));
    const skipped = items.filter((i) => !rec.chosen.includes(i.key));
    const part = (res.filled > 0 && res.filled < res.total) || skipped.length > 0;
    return (
      <>
        <SHead unit={unit} onSwitchUnit={onSwitchUnit} />
        <div className="m-body">
          <Back onClick={() => go('list')} />
          <PCard p={p} />
          <div className="row" style={{ justifyContent: 'space-between' }}><h2 style={{ fontSize: 18 }}>บันทึกผลตรวจ</h2><span className="small muted">{res.filled}/{res.total} ค่า</span></div>
          <div className="progress"><span style={{ width: `${Math.round((res.filled / (res.total || 1)) * 100)}%` }} /></div>
          {skipped.length > 0 && <div className="note-warn small">ไม่ได้ตรวจวันนี้: {skipped.map((i) => i.label).join(', ')}</div>}
          <ResultForm res={res} compact />
        </div>
        <div className="m-foot"><button type="button" className={`btn btn-block ${part ? 'btn-warn' : 'btn-primary'}`} disabled={res.filled === 0}
          onClick={() => {
            const miss = [...skipped.map((i) => i.label), ...res.missing];
            put(p.id, { status: miss.length ? 'partial' : 'saved', vals });
            if (miss.length) { setMissing(miss); setRb({ sel: {}, date: '2026-12-22', time: '07:30' }); go('rebook'); }
            else { go('list'); setTab('done'); flash(`บันทึกผลของ ${p.name} แล้ว`); }
          }}><Icon name="check" stroke={2.5} />{res.filled === 0 ? 'กรอกผลอย่างน้อย 1 ค่า' : part ? 'บันทึก · ตรวจไม่ครบ' : 'บันทึกผล'}</button></div>
        {toast}
      </>
    );
  }

  /* ----- rebook ----- */
  if (view === 'rebook' && p) {
    return (
      <>
        <SHead unit={unit} onSwitchUnit={onSwitchUnit} />
        <div className="m-body">
          <PCard p={p} />
          <div className="stack" style={{ gap: 2 }}><h2 style={{ fontSize: 18 }}>นัดมาตรวจเพิ่ม</h2><span className="small muted">วันนี้ตรวจไม่ครบ เลือกรายการและวันที่มาตรวจครั้งถัดไป</span></div>
          <RebookPanel missing={missing} sel={rb.sel} setSel={(sel) => setRb({ ...rb, sel })} date={rb.date} time={rb.time} setDate={(date) => setRb({ ...rb, date })} setTime={(time) => setRb({ ...rb, time })} />
        </div>
        <div className="m-foot stack" style={{ gap: 8 }}>
          <button type="button" className="btn btn-primary btn-block" disabled={!missing.some((m) => rb.sel[m] !== false)} onClick={() => { put(p.id, { status: 'booked', booked: thShort(rb.date) }); go('list'); setTab('done'); flash(`นัดมาตรวจเพิ่ม ${thShort(rb.date)} ${rb.time} น. แล้ว`); }}>บันทึกนัดตรวจเพิ่ม</button>
          <button type="button" className="btn btn-ghost btn-block" onClick={() => { go('list'); setTab('done'); flash('ส่งให้พยาบาลนัดตรวจเพิ่มภายหลัง'); }}>ให้พยาบาลนัดภายหลัง</button>
        </div>
        {toast}
      </>
    );
  }

  /* ----- view only ----- */
  if (view === 'view' && p) {
    const items = itemsOf(p); const rec = map[p.id]; const s = statusOf(rec, items);
    const res = daResRows(resKeysOf(items, rec.chosen), rec.vals || {}, sexCode(p), () => {});
    return (
      <>
        <SHead unit={unit} onSwitchUnit={onSwitchUnit} />
        <div className="m-body">
          <Back onClick={() => go('list')} />
          <PCard p={p} />
          <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}><h2 style={{ fontSize: 18 }}>รายการตรวจ</h2><span className={`pill ${s.c}`}>{s.t}</span></div>
          <div className="m-card stack" style={{ gap: 8, padding: 14 }}>
            {items.map((i) => <span key={i.key} className="row" style={{ gap: 8 }}><Icon name={rec.chosen.includes(i.key) ? 'checkCircle' : 'calX'} color={rec.chosen.includes(i.key) ? 'var(--ok)' : 'var(--bad)'} />{i.label}</span>)}
            <span className="small muted">เข้าตรวจ {rec.at} น.</span>
          </div>
          <div className="m-card stack" style={{ gap: 0, padding: '4px 14px' }}>
            {res.rows.map((r) => (
              <div key={r.key} className="row" style={{ justifyContent: 'space-between', gap: 8, padding: '10px 0', borderBottom: '1px solid #EEF1F7' }}>
                <span className="stack" style={{ gap: 0 }}><span>{r.label}</span><span className="small muted">{r.ref}</span></span>
                <span className="stack" style={{ alignItems: 'flex-end', gap: 2 }}><strong className="num">{r.isChk ? (r.on ? 'ตรวจแล้ว' : '–') : r.val || '–'} <span className="small muted">{r.val && r.unit}</span></strong><span className="pill" style={{ color: r.stInk, background: r.stBg, fontSize: 12 }}>{r.st}</span></span>
              </div>
            ))}
          </div>
        </div>
        <div className="m-foot"><button type="button" className="btn btn-outline btn-block" onClick={() => { put(p.id, { status: 'in' }); setVals(rec.vals || {}); go('record'); }}><Icon name="doc" />แก้ไขผล</button></div>
        {toast}
      </>
    );
  }

  /* ----- ตารางนัดหมาย (หน้าแรก) + เมนูล่างแบบเดียวกับ Desktop ----- */
  const soon = (t) => flash(`เมนู “${t}” ยังไม่อยู่ใน prototype`);
  // เมนูเดียวกับ Desktop: ตารางนัดหมาย · จัดการคิว (ตาม Role) · รายชื่อผู้ป่วย · แดชบอร์ด · ตั้งค่า — ที่เหลือเข้า "เมนู"
  const main = [['schedule', 'ตารางนัดหมาย', 'calendar'], ...(R.canQueue ? [['queue', 'จัดการคิว', 'clipboard']] : []), ['patients', 'รายชื่อผู้ป่วย', 'users'], ['dash', 'แดชบอร์ด', 'grid'], ['settings', 'ตั้งค่า', 'menu']];
  const left = main.slice(0, 2); const right = main.slice(2, 3); const more = main.slice(3);
  const navEl = (
    <>
      <nav className="tabbar s-nav" aria-label="เมนูหลัก">
        {left.map(([id, t, ic]) => <button key={id} type="button" aria-current={id === page ? 'page' : undefined} onClick={() => (id === 'schedule' || id === 'queue' ? setPage(id) : soon(t))}><Icon name={ic} size={22} />{t}</button>)}
        <button type="button" className="s-fab" aria-label="สแกน QR ผู้รับบริการ" onClick={() => go('scan')}><span><Icon name="scan" size={26} color="#fff" /></span>สแกน QR</button>
        {right.map(([id, t, ic]) => <button key={id} type="button" onClick={() => soon(t)}><Icon name={ic} size={22} />{t}</button>)}
        <button type="button" aria-expanded={menu} onClick={() => setMenu(true)}><Icon name="menu" size={22} />เมนู</button>
      </nav>
      {menu && (
        <div className="sheet-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setMenu(false); }}>
          <section className="sheet" role="dialog" aria-modal="true" aria-label="เมนู">
            <span className="sheet-handle" aria-hidden="true" />
            <div className="stack" style={{ gap: 6 }}>
              {more.map(([id, t, ic]) => <button key={id} type="button" className="btn btn-ghost" style={{ justifyContent: 'flex-start', height: 52 }} onClick={() => { setMenu(false); if (id === 'settings') setPage('settings'); else soon(t); }}><Icon name={ic} />{id === 'settings' ? 'ตั้งค่า · ปฏิทินลงทะเบียน' : t}</button>)}
              <button type="button" className="btn btn-ghost" style={{ justifyContent: 'flex-start', height: 52 }} onClick={onSwitchUnit}><Icon name="swap" />เปลี่ยนหน่วยบริการ / Role</button>
              <button type="button" className="btn btn-ghost" style={{ justifyContent: 'flex-start', height: 52, color: 'var(--bad)' }} onClick={onSwitchUnit}><Icon name="logout" />ออกจากระบบ</button>
            </div>
          </section>
        </div>
      )}
    </>
  );
  if (page === 'settings') {
    return (
      <>
        <SHead unit={unit} onSwitchUnit={onSwitchUnit} />
        <div className="m-body" style={{ padding: 0, display: 'block' }}><CalendarSettings compact unit={unit} readOnly={!R.canQueue} onGoQueue={() => setPage('queue')} /></div>
        {navEl}
        {toast}
      </>
    );
  }
  if (page === 'queue') {
    return (
      <>
        <SHead unit={unit} onSwitchUnit={onSwitchUnit} />
        <div className="m-body" style={{ padding: 0, display: 'block' }}><NurseQueue compact rows={store.queue} setRows={store.setQueue} /></div>
        {navEl}
        {toast}
      </>
    );
  }
  const qq = q.trim().toLowerCase();
  const rows = need.filter((x) => tabOf(map[x.id]) === tab && (!qq || `${x.name} ${x.hn} ${x.appt}`.toLowerCase().includes(qq)));
  const gen = GENERAL_APPTS.filter((r) => !qq || `${r.name} ${r.hn}`.toLowerCase().includes(qq));
  return (
    <>
      <SHead unit={unit} onSwitchUnit={onSwitchUnit} />
      <div className="m-body">
        <h1 style={{ fontSize: 24 }}>ตารางนัดหมาย</h1>
        <div className="seg2" role="tablist" aria-label="ประเภทนัดหมาย" style={{ padding: 4 }}>
          {[['new', 'นัดตรวจใหม่'], ['checkup', 'นัดตรวจสุขภาพ']].map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={kind === k} disabled={k === 'new'} aria-disabled={k === 'new'} style={{ height: 44, color: kind === k ? 'var(--primary)' : undefined }} onClick={() => setKind(k)}>{t}</button>)}
        </div>
        {kind === 'new' ? (
          <>
            <span className="small muted">ข้อมูล ณ วันที่ 01/12/2569 – 08/12/2569 · {GENERAL_APPTS.length} นัด</span>
            <label className="row search-box" style={{ height: 44 }}><span className="sr">ค้นหา</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ค้นหาด้วย ชื่อ-สกุล / HN" /><Icon name="search" size={18} color="#8A93AD" /></label>
            {gen.map((r) => (
              <div key={r.id} className="m-card stack" style={{ gap: 8, padding: 14 }}>
                <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
                  <Avatar text={r.initial} size={42} />
                  <span className="stack grow" style={{ gap: 2, minWidth: 0 }}><strong>{r.name}</strong><span className="small muted">HN {r.hn} · {r.rights}</span></span>
                  <span className={`pill ${GENERAL_STATUS[r.status].c}`} style={{ fontSize: 12 }}>{GENERAL_STATUS[r.status].t}</span>
                </div>
                <span className="row small" style={{ gap: 6 }}><Icon name="calendar" size={16} color="#4A5270" />{thShort(r.date)} · {r.time} น.</span>
                <span className="row small" style={{ gap: 6 }}><Icon name="hospital" size={16} color="#4A5270" />{r.dept} · {r.doctor}</span>
              </div>
            ))}
          </>
        ) : (
          <>
            <span className="small muted">{thLong(CHECKUP_TODAY)} · ต้องตรวจ {need.length} คน</span>
            <div className="seg3" role="tablist" aria-label="สถานะการตรวจ">
              {TABS.map(([t, label]) => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{label}<span className="num">{need.filter((x) => tabOf(map[x.id]) === t).length}</span></button>)}
            </div>
            <label className="row search-box" style={{ height: 44 }}><span className="sr">ค้นหา</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ค้นหาชื่อ / HN / เลขนัด" /><Icon name="search" size={18} color="#8A93AD" /></label>
            {rows.length === 0 && <p className="muted" style={{ textAlign: 'center', padding: 24 }}>ไม่มีรายชื่อในแท็บนี้</p>}
            {rows.map((x) => {
              const rec = map[x.id]; const items = itemsOf(x); const st = statusOf(rec, items);
              return (
                <div key={x.id} className="m-card stack" style={{ gap: 10, padding: 14 }}>
                  <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
                    <Avatar text={x.initial} size={42} />
                    <span className="stack grow" style={{ gap: 2, minWidth: 0 }}><strong>{x.name}</strong><span className="small muted">HN {x.hn} · {x.pkg} · {x.slot}</span></span>
                    <span className={`pill ${st.c}`} style={{ fontSize: 12 }}>{st.t}</span>
                  </div>
                  <span className="small muted">{rec ? `ตรวจ ${rec.chosen.length}/${items.length} รายการ · เข้าตรวจ ${rec.at} น.` : `${items.length} รายการตรวจ`}</span>
                  {!rec && <button type="button" className="btn btn-primary btn-block" onClick={() => open(x)}>เลือกตรวจ</button>}
                  {rec && rec.status === 'in' && <button type="button" className="btn btn-navy btn-block" onClick={() => open(x)}><Icon name="doc" />บันทึกผลตรวจ</button>}
                  {rec && rec.status !== 'in' && <button type="button" className="btn btn-outline btn-block" onClick={() => open(x)}><Icon name="eye" />ดูรายการ</button>}
                </div>
              );
            })}
          </>
        )}
      </div>
      {navEl}
      {toast}
    </>
  );
}
