// ข้อมูลตัวอย่างสำหรับ prototype
import { DA_PKGS, DA_S } from './packages.js';

export const pkgLabel = (code) => (code ? `${code} ${DA_PKGS[code].name} ${DA_PKGS[code].range}` : 'ตรวจใหม่ · อายุรกรรม');
export const pkgForAge = (age) => (age >= 60 ? 'PKG-5' : age >= 50 ? 'PKG-4' : age >= 40 ? 'PKG-3' : age >= 30 ? 'PKG-2' : 'PKG-1');

/** รายการตรวจของแพ็กเกจ (ใช้ตอนยืนยันนัด / แบ่งตรวจหลายวัน) */
export function examItems(code) {
  if (!code) return ['พบแพทย์อายุรกรรม'];
  const k = DA_PKGS[code];
  const out = [];
  k.stations.forEach((st) => {
    if (st === DA_S.reg) return;
    if (st === DA_S.lab || st === DA_S.urn) k.lab.forEach((l) => out.push(l.label));
    else out.push(st[0]);
  });
  return out;
}

export const NEW_VISIT = {
  prep: ['บัตรประชาชน', 'ยาที่กินประจำ หรือสมุดบันทึกยา'],
  advice: ['มาก่อนเวลานัด 30 นาทีเพื่อซักประวัติ', 'สวมหน้ากากอนามัยตลอดเวลาที่อยู่ในโรงพยาบาล'],
};

/** คิวที่พยาบาลต้องจัดการ (หน้า "จัดการคิว") */
export const QUEUE = [
  { id: 'p1', kind: 'checkup', status: 'pending', left: 43, reqIso: '2026-12-17', name: 'สมชาย ใจดี', initial: 'สจ', tint: 'blue', hn: '100458', sex: 'ชาย', age: 61, when: 'พฤหัสบดี 17 ธ.ค. 2569 · ช่วงเช้า 07:30–11:30', pkgCode: 'PKG-5', rights: 'สิทธิประกันสังคม', vitals: 'Wt 47 · Ht 153 · BMI 20.08' },
  { id: 'p2', kind: 'checkup', status: 'pending', left: 9, reqIso: '2026-12-21', name: 'มาลี ศรีสวัสดิ์', initial: 'มศ', tint: 'purple', hn: '', sex: 'หญิง', age: 52, when: 'จันทร์ 21 ธ.ค. 2569 · ช่วงบ่าย 13:00–15:30', pkgCode: 'PKG-4', rights: 'สิทธิหลักประกันสุขภาพ (UC)', vitals: 'Wt 58 · Ht 156 · BMI 23.83' },
  { id: 'p4', kind: 'checkup', status: 'pending', left: 66, reqIso: '2026-12-18', name: 'ณัฐวุฒิ แก้วมณี', initial: 'ณก', tint: 'green', hn: '100618', sex: 'ชาย', age: 26, when: 'ศุกร์ 18 ธ.ค. 2569 · ช่วงเช้า 07:30–11:30', pkgCode: 'PKG-1', rights: 'สิทธิประกันสังคม', vitals: 'Wt 68 · Ht 172 · BMI 22.99' },
  { id: 'p3', kind: 'new', status: 'pending', left: 51, reqIso: '2026-12-22', name: 'วิภาวดี รักสุข', initial: 'วร', tint: 'green', hn: '100587', sex: 'หญิง', age: 39, when: 'อังคาร 22 ธ.ค. 2569 · 10:00–10:15', pkgCode: '', rights: 'สิทธิหลักประกันสุขภาพ (UC)', vitals: 'Wt 55 · Ht 160 · BMI 21.48' },
  { id: 'p5', kind: 'checkup', status: 'confirmed', by: 'auto', byText: 'อนุมัติอัตโนมัติ 29 พ.ย. 2569 16:05', reqIso: '2026-12-21', name: 'ศิริพร บุญมา', initial: 'ศบ', tint: 'orange', hn: '100624', sex: 'หญิง', age: 35, when: 'จันทร์ 21 ธ.ค. 2569 · ช่วงเช้า 07:30–11:30', pkgCode: 'PKG-2', rights: 'สิทธิหลักประกันสุขภาพ (UC)', vitals: 'Wt 54 · Ht 158 · BMI 21.63' },
  { id: 'p6', kind: 'checkup', status: 'confirmed', by: 'nurse', byText: 'ยืนยันโดยพยาบาล 30 พ.ย. 2569', reqIso: '2026-12-23', name: 'ธนากร ศรีเมือง', initial: 'ธศ', tint: 'blue', hn: '100630', sex: 'ชาย', age: 44, when: 'พุธ 23 ธ.ค. 2569 · ช่วงเช้า 07:30–11:30', pkgCode: 'PKG-3', rights: 'สิทธิข้าราชการ', vitals: 'Wt 82 · Ht 170 · BMI 28.37' },
  { id: 'p7', kind: 'checkup', status: 'incomplete', reqIso: null, name: 'สุภาพร วงศ์ดี', initial: 'สว', tint: 'red', hn: '100577', sex: 'หญิง', age: 45, when: 'ตรวจเมื่อ พฤหัสบดี 26 พ.ย. 2569', examDate: 'พฤหัสบดี 26 พ.ย. 2569', pkgCode: 'PKG-3', rights: 'สิทธิข้าราชการ', vitals: 'Wt 61 · Ht 160 · BMI 23.83',
    doneItems: 10, reason: 'เครื่องตรวจคลื่นไฟฟ้าหัวใจและห้องตรวจการได้ยินไม่พร้อมในวันตรวจ',
    remain: [{ label: 'ตรวจคลื่นไฟฟ้าหัวใจ (EKG)', place: 'ห้อง 6' }, { label: 'ตรวจการได้ยิน', place: 'ห้อง 4' }],
    remainPrep: ['บัตรประชาชน', 'สวมเสื้อที่เปิดหน้าอกได้ง่าย (ตรวจคลื่นไฟฟ้าหัวใจ)', 'ไม่ต้องงดอาหาร (รายการที่เหลือไม่มีตรวจเลือด)'] },
];

