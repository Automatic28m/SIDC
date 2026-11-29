// One-click sample data for presentations. Every record is labelled as a sample.
export const DEMO_HOME = [14.1187, 101.7967];

const dayAgo = (n, time) => {
  const d = new Date(Date.now() - n * 864e5);
  return `${new Date(d - d.getTimezoneOffset() * 60e3).toISOString().slice(0, 10)}T${time}`;
};

export function demoReports() {
  const base = { demo: true, photo: null, loss: null, answer: '', status: 'sent' };
  return [
    { ...base, id: 'demo-1', type: 'water', lat: 14.119, lon: 101.7962, seen: dayAgo(2, '08:30'), text: '[ตัวอย่าง] น้ำในบ่อสวนเปลี่ยนเป็นสีดำหลังน้ำท่วม',
      loss: { kind: 'orchard', area: '18', note: '[ตัวอย่าง] ไม้ผลใบเหลือง' }, status: 'answered', answer: '[ตัวอย่าง] รับเรื่องแล้ว จะเก็บตัวอย่างน้ำและดิน ระหว่างนี้งดสูบน้ำเข้าสวน' },
    { ...base, id: 'demo-2', type: 'smell', lat: 14.1182, lon: 101.7975, seen: dayAgo(1, '18:00'), text: '[ตัวอย่าง] กลิ่นเหม็นช่วงเย็น', channel: 'line' },
    { ...base, id: 'demo-3', type: 'animal', lat: 14.12, lon: 101.7955, seen: dayAgo(1, '07:00'), text: '[ตัวอย่าง] พบปลาตายในลำน้ำ' },
  ];
}

export const demoLab = () => ({
  id: 'demo-lab', demo: true, medium: 'surface', substance: 'Pb', value: 0.08, lat: 14.12, lon: 101.796, date: dayAgo(0, '00:00').slice(0, 10), published: true,
});
