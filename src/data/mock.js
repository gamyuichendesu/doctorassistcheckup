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
  { id: 'p1', intake: { disease: 'ความดันโลหิตสูง', meds: 'Amlodipine 5 mg วันละ 1 ครั้ง', allergy: 'ไม่มี', smoke: 'ไม่สูบ', alcohol: 'ดื่มนานๆ ครั้ง', family: 'บิดาเป็นเบาหวาน', note: 'ใส่แว่นสายตา' },  kind: 'checkup', status: 'pending', left: 43, reqIso: '2026-12-17', name: 'สมชาย ใจดี', initial: 'สจ', tint: 'blue', hn: '100458', sex: 'ชาย', age: 61, when: 'พฤหัสบดี 17 ธ.ค. 2569 · ช่วงเช้า 07:30–11:30', pkgCode: 'PKG-5', rights: 'สิทธิประกันสังคม', vitals: 'Wt 47 · Ht 153 · BMI 20.08' },
  { id: 'p2', intake: { disease: 'ไม่มี', meds: 'ไม่มี', allergy: 'Penicillin', smoke: 'ไม่สูบ', alcohol: 'ไม่ดื่ม', family: 'มารดาเป็นมะเร็งเต้านม', note: '-' },  kind: 'checkup', status: 'pending', left: 9, reqIso: '2026-12-21', name: 'มาลี ศรีสวัสดิ์', initial: 'มศ', tint: 'purple', hn: '', sex: 'หญิง', age: 52, when: 'จันทร์ 21 ธ.ค. 2569 · ช่วงบ่าย 13:00–15:30', pkgCode: 'PKG-4', rights: 'สิทธิหลักประกันสุขภาพ (UC)', vitals: 'Wt 58 · Ht 156 · BMI 23.83' },
  { id: 'p4', intake: { disease: 'ไม่มี', meds: 'ไม่มี', allergy: 'ไม่มี', smoke: 'สูบ 5 มวน/วัน', alcohol: 'ดื่มสัปดาห์ละ 1–2 ครั้ง', family: 'ไม่มี', note: 'ใส่คอนแทคเลนส์' },  kind: 'checkup', status: 'pending', left: 66, reqIso: '2026-12-18', name: 'ณัฐวุฒิ แก้วมณี', initial: 'ณก', tint: 'green', hn: '100618', sex: 'ชาย', age: 26, when: 'ศุกร์ 18 ธ.ค. 2569 · ช่วงเช้า 07:30–11:30', pkgCode: 'PKG-1', rights: 'สิทธิประกันสังคม', vitals: 'Wt 68 · Ht 172 · BMI 22.99' },
  { id: 'p3', time: '10:00', intake: { symptom: 'ไอเรื้อรัง มีเสมหะสีขาว ไม่มีไข้', duration: '2 สัปดาห์', disease: 'ภูมิแพ้อากาศ', meds: 'Cetirizine เมื่อมีอาการ', allergy: 'ไม่มี' },  kind: 'new', status: 'pending', left: 51, reqIso: '2026-12-22', name: 'วิภาวดี รักสุข', initial: 'วร', tint: 'green', hn: '100587', sex: 'หญิง', age: 39, when: 'อังคาร 22 ธ.ค. 2569 · 10:00 น.', dept: 'อายุรกรรม · ไอเรื้อรัง 2 สัปดาห์', pkgCode: '', rights: 'สิทธิหลักประกันสุขภาพ (UC)', vitals: 'Wt 55 · Ht 160 · BMI 21.48' },
  { id: 'p5', intake: { disease: 'ไม่มี', meds: 'ยาคุมกำเนิด', allergy: 'ไม่มี', smoke: 'ไม่สูบ', alcohol: 'ไม่ดื่ม', family: 'บิดาเป็นความดันโลหิตสูง', note: '-' },  kind: 'checkup', status: 'confirmed', by: 'auto', byText: 'อนุมัติอัตโนมัติ 29 พ.ย. 2569 16:05', reqIso: '2026-12-21', name: 'ศิริพร บุญมา', initial: 'ศบ', tint: 'orange', hn: '100624', sex: 'หญิง', age: 35, when: 'จันทร์ 21 ธ.ค. 2569 · ช่วงเช้า 07:30–11:30', pkgCode: 'PKG-2', rights: 'สิทธิหลักประกันสุขภาพ (UC)', vitals: 'Wt 54 · Ht 158 · BMI 21.63' },
  { id: 'p6', intake: { disease: 'ไขมันในเลือดสูง', meds: 'Simvastatin 20 mg', allergy: 'ไม่มี', smoke: 'เลิกสูบแล้ว 3 ปี', alcohol: 'ดื่มนานๆ ครั้ง', family: 'บิดาเป็นโรคหัวใจ', note: '-' },  kind: 'checkup', status: 'confirmed', by: 'nurse', byText: 'ยืนยันโดยพยาบาล 30 พ.ย. 2569', reqIso: '2026-12-23', name: 'ธนากร ศรีเมือง', initial: 'ธศ', tint: 'blue', hn: '100630', sex: 'ชาย', age: 44, when: 'พุธ 23 ธ.ค. 2569 · ช่วงเช้า 07:30–11:30', pkgCode: 'PKG-3', rights: 'สิทธิข้าราชการ', vitals: 'Wt 82 · Ht 170 · BMI 28.37' },
  { id: 'p7', intake: { disease: 'ไม่มี', meds: 'ไม่มี', allergy: 'ไม่มี', smoke: 'ไม่สูบ', alcohol: 'ไม่ดื่ม', family: 'ไม่มี', note: '-' },  kind: 'checkup', status: 'incomplete', reqIso: null, name: 'สุภาพร วงศ์ดี', initial: 'สว', tint: 'red', hn: '100577', sex: 'หญิง', age: 45, when: 'ตรวจเมื่อ พฤหัสบดี 26 พ.ย. 2569', examDate: 'พฤหัสบดี 26 พ.ย. 2569', pkgCode: 'PKG-3', rights: 'สิทธิข้าราชการ', vitals: 'Wt 61 · Ht 160 · BMI 23.83',
    doneItems: 10, reason: 'เครื่องตรวจคลื่นไฟฟ้าหัวใจและห้องตรวจการได้ยินไม่พร้อมในวันตรวจ',
    remain: [{ label: 'ตรวจคลื่นไฟฟ้าหัวใจ (EKG)', place: 'ห้อง 6' }, { label: 'ตรวจการได้ยิน', place: 'ห้อง 4' }],
    remainPrep: ['บัตรประชาชน', 'สวมเสื้อที่เปิดหน้าอกได้ง่าย (ตรวจคลื่นไฟฟ้าหัวใจ)', 'ไม่ต้องงดอาหาร (รายการที่เหลือไม่มีตรวจเลือด)'] },
  { id: 'p8', kind: 'new', status: 'pending', reqIso: '2026-12-03', time: '09:40', name: 'ธีรวัฒน์ แสงดาว', initial: 'ธส', tint: 'blue', hn: '100702', sex: 'ชาย', age: 41, when: 'พฤหัสบดี 3 ธ.ค. 2569 · 09:40 น.', pkgCode: '', rights: 'สิทธิประกันสังคม', vitals: 'Wt 76 · Ht 175 · BMI 24.82', dept: 'ออร์โธปิดิกส์ · ปวดหลังเรื้อรัง',
    intake: { symptom: 'ปวดหลังส่วนล่าง ร้าวลงขาขวา ปวดมากตอนนั่งนาน', duration: '1 เดือน', disease: 'ไม่มี', meds: 'Paracetamol 500 mg เมื่อปวด', allergy: 'ไม่มี' } },
  { id: 'p9', kind: 'new', status: 'confirmed', by: 'nurse', byText: 'ยืนยันโดยพยาบาล 30 พ.ย. 2569', reqIso: '2026-12-04', time: '11:20', name: 'กมลชนก ใจเย็น', initial: 'กจ', tint: 'purple', hn: '', sex: 'หญิง', age: 28, when: 'ศุกร์ 4 ธ.ค. 2569 · 11:20 น.', pkgCode: '', rights: 'สิทธิหลักประกันสุขภาพ (UC)', vitals: 'Wt 50 · Ht 160 · BMI 19.53', dept: 'ผิวหนัง · ผื่นคันตามแขนขา',
    intake: { symptom: 'ผื่นแดงคันตามแขนและขา เป็นๆ หายๆ', duration: '3 สัปดาห์', disease: 'ไม่มี', meds: 'ไม่มี', allergy: 'อาหารทะเล' } },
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
  { id: 'xray', label: 'เอกซเรย์ทรวงอก · ห้อง 8' },
];