/** ผู้รับบริการที่นัดวันนี้ (หน้าเจ้าหน้าที่) — วันตรวจ 17 ธ.ค. 2569 */
export const TODAY_LIST = [
  { id: 'a1', name: 'สมชาย ใจดี', initial: 'สจ', hn: '100458', sex: 'ชาย', age: 61, pkg: 'PKG-5', slot: '07:30–08:30', appt: 'HC-691217-0012' },
  { id: 'a2', name: 'สุนีย์ แก้วใส', initial: 'สก', hn: '100441', sex: 'หญิง', age: 63, pkg: 'PKG-5', slot: '07:30–08:30', appt: 'HC-691217-0011' },
  { id: 'a3', name: 'กาญจนา มีสุข', initial: 'กม', hn: '100512', sex: 'หญิง', age: 58, pkg: 'PKG-4', slot: '07:30–08:30', appt: 'HC-691217-0013' },
  { id: 'a4', name: 'ประเสริฐ มั่นคง', initial: 'ปม', hn: '100533', sex: 'ชาย', age: 47, pkg: 'PKG-3', slot: '08:30–09:30', appt: 'HC-691217-0014' },
  { id: 'a5', name: 'อรทัย แสงทอง', initial: 'อส', hn: '100591', sex: 'หญิง', age: 39, pkg: 'PKG-2', slot: '08:30–09:30', appt: 'HC-691217-0015' },
  { id: 'a6', name: 'บุญมี ทองดี', initial: 'บท', hn: '100602', sex: 'ชาย', age: 66, pkg: 'PKG-5', slot: '09:30–10:30', appt: 'HC-691217-0016' },
  { id: 'a7', name: 'วรเชษฐ์ ใจงาม', initial: 'วจ', hn: '100655', sex: 'ชาย', age: 24, pkg: 'PKG-1', slot: '09:30–10:30', appt: 'HC-691217-0017' },
  { id: 'a8', name: 'พิมพ์ชนก ศรีสุข', initial: 'พศ', hn: '100661', sex: 'หญิง', age: 31, pkg: 'PKG-2', slot: '10:30–11:30', appt: 'HC-691217-0018' },
];

export const STATIONS = [
  { id: 'reg', label: 'ลงทะเบียน · เคาน์เตอร์ 1' },
  { id: 'vit', label: 'ซักประวัติ / วัดสัญญาณชีพ · โต๊ะ 2' },
  { id: 'lab', label: 'เจาะเลือด / เก็บสิ่งส่งตรวจ · ช่อง 3' },
  { id: 'eyeear', label: 'ตรวจตาและหู · ห้อง 4' },
  { id: 'hpv', label: 'ตรวจคัดกรองมะเร็งปากมดลูก · ห้อง 7' },
  { id: 'ekg', label: 'คลื่นไฟฟ้าหัวใจ (EKG) · ห้อง 6' },
  { id: 'ger', label: 'แบบประเมินผู้สูงอายุ · โต๊ะ 5' },
];

/** ผู้รับบริการตัวอย่างฝั่งผู้ป่วย */
export const ME = { name: 'นายสมชาย ใจดี', short: 'สมชาย ใจดี', initial: 'สจ', hn: '100458', appt: 'HC-691217-0012', pkg: 'PKG-5', date: 'พฤหัสบดี 17 ธ.ค. 2569', report: '07:30 – 08:30 น.', place: 'ลงทะเบียนตรวจสุขภาพ อาคาร OPD ชั้น 1', hospital: 'โรงพยาบาลทั่วไปขนาดใหญ่กล้วยน้ำไท', rights: 'สิทธิประกันสังคม' };
