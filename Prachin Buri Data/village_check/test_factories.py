"""Browser tests for the factory layer and the Google Maps buttons."""
import json
import pathlib

from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
URL = (HERE / 'index.html').as_uri()
data = json.loads((HERE / 'factories.json').read_text(encoding='utf-8'))
failed = []


def check(name, ok):
    print(('pass ' if ok else 'FAIL ') + name)
    if not ok:
        failed.append(name)


with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_context(viewport={'width': 1400, 'height': 900}).new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/api-v3.thaiwater.net/**', lambda r: r.abort())
    page.goto(URL, wait_until='domcontentloaded')
    page.wait_for_function('typeof nearestWater === "function"')
    count = len(data['items'])
    if not page.evaluate('typeof factoryLayer !== "undefined"'):
        check('factory layer exists', False)
    else:
        check('one marker per factory with coordinates', page.locator('.fac').count() == count)
        check('type code shown on markers', sorted(set(page.locator('.fac').all_inner_texts())) == ['101', '105', '106'])
        popup = page.evaluate('F.items.map(f=>factoryPopup(f)).join("")')
        check('popup names the type', 'โรงงานปรับคุณภาพของเสียรวม' in popup and 'ฝังกลบ' in popup and 'รีไซเคิล' in popup)
        check('popup says licensed is not illegal dumping', 'ไม่ใช่จุดลักลอบทิ้ง' in popup)
        check('popup states the coordinate date', 'เมษายน 2566' in popup)
        url = 'https://www.google.com/maps/search/?api=1&query='
        check('every factory popup links to Google Maps', page.evaluate(
            f'F.items.every(f=>factoryPopup(f).includes("{url}"+f.lat+","+f.lon))'))
        check('every dump popup links to Google Maps', page.evaluate(
            f'D.sites.every(s=>s.marker.getPopup().getContent().includes("{url}"+s.lat+","+s.lon))'))
        check('links open safely in a new tab', 'target="_blank" rel="noopener"' in page.evaluate('gmap(14,101)'))
        check('report and lab popups link too', page.evaluate("""()=>{
            saveReports([{id:'x',type:'water',lat:14.1,lon:101.8,seen:'2026-11-28T08:00',text:'',status:'sent',answer:''}]);
            saveLabs([{id:'y',medium:'surface',substance:'Pb',value:0.1,lat:14.2,lon:101.9,date:'2026-11-28',published:true}]);
            drawReports(); drawLabs();
            const text=l=>l.getLayers().map(m=>m.getPopup().getContent()).join('');
            return text(reportLayer).includes('query=14.1,101.8') && text(labLayer).includes('query=14.2,101.9')}"""))
        first = data['items'][0]
        page.evaluate(f"()=>setHome({first['lat']},{first['lon']})")
        panel = page.inner_text('#result')
        check('home result lists nearby factories', 'โรงงานจัดการของเสียที่ใกล้บ้าน' in panel and first['no'] in panel)
        check('home result keeps the dump level separate', 'บ่อขยะที่ใกล้บ้านคุณ' in panel)
        check('missing factories are disclosed', str(sum(data['missing'].values())) in page.inner_text('aside'))
        outside = page.evaluate('F.items.filter(f=>!inProvince(f.lat,f.lon))')
        check('points outside the province carry a warning', page.evaluate('F.items.every(f=>inProvince(f.lat,f.lon)!==factoryPopup(f).includes("คำเตือน"))'))
        check('bad points are not offered as nearby', all(page.evaluate(f"!factoryNearHtml([{o['lat']},{o['lon']}]).includes('{o['no']}')") for o in outside))
        page.click('#fac-toggle')
        check('layer can be hidden', page.locator('.fac').count() == 0)
        page.click('#fac-toggle')
        check('layer can be shown again', page.locator('.fac').count() == count)
        page.locator('.fac').first.click(force=True)
        check('clicking a marker opens its popup', page.locator('.leaflet-popup a[href^="https://www.google.com/maps"]').count() == 1)
    check('no page errors', not errors)
    phone = browser.new_context(viewport={'width': 390, 'height': 844}).new_page()
    phone.goto(URL, wait_until='domcontentloaded')
    check('phone: no sideways scroll', not phone.evaluate('document.documentElement.scrollWidth>innerWidth'))
    browser.close()

print('%d failed' % len(failed))
raise SystemExit(bool(failed))
