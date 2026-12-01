import { useEffect, useRef, useState } from 'react';
import Icon, { BrandMark } from '../components/Icons.jsx';
import { Avatar, Modal, RebookPanel, ResultForm, useToast } from '../components/ui.jsx';
import NurseQueue, { DateRange } from './NurseQueue.jsx';
import { DA_PKGS } from '../data/packages.js';
import { daResRows } from '../data/results.js';
import { CHECKUP_PAST, CHECKUP_TODAY, GENERAL_APPTS, GENERAL_STATUS, PAST_LIST, ROLES, STAFF_UNITS, STAFF_USER, STATIONS, TODAY_LIST } from '../data/mock.js';
import { STATION_SEED, resKeysOf, stationItems } from '../data/station.js';
import { addDays, thLong, thShort } from '../data/date.js';

const SLOTS = ['07:30–08:30', '08:30–09:30', '09:30–10:30', '10:30–11:30'];
const sexCode = (p) => (p.sex === 'หญิง' ? 'F' : 'M');
const stLabel = (id) => STATIONS.find((s) => s.id === id).label;
const toSlash = (iso) => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${Number(y) + 543}`; };

/* ================= 1) เลือกหน่วยบริการ (หลัง login) ================= */
export function UnitSelect({ onEnter }) {
  const [tab, setTab] = useState('main');
  const [toast, flash] = useToast();
  const list = STAFF_UNITS[tab];
  return (
    <div className="unit-page">
      <section className="unit-card" aria-labelledby="unit-h">
        <div className="unit-art" aria-hidden="true"><HexArt /></div>
        <div className="unit-body">
          <h1 id="unit-h" className="unit-brand">Doctor Assist</h1>
          <div className="row wrap" style={{ gap: 16, justifyContent: 'space-between', paddingBottom: 20, borderBottom: '1px solid var(--line)' }}>
            <div className="row" style={{ gap: 14 }}>
              <span className="avatar" style={{ width: 52, height: 52, background: '#C9CED9' }}><Icon name="user" size={26} color="#fff" /></span>
              <div className="stack" style={{ gap: 2 }}>
                <span style={{ fontSize: 17 }}>ยินดีต้อนรับ !</span>
                <strong style={{ fontSize: 18, fontWeight: 500 }}>{STAFF_USER.name}</strong>
              </div>
            </div>
            <button type="button" className="btn btn-outline btn-pill" onClick={() => flash('ออกจากระบบ (จำลอง)')}><Icon name="logout" />ออกจากระบบ</button>
          </div>
          <div className="row wrap" style={{ gap: 10, justifyContent: 'space-between' }}>
            <div className="row wrap" style={{ gap: 8 }} role="tablist" aria-label="ประเภทหน่วยบริการ">
              {[['main', 'หน่วยบริการหลัก'], ['network', 'หน่วยบริการเครือข่าย'], ['admin', 'บริหารจัดการ']].map(([id, t]) => (
                <button key={id} type="button" role="tab" aria-selected={tab === id} className="unit-tab" onClick={() => setTab(id)}>{t}</button>
              ))}
            </div>
            <button type="button" className="btn btn-outline btn-pill" style={{ color: 'var(--primary)', borderColor: '#9DB6F2' }} onClick={() => flash('รายการขอสิทธิ์ผู้ใช้งาน (ยังไม่อยู่ใน prototype)')}>รายการขอสิทธิ์ผู้ใช้งาน</button>
          </div>
          <div className="stack" style={{ gap: 14 }}>
            {list.length === 0 && <p className="muted" style={{ padding: 32, textAlign: 'center', background: '#F7F9FD', borderRadius: 16 }}>ยังไม่มีหน่วยบริการในหมวดนี้</p>}
            {list.map((u) => (
              <button key={u.id} type="button" className="unit-item" onClick={() => onEnter(u)}>
                <span className="unit-ic"><Icon name="building" size={24} color="#fff" /></span>
                <span className="stack grow" style={{ gap: 4, textAlign: 'left' }}><strong style={{ fontSize: 17, fontWeight: 500 }}>{u.name}</strong><span className="muted num">{u.code}</span></span>
                <span className="unit-role">{ROLES[u.role].label}</span>
              </button>
            ))}
          </div>
          <p className="muted small">Prototype: เลือกการ์ดตาม Role เพื่อดูมุมมองของแต่ละตำแหน่ง</p>
        </div>
      </section>
      {toast}
    </div>
  );
}

function HexArt() {
  const hex = (cx, cy, r) => { const pts = []; for (let i = 0; i < 6; i += 1) { const a = (Math.PI / 3) * i; pts.push(`${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`); } return pts.join(' '); };
  return (
    <svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
      <defs><linearGradient id="hx" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3B8BFF" /><stop offset="0.65" stopColor="#9CCBFF" /><stop offset="1" stopColor="#EAF4FF" /></linearGradient></defs>
      <rect width="400" height="520" fill="url(#hx)" />
      <g fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="6">
        <polygon points={hex(110, 110, 90)} /><polygon points={hex(230, 200, 120)} strokeOpacity=".35" /><polygon points={hex(120, 420, 110)} /><polygon points={hex(300, 470, 70)} strokeOpacity=".3" />
      </g>
      <g fill="#fff" fillOpacity=".25">
        <polygon points={hex(70, 300, 45)} /><polygon points={hex(250, 340, 30)} />
        <path d="M95 70h30v30h30v30h-30v30H95v-30H65v-30h30z" /><path d="M215 160h26v26h26v26h-26v26h-26v-26h-26v-26h26z" fillOpacity=".3" />
      </g>
    </svg>
  );
}

/* ================= 2) แอปโรงพยาบาล ================= */
export function HospitalApp({ unit, onSwitchUnit }) {
  const role = ROLES[unit.role];
  const [page, setPage] = useState('schedule');
  const [menu, setMenu] = useState(false);
  const [toast, flash] = useToast();
  const menuRef = useRef(null);
  useEffect(() => {
    if (!menu) return undefined;
    const on = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false); };
    document.addEventListener('mousedown', on);
    return () => document.removeEventListener('mousedown', on);
  }, [menu]);
  const nav = [['schedule', 'ตารางนัดหมาย'], ...(role.canQueue ? [['queue', 'จัดการคิว']] : []), ['patients', 'รายชื่อผู้ป่วย'], ['dash', 'แดชบอร์ด'], ['settings', 'ตั้งค่า']];
  return (
    <div style={{ background: 'var(--ground-2)', minHeight: '100%' }}>
      <header className="app-head">
        <div className="app-head-in" style={{ maxWidth: 1400 }}>
          <span className="brand"><BrandMark />Doctor Assist</span>
          <nav className="app-nav app-nav-line" aria-label="เมนูหลัก" style={{ justifyContent: 'center' }}>
            {nav.map(([id, t]) => (
              <a key={id} href={`#hospital`} aria-current={page === id ? 'page' : undefined}
                onClick={(e) => { e.preventDefault(); if (id === 'schedule' || id === 'queue') setPage(id); else flash(`เมนู “${t}” ยังไม่อยู่ใน prototype`); }}>
                {t}{id === 'settings' && <Icon name="down" size={16} />}
              </a>
            ))}
          </nav>
          <div className="pop-wrap" ref={menuRef} style={{ position: 'relative' }}>
            <button type="button" className="row user-btn" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              <span className="avatar" style={{ width: 44, height: 44, background: '#C9CED9', color: '#fff', fontSize: 15 }}>{STAFF_USER.initial}</span>
              <span className="stack" style={{ lineHeight: 1.3, textAlign: 'left' }}>
                <strong style={{ fontSize: 14 }}>{STAFF_USER.short}</strong>
                <span style={{ fontSize: 13 }}>{unit.name}</span>
                <span style={{ fontSize: 13, color: 'var(--primary)' }}>{role.label}</span>
              </span>
              <Icon name="down" size={16} />
            </button>
            {menu && (
              <div className="popover" role="menu" style={{ right: 0, left: 'auto', minWidth: 220 }}>
                <button type="button" role="menuitem" className="btn btn-ghost" style={{ justifyContent: 'flex-start' }} onClick={onSwitchUnit}><Icon name="swap" />เปลี่ยนหน่วยบริการ / Role</button>
                <button type="button" role="menuitem" className="btn btn-ghost" style={{ justifyContent: 'flex-start', color: 'var(--bad)' }} onClick={onSwitchUnit}><Icon name="logout" />ออกจากระบบ</button>
              </div>
            )}
          </div>
        </div>
      </header>
      {page === 'schedule' && <Schedule role={unit.role} />}
      {page === 'queue' && <NurseQueue />}
      {toast}
    </div>
  );
}

