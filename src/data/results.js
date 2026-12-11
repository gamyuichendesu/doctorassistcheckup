// รายการผลตรวจและเกณฑ์อ้างอิง (ค่าตัวอย่าง — ต้องยืนยันกับห้องปฏิบัติการ)
var DA_RESDEF = {
  hb: { group: 'CBC', label: 'Hemoglobin (Hb)', unit: 'g/dL', type: 'num', sex: { M: [13, 17], F: [12, 16] } },
  wbc: { group: 'CBC', label: 'WBC', unit: '×10³/µL', type: 'num', range: [4.5, 11] },
  plt: { group: 'CBC', label: 'Platelet', unit: '×10³/µL', type: 'num', range: [150, 450] },
  fpg: { group: 'น้ำตาลในเลือด', label: 'FPG', unit: 'mg/dL', type: 'num', range: [70, 99] },
  cr: { group: 'ไตและไขมัน', label: 'Creatinine', unit: 'mg/dL', type: 'num', sex: { M: [0.7, 1.3], F: [0.6, 1.1] } },
  chol: { group: 'ไตและไขมัน', label: 'Cholesterol', unit: 'mg/dL', type: 'num', max: 199 },
  tg: { group: 'ไตและไขมัน', label: 'Triglyceride', unit: 'mg/dL', type: 'num', max: 149 },
  hdl: { group: 'ไตและไขมัน', label: 'HDL', unit: 'mg/dL', type: 'num', min: 40 },
  ldl: { group: 'ไตและไขมัน', label: 'LDL', unit: 'mg/dL', type: 'num', max: 129 },
  uaprot: { group: 'ปัสสาวะ (UA)', label: 'โปรตีน', type: 'sel', opts: ['Negative', 'Trace', '1+', '2+', '3+'], normal: ['Negative'] },
  uasug: { group: 'ปัสสาวะ (UA)', label: 'น้ำตาล', type: 'sel', opts: ['Negative', 'Trace', '1+', '2+', '3+'], normal: ['Negative'] },
  fit: { group: 'อุจจาระ', label: 'FIT (เลือดแฝงในอุจจาระ)', type: 'sel', opts: ['Negative', 'Positive'], normal: ['Negative'] },
  idcheck: { group: 'ลงทะเบียน', label: 'ตรวจสอบบัตรประชาชน', type: 'chk' },
  rights: { group: 'ลงทะเบียน', label: 'ยืนยันสิทธิการรักษา', type: 'chk' },
  sbp: { group: 'สัญญาณชีพ', label: 'ความดันตัวบน', unit: 'mmHg', type: 'num', range: [90, 139] },
  dbp: { group: 'สัญญาณชีพ', label: 'ความดันตัวล่าง', unit: 'mmHg', type: 'num', range: [60, 89] },
  pulse: { group: 'สัญญาณชีพ', label: 'ชีพจร', unit: 'ครั้ง/นาที', type: 'num', range: [60, 100] },
  bmi: { group: 'สัญญาณชีพ', label: 'BMI', unit: 'kg/m²', type: 'num', range: [18.5, 22.9] },
  waist: { group: 'สัญญาณชีพ', label: 'รอบเอว', unit: 'ซม.', type: 'num', sexMax: { M: 89, F: 79 } },
  va: { group: 'ตรวจตาและหู', label: 'สายตา (Snellen)', type: 'sel', opts: ['20/20', '20/30', '20/40', '20/70', '20/200'], normal: ['20/20', '20/30'] },
  hear: { group: 'ตรวจตาและหู', label: 'การได้ยิน', type: 'sel', opts: ['ปกติ', 'ผิดปกติ'], normal: ['ปกติ'] },
  hpv: { group: 'มะเร็งปากมดลูก', label: 'HPV DNA', type: 'sel', opts: ['เก็บตัวอย่างแล้ว', 'เก็บตัวอย่างไม่ได้'], normal: ['เก็บตัวอย่างแล้ว'] },
  ekg: { group: 'คลื่นไฟฟ้าหัวใจ', label: 'EKG 12 lead', type: 'sel', opts: ['ปกติ', 'ผิดปกติ'], normal: ['ปกติ'] },
  adl: { group: 'ประเมินผู้สูงอายุ', label: 'ADL', unit: 'คะแนน', type: 'num', min: 12 },
  minicog: { group: 'ประเมินผู้สูงอายุ', label: 'Mini-Cog', unit: 'คะแนน', type: 'num', min: 3 },
  cxr: { group: 'เอกซเรย์ทรวงอก', label: 'Chest X-ray (PA)', type: 'sel', opts: ['ปกติ', 'ผิดปกติ'], normal: ['ปกติ'] },
  fall: { group: 'ประเมินผู้สูงอายุ', label: 'ความเสี่ยงหกล้ม', type: 'sel', opts: ['ต่ำ', 'สูง'], normal: ['ต่ำ'] }
};
var DA_LABRES = { cbc: ['hb', 'wbc', 'plt'], fpg: ['fpg'], chem: ['cr', 'chol', 'hdl'], lipid: ['cr', 'chol', 'tg', 'hdl', 'ldl'], ua: ['uaprot', 'uasug'], fit: ['fit'] };
var DA_STRES = { reg: ['idcheck', 'rights'], vit: ['sbp', 'dbp', 'pulse', 'bmi', 'waist'], eye: ['va'], eyeear: ['va', 'hear'], hpv: ['hpv'], ekg: ['ekg'], ger: ['adl', 'minicog', 'fall'], xray: ['cxr'] };
function daLabKeys(lab) { var out = []; lab.forEach(function (g) { (DA_LABRES[g.key] || []).forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); }); }); return out; }
function daRefText(d, sex) {
  if (d.type === 'chk') return '';
  if (d.type === 'sel') return 'ปกติ: ' + d.normal.join(', ');
  var r = d.range || (d.sex ? d.sex[sex] : null);
  if (r) return r[0] + '–' + r[1] + ' ' + d.unit;
  if (d.sexMax) return '< ' + (d.sexMax[sex] + 1) + ' ' + d.unit;
  if (d.max != null) return '< ' + (d.max + 1) + ' ' + d.unit;
  if (d.min != null) return '≥ ' + d.min + ' ' + d.unit;
  return '';
}
function daEval(d, v, sex) {
  if (d.type === 'chk') return v ? 'ok' : 'empty';
  if (v === '' || v == null) return 'empty';
  if (d.type === 'sel') return d.normal.indexOf(v) > -1 ? 'ok' : 'abn';
  var x = parseFloat(v); if (isNaN(x)) return 'empty';
  var r = d.range || (d.sex ? d.sex[sex] : null);
  if (r) return x < r[0] ? 'low' : (x > r[1] ? 'high' : 'ok');
  if (d.sexMax) return x > d.sexMax[sex] ? 'high' : 'ok';
  if (d.max != null) return x > d.max ? 'high' : 'ok';
  if (d.min != null) return x < d.min ? 'low' : 'ok';
  return 'ok';
}
var DA_ST = {
  empty: { t: 'ยังไม่กรอก', ink: '#4A5270', bg: '#F1F3F8', row: '#FFFFFF' },
  ok: { t: 'ปกติ', ink: '#17683D', bg: '#E6F4EC', row: '#F7FBF8' },
  high: { t: 'สูงกว่าเกณฑ์', ink: '#B0261F', bg: '#FDECEC', row: '#FFF7F6' },
  low: { t: 'ต่ำกว่าเกณฑ์', ink: '#B0261F', bg: '#FDECEC', row: '#FFF7F6' },
  abn: { t: 'ผิดปกติ', ink: '#B0261F', bg: '#FDECEC', row: '#FFF7F6' }
};
/* rows for the result form; vals = { key: value }, put(key, value) stores one */
function daResRows(keys, vals, sex, put) {
  var lastGroup = '', filled = 0, abn = [];
  var rows = keys.map(function (k) {
    var d = DA_RESDEF[k], v = vals[k], st = daEval(d, v, sex), S = DA_ST[st];
    if (st !== 'empty') filled++;
    if (st === 'high' || st === 'low' || st === 'abn') abn.push(d.label + ' ' + (d.type === 'num' ? v + ' ' + d.unit : v));
    var gs = d.group !== lastGroup; lastGroup = d.group;
    return { key: k, group: d.group, groupStart: gs, label: d.label, unit: d.unit || '', ref: daRefText(d, sex),
      isNum: d.type === 'num', isSel: d.type === 'sel', isChk: d.type === 'chk',
      val: v == null ? '' : v, on: !!v, opts: d.opts || [],
      st: S.t, stInk: S.ink, stBg: S.bg, rowBg: S.row,
      set: function (e) { put(k, e.target.value); }, toggle: function () { put(k, !v); } };
  });
  return { rows: rows, filled: filled, total: keys.length, abn: abn, abnCount: abn.length, abnText: abn.join(' · '),
    missing: rows.filter(function (r) { return r.st === DA_ST.empty.t; }).map(function (r) { return r.group; }).filter(function (g, i, a) { return a.indexOf(g) === i; }) };
}

export { DA_RESDEF, DA_LABRES, DA_STRES, daLabKeys, daRefText, daEval, DA_ST, daResRows };
