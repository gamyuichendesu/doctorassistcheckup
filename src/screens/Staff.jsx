import { useMemo, useState } from 'react';
import Icon, { BrandMark } from '../components/Icons.jsx';
import { Avatar, RebookPanel, ResultForm, useResults, useToast } from '../components/ui.jsx';
import { DA_PKGS, DA_S } from '../data/packages.js';
import { DA_STRES, daLabKeys } from '../data/results.js';
import { STATIONS, TODAY_LIST } from '../data/mock.js';
import { thLong, thShort } from '../data/date.js';

const keyOf = (st) => Object.keys(DA_S).find((k) => DA_S[k] === st) || '';
/** result keys a patient needs at a station, or null when the package has no such station */
export function stationKeys(station, pkg) {
  const k = DA_PKGS[pkg];
  const keys = k.stations.map(keyOf);
  if (station === 'lab') return keys.includes('lab') || keys.includes('urn') ? daLabKeys(k.lab) : null;
  if (station === 'eyeear') { if (keys.includes('eyeear')) return DA_STRES.eyeear; if (keys.includes('eye')) return DA_STRES.eye; return null; }
  return keys.includes(station) ? DA_STRES[station] : null;
}
const sexCode = (p) => (p.sex === 'หญิง' ? 'F' : 'M');
const SLOTS = ['07:30–08:30', '08:30–09:30', '09:30–10:30', '10:30–11:30'];

function statusOf(rec) {
  if (!rec) return { t: 'ยังไม่บันทึก', c: 'warn' };
  if (rec.type === 'full') return { t: 'บันทึกแล้ว', c: 'ok' };
  if (rec.type === 'booked') return { t: `ตรวจไม่ครบ · นัดเพิ่ม ${rec.date}`, c: 'info' };
  return { t: 'ตรวจไม่ครบ · รอพยาบาลนัด', c: 'bad' };
}

/* ---------- record + rebook flow, shared by desktop and mobile ---------- */
function useRecordFlow(stationLabel, flash, setDone) {
  const [view, setViewRaw] = useState('list');
  const setView = (v) => { setViewRaw(v); window.scrollTo(0, 0); };
  const [curId, setCurId] = useState(null);
  const [rb, setRb] = useState({ sel: {}, date: '2026-12-22', time: '07:30' });
  return { view, setView, curId, setCurId, rb, setRb, stationLabel, flash, setDone };
}