/* ================= ตารางนัดหมาย ================= */
function Schedule({ role }) {
  const [kind, setKind] = useState('new');
  const [range, setRange] = useState({ from: '2026-12-01', to: '2026-12-08' });
  const [day, setDay] = useState(CHECKUP_TODAY);
  return (
    <main className="page" style={{ maxWidth: 1400 }}>
      <div className="row wrap" style={{ justifyContent: 'space-between', alignItems: 'flex-end', gap: 16 }}>
        <div className="stack" style={{ gap: 8 }}>
          <h1 className="page-title">ตารางนัดหมาย</h1>
          <p className="row muted" style={{ gap: 8 }}><Icon name="calendar" size={18} />ข้อมูล ณ วันที่ {kind === 'new' ? (range.from ? `${toSlash(range.from)} – ${toSlash(range.to || range.from)}` : 'ทั้งหมด') : toSlash(day)}</p>
        </div>
        {kind === 'new' ? <DateRange value={range} onChange={setRange} /> : <DayNav value={day} onChange={setDay} />}
      </div>
      <div className="kind-switch" role="tablist" aria-label="ประเภทนัดหมาย">
        {[['new', 'นัดตรวจใหม่', 'pulse'], ['checkup', 'นัดตรวจสุขภาพ', 'clipboard']].map(([id, t, ic]) => (
          <button key={id} type="button" role="tab" aria-selected={kind === id} onClick={() => setKind(id)}><Icon name={ic} size={18} />{t}</button>
        ))}
      </div>
      {kind === 'new' ? <GeneralView range={range} /> : <CheckupView role={role} day={day} />}
    </main>
  );
}

