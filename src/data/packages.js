// ข้อมูลแพ็กเกจตรวจสุขภาพตามกลุ่มอายุ (ข้อมูลตัวอย่าง — ต้องยืนยันกับทีมคลินิก)
var DA_ORDER = ['PKG-1', 'PKG-2', 'PKG-3', 'PKG-4', 'PKG-5'];
var DA_S = {
  reg: ['ลงทะเบียน', 'เคาน์เตอร์ 1'], vit: ['ซักประวัติ / วัดสัญญาณชีพ', 'โต๊ะ 2'], lab: ['เจาะเลือด / เก็บสิ่งส่งตรวจ', 'ช่อง 3'],
  eye: ['ตรวจสายตา', 'ห้อง 4'], urn: ['เก็บสิ่งส่งตรวจ (ปัสสาวะ)', 'ช่อง 3'], eyeear: ['ตรวจตาและหู', 'ห้อง 4'], hpv: ['ตรวจคัดกรองมะเร็งปากมดลูก (HPV)', 'ห้อง 7'],
  ekg: ['ตรวจคลื่นไฟฟ้าหัวใจ (EKG)', 'ห้อง 6'], ger: ['แบบประเมินผู้สูงอายุ', 'โต๊ะ 5'], xray: ['เอกซเรย์ทรวงอก (Chest X-ray)', 'ห้อง 8']
};
var DA_L = {
  cbc: { key: 'cbc', label: 'CBC', tube: 'หลอดจุกม่วง' }, fpg: { key: 'fpg', label: 'น้ำตาล FPG', tube: 'หลอดจุกเทา' },
  lipid: { key: 'lipid', label: 'Creatinine, Lipid profile (Chol, TG, HDL, LDL)', tube: 'หลอดจุกแดง' },
  chem: { key: 'chem', label: 'Creatinine, Cholesterol, HDL', tube: 'หลอดจุกแดง' },
  ua: { key: 'ua', label: 'ปัสสาวะ (UA)', tube: 'รับกระปุกคืน' }, fit: { key: 'fit', label: 'FIT', tube: 'มอบกระปุก + อธิบายวิธีเก็บ' }
};
var DA_A = {
  id: 'นำบัตรประชาชนมาด้วย', med: 'นำยาที่กินประจำมาด้วย',
  fast8: 'งดอาหาร 8 ชั่วโมงก่อนตรวจ ดื่มน้ำเปล่าได้ (ตรวจน้ำตาลในเลือด)',
  fast22: 'งดอาหารหลัง 4 ทุ่ม ดื่มน้ำเปล่าได้ (ตรวจน้ำตาลและไขมันในเลือด)',
  urine: 'เก็บปัสสาวะครั้งแรกตอนเช้าวันตรวจ', fit: 'รับกระปุกเก็บอุจจาระ (FIT) ที่จุดลงทะเบียน แล้วเก็บตามคำแนะนำ',
  lens: 'ถ้าใช้แว่นตาหรือคอนแทคเลนส์ ให้นำมาด้วย (ตรวจสายตา)', glasses: 'ถ้าใช้แว่นตาหรือเครื่องช่วยฟัง ให้นำมาด้วย',
  hpv: 'งดมีเพศสัมพันธ์และสวนล้างช่องคลอด 2 วันก่อนตรวจ ไม่ควรตรวจช่วงมีประจำเดือน',
  ekg: 'สวมเสื้อที่เปิดหน้าอกได้ง่าย สำหรับตรวจคลื่นไฟฟ้าหัวใจ', sleeve: 'สวมเสื้อแขนสั้นหรือพับแขนได้ง่าย',
  menses: 'ผู้หญิงหลีกเลี่ยงการตรวจปัสสาวะช่วงมีประจำเดือน', coffee: 'งดกาแฟและชาเช้าวันตรวจ', carer: 'แนะนำให้มีญาติหรือผู้ดูแลมาด้วย',
  skirt: 'สวมกระโปรงหรือชุดที่ถอดง่าย'
};
var DA_P = {
  id: 'บัตรประชาชน', medOpt: 'ยาที่กินประจำ (ถ้ามี)', med: 'ยาที่กินประจำ หรือสมุดบันทึกยา', medAll: 'ยาที่กินประจำทั้งหมด หรือสมุดบันทึกยา',
  lens: 'แว่นตาหรือคอนแทคเลนส์ที่ใช้ประจำ (ตรวจสายตา)', glasses: 'แว่นตาหรือเครื่องช่วยฟัง (ถ้าใช้)',
  skirt: 'สวมกระโปรงหรือชุดที่ถอดง่าย (ตรวจภายใน)', ekg: 'สวมเสื้อที่เปิดหน้าอกได้ง่าย (ตรวจคลื่นไฟฟ้าหัวใจ)', carer: 'ญาติหรือผู้ดูแลมาด้วย (แนะนำ)'
};
var DA_PKGS = {
  'PKG-1': { name: 'วัยทำงานตอนต้น', range: '18–29 ปี', items: 6, blood: false, fasting: false, fastNote: 'ไม่มีตรวจเลือด',
    stations: [DA_S.reg, DA_S.vit, DA_S.urn, DA_S.eye], lab: [DA_L.ua],
    prep: [DA_P.id, DA_P.lens, DA_P.medOpt], advice: [DA_A.urine, DA_A.menses],
    p: { name: 'นายณัฐวุฒิ แก้วมณี', initial: 'ณก', hn: '100618', staffHn: '100618', sex: 'ชาย', age: 26, rights: 'สิทธิประกันสังคม', vitals: 'Wt 68 kg · Ht 172 cm · BMI 22.99',
      date: 'ศุกร์ 18 ธ.ค. 2569', slot: 'ช่วงเช้า 07:30–11:30', times: ['08:00–09:00 น.', '09:00–10:00 น.', '10:00–11:00 น.'], q: 'B21', appt: 'HC-691218-0021', reqIso: '2026-12-18' } },
  'PKG-2': { name: 'วัยทำงาน', range: '30–39 ปี', items: 10, fasting: true, fastNote: 'งดอาหาร 8 ชม. ก่อนตรวจ',
    stations: [DA_S.reg, DA_S.vit, DA_S.lab, DA_S.hpv], lab: [DA_L.cbc, DA_L.fpg, DA_L.ua], blood: true,
    prep: [DA_P.id, DA_P.medOpt, DA_P.skirt], advice: [DA_A.fast8, DA_A.urine, DA_A.hpv, DA_A.sleeve],
    p: { name: 'นางสาวศิริพร บุญมา', initial: 'ศบ', hn: '100624', staffHn: '100624', sex: 'หญิง', age: 35, rights: 'สิทธิหลักประกันสุขภาพ (UC)', vitals: 'Wt 54 kg · Ht 158 cm · BMI 21.63',
      date: 'จันทร์ 21 ธ.ค. 2569', slot: 'ช่วงเช้า 07:30–11:30', times: ['07:30–08:30 น.', '08:30–09:30 น.', '09:30–10:30 น.'], q: 'B07', appt: 'HC-691221-0007', reqIso: '2026-12-21' } },
  'PKG-3': { name: 'วัยกลางคน', range: '40–49 ปี', items: 13, fasting: true, fastNote: 'งดอาหารหลัง 4 ทุ่ม',
    stations: [DA_S.reg, DA_S.vit, DA_S.lab, DA_S.xray, DA_S.ekg, DA_S.eyeear], lab: [DA_L.cbc, DA_L.fpg, DA_L.lipid, DA_L.ua], blood: true,
    prep: [DA_P.id, DA_P.med, DA_P.glasses, DA_P.ekg], advice: [DA_A.fast22, DA_A.coffee, DA_A.urine, DA_A.sleeve],
    p: { name: 'นายธนากร ศรีเมือง', initial: 'ธศ', hn: '100630', staffHn: '100630', sex: 'ชาย', age: 44, rights: 'สิทธิข้าราชการ', vitals: 'Wt 82 kg · Ht 170 cm · BMI 28.37',
      date: 'พุธ 23 ธ.ค. 2569', slot: 'ช่วงเช้า 07:30–11:30', times: ['07:30–08:30 น.', '08:30–09:30 น.', '09:30–10:30 น.'], q: 'B03', appt: 'HC-691223-0003', reqIso: '2026-12-23' } },
  'PKG-4': { name: 'วัยทำงานตอนปลาย', range: '50–59 ปี', items: 14, fasting: true, fastNote: 'งดอาหารหลัง 4 ทุ่ม',
    stations: [DA_S.reg, DA_S.vit, DA_S.lab, DA_S.xray, DA_S.hpv, DA_S.eyeear], lab: [DA_L.cbc, DA_L.fpg, DA_L.chem, DA_L.ua, DA_L.fit], blood: true,
    prep: [DA_P.id, DA_P.med, DA_P.glasses, DA_P.skirt], advice: [DA_A.fast22, DA_A.urine, DA_A.hpv, DA_A.fit],
    p: { name: 'นางมาลี ศรีสวัสดิ์', initial: 'มศ', hn: '', staffHn: '100647', sex: 'หญิง', age: 52, rights: 'สิทธิหลักประกันสุขภาพ (UC)', vitals: 'Wt 58 kg · Ht 156 cm · BMI 23.83',
      date: 'ศุกร์ 18 ธ.ค. 2569', slot: 'ช่วงบ่าย 13:00–15:30', times: ['13:00–13:30 น.', '13:30–14:00 น.', '14:00–14:30 น.'], q: 'C04', appt: 'HC-691218-0104', reqIso: '2026-12-21' } },
  'PKG-5': { name: 'ผู้สูงอายุ', range: '60 ปีขึ้นไป', items: 20, fasting: true, fastNote: 'งดอาหารหลัง 4 ทุ่ม',
    stations: [DA_S.reg, DA_S.vit, DA_S.lab, DA_S.xray, DA_S.eyeear, DA_S.ger], lab: [DA_L.cbc, DA_L.fpg, DA_L.chem, DA_L.ua, DA_L.fit], blood: true,
    prep: [DA_P.id, DA_P.medAll, DA_P.glasses, DA_P.carer], advice: [DA_A.fast22, DA_A.urine, DA_A.fit, DA_A.sleeve],
    p: { name: 'นายสมชาย ใจดี', initial: 'สจ', hn: '100458', staffHn: '100458', sex: 'ชาย', age: 61, rights: 'สิทธิประกันสังคม', vitals: 'Wt 47 kg · Ht 153 cm · BMI 20.08',
      date: 'พฤหัสบดี 17 ธ.ค. 2569', slot: 'ช่วงเช้า 07:30–11:30', times: ['07:30–08:30 น.', '08:30–09:30 น.', '09:30–10:30 น.'], q: 'B12', appt: 'HC-691217-0012', reqIso: '2026-12-17' } }
};

export { DA_ORDER, DA_S, DA_L, DA_A, DA_P, DA_PKGS };
