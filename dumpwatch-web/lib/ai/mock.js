// Stand-in for the AI service. Rules only, no model and no network, so the screens can be
// built and shown before an API key exists. Replace runMock with a real provider later and
// keep the same reply shapes.
import { retrieve } from '../kb.js';
import { parseLab } from '../lab.js';
import { TYPES, relatedReports, isUrgent } from '../reports.js';
import { nearestSites, dist, num } from '../geo.js';

const HINTS = {
  animal: ['ปลาตาย', 'กุ้งตาย', 'สัตว์ตาย', 'ปลาลอย'],
  water: ['น้ำดำ', 'คราบ', 'เปลี่ยนสี', 'น้ำเสีย'],
  smoke: ['ควัน', 'ไฟไหม้', 'ไฟ'],
  smell: ['กลิ่น', 'เหม็น'],
  crop: ['ใบเหลือง', 'พืช', 'ผลผลิต', 'ต้นตาย'],
  health: ['ผื่น', 'คัน', 'ป่วย', 'เวียนหัว', 'หายใจ'],
  dumping: ['ทิ้ง', 'รถบรรทุก', 'ลักลอบ'],
};

function ask({ question, role, labs }) {
  const hits = retrieve(question, role === 'officer' ? 'officer' : 'villager', labs || []);
  return {
    answer: hits.length ? hits.map((h) => `${h.title}: ${h.text}`).join('\n\n')
      : 'ไม่พบคำตอบในฐานข้อมูล กรุณาสอบถาม อบต. หรือศูนย์ดำรงธรรม 1567',
    sources: hits.map((h) => ({ title: h.title, source: h.source })),
  };
}

function intake({ text }) {
  const t = String(text || '');
  const type = Object.keys(HINTS).find((k) => HINTS[k].some((w) => t.includes(w))) || null;
  const missing = [...(type ? [] : ['type']), 'place', ...(/เมื่อ|วันนี้|เช้า|เย็น|คืน|\d{1,2}[:.]\d{2}/.test(t) ? [] : ['time'])];
  const names = { type: 'สิ่งที่พบ', place: 'จุดที่พบ', time: 'เวลาที่พบ' };
  return {
    type,
    missing,
    followUp: `${type ? `เข้าใจว่าเป็นเรื่อง "${TYPES[type][0]}" ` : ''}กรุณาบอก${missing.map((m) => names[m]).join(' และ ')}`,
  };
}

function triage({ report, reports = [], sites = [] }) {
  const near = relatedReports(report, reports).length;
  const first = nearestSites(sites, [report.lat, report.lon])[0];
  const urgent = isUrgent(report, reports);
  const priority = urgent ? 'สูง' : first && first.d <= 1000 ? 'ปานกลาง' : 'ปกติ';
  const title = (TYPES[report.type] || ['เรื่องแจ้ง'])[0];
  const where = first ? `บ่อ #${first.s.n} ${first.s.name} ห่าง ${dist(first.d)}` : 'ไม่มีข้อมูลบ่อ';
  return {
    priority,
    needsApproval: true,
    steps: [
      { tool: 'ค้นเรื่องแจ้งใกล้เคียง (1 กม. 14 วัน)', result: `${num(near)} เรื่อง` },
      { tool: 'ค้นบ่อขยะที่ใกล้ที่สุด', result: where },
      { tool: 'ใช้กฎจัดความเร่งด่วน', result: priority },
    ],
    reasons: [
      ...(report.type === 'health' || report.type === 'smoke' ? ['เป็นเรื่องสุขภาพหรือควันไฟ'] : []),
      ...(near >= 2 ? [`มีเรื่องใกล้เคียง ${near} เรื่อง`] : []),
      ...(first && first.d <= 1000 ? ['อยู่ในระยะ 1 กม. จากบ่อขยะ'] : []),
    ],
    draft: `รับเรื่อง "${title}" แล้ว จุดที่แจ้งอยู่ใกล้${where} เจ้าหน้าที่จะตรวจสอบพื้นที่ ระหว่างนี้ ${(TYPES[report.type] || [0, []])[1][0] || ''}`,
  };
}

function explain({ summary }) {
  const s = summary || {};
  const names = (s.downstream || []).slice(0, 3).map((d) => d.name).join(', ');
  return {
    answer: [
      `จุดจำลองมีคนอาศัยในระยะ 1 กม. ราว ${num(s.people1km || 0)} คน`,
      names ? `เส้นทางน้ำจากจุดนี้ผ่านใกล้ ${names}` : 'ไม่พบหมู่บ้านใกล้เส้นทางน้ำที่ประมาณได้',
      s.floodProne ? 'จุดนี้เป็นที่ต่ำใกล้ทางน้ำ จึงควรพิจารณาความเสี่ยงน้ำท่วม' : 'จุดนี้ไม่อยู่ในกลุ่มที่ต่ำใกล้ทางน้ำ',
      'ผลนี้เป็นการคัดกรองเบื้องต้น ยังไม่ได้สอบเทียบ',
    ].join(' · '),
  };
}

const TASKS = { ask, intake, triage, explain, extract: ({ text }) => ({ draft: parseLab(text || '') }) };

export function runMock(task, input) {
  if (!Object.hasOwn(TASKS, task)) throw new Error(`unknown task: ${task}`);
  return { mock: true, ...TASKS[task](input) };
}