/** ผู้รับบริการตัวอย่างฝั่งผู้ป่วย */
export const ME = { name: 'นายสมชาย ใจดี', short: 'สมชาย ใจดี', initial: 'สจ', hn: '100458', appt: 'HC-691217-0012', pkg: 'PKG-5', date: 'พฤหัสบดี 17 ธ.ค. 2569', report: '07:30 – 08:30 น.', place: 'ลงทะเบียนตรวจสุขภาพ อาคาร OPD ชั้น 1', hospital: 'โรงพยาบาลทั่วไปขนาดใหญ่กล้วยน้ำไท', rights: 'สิทธิประกันสังคม' };

/* ================= ฝั่งโรงพยาบาล ================= */
/** ผู้ใช้งานที่ login (ข้อมูลสมมติ) */
export const STAFF_USER = { name: 'นางสาวกมลวรรณ ศรีสุข', short: 'กมลวรรณ ศรีสุข', initial: 'กศ' };
export const HOSP = { name: 'โรงพยาบาลทั่วไปขนาดใหญ่กล้วยน้ำไท', code: '10670' };

/** Role → จุดตรวจที่ทำได้ · canQueue = เห็นเมนูจัดการคิว */
export const ROLES = {
  nurse: { label: 'พยาบาล', stations: ['vit', 'eyeear', 'ekg', 'hpv', 'ger'], canQueue: true },
  medtech: { label: 'นักเทคนิคการแพทย์', stations: ['lab'], canQueue: false },
  radio: { label: 'นักรังสีการแพทย์', stations: ['xray'], canQueue: false },
  staff: { label: 'เจ้าหน้าที่รพ.', stations: ['reg'], canQueue: true },
};

