import { useEffect, useState } from 'react';
import Icon, { BrandMark } from './components/Icons.jsx';
import { PhoneFrame } from './components/ui.jsx';
import { HospitalApp, UnitSelect } from './screens/Hospital.jsx';
import { HospitalMobile, MobileUnitSelect } from './screens/HospitalMobile.jsx';
import { ROLES } from './data/mock.js';
import { STATION_SEED } from './data/station.js';
import { QUEUE } from './data/mock.js';
import { PatientMobile } from './screens/Patient.jsx';

/** มุมมองของ prototype: hospital = ระบบโรงพยาบาล (Desktop) · patient = แอปผู้รับบริการ (Mobile) */
const readView = () => (window.location.hash.includes('patient') ? 'patient' : 'hospital');
const readDevice = () => (window.location.hash.includes('hospital-mobile') ? 'mobile' : 'desktop');

const PATIENT_FEATURES = [
  ['clipboard', 'ลงทะเบียนตรวจสุขภาพให้ตัวเอง', 'แพ็กเกจตามวัย › เลือกสถานที่และวันที่ › ยืนยัน'],
  ['users', 'ลงทะเบียนให้คนในครอบครัว', 'กรอกข้อมูล › ยินยอม PDPA › แพ็กเกจ › สถานที่และวันที่'],
  ['grid', 'ดูสถานะนัด', 'รอยืนยัน / ยืนยันแล้ว / ตรวจแล้ว / ยกเลิก แยกส่วนตัวและครอบครัว'],
  ['qr', 'รายละเอียดนัด + QR', 'นัดที่ยืนยันแล้วมี QR ให้เจ้าหน้าที่สแกนที่จุดตรวจ'],
  ['calX', 'ยกเลิก / เลื่อนนัด', 'ได้ทั้งตอนรอยืนยันและหลังยืนยันแล้ว เลือกสถานที่และวันใหม่'],
];

export default function App() {
  const [view, setView] = useState(readView);
  const [device, setDevice] = useState(readDevice);
  const [unit, setUnitRaw] = useState(null); // หน่วยบริการ + Role ที่เลือกหลัง login
  // ข้อมูลจุดตรวจใช้ร่วมกันทั้ง Desktop และ Mobile
  const [recs, setRecs] = useState(STATION_SEED);
  const [station, setStation] = useState('vit');
  const [queue, setQueue] = useState(QUEUE); // คิวที่จัดการ ใช้ร่วมกันทั้ง Desktop และ Mobile
  const store = { recs, setRecs, station, setStation, queue, setQueue };
  const setUnit = (u) => { setUnitRaw(u); if (u) setStation(ROLES[u.role].stations[0]); window.scrollTo(0, 0); };
  useEffect(() => {
    const on = () => { setView(readView()); setDevice(readDevice()); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = (v) => { window.location.hash = v; window.scrollTo(0, 0); };
  const goHospital = (d) => go(d === 'mobile' ? 'hospital-mobile' : 'hospital');

  return (
    <>
      <div className="proto-bar">
        <span className="brand" style={{ fontSize: 15 }}><BrandMark size={28} /><span>Doctor Assist<small>Prototype · ระบบตรวจสุขภาพ</small></span></span>
        <div className="row wrap" style={{ gap: 10 }}>
          {view === 'hospital' && (
            <div className="device" role="group" aria-label="สลับอุปกรณ์ฝั่งโรงพยาบาล">
              <button type="button" aria-pressed={device === 'desktop'} onClick={() => goHospital('desktop')}><Icon name="desktop" size={16} />Desktop</button>
              <button type="button" aria-pressed={device === 'mobile'} onClick={() => goHospital('mobile')}><Icon name="mobile" size={16} />Mobile</button>
            </div>
          )}
          <span className="muted small" style={{ whiteSpace: 'nowrap' }}>มุมมอง</span>
          <div className="device" role="group" aria-label="สลับมุมมอง">
            <button type="button" aria-pressed={view === 'hospital'} onClick={() => goHospital(device)}><Icon name="hospital" size={16} />โรงพยาบาล</button>
            <button type="button" aria-pressed={view === 'patient'} onClick={() => go('patient')}><Icon name="mobile" size={16} />ผู้รับบริการ</button>
          </div>
        </div>
      </div>

      {/* เก็บทั้งสองมุมมองไว้ เพื่อให้สลับไปมาแล้วข้อมูลที่ทำไว้ไม่หาย */}
      <div hidden={view !== 'hospital' || device !== 'desktop'} className="stage">
        {unit ? <HospitalApp key={unit.id} unit={unit} store={store} onSwitchUnit={() => setUnit(null)} /> : <UnitSelect onEnter={setUnit} />}
      </div>
      <div hidden={view !== 'hospital' || device !== 'mobile'} className="stage">
        <div className="stage-mobile">
          <div className="stage-note">
            <span className="pill info" style={{ alignSelf: 'flex-start' }}>โรงพยาบาล · มือถือ (มีกล้อง)</span>
            <h2>จุดตรวจสุขภาพบนมือถือ</h2>
            <p>ใช้สแกน QR ของผู้รับบริการได้เฉพาะมุมมองนี้ ข้อมูลใช้ร่วมกับ Desktop</p>
            <ul className="feat-list">
              {[['scan', 'สแกน QR', 'เปิดนัดของผู้รับบริการทันที'], ['clipboard', 'เลือกตรวจ', 'เลือกรายการก่อนเข้าห้อง'], ['doc', 'บันทึกผลตรวจ', 'กรอกเมื่อผลออก ตรวจไม่ครบนัดเพิ่มได้'], ['eye', 'ดูรายการ', 'ดูผลที่บันทึกแล้ว / แก้ไขผล']].map(([ic, t, d]) => (
                <li key={t}><span className="feat-ic"><Icon name={ic} size={18} /></span><span className="stack" style={{ gap: 2 }}><strong>{t}</strong><span className="small muted">{d}</span></span></li>
              ))}
            </ul>
            <p className="small muted">แตะชื่อผู้ใช้มุมขวาบนในจอ เพื่อเปลี่ยน Role</p>
          </div>
          <PhoneFrame label="หน้าจอมือถือเจ้าหน้าที่">
            {unit ? <HospitalMobile key={unit.id} unit={unit} store={store} onSwitchUnit={() => setUnit(null)} /> : <MobileUnitSelect onEnter={setUnit} />}
          </PhoneFrame>
        </div>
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
