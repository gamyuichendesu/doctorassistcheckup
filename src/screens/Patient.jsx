import { useState } from 'react';
import Icon, { BrandMark } from '../components/Icons.jsx';
import { Avatar, Modal, PrepAdvice } from '../components/ui.jsx';
import { DA_PKGS } from '../data/packages.js';
import { ME } from '../data/mock.js';

const K = DA_PKGS[ME.pkg];
const STATUS_TABS = [['all', 'ทั้งหมด', 2], ['pending', 'รอยืนยัน', 1], ['ok', 'ยืนยันแล้ว', 1], ['done', 'ตรวจแล้ว', 0], ['cancel', 'ยกเลิก', 0]];
const NAV = [['calendar', 'การนัดหมาย'], ['pulse', 'รับบริการ'], ['card', 'ชำระเงิน'], ['doc', 'เอกสารออนไลน์'], ['user', 'ข้อมูลส่วนตัว']];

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

/* ================= Desktop ================= */
export function PatientDesktop() {
  const [tab, setTab] = useState('all');
  const [open, setOpen] = useState(false);
  const showOk = tab === 'all' || tab === 'ok';
  const showPending = tab === 'all' || tab === 'pending';
  const n = (showOk ? 1 : 0) + (showPending ? 1 : 0);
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
          {STATUS_TABS.map(([id, t, c]) => <button key={id} type="button" className="seg-btn" aria-pressed={tab === id} onClick={() => setTab(id)}>{t} ({c})</button>)}
        </div>
        <p className="muted">รายการทั้งหมด <strong style={{ color: 'var(--primary)' }}>{n}</strong> รายการ</p>
        {n === 0 && <div className="card" style={{ padding: 48, textAlign: 'center', borderStyle: 'dashed' }}><span className="muted">ยังไม่มีนัดหมายในสถานะนี้</span></div>}
        {showOk && (
          <article className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '20px 32px', padding: '24px 28px', alignItems: 'center' }}>
            <div className="stack" style={{ gap: 10 }}>
              <div className="row wrap" style={{ gap: 10 }}>
                <h2 style={{ fontSize: 19 }}>ตรวจสุขภาพ · {ME.pkg} {K.name}</h2>
                <span className="pill ok"><Icon name="check" size={13} stroke={3} />ยืนยันแล้ว</span>
              </div>
              <dl className="dl">
                <dt>วันที่</dt><dd><strong>{ME.date}</strong></dd>
                <dt>รายงานตัว</dt><dd><strong>{ME.report}</strong></dd>
                <dt>สถานที่</dt><dd>{ME.place}</dd>
              </dl>
            </div>
            <div className="row wrap" style={{ gap: 20, justifyContent: 'space-between' }}>
              <dl className="dl" style={{ flex: '1 1 240px' }}>
                <dt>โรงพยาบาล</dt><dd>รพ.ทั่วไปขนาดใหญ่กล้วยน้ำไท</dd>
                <dt>แพ็กเกจ</dt><dd>{K.items} รายการตรวจ</dd>
                <dt>เตรียมตัว</dt><dd style={{ color: 'var(--warn)' }}>งดอาหารหลัง 4 ทุ่ม · นำบัตรประชาชนและยาประจำ</dd>
              </dl>
              <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}><Icon name="qr" />ดู QR และรายละเอียด</button>
            </div>
          </article>
        )}
        {showPending && (
          <article className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '20px 32px', padding: '24px 28px', alignItems: 'center' }}>
            <div className="stack" style={{ gap: 10 }}>
              <div className="row wrap" style={{ gap: 10 }}><h2 style={{ fontSize: 19 }}>ตรวจใหม่ · ยังไม่ระบุแพทย์</h2><span className="pill warn">รอยืนยัน</span></div>
              <dl className="dl"><dt>วันที่ขอนัด</dt><dd><strong>อังคาร 22 ธ.ค. 2569</strong></dd><dt>เวลา</dt><dd><strong>13:20 – 13:30 น.</strong></dd></dl>
            </div>
            <div className="row wrap" style={{ gap: 20, justifyContent: 'space-between' }}>
              <p className="muted" style={{ flex: '1 1 240px', lineHeight: 1.5 }}>เจ้าหน้าที่กำลังจัดแพทย์และคลินิกให้ จะแจ้งเตือนทันทีเมื่อยืนยันนัด</p>
              <button type="button" className="btn btn-danger">ยกเลิกคำขอ</button>
            </div>
          </article>
        )}
      </main>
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
    </div>
  );
}