function DayNav({ value, onChange }) {
  return (
    <div className="row wrap" style={{ gap: 10 }}>
      <span style={{ fontSize: 15, color: 'var(--ink-2)', whiteSpace: 'nowrap' }}>วันที่ตรวจ :</span>
      <div className="row" style={{ height: 48, border: '1px solid var(--line-2)', borderRadius: 10, background: '#fff', padding: '0 4px', gap: 2 }}>
        <button type="button" className="icon-btn" style={{ width: 38, height: 38 }} aria-label="วันก่อนหน้า" onClick={() => onChange(addDays(value, -1))}><Icon name="left" /></button>
        <span className="row num" style={{ gap: 8, padding: '0 8px', minWidth: 190, justifyContent: 'center', whiteSpace: 'nowrap' }}><Icon name="calendar" size={18} color="#4A5270" />{thLong(value)}</span>
        <button type="button" className="icon-btn" style={{ width: 38, height: 38 }} aria-label="วันถัดไป" onClick={() => onChange(addDays(value, 1))}><Icon name="right" /></button>
      </div>
      <button type="button" className="btn btn-outline btn-sm" style={{ height: 48 }} disabled={value === CHECKUP_TODAY} onClick={() => onChange(CHECKUP_TODAY)}>วันนี้</button>
      <button type="button" className="btn btn-ghost btn-sm" style={{ height: 48 }} disabled={value === CHECKUP_PAST} onClick={() => onChange(CHECKUP_PAST)}>ดูวันที่ผ่านมา</button>
    </div>
  );
}

function StatCard({ icon, tone, label, value, sub }) {
  return (
    <div className="stat-card">
      <span className={`stat-ic tone-${tone}`}><Icon name={icon} size={24} /></span>
      <span className="stack" style={{ gap: 2, minWidth: 0 }}>
        <span className="stat-label">{label}</span>
        <strong className="num stat-val">{value}</strong>
        {sub && <span className="small muted">{sub}</span>}
      </span>
    </div>
  );
}

function EmptyState({ title, sub }) {
  return (
    <div className="stack" style={{ alignItems: 'center', gap: 8, padding: '72px 16px', textAlign: 'center' }}>
      <Icon name="grid" size={64} color="#C5CFE0" stroke={1.6} />
      <strong style={{ fontSize: 20, color: '#4A5270' }}>{title}</strong>
      <span className="muted">{sub}</span>
    </div>
  );
}

