"""Browser tests for the one-click demo data."""
import pathlib

from playwright.sync_api import sync_playwright

URL = (pathlib.Path(__file__).resolve().parent / 'index.html').as_uri()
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
    page.on('dialog', lambda d: d.accept())
    page.route('**/api-v3.thaiwater.net/**', lambda r: r.abort())
    page.goto(URL, wait_until='domcontentloaded')
    page.wait_for_function('typeof nearestWater === "function"')
    if not page.locator('#demo-load').count():
        check('demo button exists', False)
    else:
        # the user's own data must survive loading and clearing the demo
        page.evaluate("""()=>{setHome(14.05,101.37);
            saveReports([{id:'mine1',type:'smoke',lat:14.05,lon:101.37,seen:'2026-11-27T08:00',text:'ของจริง',status:'sent',answer:''}])}""")
        own_home = page.evaluate('JSON.stringify(home)')
        check('no banner before loading', not page.is_visible('#demo-banner'))
        page.click('#demo-bar summary')
        page.click('#demo-load')
        check('banner says the data is made up', page.is_visible('#demo-banner') and 'ไม่ใช่เหตุการณ์จริง' in page.inner_text('#demo-banner'))
        check('sample reports added beside own', page.evaluate("loadReports().filter(r=>r.demo).length===3 && loadReports().some(r=>r.id==='mine1')"))
        check('every sample report is labelled', page.evaluate("loadReports().filter(r=>r.demo).every(r=>r.text.startsWith('[ตัวอย่าง]'))"))
        check('one answered, one by LINE, one with loss', page.evaluate(
            "(()=>{const d=loadReports().filter(r=>r.demo);return d.some(r=>r.status==='answered'&&r.answer.startsWith('[ตัวอย่าง]'))&&d.some(r=>r.channel==='line')&&d.some(r=>r.loss)})()"))
        check('sample lab result is marked as sample', page.evaluate("loadLabs().length===1&&loadLabs()[0].demo&&labSentence(loadLabs()[0]).includes('ตัวอย่าง')"))
        check('risk map is switched on', page.is_checked('#risk-on'))
        page.click('#demo-load')
        check('loading twice does not duplicate', page.evaluate('loadReports().length===4&&loadLabs().length===1'))
        for tab in ('mine', 'officer', 'labs', 'ask', 'line', 'report', 'home'):
            page.click(f'#demo-bar button[data-go="{tab}"]')
            check(f'shortcut opens {tab}', page.is_visible(f'#tab-{tab}'))
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function('typeof loadDemo === "function"')
        check('banner stays after reload', page.is_visible('#demo-banner'))
        page.click('#demo-bar summary')
        page.click('#demo-clear')
        check('only sample data is removed', page.evaluate("loadReports().length===1&&loadReports()[0].id==='mine1'&&loadLabs().length===0"))
        check('own home restored', page.evaluate('JSON.stringify(home)') == own_home)
        check('banner hidden after clearing', not page.is_visible('#demo-banner'))
    check('no page errors', not errors)
    browser.close()

print('%d failed' % len(failed))
raise SystemExit(bool(failed))
