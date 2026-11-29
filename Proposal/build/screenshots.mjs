// Screenshots for appendix A without demo mode. Demo mode puts a sample lead result next to a
// named municipal dump, so sample reports are typed in here at a home point 1.5 km from a dump.
import { chromium } from 'playwright-core';

// usage: start dumpwatch-web on port 3011, then  CHROME_PATH=/path/to/chrome node screenshots.mjs
// needs: npm install playwright-core   (writes raw PNGs here; crop them into screenshots/)
const EXE = process.env.CHROME_PATH;
const URL = process.env.APP_URL || 'http://localhost:3011/';
const HOME = { latitude: 14.1329, longitude: 101.8728 };
const browser = await chromium.launch({ executablePath: EXE, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1250 }, geolocation: HOME, permissions: ['geolocation'] });
const page = await ctx.newPage();
const wait = (ms) => page.waitForTimeout(ms);
const shot = async (n) => { await page.screenshot({ path: `${n}.png` }); console.log('shot', n); };
const tab = async (t) => { await page.locator('nav button', { hasText: t }).click(); await wait(1500); };
const step = async (n, fn) => { try { await fn(); } catch (e) { console.log('FAIL', n, e.message.split('\n')[0]); } };
const asideTop = () => page.locator('aside').evaluate((a) => a.scrollTo(0, 0));
const mapCenter = async () => { const b = await page.locator('canvas').first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };

await page.goto(URL, { waitUntil: 'domcontentloaded' });
await wait(8000);

await step('home', async () => {
  await page.getByText('ใช้ตำแหน่งปัจจุบันของฉัน').click();
  await wait(2500);
  await page.getByText('แผนที่ความเสี่ยง (จำลอง)').click();
  await wait(500);
  await page.locator('aside details').filter({ hasText: 'แผนที่ความเสี่ยง' }).locator('input[type=checkbox]').first().check().catch(() => {});
  await wait(6000);
  await asideTop();
  await shot('n01_home');
  await page.locator('aside').evaluate((a) => a.scrollTo(0, 820));
  await wait(800);
  await shot('n02_home_lower');
});
await step('flood-alert', async () => {
  await page.getByText('ลองดูตัวอย่างแจ้งเตือนน้ำท่วม (จำลอง)').click();
  await wait(1200);
  await shot('n03_flood_alert');
});
const report = async (typeLabel, text, loss) => {
  await tab('แจ้งเหตุ');
  await page.locator('aside textarea').first().fill(text);
  await page.getByText('ให้ AI ช่วยจัดประเภท (จำลอง)').click();
  await wait(1200);
  await page.locator('aside select').first().selectOption({ label: typeLabel }).catch(() => {});
  await page.getByText('ใช้ตำแหน่งบ้านที่ปักไว้').first().click();
  const now = new Date(Date.now() - 3 * 3600e3);
  const v = new Date(now - now.getTimezoneOffset() * 60e3).toISOString().slice(0, 16);
  await page.locator('aside input[type=datetime-local]').first().fill(v);
  if (loss) {
    await page.getByText('ฉันเสียรายได้หรือผลผลิตเสียหาย').click();
    await wait(400);
  }
};
await step('report', async () => {
  await report('น้ำเปลี่ยนสี มีคราบ หรือน้ำดำ', 'น้ำในคลองหลังบ้านเปลี่ยนเป็นสีดำหลังฝนตกหนัก', true);
  await wait(600);
  await shot('n04_report');
  await page.getByText('บันทึกเรื่องแจ้ง').click();
  await wait(1500);
  await report('กลิ่นเหม็นรุนแรง', 'มีกลิ่นเหม็นแรงช่วงเย็น', false);
  await page.getByText('บันทึกเรื่องแจ้ง').click();
  await wait(1500);
});
await step('line', async () => {
  await tab('LINE (จำลอง)');
  await page.locator('aside form input').first().fill('เห็นปลาตายลอยในคลองหลายตัว');
  await page.locator('aside form button').first().click();
  await wait(1500);
  await page.getByText('ใช้ตำแหน่งบ้านที่ปักไว้').first().click();
  await wait(800);
  await page.getByText('ข้ามรูป').click();
  await wait(800);
  await page.getByRole('button', { name: 'ยืนยัน' }).click();
  await wait(1200);
  await shot('n07_line');
});
await step('officer', async () => {
  await tab('เจ้าหน้าที่ (สาธิต)');
  await page.getByText('ให้ผู้ช่วย AI ตรวจและร่างคำตอบ (จำลอง)').first().click();
  await wait(1500);
  await shot('n11_officer');
  await page.getByText('นำร่างไปแก้ไข').first().click().catch(() => {});
  await wait(500);
  const sel = page.locator('aside select').first();
  await sel.selectOption({ label: 'ตอบแล้ว' }).catch(() => {});
  const ta = page.locator('aside textarea').first();
  await ta.fill('รับเรื่องแล้ว เจ้าหน้าที่นัดเก็บตัวอย่างน้ำในคลองภายในสัปดาห์นี้ ระหว่างนี้งดใช้น้ำคลองดื่มหรือรดผัก');
  await page.getByText('บันทึกคำตอบ').first().click();
  await wait(1200);
});
await step('mine', async () => { await tab('คำตอบของฉัน'); await asideTop(); await shot('n05_mine'); });
await step('ask', async () => {
  await tab('ถาม-ตอบ');
  for (const q of ['น้ำท่วมบ่อน้ำที่บ้าน ใช้น้ำได้ไหม', 'นาข้าวเสียหาย ขอเงินช่วยเหลือได้ไหม']) {
    await page.locator('aside form input').fill(q);
    await page.locator('aside form button').click();
    await wait(1800);
  }
  await shot('n06_ask');
});
await step('labs', async () => {
  await tab('ผลแลบ (เจ้าหน้าที่)');
  await page.locator('aside textarea, aside input').first().fill('น้ำผิวดิน ตะกั่ว 0.004 มก./ล. จุด 14.1329,101.8728 วันที่ 2026-11-27');
  await page.getByText('ร่างผลตรวจ').click();
  await wait(1500);
  await shot('n12_labs');
});
await step('water', async () => {
  await tab('น้ำท่วม/น้ำใต้ดิน');
  await page.locator('aside input[type=range]').first().fill('2');
  await wait(2500);
  const [x, y] = await mapCenter();
  await page.mouse.click(x, y);
  await wait(1500);
  await shot('n08_water');
});
await step('sim', async () => {
  await tab('จำลองบ่อ (เจ้าหน้าที่)');
  const [x, y] = await mapCenter();
  await page.mouse.click(x - 60, y + 40);
  await wait(800);
  await page.getByText('จำลองผลกระทบ').click();
  await wait(4000);
  await shot('n09_sim');
  await page.locator('aside').evaluate((a) => a.scrollTo(0, a.scrollHeight));
  await wait(800);
  await shot('n10_sim_lower');
});
await step('layers', async () => {
  await tab('บ้านของฉัน');
  await page.getByText('ชั้นข้อมูล').first().click();
  await wait(500);
  await page.getByText('ภาพดาวเทียม').first().click();
  await wait(6000);
  await shot('n13_layers_satellite');
});
await browser.close();