/** หน่วยบริการที่ผู้ใช้มีสิทธิ์ (หน้าเลือกหน่วยบริการหลัง login) */
export const STAFF_UNITS = {
  main: [
    { id: 'u1', name: HOSP.name, code: HOSP.code, role: 'nurse' },
    { id: 'u2', name: HOSP.name, code: HOSP.code, role: 'medtech' },
    { id: 'u3', name: HOSP.name, code: HOSP.code, role: 'radio' },
    { id: 'u4', name: HOSP.name, code: HOSP.code, role: 'staff' },
  ],
  network: [
    { id: 'n1', name: 'โรงพยาบาลกล้วยน้ำไท 2 (สาขาพระราม 4)', code: '10671', role: 'nurse' },
  ],
  admin: [],
};

/** วันตรวจสุขภาพที่จำลองเป็น "วันนี้" ฝั่งจุดตรวจ และวันที่ผ่านมาแล้ว */
export const CHECKUP_TODAY = '2026-12-17';
export const CHECKUP_PAST = '2026-12-10';
export const PAST_LIST = [
  { id: 'b1', name: 'วิไล ศรีงาม', initial: 'วศ', hn: '100377', sex: 'หญิง', age: 62, pkg: 'PKG-5', slot: '07:30–08:30', appt: 'HC-691210-0004' },
  { id: 'b2', name: 'ชัยวัฒน์ พรหมมา', initial: 'ชพ', hn: '100389', sex: 'ชาย', age: 45, pkg: 'PKG-3', slot: '07:30–08:30', appt: 'HC-691210-0005' },
  { id: 'b3', name: 'นงลักษณ์ คำดี', initial: 'นค', hn: '100402', sex: 'หญิง', age: 53, pkg: 'PKG-4', slot: '08:30–09:30', appt: 'HC-691210-0006' },
  { id: 'b4', name: 'ธีรพงษ์ อินทร์แก้ว', initial: 'ธอ', hn: '100415', sex: 'ชาย', age: 34, pkg: 'PKG-2', slot: '09:30–10:30', appt: 'HC-691210-0007' },
];

