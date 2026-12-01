import { useEffect, useState } from 'react';
import Icon, { BrandMark } from './components/Icons.jsx';
import { PhoneFrame } from './components/ui.jsx';
import { HospitalApp, UnitSelect } from './screens/Hospital.jsx';
import { PatientMobile } from './screens/Patient.jsx';

/** มุมมองของ prototype: hospital = ระบบโรงพยาบาล (Desktop) · patient = แอปผู้รับบริการ (Mobile) */
const readView = () => (window.location.hash.includes('patient') ? 'patient' : 'hospital');

const PATIENT_FEATURES = [
  ['clipboard', 'ลงทะเบียนตรวจสุขภาพให้ตัวเอง', 'แพ็กเกจตามวัย › เลือกสถานที่และวันที่ › ยืนยัน'],
  ['users', 'ลงทะเบียนให้คนในครอบครัว', 'กรอกข้อมูล › ยินยอม PDPA › แพ็กเกจ › สถานที่และวันที่'],
  ['grid', 'ดูสถานะนัด', 'รอยืนยัน / ยืนยันแล้ว / ตรวจแล้ว / ยกเลิก แยกส่วนตัวและครอบครัว'],
  ['qr', 'รายละเอียดนัด + QR', 'นัดที่ยืนยันแล้วมี QR ให้เจ้าหน้าที่สแกนที่จุดตรวจ'],
  ['calX', 'ยกเลิก / เลื่อนนัด', 'ได้ทั้งตอนรอยืนยันและหลังยืนยันแล้ว เลือกสถานที่และวันใหม่'],
];

export default function App() {
  const [view, setView] = useState(readView);
  const [unit, setUnit] = useState(null); // หน่วยบริการ + Role ที่เลือกหลัง login
  useEffect(() => {
    const on = () => setView(readView());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = (v) => { window.location.hash = v; window.scrollTo(0, 0); };

  return (
    <>
      <div className="proto-bar">
        <span className="brand" style={{ fontSize: 15 }}><BrandMark size={28} /><span>Doctor Assist<small>Prototype · ระบบตรวจสุขภาพ</small></span></span>
        <div className="row" style={{ gap: 10 }}>
          <span className="muted small" style={{ whiteSpace: 'nowrap' }}>มุมมอง</span>
          <div className="device" role="group" aria-label="สลับมุมมอง">
            <button type="button" aria-pressed={view === 'hospital'} onClick={() => go('hospital')}><Icon name="hospital" size={16} />โรงพยาบาล</button>
            <button type="button" aria-pressed={view === 'patient'} onClick={() => go('patient')}><Icon name="mobile" size={16} />ผู้รับบริการ</button>
          </div>
        </div>
      </div>

      {/* เก็บทั้งสองมุมมองไว้ เพื่อให้สลับไปมาแล้วข้อมูลที่ทำไว้ไม่หาย */}
      <div hidden={view !== 'hospital'} className="stage">
        {unit ? <HospitalApp key={unit.id} unit={unit} onSwitchUnit={() => { setUnit(null); window.scrollTo(0, 0); }} /> : <UnitSelect onEnter={(u) => { setUnit(u); window.scrollTo(0, 0); }} />}
      </div>
      <div hidden={view !== 'patient'} className="stage">
        <div className="stage-mobile">
          <div className="stage-note">
            <span className="pill info" style={{ alignSelf: 'flex-start' }}>ผู้รับบริการ · มือถือ</span>
            <h2>ทดลองฝั่งผู้รับบริการ</h2>
            <p>ล็อกอินเป็น “สมชาย ใจดี” ทำได้ดังนี้</p>
            <ul className="feat-list">
              {PATIENT_FEATURES.map(([ic, t, d]) => (
                <li key={t}><span className="feat-ic"><Icon name={ic} size={18} /></span><span className="stack" style={{ gap: 2 }}><strong>{t}</strong><span className="small muted">{d}</span></span></li>
              ))}
            </ul>
            <p className="small muted">“นัดหมายตรวจใหม่” ยังไม่เปิดใช้ใน prototype นี้ · กลับไปเล่นฝั่งโรงพยาบาลได้ที่ปุ่มมุมมองขวาบน</p>
          </div>
          <PhoneFrame label="หน้าจอมือถือผู้รับบริการ"><PatientMobile /></PhoneFrame>
        </div>
      </div>
    </>
  );
}
