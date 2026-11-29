'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadData } from '@/lib/data';
import { inPolygon, nearestSites } from '@/lib/geo';
import { KEYS, read, write } from '@/lib/store';
import { DEMO_HOME, demoReports, demoLab } from '@/lib/demo';
import MapView from './MapLibreView';
import LeafletView from './MapView';
import HomePanel from './HomePanel';
import ReportPanel from './ReportPanel';
import MinePanel from './MinePanel';
import AskPanel from './AskPanel';
import LinePanel from './LinePanel';
import OfficerPanel from './OfficerPanel';
import LabsPanel from './LabsPanel';
import SimPanel from './SimPanel';
import WaterPanel from './WaterPanel';

const TABS = [
  ['home', 'บ้านของฉัน'], ['report', 'แจ้งเหตุ'], ['mine', 'คำตอบของฉัน'], ['ask', 'ถาม-ตอบ'], ['line', 'LINE (จำลอง)'],
  ['water', 'น้ำท่วม/น้ำใต้ดิน'], ['sim', 'จำลองบ่อ (เจ้าหน้าที่)'], ['officer', 'เจ้าหน้าที่ (สาธิต)'], ['labs', 'ผลแลบ (เจ้าหน้าที่)'],
];
const newId = (suffix = '') => `${Date.now()}${Math.random().toString(36).slice(2, 6)}${suffix}`;

// ?map=leaflet shows the earlier map for side by side comparison.
const ActiveMap = new URLSearchParams(window.location.search).get('map') === 'leaflet' ? LeafletView : MapView;