/** นัดตรวจใหม่ (ตรวจทั่วไป) สำหรับหน้าตารางนัดหมาย */
export const GENERAL_APPTS = [
  { id: 'g1', name: 'มานพ รักดี', initial: 'มร', hn: '100701', date: '2026-12-01', time: '09:00', dept: 'อายุรกรรม', doctor: 'พญ.ศิริพร วงศ์ใหญ่', type: 'ตรวจครั้งแรก', rights: 'UC', status: 'paid' },
  { id: 'g2', name: 'จันทร์เพ็ญ ทองมา', initial: 'จท', hn: '100712', date: '2026-12-01', time: '09:20', dept: 'อายุรกรรม', doctor: 'พญ.ศิริพร วงศ์ใหญ่', type: 'ติดตามอาการ', rights: 'ประกันสังคม', status: 'pay' },
  { id: 'g3', name: 'สุรเชษฐ์ บุญมี', initial: 'สบ', hn: '100725', date: '2026-12-02', time: '10:00', dept: 'ผิวหนัง', doctor: 'นพ.ธนา เจริญสุข', type: 'ตรวจครั้งแรก', rights: 'ข้าราชการ', status: 'done' },
  { id: 'g4', name: 'อัมพร แก้วกล้า', initial: 'อก', hn: '100733', date: '2026-12-03', time: '13:20', dept: 'อายุรกรรม', doctor: 'พญ.ศิริพร วงศ์ใหญ่', type: 'ตรวจครั้งแรก', rights: 'UC', status: 'wait' },
  { id: 'g5', name: 'ปิยะพงษ์ ศรีวงศ์', initial: 'ปศ', hn: '100748', date: '2026-12-04', time: '14:00', dept: 'กระดูกและข้อ', doctor: 'นพ.ธนา เจริญสุข', type: 'ติดตามอาการ', rights: 'ชำระเงินเอง', status: 'wait' },
  { id: 'g6', name: 'ลำดวน สายทอง', initial: 'ลส', hn: '100751', date: '2026-12-05', time: '09:40', dept: 'อายุรกรรม', doctor: 'พญ.ศิริพร วงศ์ใหญ่', type: 'ตรวจครั้งแรก', rights: 'UC', status: 'cancel' },
  { id: 'g7', name: 'กิตติพัฒน์ ชัยมงคล', initial: 'กช', hn: '100769', date: '2026-12-07', time: '10:40', dept: 'หู คอ จมูก', doctor: 'นพ.ธนา เจริญสุข', type: 'ตรวจครั้งแรก', rights: 'ประกันสังคม', status: 'wait' },
];
export const GENERAL_STATUS = {
  wait: { t: 'รอคิวตรวจ', c: 'warn' }, done: { t: 'ตรวจแล้ว', c: 'ok' }, pay: { t: 'รอชำระค่าบริการ', c: 'bad' },
  paid: { t: 'ชำระค่าบริการแล้ว', c: 'info' }, cancel: { t: 'ยกเลิกนัด', c: 'muted' },
};
