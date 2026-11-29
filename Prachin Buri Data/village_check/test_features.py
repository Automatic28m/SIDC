"""Browser tests for risk simulation, Q&A, lab entry and the LINE simulation."""
import pathlib

from playwright.sync_api import sync_playwright

URL = (pathlib.Path(__file__).resolve().parent / 'index.html').as_uri()
failed = []


def check(name, expression_or_bool):
    try:
        ok = page.evaluate(expression_or_bool) if isinstance(expression_or_bool, str) else expression_or_bool
    except Exception as error:
        ok = False
        name += ' (' + str(error).splitlines()[0][:90] + ')'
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

    # risk model
    check('risk at source equals source strength', 'Math.abs(riskAt(0,0.8,500)-0.8)<1e-9')
    check('risk falls to 1/e at one decay length', 'Math.abs(riskAt(500,1,500)-Math.exp(-1))<1e-9')
    check('risk keeps falling with distance', 'riskAt(100,1,500)>riskAt(600,1,500)&&riskAt(600,1,500)>riskAt(2000,1,500)')
    check('radius is the inverse of the curve', 'Math.abs(riskAt(riskRadius(0.9,0.25,500),0.9,500)-0.25)<1e-9')
    check('weak source has no ring above its strength', 'riskRadius(0.4,0.5,500)===0')
    check('more tonnes means a stronger source', 'siteStrength(90)>siteStrength(5)&&siteStrength(90)<=1&&siteStrength(0)>=0.5')
    check('point risk uses the strongest nearby site', "pointRisk([D.sites[0].lat,D.sites[0].lon],500).site.n===1")
    check('flood scenario widens the reach', 'riskRadius(1,0.25,effectiveLength(500,true))>riskRadius(1,0.25,effectiveLength(500,false))')

    # reading lab results typed in chat
    check('reads a water result', '''(()=>{const r=parseLab('น้ำผิวดิน ตะกั่ว 0.08 มก./ล. จุด 14.12,101.80 วันที่ 2026-12-03');
        return r.medium==='surface'&&r.substance==='Pb'&&r.value===0.08&&r.lat===14.12&&r.lon===101.8&&r.date==='2026-12-03'&&r.missing.length===0})()''')
    check('converts micrograms', "parseLab('น้ำคลอง สารหนู 20 ไมโครกรัม/ลิตร 14.1,101.8 2026-12-03').value===0.02")
    check('sediment is not read as soil', "parseLab('ตะกอนดิน แคดเมียม 0.3 มก./กก.').medium==='sediment'")
    check('plain "water" is ambiguous', "parseLab('น้ำ ตะกั่ว 0.08 มก./ล.').missing.includes('medium')")
    check('wrong unit for the sample is flagged', "parseLab('น้ำผิวดิน ตะกั่ว 5 มก./กก.').missing.includes('unit')")
    check('missing place and date are listed', "['place','date'].every(k=>parseLab('น้ำผิวดิน ตะกั่ว 0.08 มก./ล.').missing.includes(k))")
    check('lead over surface water limit', "compareStandard('surface','Pb',0.08).status==='over'")
    check('lead within limit', "compareStandard('surface','Pb',0.01).status==='within'")
    check('cadmium depends on hardness', "compareStandard('surface','Cd',0.02).status==='depends'")
    check('sediment limit applied', "compareStandard('sediment','Pb',40).status==='over'")
    check('no verdict where no standard is loaded', "compareStandard('animal','Pb',1)===null&&compareStandard('soil','Pb',500)===null")

    # human in the loop
    page.click('[data-tab="labs"]')
    page.fill('#lab-in', 'น้ำผิวดิน ตะกั่ว 0.08 มก./ล. จุด 14.12,101.80 วันที่ 2026-12-03')
    page.click('#lab-send')
    check('typing a result does not save it', 'loadLabs().length===0')
    check('a draft is shown for review', page.locator('#lab-draft #lab-confirm').count() == 1)
    page.fill('#lab-draft #d-value', '0.09')
    page.click('#lab-confirm')
    check('confirmed value is the edited one', 'loadLabs().length===1&&loadLabs()[0].value===0.09')
    check('unpublished by default', 'loadLabs()[0].published===false')

    # separate knowledge for villagers and officials
    page.click('[data-tab="ask"]')
    page.fill('#ask-in', 'ผลตรวจตะกั่ว')
    page.click('#ask-send')
    check('villager cannot see unpublished result', '0.09' not in page.inner_text('#tab-ask'))
    page.fill('#ask-in', 'น้ำท่วมสวนเสียหายได้เงินช่วยเหลือไหม')
    page.click('#ask-send')
    check('villager gets aid answer with source', '6,800' in page.inner_text('#tab-ask') and 'ที่มา' in page.inner_text('#tab-ask'))
    page.fill('#ask-in', 'ราคาทองวันนี้')
    page.click('#ask-send')
    check('unknown question is admitted', 'ไม่พบคำตอบ' in page.inner_text('#ask-log > div:last-child'))
    check('officer method notes hidden from villager', "retrieve('วิธีคำนวณความเสี่ยง สูตร','villager').every(c=>c.id!=='method')")
    check('officer can read method notes', "retrieve('วิธีคำนวณความเสี่ยง สูตร','officer').some(c=>c.id==='method')")
    page.click('[data-tab="labs"]')
    page.check('#lab-list input.publish')
    page.click('[data-tab="ask"]')
    page.fill('#ask-in', 'ผลตรวจตะกั่ว')
    page.click('#ask-send')
    check('villager sees it once published', '0.09' in page.inner_text('#ask-log > div:last-child'))

    # LINE simulation
    page.click('[data-tab="line"]')
    page.click('#line-log button[data-type="water"]')
    page.evaluate('()=>mapClick(14.1187,101.7967)')
    page.click('#line-skip-photo')
    page.fill('#line-text', 'น้ำคลองมีคราบ')
    page.click('#line-send-text')
    check('nothing saved before confirming', 'loadReports().length===0')
    page.click('#line-confirm')
    check('LINE report is saved with its channel', "loadReports().length===1&&loadReports()[0].channel==='line'")
    check('LINE reply says it is simulated', 'จำลอง' in page.inner_text('#tab-line'))
    page.click('[data-tab="officer"]')
    check('officer sees the channel', 'LINE' in page.inner_text('#tab-officer'))
    check('no page errors', not errors)

    phone = browser.new_context(viewport={'width': 390, 'height': 844}).new_page()
    phone.on('pageerror', lambda e: errors.append(str(e)))
    phone.goto(URL, wait_until='domcontentloaded')
    phone.wait_for_function('typeof nearestWater === "function"')
    wide = []
    for tab in ('home', 'report', 'mine', 'ask', 'line', 'officer', 'labs'):
        if phone.locator(f'[data-tab="{tab}"]').count():
            phone.click(f'[data-tab="{tab}"]')
            wide.append(phone.evaluate('document.documentElement.scrollWidth>innerWidth'))
    check('phone: all tabs fit', len(wide) == 7 and not any(wide))
    browser.close()

print('%d failed' % len(failed))
raise SystemExit(bool(failed))