export default function App() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState('home');
  const [home, setHome] = useState(null);
  const [outside, setOutside] = useState(false);
  const [homeMessage, setHomeMessage] = useState('');
  const [reports, setReports] = useState(() => read(KEYS.reports, []));
  const [labs, setLabs] = useState(() => read(KEYS.labs, []));
  const [demo, setDemo] = useState(() => read(KEYS.demo, null));
  const [reportPoint, setReportPoint] = useState(null);
  const [lineDraft, setLineDraft] = useState({ step: 'type', report: {}, log: [] });
  const [risk, setRisk] = useState({ on: false, flood: false, length: 500 });
  const [riseM, setRise] = useState(0);
  const [waterPoint, setWaterPoint] = useState(null);
  const [simPoint, setSimPoint] = useState(null);
  const [sim, setSim] = useState(null);
  const [focus, setFocus] = useState(null);

  useEffect(() => {
    loadData().then((d) => {
      setData(d);
      const saved = read(KEYS.home, null);
      if (saved && inPolygon(d.province, saved[0], saved[1])) setHome(saved);
    }).catch(() => setFailed(true));
  }, []);

  const chooseHome = useCallback((point, message = '') => {
    setHomeMessage(message);
    if (!point) { setOutside(false); setHome(null); return; }
    const inside = inPolygon(data.province, point[0], point[1]);
    setOutside(!inside);
    setHome(inside ? point : null);
    if (inside) write(KEYS.home, point);
  }, [data]);

  const saveReports = (list) => { const ok = write(KEYS.reports, list); if (ok) setReports(list); return ok; };
  const saveLabs = (list) => { const ok = write(KEYS.labs, list); if (ok) setLabs(list); return ok; };
  const addReport = (r) => {
    const ok = saveReports([{ ...r, id: newId(r.channel === 'line' ? 'L' : ''), created: new Date().toISOString(), status: 'sent', answer: '' }, ...reports]);
    if (ok && r.channel !== 'line') { setReportPoint(null); setTab('mine'); }
    return ok;
  };

  const linePlace = (point) => setLineDraft((d) => (d.step !== 'place' ? d : {
    step: 'photo',
    report: { ...d.report, lat: point[0], lon: point[1] },
    log: [...d.log, { me: true, text: `📍 ${point[0].toFixed(4)}, ${point[1].toFixed(4)}` }, { me: false, text: 'ส่งรูปถ่ายได้ค่ะ หรือกดข้าม' }],
  }));

  const mapClick = (lat, lon) => {
    const point = [lat, lon];
    if (!data || !inPolygon(data.province, lat, lon)) return;
    if (tab === 'home') chooseHome(point);
    else if (tab === 'report') setReportPoint(point);
    else if (tab === 'line') linePlace(point);
    else if (tab === 'sim') setSimPoint(point);
    else if (tab === 'water') setWaterPoint(point);
  };

  const loadDemo = () => {
    const previous = demo || { home };
    const ok = saveReports([...demoReports(), ...reports.filter((r) => !r.demo)]) && saveLabs([demoLab(), ...labs.filter((r) => !r.demo)]);
    if (!ok) return alert('โหลดข้อมูลตัวอย่างไม่สำเร็จ');
    write(KEYS.demo, previous);
    setDemo(previous);
    setTab('home');
    setRisk((r) => ({ ...r, on: true }));
    chooseHome(DEMO_HOME);
  };
  const clearDemo = () => {
    saveReports(reports.filter((r) => !r.demo));
    saveLabs(labs.filter((r) => !r.demo));
    write(KEYS.demo, null);
    setDemo(null);
    setTab('home');
    setRisk((r) => ({ ...r, on: false }));
    if (demo?.home) chooseHome(demo.home);
    else { write(KEYS.home, null); chooseHome(null); }
  };

  const homeLine = useMemo(() => {
    if (!data || !home) return null;
    const { s } = nearestSites(data.sites, home)[0];
    return { point: home, nearest: [s.lat, s.lon] };
  }, [data, home]);
  const visibleLabs = useMemo(() => labs.filter((r) => tab === 'labs' || r.published), [labs, tab]);
  const view = useMemo(() => ({
    risk, home: homeLine, focus, reports, labs: visibleLabs,
    riseM: tab === 'water' ? riseM : 0,
    showWells: tab === 'water',
    sim: tab === 'sim' ? sim : null,
    pick: tab === 'report' ? reportPoint : tab === 'sim' && !sim ? simPoint : tab === 'water' ? waterPoint : null,
  }), [risk, homeLine, focus, reports, visibleLabs, riseM, tab, sim, reportPoint, simPoint, waterPoint]);

  if (failed) return <p className="p-6">โหลดข้อมูลแผนที่ไม่สำเร็จ กรุณาโหลดหน้าใหม่</p>;
  if (!data) return <p className="p-6">กำลังโหลดข้อมูลแผนที่…</p>;

  return (
    <div className="flex h-dvh flex-col md:flex-row">
      <ActiveMap data={data} view={view} onMapClick={mapClick} />
      <aside className="flex-1 overflow-auto px-4 py-3.5 md:w-[430px] md:flex-none">
        <h1 className="text-xl font-bold">บ่อขยะใกล้บ้านฉัน</h1>
        <p className="mb-2.5 text-sm text-stone-500">จังหวัดปราจีนบุรี · บ่อขยะชุมชนแบบเทกอง {data.sites.length} แห่ง (ปี 2568)</p>
        <details className="card">
          <summary>โหมดสาธิตสำหรับนำเสนอ</summary>
          <button className="btn mt-2" onClick={loadDemo}>โหลดสถานการณ์ตัวอย่าง</button>
          {demo && <button className="btn btn-plain" onClick={clearDemo}>ล้างข้อมูลตัวอย่าง</button>}
        </details>
        {demo && <div className="note"><b>กำลังแสดงข้อมูลตัวอย่าง ไม่ใช่เหตุการณ์จริง</b> เรื่องแจ้ง คำตอบ และผลตรวจถูกสมมติขึ้น</div>}
        <nav className="mb-2.5 grid grid-cols-3 gap-1">
          {TABS.map(([key, text]) => (
            <button key={key} aria-current={tab === key ? 'page' : undefined} onClick={() => setTab(key)}
              className={`cursor-pointer rounded-lg px-0.5 py-2 text-[13px] ${tab === key ? 'bg-green-900 text-white' : 'bg-stone-200'}`}>{text}</button>
          ))}
        </nav>
        {tab === 'home' && <HomePanel data={data} home={home} outside={outside} message={homeMessage} chooseHome={chooseHome} risk={risk} setRisk={setRisk} focusSite={setFocus} />}
        {tab === 'report' && <ReportPanel home={home} point={reportPoint} setPoint={setReportPoint} addReport={addReport} />}
        {tab === 'mine' && <MinePanel reports={reports} sites={data.sites} removeReport={(id) => saveReports(reports.filter((r) => r.id !== id))} />}
        {tab === 'ask' && <AskPanel labs={labs} />}
        {tab === 'line' && <LinePanel home={home} draft={{ ...lineDraft, place: linePlace }} setDraft={setLineDraft} addReport={addReport} />}
        {tab === 'water' && <WaterPanel data={data} riseM={riseM} setRise={setRise} point={waterPoint} />}
        {tab === 'sim' && <SimPanel data={data} point={simPoint} setPoint={setSimPoint} result={sim} setResult={setSim} />}
        {tab === 'officer' && <OfficerPanel reports={reports} sites={data.sites} updateReport={(id, patch) => saveReports(reports.map((r) => (r.id === id ? { ...r, ...patch } : r)))} />}
        {tab === 'labs' && <LabsPanel labs={labs} saveLabs={saveLabs} />}
      </aside>
    </div>
  );
}