/* ================= Mobile ================= */
export function PatientMobile({ onGoDayOf }) {
  const [view, setView] = useState('list');
  const [tab, setTab] = useState('all');
  const [more, setMore] = useState(false);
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
      </>
    );
  }
  const showOk = tab === 'all' || tab === 'ok';
  const showPending = tab === 'all' || tab === 'pending';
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
        <div className="row" style={{ gap: 8, overflowX: 'auto' }} role="group" aria-label="สถานะนัดหมาย">
          {STATUS_TABS.slice(0, 4).map(([id, t, c]) => <button key={id} type="button" className="seg-btn" style={{ flex: 'none', height: 40, fontSize: 14 }} aria-pressed={tab === id} onClick={() => setTab(id)}>{t} {c}</button>)}
        </div>
        {showOk && (
          <button type="button" className="m-card stack" onClick={() => setView('detail')} style={{ gap: 12, textAlign: 'left', cursor: 'pointer' }}>
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }}>
              <div className="stack"><strong style={{ fontSize: 17 }}>ตรวจสุขภาพ</strong><span className="muted" style={{ fontSize: 14 }}>{ME.pkg} {K.name} · {K.items} รายการ</span></div>
              <span className="pill ok">ยืนยันแล้ว</span>
            </div>
            <div className="stack" style={{ gap: 6 }}>
              <span className="row" style={{ gap: 8 }}><Icon name="calendar" size={16} color="#4A5270" />{ME.date}</span>
              <span className="row" style={{ gap: 8 }}><Icon name="clock" size={16} color="#4A5270" />รายงานตัว {ME.report}</span>
              <span className="row muted" style={{ gap: 8 }}><Icon name="pin" size={16} />รพ.กล้วยน้ำไท · OPD ชั้น 1</span>
            </div>
            <span className="tag warn" style={{ fontWeight: 400, padding: '8px 12px', borderRadius: 10 }}>งดอาหารหลัง 4 ทุ่ม คืนวันพุธที่ 16 ธ.ค.</span>
            <span className="btn btn-primary btn-block"><Icon name="qr" />ดู QR และรายละเอียด</span>
          </button>
        )}
        {showPending && (
          <article className="m-card stack" style={{ gap: 10 }}>
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div className="stack"><strong style={{ fontSize: 17 }}>ตรวจใหม่</strong><span className="muted" style={{ fontSize: 14 }}>ยังไม่ระบุแพทย์</span></div>
              <span className="pill warn">รอยืนยัน</span>
            </div>
            <span>อังคาร 22 ธ.ค. 2569 · 13:20 – 13:30 น.</span>
            <span className="muted" style={{ fontSize: 14 }}>จะแจ้งเตือนเมื่อเจ้าหน้าที่ยืนยันนัด</span>
          </article>
        )}
      </div>
      <nav className="tabbar" aria-label="เมนูหลัก" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
        {[['calendar', 'การนัดหมาย'], ['card', 'ชำระเงิน'], ['doc', 'เอกสาร'], ['user', 'ข้อมูลส่วนตัว']].map(([ic, t], i) => (
          <a key={t} href="#nav" aria-current={i === 0 ? 'page' : undefined}><Icon name={ic} size={22} />{t}</a>
        ))}
      </nav>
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
