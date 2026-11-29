"""Browser tests for the reporting and answer-back features.  usage: python test_reports.py"""
import pathlib

from playwright.sync_api import sync_playwright

URL = (pathlib.Path(__file__).resolve().parent / 'index.html').as_uri()
failed = []


def check(name, ok):
    print(('pass ' if ok else 'FAIL ') + name)
    if not ok:
        failed.append(name)


def new_page(browser, width=1400, height=900):
    page = browser.new_context(viewport={'width': width, 'height': height}).new_page()
    page.errors = []
    page.on('pageerror', lambda e: page.errors.append(str(e)))
    page.route('**/api-v3.thaiwater.net/**', lambda r: r.abort())
    page.goto(URL, wait_until='domcontentloaded')
    page.wait_for_function('typeof nearestWater === "function"')
    return page


def fill_report(page, text='น้ำในบ่อเป็นสีดำ', kind='water', loss=True):
    page.click('[data-tab="report"]')
    page.select_option('#r-type', kind)
    page.evaluate('()=>setReportPoint(14.1187,101.7967)')
    page.fill('#r-seen', '2026-11-27T08:30')
    page.fill('#r-text', text)
    if loss:
        page.check('#r-loss')
        page.select_option('#r-loss-kind', 'orchard')
        page.fill('#r-loss-area', '18')


with sync_playwright() as p:
    browser = p.chromium.launch()
    page = new_page(browser)
    check('seven tabs exist', page.locator('[data-tab]').count() == 7)

    page.click('[data-tab="report"]')
    page.click('#r-send')
    check('empty form is refused', 'เลือก' in page.inner_text('#r-msg') and page.evaluate('loadReports().length') == 0)

    fill_report(page)
    page.fill('#r-seen', '2099-01-01T00:00')
    page.click('#r-send')
    check('future date is refused', page.evaluate('loadReports().length') == 0)

    fill_report(page, text='<img src=x onerror="window.hacked=1">')
    page.click('#r-send')
    check('report is saved', page.evaluate('loadReports().length') == 1)
    mine = page.inner_text('#tab-mine')
    check('user is told it did not reach officials', 'ยังไม่ได้ส่งถึงเจ้าหน้าที่' in mine)
    check('advice is shown at once', 'ควรทำตอนนี้' in mine)
    check('flood aid rates shown for orchard loss', '6,800' in mine)
    check('says aid does not cover contamination', 'ไม่พบว่าครอบคลุม' in mine)

    page.click('[data-tab="officer"]')
    check('user text is not run as HTML', page.evaluate('window.hacked') is None
          and '<img src=x' in page.inner_text('#tab-officer'))
    page.select_option('#tab-officer select.o-status', 'answered')
    page.fill('#tab-officer textarea.o-answer', '')
    page.click('#tab-officer button.o-save')
    check('cannot mark answered without an answer', page.evaluate('loadReports()[0].status') == 'sent')
    page.select_option('#tab-officer select.o-status', 'answered')
    page.fill('#tab-officer textarea.o-answer', 'จะเก็บตัวอย่างน้ำวันจันทร์')
    page.click('#tab-officer button.o-save')
    page.click('[data-tab="mine"]')
    check('villager sees the answer', 'จะเก็บตัวอย่างน้ำวันจันทร์' in page.inner_text('#tab-mine'))

    page.reload(wait_until='domcontentloaded')
    page.wait_for_function('typeof loadReports === "function"')
    check('report and answer survive reload', page.evaluate('loadReports()[0].status') == 'answered')

    check('nearby reports are grouped', page.evaluate('''()=>{
        const a={id:'a',lat:14.1,lon:101.8,seen:'2026-11-27T08:00'};
        const near={id:'b',lat:14.104,lon:101.8,seen:'2026-11-25T08:00'};
        const far={id:'c',lat:14.2,lon:101.8,seen:'2026-11-27T08:00'};
        const old={id:'d',lat:14.1,lon:101.8,seen:'2026-10-01T08:00'};
        return relatedReports(a,[a,near,far,old]).map(r=>r.id).join()==='b';}'''))
    check('illness is urgent', page.evaluate("isUrgent({id:'a',type:'health',lat:14,lon:101,seen:'2026-11-27T08:00'},[])"))

    page.click('[data-tab="mine"]')
    page.on('dialog', lambda d: d.accept())
    page.click('#tab-mine button.m-delete')
    check('own report can be deleted', page.evaluate('loadReports().length') == 0)

    # storage that refuses writes must not look like success
    page.evaluate("()=>{Storage.prototype.setItem=()=>{throw new Error('full')}}")
    fill_report(page)
    page.click('#r-send')
    check('failed save is reported', 'บันทึกไม่สำเร็จ' in page.inner_text('#r-msg'))
    check('no page errors', not page.errors)

    phone = new_page(browser, 390, 844)
    fill_report(phone)
    phone.click('#r-send')
    check('phone: no sideways scroll', not phone.evaluate('document.documentElement.scrollWidth>innerWidth'))
    check('phone: no page errors', not phone.errors)
    browser.close()

print('%d failed' % len(failed))
raise SystemExit(bool(failed))