/* ================= Desktop (no camera) ================= */
export function StaffDesktop() {
  const [station, setStation] = useState('lab');
  const [q, setQ] = useState('');
  const [slot, setSlot] = useState('all');
  const [done, setDone] = useState({ lab: { a2: { type: 'full' } } });
  const [toast, flash] = useToast();
  const f = useRecordFlow('', flash, setDone);
  const stLabel = STATIONS.find((s) => s.id === station).label;
  const doneMap = done[station] || {};
  const need = TODAY_LIST.filter((p) => stationKeys(station, p.pkg));
  const doneCount = need.filter((p) => doneMap[p.id]).length;
  const pkgCounts = useMemo(() => TODAY_LIST.reduce((a, p) => ({ ...a, [p.pkg]: (a[p.pkg] || 0) + 1 }), {}), []);
  const qq = q.trim().toLowerCase();
  const rows = TODAY_LIST.filter((p) => (slot === 'all' || p.slot === slot) && (!qq || `${p.name} ${p.hn} ${p.appt}`.toLowerCase().includes(qq)));
  const cur = TODAY_LIST.find((p) => p.id === f.curId) || TODAY_LIST[0];

  return (
    <div style={{ background: 'var(--ground-2)', minHeight: '100%' }}>
      <header className="staff-head">
        <div className="app-head-in" style={{ maxWidth: 1320, padding: '12px 32px' }}>
          <div className="row" style={{ gap: 12, flex: '1 1 320px' }}>
            <BrandMark size={38} />
            <div className="stack" style={{ lineHeight: 1.3 }}><strong style={{ fontSize: 17 }}>Doctor Assist · จุดตรวจสุขภาพ</strong><span className="sub">พฤหัสบดี 17 ธ.ค. 2569 · รพ.ทั่วไปขนาดใหญ่กล้วยน้ำไท</span></div>
          </div>
          <label className="row" style={{ gap: 10, background: 'var(--navy-2)', borderRadius: 12, padding: '6px 6px 6px 14px', fontSize: 14, color: '#DCE2FA', whiteSpace: 'nowrap' }}>จุดของฉัน
            <select className="select" style={{ height: 40, minWidth: 260, border: 'none', fontWeight: 600 }} value={station} onChange={(e) => { setStation(e.target.value); f.setView('list'); }}>
              {STATIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
          <div className="row" style={{ gap: 10 }}><span style={{ fontSize: 14, color: '#DCE2FA' }}>[ชื่อเจ้าหน้าที่]</span><span className="avatar" style={{ width: 36, height: 36, background: 'var(--navy-2)', fontSize: 13 }}>จน</span></div>
        </div>
      </header>
      <main className="page" style={{ maxWidth: 1320 }}>
        <section aria-label="สรุปนัดวันนี้" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 14 }}>
          <Stat dark label="นัดตรวจสุขภาพวันนี้" value={TODAY_LIST.length} sub={Object.keys(pkgCounts).sort().map((c) => `${c} ${pkgCounts[c]}`).join(' · ')} />
          <Stat label="ต้องตรวจที่จุดนี้" value={need.length} sub="ตามแพ็กเกจของแต่ละคน" />
          <Stat label="บันทึกผลแล้ว" value={doneCount} sub="ที่จุดนี้" color="var(--ok)" />
          <Stat label="ยังไม่บันทึก" value={need.length - doneCount} sub="ที่จุดนี้" color="#A35A00" />
        </section>

        {f.view === 'list' && (
          <section className="card stack" style={{ padding: '22px 24px', gap: 16, border: 'none' }} aria-labelledby="list-h">
            <div className="row wrap" style={{ justifyContent: 'space-between', gap: 12 }}>
              <div className="stack" style={{ gap: 2 }}>
                <h1 id="list-h" style={{ fontSize: 24 }}>รายชื่อผู้รับบริการที่นัดวันนี้</h1>
                <span className="muted" style={{ fontSize: 14 }}>ค้นหาแล้วกด “เลือกตรวจ” เพื่อบันทึกผลที่ {stLabel}</span>
              </div>
              <label className="row" style={{ flex: '0 1 420px', gap: 8, height: 50, padding: '0 14px', border: '1px solid #C9D1E3', borderRadius: 12 }}>
                <Icon name="search" size={20} color="#4A5270" /><span className="sr">ค้นหาผู้รับบริการ</span>
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ค้นหาชื่อ / HN / เลขนัด" style={{ flex: 1, border: 'none', outline: 'none', fontSize: 16, background: 'transparent' }} />
              </label>
            </div>
            <div className="seg" role="group" aria-label="ช่วงเวลารายงานตัว">
              {['all', ...SLOTS].map((s) => <button key={s} type="button" className="seg-btn" style={{ height: 40, fontSize: 14 }} aria-pressed={slot === s} onClick={() => setSlot(s)}>{s === 'all' ? 'ทั้งหมด' : s} · {s === 'all' ? TODAY_LIST.length : TODAY_LIST.filter((p) => p.slot === s).length} คน</button>)}
            </div>
            <div style={{ overflowX: 'auto', width: '100%', minWidth: 0 }}>
              <table className="tbl">
                <thead><tr><th>ผู้รับบริการ</th><th>เลขนัด</th><th>แพ็กเกจ</th><th>รายงานตัว</th><th>ที่จุดนี้</th><th><span className="sr">การทำงาน</span></th></tr></thead>
                <tbody>
                  {rows.map((p) => {
                    const keys = stationKeys(station, p.pkg); const rec = doneMap[p.id]; const s = keys ? statusOf(rec) : { t: 'ไม่มีในแพ็กเกจ', c: 'muted' };
                    return (
                      <tr key={p.id}>
                        <td><div className="row" style={{ gap: 12 }}><Avatar text={p.initial} size={40} /><div className="stack"><strong>{p.name}</strong><span className="small muted">HN {p.hn} · {p.sex} {p.age} ปี</span></div></div></td>
                        <td className="muted num">{p.appt}</td>
                        <td><span className="tag pkg">{p.pkg} · {DA_PKGS[p.pkg].range}</span></td>
                        <td className="num" style={{ whiteSpace: 'nowrap' }}>{p.slot}</td>
                        <td><span className={`pill ${s.c}`}>{s.t}</span></td>
                        <td style={{ textAlign: 'right' }}>{keys && <button type="button" className={`btn ${rec ? 'btn-outline' : 'btn-primary'}`} onClick={() => { f.setCurId(p.id); f.setView('record'); }}>{rec ? 'ดู / แก้ไข' : 'เลือกตรวจ'}</button>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {rows.length === 0 && <p className="muted" style={{ padding: 28, textAlign: 'center', background: '#F7F9FD', borderRadius: 12 }}>ไม่พบผู้รับบริการที่ตรงกับ “{q}” ในนัดวันนี้</p>}
          </section>
        )}

        {f.view === 'record' && (
          <RecordDesktop key={`${cur.id}-${station}`} p={cur} station={station} stLabel={stLabel}
            onBack={() => f.setView('list')}
            onSaved={(res) => {
              const part = res.filled < res.total;
              setDone((d) => ({ ...d, [station]: { ...(d[station] || {}), [cur.id]: { type: part ? 'partial' : 'full' } } }));
              if (part) { f.setRb({ sel: {}, date: '2026-12-22', time: '07:30', missing: res.missing }); f.setView('rebook'); flash(`บันทึกผล ${res.filled} รายการแล้ว · นัดมาตรวจเพิ่มได้เลย`); }
              else { f.setView('list'); flash(`บันทึกผลของ ${cur.name} แล้ว`); }
            }} />
        )}

        {f.view === 'rebook' && (
          <section className="card stack" style={{ padding: 24, gap: 18, border: 'none' }} aria-labelledby="rb-h">
            <div className="stack" style={{ gap: 4 }}>
              <h1 id="rb-h" style={{ fontSize: 22 }}>นัดมาตรวจเพิ่ม · {cur.name}</h1>
              <span className="muted">วันนี้ตรวจไม่ครบ เลือกรายการและวันที่จะมาตรวจครั้งถัดไป</span>
            </div>
            <RebookPanel missing={f.rb.missing || []} sel={f.rb.sel} setSel={(sel) => f.setRb({ ...f.rb, sel })}
              date={f.rb.date} time={f.rb.time} setDate={(date) => f.setRb({ ...f.rb, date })} setTime={(time) => f.setRb({ ...f.rb, time })} />
            <div className="row wrap" style={{ gap: 10, justifyContent: 'flex-end', paddingTop: 8, borderTop: '1px solid var(--line)' }}>
              <button type="button" className="btn btn-ghost" onClick={() => { f.setView('list'); flash('ส่งให้พยาบาลนัดตรวจเพิ่มภายหลัง'); }}>ให้พยาบาลนัดภายหลัง</button>
              <button type="button" className="btn btn-primary" disabled={!(f.rb.missing || []).some((m) => f.rb.sel[m] !== false)} onClick={() => {
                setDone((d) => ({ ...d, [station]: { ...(d[station] || {}), [cur.id]: { type: 'booked', date: thShort(f.rb.date) } } }));
                f.setView('list'); flash(`นัด ${cur.name} มาตรวจเพิ่ม ${thLong(f.rb.date)} ${f.rb.time} น. แล้ว`);
              }}>บันทึกนัดตรวจเพิ่ม</button>
            </div>
          </section>
        )}
      </main>
      {toast}
    </div>
  );
}

function Stat({ label, value, sub, color, dark }) {
  return (
    <div className="stack" style={{ background: dark ? 'var(--navy)' : '#fff', color: dark ? '#fff' : 'var(--ink)', borderRadius: 16, padding: '18px 20px', gap: 4 }}>
      <span style={{ fontSize: 15, color: dark ? '#DCE2FA' : 'var(--ink-2)' }}>{label}</span>
      <span className="row" style={{ alignItems: 'baseline', gap: 8 }}><strong className="num" style={{ fontSize: 40, lineHeight: 1.1, color: dark ? '#fff' : color }}>{value}</strong>คน</span>
      <span className="small" style={{ color: dark ? '#C5CDF0' : 'var(--ink-2)' }}>{sub}</span>
    </div>
  );
}

function RecordDesktop({ p, station, stLabel, onBack, onSaved }) {
  const [res] = useResults(stationKeys(station, p.pkg) || [], sexCode(p));
  const n = res.filled; const tot = res.total; const part = n > 0 && n < tot;
  return (
    <section className="card stack" style={{ padding: 24, gap: 18, border: 'none' }} aria-labelledby="rec-h">
      <div className="row wrap" style={{ gap: 16, background: 'var(--ground)', borderRadius: 14, padding: '16px 18px' }}>
        <Avatar text={p.initial} size={56} />
        <div className="stack grow" style={{ flex: '1 1 320px', gap: 2 }}>
          <h1 id="rec-h" style={{ fontSize: 22 }}>{p.name}</h1>
          <span className="muted" style={{ fontSize: 14 }}>HN {p.hn} · {p.sex} {p.age} ปี · เลขนัด {p.appt} · {p.pkg} {DA_PKGS[p.pkg].range}</span>
        </div>
        <span className="pill muted" style={{ background: '#fff' }}>แพ้ยา: ไม่มี</span>
      </div>
      <div className="row wrap" style={{ justifyContent: 'space-between', gap: 8 }}>
        <h2 style={{ fontSize: 19 }}>บันทึกผลตรวจ · {stLabel}</h2>
        <span className="muted" role="status" style={{ fontSize: 14 }}>กรอกแล้ว {n} จาก {tot} รายการ · ตามแพ็กเกจ {p.pkg}</span>
      </div>
      <div className="progress" style={{ marginTop: -8 }}><span style={{ width: `${Math.round((n / (tot || 1)) * 100)}%` }} /></div>
      <ResultForm res={res} />
      <label className="field">หมายเหตุ (ถ้ามี)<input className="input" placeholder="เช่น เจาะเลือดซ้ำ 1 ครั้ง" /></label>
      {part && (
        <div className="row wrap note-warn" style={{ gap: '12px 16px', alignItems: 'flex-end' }}>
          <div className="stack" style={{ flex: '1 1 320px', gap: 4 }}>
            <strong style={{ color: 'var(--warn)' }}>ยังไม่มีผล {tot - n} รายการ</strong>
            <span style={{ fontSize: 14 }}>หลังบันทึก ระบบจะให้นัดวันมาตรวจเพิ่มสำหรับรายการที่ยังไม่มีผลได้ทันที</span>
          </div>
          <label className="field" style={{ flex: '1 1 260px', color: 'var(--ink)' }}>เหตุผลที่ตรวจไม่ครบ
            <select className="select" style={{ borderColor: '#E3C08A' }}><option>ผู้รับบริการไม่ได้งดอาหาร</option><option>ผู้รับบริการไม่ได้นำสิ่งส่งตรวจมา</option><option>เครื่องมือ / ห้องตรวจไม่พร้อม</option><option>ผู้รับบริการขอกลับก่อน</option><option>อื่นๆ</option></select>
          </label>
        </div>
      )}
      <div className="row wrap" style={{ gap: 10, paddingTop: 8, borderTop: '1px solid var(--line)' }}>
        <button type="button" className="btn btn-outline" onClick={onBack}><Icon name="left" />กลับรายชื่อ</button>
        <span className="grow" />
        {station === 'lab' && <button type="button" className="btn btn-ghost"><Icon name="printer" />พิมพ์สติกเกอร์</button>}
        <button type="button" className={`btn ${part ? 'btn-warn' : 'btn-primary'}`} disabled={n === 0} onClick={() => onSaved(res)}>
          <Icon name="check" stroke={2.5} />{n === 0 ? 'กรอกผลอย่างน้อย 1 รายการ' : part ? 'บันทึก · ตรวจไม่ครบ' : 'บันทึกผล'}
        </button>
      </div>
    </section>
  );
}

/* ================= Mobile (with camera) ================= */
export function StaffMobile() {
  const [view, setView] = useState('list'); // list | scan | record | saved | rebook
  const [tab, setTab] = useState('wait');
  const [done, setDone] = useState({ a2: { type: 'full' } });
  const [curId, setCurId] = useState('a1');
  const [last, setLast] = useState(null);
  const [rb, setRb] = useState({ sel: {}, date: '2026-12-22', time: '07:30', missing: [] });
  const cur = TODAY_LIST.find((p) => p.id === curId);
  const list = TODAY_LIST.filter((p) => (tab === 'all' ? true : tab === 'done' ? !!done[p.id] : !done[p.id]));
  const recorded = Object.keys(done).length;

  const head = (
    <div className="m-head staff">
      <BrandMark size={32} />
      <div className="stack grow" style={{ lineHeight: 1.3 }}><strong>{view === 'scan' ? 'สแกน QR ผู้รับบริการ' : view === 'list' ? 'Dr.Assist · เจ้าหน้าที่' : 'บันทึกผลที่จุด'}</strong><span style={{ fontSize: 13, color: '#C5CDF0' }}>จุดที่ 3 · เจาะเลือด / เก็บสิ่งส่งตรวจ</span></div>
      {view === 'list' && <button type="button" className="icon-btn" aria-label="ออกจากระบบ" style={{ background: 'var(--navy-2)', color: '#fff' }}><Icon name="logout" size={20} /></button>}
    </div>
  );
  const back = (to, label) => <button type="button" className="btn btn-ghost" style={{ alignSelf: 'flex-start', border: 'none', background: 'transparent', color: 'var(--primary)', paddingLeft: 4 }} onClick={() => setView(to)}><Icon name="left" size={20} />{label}</button>;

  if (view === 'scan') {
    return (
      <>{head}
        <div className="m-body">
          {back('list', 'รายชื่อนัดวันนี้')}
          <div className="scan-box" style={{ height: 380 }}>
            <span className="pill" style={{ position: 'absolute', top: 14, left: 14, color: '#fff', background: 'rgba(255,255,255,.14)' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#4ADE80' }} />กล้องพร้อมใช้งาน</span>
            <div className="scan-frame" aria-hidden="true"><i /><i /><i /><i /><span className="scan-line" /></div>
            <span style={{ position: 'absolute', bottom: 18, left: 0, right: 0, textAlign: 'center', color: '#DCE2FA' }}>ให้ผู้รับบริการแสดง QR นัดตรวจไว้ในกรอบ</span>
          </div>
          <button type="button" className="btn btn-primary btn-lg" onClick={() => { setCurId('a1'); setView('record'); }}><Icon name="scan" size={20} />จำลองการสแกน</button>
          <div className="row muted" style={{ gap: 10, fontSize: 14 }}><span className="grow" style={{ height: 1, background: 'var(--line-2)' }} />หรือกรอก HN / เลขนัด<span className="grow" style={{ height: 1, background: 'var(--line-2)' }} /></div>
          <div className="row" style={{ gap: 8 }}>
            <label className="grow"><span className="sr">HN หรือเลขนัด</span><input className="input" inputMode="numeric" placeholder="กรอก HN / เลขนัด" style={{ height: 52 }} /></label>
            <button type="button" className="btn btn-primary btn-lg" onClick={() => { setCurId('a1'); setView('record'); }}>ตกลง</button>
          </div>
        </div>
      </>
    );
  }

  if (view === 'record') {
    return (<>{head}<RecordMobile key={cur.id} p={cur} onBack={() => setView('list')} onSaved={(res) => {
      const part = res.filled < res.total;
      setDone({ ...done, [cur.id]: { type: part ? 'partial' : 'full' } });
      setLast(res);
      if (part) { setRb({ sel: {}, date: '2026-12-22', time: '07:30', missing: res.missing }); setView('rebook'); } else setView('saved');
    }} /></>);
  }

  if (view === 'saved') {
    return (
      <>{head}
        <div className="m-body" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 14 }}>
          <span className="avatar" style={{ width: 76, height: 76, background: 'var(--ok-strong)' }}><Icon name="check" size={40} color="#fff" stroke={2.5} /></span>
          <h1 role="status" style={{ fontSize: 22 }}>{rb.booked ? `นัดตรวจเพิ่ม ${rb.booked} แล้ว` : 'บันทึกผลแล้ว'}</h1>
          <p className="muted" style={{ lineHeight: 1.5 }}>{cur.name} · HN {cur.hn}<br />บันทึกผล {last ? last.filled : 0} รายการ{last && last.abnCount ? ` · นอกเกณฑ์ ${last.abnCount}` : ''}</p>
          <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => { setRb({ ...rb, booked: '' }); setView('scan'); }}>สแกนคนถัดไป</button>
          <button type="button" className="btn btn-ghost btn-block" style={{ border: 'none', color: 'var(--primary)' }} onClick={() => { setRb({ ...rb, booked: '' }); setView('list'); }}>กลับรายชื่อนัดวันนี้</button>
        </div>
      </>
    );
  }

  if (view === 'rebook') {
    const any = rb.missing.some((m) => rb.sel[m] !== false);
    return (
      <>{head}
        <div className="m-body">
          <div className="note-warn stack" role="status" style={{ gap: 4 }}>
            <strong style={{ fontSize: 17, color: 'var(--warn)' }}>บันทึกผลแล้ว {last?.filled} รายการ · ยังไม่มีผล {rb.missing.length} รายการ</strong>
            <span style={{ fontSize: 14 }}>{cur.name} · นัดวันมาตรวจรายการที่เหลือได้เลย</span>
          </div>
          <section className="m-card">
            <RebookPanel missing={rb.missing} sel={rb.sel} setSel={(sel) => setRb({ ...rb, sel })} date={rb.date} time={rb.time} setDate={(date) => setRb({ ...rb, date })} setTime={(time) => setRb({ ...rb, time })} />
          </section>
        </div>
        <div className="m-foot">
          <button type="button" className="btn btn-ghost btn-lg" onClick={() => setView('saved')}>ให้พยาบาลนัด</button>
          <button type="button" className="btn btn-primary btn-lg grow" disabled={!any} onClick={() => { setDone({ ...done, [cur.id]: { type: 'booked', date: thShort(rb.date) } }); setRb({ ...rb, booked: thShort(rb.date) }); setView('saved'); }}>บันทึกนัดตรวจเพิ่ม</button>
        </div>
      </>
    );
  }

  return (
    <>{head}
      <div className="m-body" style={{ paddingBottom: 100 }}>
        <label className="m-card field" style={{ padding: '12px 14px', fontWeight: 400, color: 'var(--ink-2)', fontSize: 13 }}>จุดของฉัน
          <select className="select" style={{ fontWeight: 600, fontSize: 16 }}>{STATIONS.map((s) => <option key={s.id}>{s.label}</option>)}</select>
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
          {[[TODAY_LIST.length, 'นัดวันนี้', 'var(--ink)'], [recorded, 'บันทึกแล้ว', 'var(--ok)'], [TODAY_LIST.length - recorded, 'ยังไม่บันทึก', '#A35A00']].map(([v, t, c]) => (
            <div key={t} className="m-card stack" style={{ padding: 12, alignItems: 'center', gap: 2, border: 'none' }}><strong className="num" style={{ fontSize: 26, color: c }}>{v}</strong><span className="small muted">{t}</span></div>
          ))}
        </div>
        <label className="row m-card" style={{ padding: '0 14px', height: 48, gap: 8, border: 'none' }}><Icon name="search" color="#4A5270" /><span className="sr">ค้นหา</span><input placeholder="ค้นหาชื่อ / HN / เลขนัด" style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent' }} /></label>
        <div className="row" style={{ gap: 8 }} role="group" aria-label="ตัวกรอง">
          {[['wait', 'ยังไม่บันทึก'], ['done', 'บันทึกแล้ว'], ['all', 'ทั้งหมด']].map(([id, t]) => <button key={id} type="button" className="seg-btn" style={{ height: 40, fontSize: 14 }} aria-pressed={tab === id} onClick={() => setTab(id)}>{t}</button>)}
        </div>
        <ul className="list-plain m-card" style={{ padding: 0, overflow: 'hidden', border: 'none' }}>
          {list.map((p) => {
            const s = statusOf(done[p.id]);
            return (
              <li key={p.id} style={{ borderBottom: '1px solid #EEF1F7' }}>
                <button type="button" onClick={() => { setCurId(p.id); setView('record'); }} className="row" style={{ width: '100%', gap: 12, padding: '12px 14px', border: 'none', background: '#fff', textAlign: 'left', cursor: 'pointer' }}>
                  <Avatar text={p.initial} size={44} />
                  <span className="stack grow"><strong>{p.name}</strong><span className="small muted">HN {p.hn} · {p.sex} {p.age} ปี · {p.pkg}</span></span>
                  <span className="stack" style={{ alignItems: 'flex-end', gap: 3 }}><span className={`pill ${s.c}`} style={{ fontSize: 12 }}>{s.t.split(' · ')[0]}</span><span className="small muted">นัด {p.slot}</span></span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <nav className="tabbar" aria-label="เมนูหลัก" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', alignItems: 'end' }}>
        <a href="#nav" aria-current="page"><Icon name="home" size={22} />หน้าแรก</a>
        <a href="#nav"><Icon name="clock" size={22} />ประวัติ</a>
        <button type="button" className="fab" aria-label="สแกน QR" onClick={() => setView('scan')}><Icon name="scan" size={28} /></button>
        <a href="#nav"><Icon name="calendar" size={22} />นัดหมาย</a>
        <a href="#nav"><Icon name="menu" size={22} />เมนู</a>
      </nav>
    </>
  );
}

function RecordMobile({ p, onBack, onSaved }) {
  const init = p.id === 'a1' ? { hb: '13.8', wbc: '7.2', plt: '250', fpg: '112' } : {};
  const [res] = useResults(stationKeys('lab', p.pkg) || [], sexCode(p), init);
  const n = res.filled; const tot = res.total; const part = n > 0 && n < tot;
  return (
    <>
      <div className="m-body">
        <button type="button" className="btn btn-ghost" style={{ alignSelf: 'flex-start', border: 'none', background: 'transparent', color: 'var(--primary)', paddingLeft: 4 }} onClick={onBack}><Icon name="left" size={20} />รายชื่อนัดวันนี้</button>
        <section className="m-card row" style={{ gap: 12, padding: 14, border: 'none' }}>
          <Avatar text={p.initial} size={54} />
          <div className="stack" style={{ gap: 2, minWidth: 0 }}>
            <strong style={{ fontSize: 18 }}>{p.name}</strong>
            <span className="small muted">HN {p.hn} · {p.sex} {p.age} ปี · {p.pkg}</span>
            <span className="row" style={{ gap: 6, marginTop: 2 }}><span className="pill muted" style={{ fontSize: 12 }}>แพ้ยา: ไม่มี</span><span className="pill ok" style={{ fontSize: 12 }}>สแกนแล้ว 08:16 น.</span></span>
          </div>
        </section>
        <section className="m-card stack" style={{ padding: 14, gap: 8, border: 'none' }}>
          <div className="row" style={{ justifyContent: 'space-between' }}><h2 style={{ fontSize: 16 }}>บันทึกผลตรวจ</h2><span className="muted" role="status" style={{ fontSize: 14 }}>กรอกแล้ว {n}/{tot}</span></div>
          <div className="progress"><span style={{ width: `${Math.round((n / (tot || 1)) * 100)}%` }} /></div>
          <ResultForm res={res} compact />
        </section>
      </div>
      <div className="m-foot">
        <button type="button" className="btn btn-ghost btn-lg" onClick={onBack}>กลับ</button>
        <button type="button" className={`btn btn-lg grow ${part ? 'btn-warn' : 'btn-primary'}`} disabled={n === 0} onClick={() => onSaved(res)}>{n === 0 ? 'กรอกผลอย่างน้อย 1 รายการ' : part ? 'บันทึก · ตรวจไม่ครบ' : 'บันทึกผล'}</button>
      </div>
    </>
  );
}
