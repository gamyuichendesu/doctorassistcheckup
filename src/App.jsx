import { useEffect, useState } from 'react';
import Icon, { BrandMark } from './components/Icons.jsx';
import { PhoneFrame } from './components/ui.jsx';
import NurseQueue from './screens/NurseQueue.jsx';
import { PatientMobile, PatientDayOf } from './screens/Patient.jsx';
import { StaffDesktop, StaffMobile } from './screens/Staff.jsx';

/** ขั้นตอนของโฟลว์ตรวจสุขภาพ — devices: อุปกรณ์ที่หน้าจอนั้นรองรับ */
const STEPS = [
  { id: 1, title: 'ยืนยันนัด / จัดการคิว', who: 'พยาบาล', devices: ['desktop'],
    note: 'แยกการ์ดตรวจทั่วไปและตรวจสุขภาพ ดูข้อมูลที่คนไข้กรอกมา ยืนยันนัด เลือกรายการตรวจและแบ่งตรวจหลายวัน เลื่อนนัด เพิ่มนัด และจองตรวจเพิ่มกรณีตรวจไม่ครบ' },
  { id: 2, title: 'ลงทะเบียน + นัดหมาย', who: 'ผู้รับบริการ', devices: ['mobile'],
    note: 'ลงทะเบียนตรวจสุขภาพให้ตัวเองหรือคนในครอบครัว (ตัวเอง: แพ็กเกจตามวัย › สถานที่และวันที่ › ยืนยัน · ครอบครัว: เพิ่ม consent PDPA ก่อน) ดูสถานะนัด QR และยกเลิก/เลื่อนนัด' },
  { id: 3, title: 'วันตรวจ · บันทึกผล', who: 'เจ้าหน้าที่', devices: ['desktop', 'mobile'],
    note: 'Desktop ไม่มีกล้อง: ค้นหาชื่อ/HN/เลขนัดแล้วเลือกคนไข้ · Mobile: สแกน QR กรอกผลรายการเทียบเกณฑ์ ถ้าตรวจไม่ครบนัดวันมาตรวจเพิ่มได้ทันที' },
  { id: 4, title: 'วันตรวจ · แสดง QR', who: 'ผู้รับบริการ', devices: ['mobile'],
    note: 'ผู้รับบริการเปิด QR ให้เจ้าหน้าที่สแกนทุกจุด พร้อมเวลารายงานตัว จุดตรวจของแพ็กเกจ และสิ่งที่ต้องเตรียม' },
];

function readHash() {
  const m = window.location.hash.match(/step-(\d)(?:-(desktop|mobile))?/);
  const step = m ? Math.min(4, Math.max(1, Number(m[1]))) : 1;
  const s = STEPS[step - 1];
  const device = m && m[2] && s.devices.includes(m[2]) ? m[2] : s.devices[0];
  return { step, device };
}

export default function App() {
  const [{ step, device }, setNav] = useState(readHash);
  const [collapsed, setCollapsed] = useState(() => { try { return localStorage.getItem('da-steps-collapsed') === '1'; } catch (e) { return false; } });
  const toggleBar = () => setCollapsed((c) => { try { localStorage.setItem('da-steps-collapsed', c ? '0' : '1'); } catch (e) { /* ignore */ } return !c; });
  useEffect(() => {
    const on = () => setNav(readHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = (n, d) => {
    const s = STEPS[n - 1];
    const dev = d && s.devices.includes(d) ? d : s.devices.includes(device) ? device : s.devices[0];
    window.location.hash = `step-${n}-${dev}`;
    window.scrollTo(0, 0);
  };
  const s = STEPS[step - 1];

  let screen;
  if (step === 1) screen = <NurseQueue />;
  if (step === 2) screen = <Mobile s={s}><PatientMobile onGoDayOf={() => go(4, 'mobile')} /></Mobile>;
  if (step === 3) screen = device === 'desktop' ? <StaffDesktop /> : <Mobile s={s}><StaffMobile /></Mobile>;
  if (step === 4) screen = <Mobile s={s}><PatientDayOf /></Mobile>;

  return (
    <>
      {collapsed && (
        <button type="button" className="shell-peek" onClick={toggleBar} aria-expanded="false" aria-controls="shell-top">
          <span className="dot">{step}</span>{s.title}<span className="muted">· {device === 'desktop' ? 'Desktop' : 'Mobile'}</span><Icon name="down" size={16} />
        </button>
      )}
      <div className="shell-top" id="shell-top" hidden={collapsed}>
        <div className="shell-top-in">
          <span className="brand"><BrandMark /><span>Doctor Assist<small>Prototype · ระบบตรวจสุขภาพ</small></span></span>
          <nav className="steps" aria-label="ขั้นตอน">
            {STEPS.map((x) => (
              <button key={x.id} type="button" className="step" aria-current={x.id === step ? 'step' : undefined} onClick={() => go(x.id)}>
                <span className="dot">{x.id}</span><span>{x.title}<span className="who">{x.who}</span></span>
              </button>
            ))}
          </nav>
          <div className="device" role="group" aria-label="สลับมุมมองอุปกรณ์">
            {['desktop', 'mobile'].map((d) => (
              <button key={d} type="button" aria-pressed={device === d} disabled={!s.devices.includes(d)} onClick={() => go(step, d)}
                title={s.devices.includes(d) ? undefined : 'ขั้นตอนนี้ไม่มีมุมมองนี้'}>
                <Icon name={d} size={16} />{d === 'desktop' ? 'Desktop' : 'Mobile'}
              </button>
            ))}
          </div>
          <button type="button" className="icon-btn" aria-label="ยุบแถบขั้นตอน" aria-expanded="true" aria-controls="shell-top" onClick={toggleBar} title="ยุบแถบขั้นตอน">
            <Icon name="down" size={20} style={{ transform: 'rotate(180deg)' }} />
          </button>
        </div>
      </div>
      <div className={`stage${collapsed ? ' stage-full' : ''}`} key={`${step}-${device}`}>{screen}</div>
      <div className="step-footer" style={{ paddingTop: 24 }}>
        {step > 1 ? <button type="button" className="btn btn-ghost" onClick={() => go(step - 1)}><Icon name="left" />{STEPS[step - 2].title}</button> : <span />}
        {step < 4 && <button type="button" className="btn btn-primary" onClick={() => go(step + 1)}>ขั้นถัดไป: {STEPS[step].title}<Icon name="right" /></button>}
      </div>
    </>
  );
}

function Mobile({ s, children }) {
  return (
    <div className="stage-mobile">
      <div className="stage-note">
        <span className="pill info" style={{ alignSelf: 'flex-start' }}>{s.who} · มุมมองมือถือ</span>
        <h2>{s.title}</h2>
        <p>{s.note}</p>
      </div>
      <PhoneFrame label={`หน้าจอมือถือ: ${s.title}`}>{children}</PhoneFrame>
    </div>
  );
}