/* ---------- นัดตรวจใหม่ ---------- */
function GeneralView({ range }) {
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');
  const [rights, setRights] = useState('all');
  const [status, setStatus] = useState('all');
  const inRange = (r) => !range.from || (r.date >= range.from && r.date <= (range.to || range.from));
  const base = GENERAL_APPTS.filter(inRange);
  const n = (s) => base.filter((r) => r.status === s).length;
  const qq = q.trim().toLowerCase();
  const rows = base.filter((r) => (type === 'all' || r.type === type) && (rights === 'all' || r.rights === rights) && (status === 'all' || r.status === status) && (!qq || `${r.name} ${r.hn}`.toLowerCase().includes(qq)));
  return (
    <>
      <section className="stat-grid" aria-label="สรุปนัดตรวจใหม่">
        <StatCard icon="calendar" tone="blue" label="นัดหมายทั้งหมด" value={base.length} />
        <StatCard icon="clock" tone="yellow" label="รอคิวตรวจ" value={n('wait')} />
        <StatCard icon="checkCircle" tone="green" label="ตรวจแล้ว" value={n('done')} />
        <StatCard icon="clipboard" tone="orange" label="รอชำระค่าบริการ" value={n('pay')} />
        <StatCard icon="coin" tone="purple" label="ชำระค่าบริการแล้ว" value={n('paid')} />
        <StatCard icon="calX" tone="red" label="ยกเลิกนัด" value={n('cancel')} />
      </section>
      <section className="card" style={{ border: 'none', padding: '20px 24px' }}>
        <div className="row wrap" style={{ gap: 14, paddingBottom: 18, borderBottom: '1px solid var(--line)' }}>
          <label className="row search-box" style={{ flex: '1 1 260px' }}>
            <span className="sr">ค้นหา</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ค้นหาด้วย ชื่อ-สกุล / HN" />
            <Icon name="search" size={20} color="#8A93AD" />
          </label>
          <Filter label="ประเภท" value={type} onChange={setType} opts={['ตรวจครั้งแรก', 'ติดตามอาการ']} />
          <Filter label="สิทธิการรักษา" value={rights} onChange={setRights} opts={['UC', 'ประกันสังคม', 'ข้าราชการ', 'ชำระเงินเอง']} />
          <Filter label="สถานะ" value={status} onChange={setStatus} opts={Object.entries(GENERAL_STATUS).map(([v, s]) => [v, s.t])} />
        </div>
        {rows.length === 0 ? <EmptyState title="ไม่พบข้อมูลการนัดหมาย" sub="ไม่มีข้อมูลในช่วงวันที่ที่เลือก" /> : (
          <div style={{ overflowX: 'auto', width: '100%', minWidth: 0 }}>
            <table className="tbl">
              <thead><tr><th>ผู้ป่วย</th><th>วันที่ / เวลานัด</th><th>แผนก / แพทย์</th><th>ประเภท</th><th>สิทธิการรักษา</th><th>สถานะ</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td><div className="row" style={{ gap: 12 }}><Avatar text={r.initial} size={40} /><div className="stack"><strong>{r.name}</strong><span className="small muted">HN {r.hn}</span></div></div></td>
                    <td className="num" style={{ whiteSpace: 'nowrap' }}>{thShort(r.date)} · {r.time} น.</td>
                    <td><div className="stack"><span>{r.dept}</span><span className="small muted">{r.doctor}</span></div></td>
                    <td>{r.type}</td>
                    <td>{r.rights}</td>
                    <td><span className={`pill ${GENERAL_STATUS[r.status].c}`}>{GENERAL_STATUS[r.status].t}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

function Filter({ label, value, onChange, opts }) {
  return (
    <label className="row" style={{ gap: 8, flex: '1 1 220px', fontSize: 15, whiteSpace: 'nowrap' }}>{label} :
      <select className="select" style={{ height: 48, flex: 1, minWidth: 0 }} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="all">ทั้งหมด</option>
        {opts.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o} value={o}>{o}</option>))}
      </select>
    </label>
  );
}

/* ---------- นัดตรวจสุขภาพ (ตามจุดตรวจของ Role) ---------- */
function statusOf(rec, items) {
  if (!items.length) return { t: 'ไม่มีในแพ็กเกจ', c: 'muted' };
  if (!rec) return { t: 'รอเข้าตรวจ', c: 'warn' };
  if (rec.status === 'in') return { t: 'ตรวจแล้ว · รอบันทึกผล', c: 'info' };
  if (rec.status === 'booked') return { t: `ตรวจไม่ครบ · นัดเพิ่ม ${rec.booked}`, c: 'info' };
  if (rec.status === 'partial') return { t: 'ตรวจไม่ครบ · รอพยาบาลนัด', c: 'bad' };
  return { t: 'บันทึกผลแล้ว', c: 'ok' };
}

function CheckupView({ role, day }) {
  const R = ROLES[role];
  const [station, setStation] = useState(R.stations[0]);
  const [recs, setRecs] = useState(STATION_SEED);
  const [q, setQ] = useState('');
  const [slot, setSlot] = useState('all');
  const [modal, setModal] = useState(null); // { type: select|view|scan, id }
  const [work, setWork] = useState(null); // { mode: record|rebook, id, missing }
  const [rb, setRb] = useState({ sel: {}, date: '2026-12-22', time: '07:30' });
  const [toast, flash] = useToast();
  useEffect(() => { setWork(null); setModal(null); }, [station, day]);

  const isPast = day < CHECKUP_TODAY;
  const list = day === CHECKUP_TODAY ? TODAY_LIST : day === CHECKUP_PAST ? PAST_LIST : [];
  const map = recs[station] || {};
  const itemsOf = (p) => stationItems(station, p.pkg);
  const need = list.filter((p) => itemsOf(p).length);
  const cnt = (f) => need.filter((p) => f(map[p.id])).length;
  const qq = q.trim().toLowerCase();
  const rows = list.filter((p) => (slot === 'all' || p.slot === slot) && (!qq || `${p.name} ${p.hn} ${p.appt}`.toLowerCase().includes(qq)));
  const put = (id, rec) => setRecs((r) => ({ ...r, [station]: { ...(r[station] || {}), [id]: { ...((r[station] || {})[id] || {}), ...rec } } }));
  const find = (id) => list.find((p) => p.id === id);
  const open = (p) => {
    const items = itemsOf(p); const rec = map[p.id];
    if (!items.length) { flash(`${p.name} ไม่มีรายการตรวจที่ ${stLabel(station)}`); return; }
    if (isPast || (rec && rec.status !== 'in')) setModal({ type: 'view', id: p.id });
    else if (!rec) setModal({ type: 'select', id: p.id });
    else setWork({ mode: 'record', id: p.id });
  };

  if (work) {
    const p = find(work.id); const items = itemsOf(p); const rec = map[p.id];
    if (work.mode === 'record') {
      return (<><RecordPanel key={`${p.id}-${station}`} p={p} station={station} items={items} rec={rec}
        onBack={() => setWork(null)}
        onSaved={(vals, res) => {
          const skipped = items.filter((i) => !rec.chosen.includes(i.key)).map((i) => i.label);
          const missing = [...skipped, ...res.missing];
          put(p.id, { status: missing.length ? 'partial' : 'saved', vals });
          if (missing.length) { setRb({ sel: {}, date: '2026-12-22', time: '07:30' }); setWork({ mode: 'rebook', id: p.id, missing }); flash(`บันทึกผล ${res.filled} รายการแล้ว · นัดมาตรวจเพิ่มได้เลย`); }
          else { setWork(null); flash(`บันทึกผลของ ${p.name} แล้ว`); }
        }} />{toast}</>);
    }
    return (
      <>
        <section className="card stack" style={{ padding: 24, gap: 18, border: 'none' }} aria-labelledby="rb-h">
          <div className="stack" style={{ gap: 4 }}>
            <h2 id="rb-h" style={{ fontSize: 22 }}>นัดมาตรวจเพิ่ม · {p.name}</h2>
            <span className="muted">วันนี้ตรวจไม่ครบ เลือกรายการและวันที่จะมาตรวจครั้งถัดไป</span>
          </div>
          <RebookPanel missing={work.missing} sel={rb.sel} setSel={(sel) => setRb({ ...rb, sel })} date={rb.date} time={rb.time} setDate={(date) => setRb({ ...rb, date })} setTime={(time) => setRb({ ...rb, time })} />
          <div className="row wrap" style={{ gap: 10, justifyContent: 'flex-end', paddingTop: 8, borderTop: '1px solid var(--line)' }}>
            <button type="button" className="btn btn-ghost" onClick={() => { setWork(null); flash('ส่งให้พยาบาลนัดตรวจเพิ่มภายหลัง'); }}>ให้พยาบาลนัดภายหลัง</button>
            <button type="button" className="btn btn-primary" disabled={!work.missing.some((m) => rb.sel[m] !== false)} onClick={() => { put(p.id, { status: 'booked', booked: thShort(rb.date) }); setWork(null); flash(`นัด ${p.name} มาตรวจเพิ่ม ${thLong(rb.date)} ${rb.time} น. แล้ว`); }}>บันทึกนัดตรวจเพิ่ม</button>
          </div>
        </section>
        {toast}
      </>
    );
  }

  const cur = modal && modal.id ? find(modal.id) : null;
  return (
    <>
      <section className="stat-grid" aria-label="สรุปนัดตรวจสุขภาพ" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(210px, 100%), 1fr))' }}>
        <StatCard icon="calendar" tone="blue" label={isPast ? 'นัดตรวจสุขภาพวันนั้น' : 'นัดตรวจสุขภาพวันนี้'} value={list.length} sub="ทุกช่วงเวลา" />
        <StatCard icon="clipboard" tone="purple" label="ต้องตรวจที่จุดนี้" value={need.length} sub="ตามแพ็กเกจของแต่ละคน" />
        <StatCard icon="clock" tone="yellow" label="รอเข้าตรวจ" value={cnt((r) => !r)} />
        <StatCard icon="hourglass" tone="orange" label="ตรวจแล้ว · รอบันทึกผล" value={cnt((r) => r && r.status === 'in')} />
        <StatCard icon="checkCircle" tone="green" label="บันทึกผลแล้ว" value={cnt((r) => r && r.status !== 'in')} />
      </section>
      <section className="card stack" style={{ padding: '22px 24px', gap: 16, border: 'none' }} aria-labelledby="ck-h">
        <div className="row wrap" style={{ justifyContent: 'space-between', gap: 12 }}>
          <div className="stack" style={{ gap: 4 }}>
            <h2 id="ck-h" style={{ fontSize: 22 }}>{isPast ? 'รายชื่อผู้รับบริการ (ผ่านมาแล้ว)' : 'รายชื่อผู้รับบริการที่นัดตรวจสุขภาพ'}</h2>
            <span className="muted" style={{ fontSize: 14 }}>
              {isPast ? 'วันที่ผ่านมาแล้ว ดูได้อย่างเดียวว่าผู้รับบริการตรวจอะไรไปบ้าง' : 'ก่อนเข้าห้อง: กด “เลือกตรวจ” หรือสแกน QR เพื่อเลือกรายการ · ผลออกแล้วจึงกด “บันทึกผลตรวจ”'}
            </span>
          </div>
          <div className="row wrap" style={{ gap: 10 }}>
            <label className="row" style={{ gap: 8, fontSize: 15, whiteSpace: 'nowrap' }}>จุดตรวจของฉัน :
              {R.stations.length > 1
                ? <select className="select" style={{ height: 48, minWidth: 260 }} value={station} onChange={(e) => setStation(e.target.value)}>{R.stations.map((s) => <option key={s} value={s}>{stLabel(s)}</option>)}</select>
                : <span className="station-chip">{stLabel(station)}</span>}
            </label>
            {!isPast && list.length > 0 && <button type="button" className="btn btn-navy" style={{ height: 48 }} onClick={() => setModal({ type: 'scan' })}><Icon name="scan" />สแกน QR</button>}
          </div>
        </div>
        {list.length === 0 ? <EmptyState title="ไม่พบข้อมูลการนัดหมาย" sub="ไม่มีนัดตรวจสุขภาพในวันที่เลือก" /> : (
          <>
            <div className="row wrap" style={{ gap: 12, justifyContent: 'space-between' }}>
              <div className="seg" role="group" aria-label="ช่วงเวลารายงานตัว">
                {['all', ...SLOTS].map((s) => { const c = s === 'all' ? list.length : list.filter((p) => p.slot === s).length; return c || s === 'all' ? <button key={s} type="button" className="seg-btn" style={{ height: 40, fontSize: 14 }} aria-pressed={slot === s} onClick={() => setSlot(s)}>{s === 'all' ? 'ทั้งหมด' : s} · {c} คน</button> : null; })}
              </div>
              <label className="row search-box" style={{ flex: '0 1 380px' }}>
                <span className="sr">ค้นหาผู้รับบริการ</span>
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ค้นหาชื่อ / HN / เลขนัด" />
                <Icon name="search" size={20} color="#8A93AD" />
              </label>
            </div>
            <div style={{ overflowX: 'auto', width: '100%', minWidth: 0 }}>
              <table className="tbl">
                <thead><tr><th>ผู้รับบริการ</th><th>เลขนัด</th><th>แพ็กเกจ</th><th>รายงานตัว</th><th>รายการที่จุดนี้</th><th>สถานะ</th><th><span className="sr">การทำงาน</span></th></tr></thead>
                <tbody>
                  {rows.map((p) => {
                    const items = itemsOf(p); const rec = map[p.id]; const s = statusOf(rec, items);
                    let act = null;
                    if (items.length) {
                      if (isPast || (rec && rec.status !== 'in')) act = <button type="button" className="btn btn-outline" onClick={() => open(p)}><Icon name="eye" />ดูรายการ</button>;
                      else if (!rec) act = <button type="button" className="btn btn-primary" onClick={() => open(p)}>เลือกตรวจ</button>;
                      else act = <button type="button" className="btn btn-navy" onClick={() => open(p)}><Icon name="doc" />บันทึกผลตรวจ</button>;
                    }
                    return (
                      <tr key={p.id}>
                        <td><div className="row" style={{ gap: 12 }}><Avatar text={p.initial} size={40} /><div className="stack"><strong>{p.name}</strong><span className="small muted">HN {p.hn} · {p.sex} {p.age} ปี</span></div></div></td>
                        <td className="muted num">{p.appt}</td>
                        <td><span className="tag pkg">{p.pkg} · {DA_PKGS[p.pkg].range}</span></td>
                        <td className="num" style={{ whiteSpace: 'nowrap' }}>{p.slot}</td>
                        <td className="small">{items.length ? (rec ? `${rec.chosen.length}/${items.length} รายการ · เข้าตรวจ ${rec.at} น.` : `${items.length} รายการ`) : '–'}</td>
                        <td><span className={`pill ${s.c}`}>{s.t}</span></td>
                        <td style={{ textAlign: 'right' }}>{act}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {rows.length === 0 && <p className="muted" style={{ padding: 28, textAlign: 'center', background: '#F7F9FD', borderRadius: 12 }}>ไม่พบผู้รับบริการที่ตรงกับ “{q}”</p>}
          </>
        )}
      </section>

      {modal?.type === 'select' && cur && (
        <SelectModal p={cur} station={station} items={itemsOf(cur)} onClose={() => setModal(null)}
          onSave={(chosen) => { put(cur.id, { status: 'in', chosen, at: '09:12', vals: {} }); setModal(null); flash(`${cur.name} เข้าตรวจ ${chosen.length} รายการแล้ว · ผลออกแล้วกด “บันทึกผลตรวจ”`); }} />
      )}
      {modal?.type === 'view' && cur && (
        <ViewModal p={cur} station={station} items={itemsOf(cur)} rec={map[cur.id]} past={isPast} onClose={() => setModal(null)}
          onEdit={() => { setModal(null); put(cur.id, { status: 'in' }); setWork({ mode: 'record', id: cur.id }); }} />
      )}
      {modal?.type === 'scan' && (
        <ScanModal list={list} station={station} onClose={() => setModal(null)} onPick={(p) => { setModal(null); open(p); }} />
      )}
      {toast}
    </>
  );
}

function PatientStrip({ p }) {
  return (
    <div className="row wrap" style={{ gap: 14, background: 'var(--ground)', borderRadius: 14, padding: '14px 16px' }}>
      <Avatar text={p.initial} size={48} />
      <div className="stack grow" style={{ flex: '1 1 260px', gap: 2 }}>
        <strong style={{ fontSize: 18 }}>{p.name}</strong>
        <span className="muted" style={{ fontSize: 14 }}>HN {p.hn} · {p.sex} {p.age} ปี · เลขนัด {p.appt} · {p.pkg} {DA_PKGS[p.pkg].range}</span>
      </div>
    </div>
  );
}

const SKIP_REASONS = ['ผู้รับบริการไม่ได้งดอาหาร', 'ผู้รับบริการไม่ได้นำสิ่งส่งตรวจมา', 'อยู่ในช่วงมีประจำเดือน', 'เครื่องมือ / ห้องตรวจไม่พร้อม', 'ผู้รับบริการไม่ประสงค์ตรวจ'];

function SelectModal({ p, station, items, onClose, onSave }) {
  const [chosen, setChosen] = useState(items.map((i) => i.key));
  const skipped = items.filter((i) => !chosen.includes(i.key));
  const tog = (k) => setChosen((c) => (c.includes(k) ? c.filter((x) => x !== k) : [...c, k]));
  return (
    <Modal title={`เลือกตรวจ · ${stLabel(station)}`} onClose={onClose} width={640}
      footer={<><button type="button" className="btn btn-ghost" onClick={onClose}>ยกเลิก</button><button type="button" className="btn btn-primary" disabled={!chosen.length} onClick={() => onSave(chosen)}><Icon name="check" stroke={2.5} />ยืนยันเข้าตรวจ {chosen.length} รายการ</button></>}>
      <div className="stack" style={{ gap: 14 }}>
        <PatientStrip p={p} />
        <div className="stack" style={{ gap: 4 }}>
          <strong>รายการตรวจที่จุดนี้ตามแพ็กเกจ</strong>
          <span className="muted small">เลือกเฉพาะรายการที่จะตรวจตอนนี้ · ผลตรวจกรอกภายหลังเมื่อผลออก</span>
        </div>
        <div className="stack" style={{ gap: 4 }}>
          {items.map((i) => (
            <label key={i.key} className="check" style={{ border: '1px solid var(--line)', background: chosen.includes(i.key) ? 'var(--primary-soft)' : '#fff' }}>
              <input type="checkbox" checked={chosen.includes(i.key)} onChange={() => tog(i.key)} />{i.label}
            </label>
          ))}
        </div>
        {skipped.length > 0 && (
          <div className="note-warn stack" style={{ gap: 8 }}>
            <strong style={{ color: 'var(--warn)' }}>ไม่ตรวจวันนี้ {skipped.length} รายการ</strong>
            <span style={{ fontSize: 14 }}>ตอนบันทึกผล ระบบจะให้นัดมาตรวจเพิ่มสำหรับรายการนี้</span>
            <label className="field" style={{ color: 'var(--ink)' }}>เหตุผล<select className="select">{SKIP_REASONS.map((r) => <option key={r}>{r}</option>)}</select></label>
          </div>
        )}
      </div>
    </Modal>
  );
}

function ViewModal({ p, station, items, rec, past, onClose, onEdit }) {
  const keys = resKeysOf(items, rec.chosen);
  const res = daResRows(keys, rec.vals || {}, sexCode(p), () => {});
  const s = statusOf(rec, items);
  return (
    <Modal title={`รายการตรวจ · ${stLabel(station)}`} onClose={onClose} width={720}
      footer={<>{!past && <button type="button" className="btn btn-outline" onClick={onEdit}><Icon name="doc" />แก้ไขผล</button>}<button type="button" className="btn btn-primary" onClick={onClose}>ปิด</button></>}>
      <div className="stack" style={{ gap: 14 }}>
        <PatientStrip p={p} />
        <div className="row wrap" style={{ gap: 8, justifyContent: 'space-between' }}>
          <strong>ตรวจ {rec.chosen.length} จาก {items.length} รายการ · เข้าตรวจ {rec.at} น.</strong>
          <span className={`pill ${s.c}`}>{s.t}</span>
        </div>
        <div className="stack" style={{ gap: 4 }}>
          {items.map((i) => <span key={i.key} className="row" style={{ gap: 8 }}><Icon name={rec.chosen.includes(i.key) ? 'checkCircle' : 'calX'} color={rec.chosen.includes(i.key) ? 'var(--ok)' : 'var(--bad)'} />{i.label}{!rec.chosen.includes(i.key) && <span className="pill bad">ไม่ได้ตรวจ</span>}</span>)}
        </div>
        <table className="tbl" style={{ minWidth: 0 }}>
          <thead><tr><th>ผลตรวจ</th><th>ค่า</th><th>เกณฑ์</th><th>แปลผล</th></tr></thead>
          <tbody>
            {res.rows.map((r) => (
              <tr key={r.key}>
                <td>{r.label}</td>
                <td className="num"><strong>{r.isChk ? (r.on ? 'ตรวจแล้ว' : '–') : r.val || '–'}</strong> {r.val && r.unit}</td>
                <td className="small muted">{r.ref}</td>
                <td><span className="pill" style={{ color: r.stInk, background: r.stBg }}>{r.st}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}

function ScanModal({ list, station, onClose, onPick }) {
  const [code, setCode] = useState('');
  const hit = list.find((p) => p.appt.toLowerCase() === code.trim().toLowerCase() || p.hn === code.trim());
  return (
    <Modal title="สแกน QR ผู้รับบริการ" onClose={onClose} width={560}
      footer={<><button type="button" className="btn btn-ghost" onClick={onClose}>ปิด</button><button type="button" className="btn btn-primary" disabled={!hit} onClick={() => onPick(hit)}>เปิดรายการ</button></>}>
      <div className="stack" style={{ gap: 14 }}>
        <div className="scan-box" aria-hidden="true"><span className="scan-frame" /><span className="scan-line" /><span className="scan-hint">วาง QR นัดตรวจของผู้รับบริการในกรอบ</span></div>
        <label className="field">หรือกรอกเลขนัด / HN
          <input className="input" value={code} onChange={(e) => setCode(e.target.value)} placeholder="เช่น HC-691217-0012" />
        </label>
        <div className="stack" style={{ gap: 6 }}>
          <span className="muted small">จำลองการสแกน — เลือก QR ของ:</span>
          <div className="row wrap" style={{ gap: 8 }}>
            {list.slice(0, 5).map((p) => <button key={p.id} type="button" className="btn btn-outline btn-sm" onClick={() => onPick(p)}><Icon name="qr" size={16} />{p.name}</button>)}
          </div>
        </div>
        <span className="muted small">ที่ {stLabel(station)}</span>
      </div>
    </Modal>
  );
}

function RecordPanel({ p, station, items, rec, onBack, onSaved }) {
  const keys = resKeysOf(items, rec.chosen);
  const [vals, setVals] = useState(rec.vals || {});
  const res = daResRows(keys, vals, sexCode(p), (k, v) => setVals((o) => ({ ...o, [k]: v })));
  const n = res.filled; const tot = res.total;
  const skipped = items.filter((i) => !rec.chosen.includes(i.key));
  const part = (n > 0 && n < tot) || skipped.length > 0;
  return (
    <section className="card stack" style={{ padding: 24, gap: 18, border: 'none' }} aria-labelledby="rec-h">
      <PatientStrip p={p} />
      <div className="row wrap" style={{ justifyContent: 'space-between', gap: 8 }}>
        <h2 id="rec-h" style={{ fontSize: 20 }}>บันทึกผลตรวจ · {stLabel(station)}</h2>
        <span className="muted" role="status" style={{ fontSize: 14 }}>กรอกแล้ว {n} จาก {tot} ค่า · เข้าตรวจ {rec.at} น.</span>
      </div>
      <div className="progress" style={{ marginTop: -8 }}><span style={{ width: `${Math.round((n / (tot || 1)) * 100)}%` }} /></div>
      {skipped.length > 0 && <div className="note-warn" style={{ fontSize: 14 }}>ไม่ได้ตรวจวันนี้: {skipped.map((i) => i.label).join(', ')}</div>}
      <ResultForm res={res} />
      <label className="field">หมายเหตุ (ถ้ามี)<input className="input" placeholder="เช่น เจาะเลือดซ้ำ 1 ครั้ง" /></label>
      <div className="row wrap" style={{ gap: 10, paddingTop: 8, borderTop: '1px solid var(--line)' }}>
        <button type="button" className="btn btn-outline" onClick={onBack}><Icon name="left" />กลับรายชื่อ</button>
        <span className="grow" />
        <button type="button" className={`btn ${part ? 'btn-warn' : 'btn-primary'}`} disabled={n === 0} onClick={() => onSaved(vals, res)}>
          <Icon name="check" stroke={2.5} />{n === 0 ? 'กรอกผลอย่างน้อย 1 ค่า' : part ? 'บันทึก · ตรวจไม่ครบ' : 'บันทึกผล'}
        </button>
      </div>
    </section>
  );
}

