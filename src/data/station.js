// รายการตรวจของแต่ละจุด ตามแพ็กเกจของผู้รับบริการ
import { DA_PKGS, DA_S } from './packages.js';
import { DA_LABRES, DA_RESDEF, DA_STRES } from './results.js';
import { ROLES, TODAY_LIST, PAST_LIST } from './mock.js';

const keyOf = (st) => Object.keys(DA_S).find((k) => DA_S[k] === st) || '';
const GROUPED = ['vit', 'reg']; // จุดที่เลือกเป็นชุดเดียว

/** รายการที่ต้องตรวจที่จุดนี้ → [{ key, label, res: [resultKeys] }] หรือ [] ถ้าไม่มีในแพ็กเกจ */
export function stationItems(station, pkg) {
  const p = DA_PKGS[pkg];
  const keys = p.stations.map(keyOf);
  if (station === 'lab') {
    if (!keys.includes('lab') && !keys.includes('urn')) return [];
    return p.lab.map((g) => ({ key: g.key, label: g.label, res: DA_LABRES[g.key] || [] }));
  }
  let res;
  if (station === 'eyeear') res = keys.includes('eyeear') ? DA_STRES.eyeear : keys.includes('eye') ? DA_STRES.eye : null;
  else res = keys.includes(station) ? DA_STRES[station] : null;
  if (!res) return [];
  if (GROUPED.includes(station)) return [{ key: station, label: DA_RESDEF[res[0]].group === 'สัญญาณชีพ' ? 'วัดสัญญาณชีพ (ความดัน ชีพจร BMI รอบเอว)' : 'ตรวจสอบบัตรและยืนยันสิทธิ', res }];
  return res.map((k) => ({ key: k, label: DA_RESDEF[k].label, res: [k] }));
}

/** รายการตรวจทั้งหมดที่ Role นี้รับผิดชอบ ตามแพ็กเกจของผู้รับบริการ (ไม่แยกจุดตรวจ) */
export const roleItems = (role, pkg) => ROLES[role].stations.flatMap((st) => stationItems(st, pkg));

/** result keys ของรายการที่เลือก */
export const resKeysOf = (items, chosen) => {
  const out = [];
  items.filter((i) => chosen.includes(i.key)).forEach((i) => i.res.forEach((k) => { if (!out.includes(k)) out.push(k); }));
  return out;
};

/** ค่าผลตัวอย่างที่อยู่ในเกณฑ์ปกติ */
export function sampleVals(keys, sex) {
  const v = {};
  keys.forEach((k) => {
    const d = DA_RESDEF[k];
    if (d.type === 'chk') v[k] = true;
    else if (d.type === 'sel') v[k] = d.normal[0];
    else {
      const r = d.range || (d.sex ? d.sex[sex] : null);
      if (r) v[k] = String(Math.round(((r[0] + r[1]) / 2) * 10) / 10);
      else if (d.sexMax) v[k] = String(d.sexMax[sex] - 6);
      else if (d.max != null) v[k] = String(d.max - 25);
      else if (d.min != null) v[k] = String(d.min + 2);
    }
  });
  return v;
}

const sexOf = (p) => (p.sex === 'หญิง' ? 'F' : 'M');
const make = (role, p, status, at) => {
  const items = roleItems(role, p.pkg);
  if (!items.length) return null;
  const chosen = items.map((i) => i.key);
  const keys = resKeysOf(items, chosen);
  return { status, chosen, at, vals: status === 'saved' ? sampleVals(keys, sexOf(p)) : {} };
};

/** สถานะเริ่มต้นของวันตรวจ แยกตาม Role (จำลอง): in = เลือกตรวจแล้ว รอผล · saved = บันทึกผลแล้ว */
function seed() {
  const plan = {
    staff: { a1: 'saved', a2: 'saved', a3: 'saved', a4: 'saved', a5: 'in' },
    nurse: { a2: 'saved', a3: 'saved', a4: 'in' },
    medtech: { a2: 'saved', a3: 'in' },
    radio: { a2: 'in' },
  };
  const out = {};
  Object.entries(plan).forEach(([role, m]) => {
    out[role] = {};
    Object.entries(m).forEach(([id, status], i) => {
      const p = TODAY_LIST.find((x) => x.id === id);
      const r = make(role, p, status, `0${7 + Math.floor(i / 2)}:${i % 2 ? '35' : '10'}`);
      if (r) out[role][id] = r;
    });
    // วันที่ผ่านมาแล้ว: ทุกคนตรวจครบ
    PAST_LIST.forEach((p, i) => { const r = make(role, p, 'saved', `0${8 + (i % 3)}:15`); if (r) out[role][p.id] = r; });
  });
  return out;
}
export const STATION_SEED = seed();
