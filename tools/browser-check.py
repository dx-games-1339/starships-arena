#!/usr/bin/env python3
"""Browser check of the release build (step 16). Real three.js r128 and Chromium; needs Playwright for Python.

  cd <project root>; (cd /some/dir && npm install three@0.128.0)
  python3 tools/browser-check.py --three /some/dir/node_modules/three [--shots out_dir]

Serves sts/ on a local port and answers the two CDN hosts from the local copy of three (build/three.min.js and examples/js/...), so no network is needed.
Chromium runs with the software renderer (swiftshader), so frame rates are far below a real GPU: the numbers printed are for orientation only.
Checks: no page errors; menu, demo battle (desktop and phone); the error banner; a screen that fails to mount; a missing core script; lazy damage textures;
graphics lost and restored; decision popups and explanations (mouse, touch, keyboard); decision history (paused and running); a frame loop that keeps failing; phone layout (no sideways scroll, tap targets, 30 fps start). Exit code 1 if a check fails."""
import argparse, functools, http.server, os, re, sys, threading, time
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--three', required=True, help='path of node_modules/three (r128)')
ap.add_argument('--site', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sts'))
ap.add_argument('--shots', default=None, help='folder for screenshots')
args = ap.parse_args()
SITE = os.path.abspath(args.site)
if args.shots: os.makedirs(args.shots, exist_ok=True)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=SITE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]

fails, passes = [], 0
def check(name, ok, detail=''):
    global passes
    if ok: passes += 1; print('  ok   ' + name)
    else: fails.append(name); print('  FAIL ' + name + ('  [' + str(detail) + ']' if detail != '' else ''))

def route_three(ctx, block=None):
    def handler(route):
        url = route.request.url
        if block and any(b in url for b in block): return route.abort()
        if 'cdnjs.cloudflare.com' in url and 'three' in url: return route.fulfill(path=os.path.join(args.three, 'build', 'three.min.js'), content_type='application/javascript')
        m = re.search(r'three@0\.128\.0/(examples/js/.+)$', url)
        if m: return route.fulfill(path=os.path.join(args.three, m.group(1)), content_type='application/javascript')
        return route.continue_()
    ctx.route('**/*', handler)

def new_page(browser, block=None, **kw):
    ctx = browser.new_context(**kw); route_three(ctx, block)
    page = ctx.new_page(); errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    page.errs = errs
    return page

def shot(page, name):
    if args.shots: page.screenshot(path=os.path.join(args.shots, name + '.png'))

def start_demo(page, wait=2500):
    page.goto(BASE + '#/demo'); page.wait_for_selector('canvas.bf-canvas'); page.wait_for_timeout(wait)

def start_space_menus(page):
    # S44h: keeps the battlefield object, so that the check can find the screen position of a ship and of empty space
    page.goto(BASE + '#/menu'); page.wait_for_timeout(300)
    page.evaluate("(() => { const make = STS.view.createBattlefield; STS.view.createBattlefield = (...a) => (window.__bf = make(...a)); location.hash = '#/demo'; })()")
    page.wait_for_selector('canvas.bf-canvas'); page.wait_for_timeout(1500)
    page.click('.sim-controls button:has-text("Pause")')
    if not page.evaluate("document.querySelector('.obs').open"): page.click('.obs summary')
    craft = page.eval_on_selector('select[aria-label="Inspect craft"]', 'e => e.options[1].value')
    page.select_option('select[aria-label="Inspect craft"]', craft); page.wait_for_timeout(400)
    if page.viewport_size['width'] < 600: page.click('.obs summary'); page.wait_for_timeout(400)
    return craft

def screen_point(page, ship, radius=26):
    # a page point of the canvas, not covered by anything, where pick() gives `ship` (None: empty map); the middle of the hits
    return page.evaluate("""([id, radius]) => { const c = window.__bf.canvas, r = c.getBoundingClientRect(), hits = [];
      for (let y = 20; y < r.height - 20; y += 4) for (let x = 20; x < r.width - 20; x += 4)
        if (window.__bf.pick(x, y, radius) === id && window.__bf.groundAt(x, y) && document.elementFromPoint(r.left + x, r.top + y) === c) hits.push({ x: r.left + x, y: r.top + y });
      return hits[Math.floor(hits.length / 2)] || null; }""", [ship, radius])

def start_explanations(page):
    # S46b: the demo, paused once a craft's decision has sample points; keeps the battlefield and overlay objects
    page.goto(BASE + '#/menu'); page.wait_for_timeout(300)
    page.evaluate("""(() => { const make = STS.view.createBattlefield; STS.view.createBattlefield = (...a) => (window.__bf = make(...a));
      const over = STS.ui.createOverlays; STS.ui.createOverlays = (...a) => (window.__ov = over(...a)); location.hash = '#/demo'; })()""")
    page.wait_for_selector('canvas.bf-canvas'); page.wait_for_timeout(1000)
    page.click('button[aria-label="Time scale 5 times"]'); page.wait_for_timeout(5000)
    page.click('.sim-controls button:has-text("Pause")')
    if not page.evaluate("document.querySelector('.obs').open"): page.click('.obs summary')
    ids = page.eval_on_selector('select[aria-label="Inspect craft"]', 'e => [...e.options].slice(1).map(o => o.value)')
    for attempt in range(8):                  # the seed differs from run to run: run on until a latest decision has sample points
        for craft in ids:
            page.select_option('select[aria-label="Inspect craft"]', craft); page.wait_for_timeout(350)
            page.eval_on_selector('.obs-mind', 'e => e.open = true')
            if 'sample points (' in page.inner_text('.obs-mind'):
                if page.viewport_size['width'] < 600: page.click('.obs summary'); page.wait_for_timeout(300)
                return craft
        page.click('.sim-controls button:has-text("Resume")'); page.wait_for_timeout(1500); page.click('.sim-controls button:has-text("Pause")')
    return None

# a page point of a clickable map object on the uncovered canvas, preferably a sample point
FIND_OBJECT = """() => { const c = window.__bf.canvas, r = c.getBoundingClientRect(); let other = null;
  for (let y = 8; y < r.height - 8; y += 3) for (let x = 8; x < r.width - 8; x += 3) {
    const k = window.__ov.hit(x, y, false, true);
    if (!k || document.elementFromPoint(r.left + x, r.top + y) !== c) continue;
    const at = { x: r.left + x, y: r.top + y, key: k }; if (/\\|P\\d+$/.test(k)) return at; other = other || at; }
  return other; }"""
# where an element lies against the picture
BOX = """(sel) => { const r = document.querySelector(sel).getBoundingClientRect(), s = document.querySelector('.bf').getBoundingClientRect();
  return { inside: r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1, h: r.height / s.height, x: r.left, y: r.top }; }"""

def sim_clock(page): return page.inner_text('.sim-clock')

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])

    print('Desktop 1280 x 800')
    page = new_page(browser, viewport={'width': 1280, 'height': 800})
    page.add_init_script("""window.__rayTex = 0; const g = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (t, ...r) { if (t === '2d' && this.width === 64 && this.height === 128) window.__rayTex++; return g.call(this, t, ...r); };""")
    page.goto(BASE); page.wait_for_selector('.menu-list')
    check('menu opens, version shows 1.1.0', '1.1.0' in page.inner_text('.version'))
    check('the guard is installed and quiet', page.evaluate('STS.guard.log.count()') == 0)
    page.evaluate("setTimeout(() => { throw new Error('probe error') }, 0)"); page.wait_for_selector('#sts-guard')
    check('an uncaught error shows the banner with its text', 'probe error' in page.inner_text('#sts-guard'))
    page.evaluate("setTimeout(() => { throw new Error('probe error') }, 0)"); page.wait_for_timeout(200)
    check('the same error again is counted, not stacked', page.locator('#sts-guard').count() == 1 and '(2 times)' in page.inner_text('#sts-guard'), page.inner_text('#sts-guard'))
    page.evaluate("setTimeout(() => { Promise.reject(new Error('probe rejection')) }, 0)"); page.wait_for_timeout(200)
    check('an unhandled promise rejection is reported too', 'probe rejection' in page.inner_text('#sts-guard'))
    page.click('#sts-guard >> text=Dismiss'); check('Dismiss removes the banner', page.locator('#sts-guard').count() == 0)
    page.evaluate("STS.registerScreen('boom', { mount() { throw new Error('mount probe'); } }); STS.navigate('/boom')"); page.wait_for_selector('.screen-error')
    check('a screen that fails to mount shows a way back instead of a blank page', 'could not be opened' in page.inner_text('.screen-error') and page.locator('.screen-error a[href="#/menu"]').count() == 1)
    page.click('.screen-error a'); page.wait_for_selector('.menu-list'); check('Back to menu works after it', True)
    page.evaluate("document.getElementById('sts-guard') && document.getElementById('sts-guard').remove()")

    page.errs.clear()
    start_demo(page)
    check('demo battle draws a canvas', page.locator('canvas.bf-canvas').count() == 1)
    check('the simulation clock runs', sim_clock(page) != '00:00', sim_clock(page))
    check('no ray texture before anything was hit on a hull', page.evaluate('window.__rayTex') == 0)
    check('the header has no statistics, camera panel or quality selector', not any(page.locator(s).count() for s in ['.sim-stats', '.cam-panel', 'select[aria-label="Graphics quality"]']))
    check('the header has no Advanced box and no fps selector', page.locator('text=Advanced').count() == 0 and page.locator('select[aria-label="Frame rate cap"]').count() == 0)
    page.click('button[aria-label="Time scale 5 times"]'); page.wait_for_timeout(9000)
    shot(page, 'desktop-combat')
    check('a battle at 5x for a while raised no errors', not page.errs, page.errs[:3])
    check('the first hull hit made the ray texture (once)', page.evaluate('window.__rayTex') in (0, 1), page.evaluate('window.__rayTex'))
    # graphics lost and restored
    t0 = sim_clock(page)
    page.evaluate("window.__ext = document.querySelector('canvas.bf-canvas').getContext('webgl2').getExtension('WEBGL_lose_context'); window.__ext.loseContext()")
    page.wait_for_selector('.bf-error'); t1 = sim_clock(page); page.wait_for_timeout(1500); t2 = sim_clock(page)
    check('graphics lost: a notice shows and the battle waits', 'interrupted' in page.inner_text('.bf-error') and t1 == t2, (t1, t2))
    page.evaluate('window.__ext.restoreContext()'); page.wait_for_timeout(2500)
    check('graphics restored: the notice goes and the battle goes on', page.locator('.bf-error').count() == 0 and sim_clock(page) != t2, (page.locator('.bf-error').count(), t2, sim_clock(page)))
    shot(page, 'desktop-after-restore')

    # a frame loop that keeps failing
    page.errs.clear()
    page.evaluate("(() => { THREE.Scene.prototype.updateMatrixWorld = function () { throw new Error('render probe'); }; })()"); page.wait_for_selector('.bf-error', timeout=8000)
    check('five failing frames stop the loop with a message', 'stopped because of an error' in page.inner_text('.bf-error') and 'render probe' in page.inner_text('.bf-error'), page.inner_text('.bf-error'))
    check('the error was reported once in the banner', page.locator('#sts-guard').count() == 1 and 'render probe' in page.inner_text('#sts-guard'))
    page.goto(BASE + '#/menu'); page.wait_for_selector('.menu-list'); check('the menu is reachable afterwards', True)
    page.close()

    print('Settings')
    page = new_page(browser, viewport={'width': 1280, 'height': 800})
    page.add_init_script("""addEventListener('DOMContentLoaded', () => { const make = STS.view.createBattlefield; STS.view.createBattlefield = (...a) => (window.__bf = make(...a)); });""")
    grid = lambda: page.evaluate('window.__bf.options.showGrid')
    drawn = lambda: page.evaluate('new Promise(r => { const i = window.__bf.three.renderer.info.render, a = i.frame; setTimeout(() => r(i.frame - a), 2000); })')
    page.goto(BASE); page.click('.menu-list >> text=Settings'); page.wait_for_selector('#set-debug')
    check('defaults: debug on, map grid off, 45 fps', page.is_checked('#set-debug') and not page.is_checked('#set-mapGrid') and page.input_value('#set-maxFps') == '45')
    shot(page, 'settings')
    page.click('text=Back'); page.wait_for_selector('.menu-list'); check('Back returns to the main menu', page.url.endswith('#/menu'))
    start_demo(page); check('default: the battle has no grid and no distance labels', grid() is False); shot(page, 'combat-no-grid')
    page.goto(BASE + '#/settings'); page.check('#set-mapGrid'); page.uncheck('#set-debug'); page.select_option('#set-maxFps', '30'); page.reload(); page.wait_for_selector('#set-debug')
    check('choices survive a reload', not page.is_checked('#set-debug') and page.is_checked('#set-mapGrid') and page.input_value('#set-maxFps') == '30')
    start_demo(page)
    check('grid switched on: the battle has it', grid() is True); shot(page, 'combat-grid-no-debug')
    n = drawn(); check('a 30 fps cap draws at most about 60 frames in 2 s', 0 < n <= 64, n)
    page.goto(BASE + '#/battlefield'); page.wait_for_selector('canvas.bf-canvas'); page.wait_for_timeout(500)
    check('the cap and grid hold on another scene too', grid() is True and drawn() <= 64)
    page.close()

    print('Role dropdown (debug mode)')
    page = new_page(browser, viewport={'width': 1280, 'height': 800})
    start_demo(page, 1000)
    check('no Role dropdown until a craft is chosen', not page.is_visible('#obs-role'))
    craft = page.eval_on_selector('select[aria-label="Inspect craft"]', 'e => e.options[1].value')
    page.select_option('select[aria-label="Inspect craft"]', craft)
    check('a chosen craft has a Role dropdown with every playable role', page.is_visible('#obs-role') and page.locator('#obs-role option').count() == page.evaluate('STS.fleet.readyRoles().length'), page.locator('#obs-role option').count())
    page.click('button:has-text("Pause")'); page.wait_for_timeout(300)
    old = page.input_value('#obs-role'); new = 'frontline' if old != 'frontline' else 'scout'
    page.select_option('#obs-role', new); page.wait_for_timeout(500)
    check('the choice is shown while it waits for the next thinking cycle', page.input_value('#obs-role') == new and 'next thinking cycle' in page.inner_text('#obs-role-note'), page.inner_text('.obs-role'))
    shot(page, 'role-pending')
    page.click('button[aria-label="Time scale 5 times"]'); page.click('button:has-text("Resume")')
    page.wait_for_function('document.querySelector(".obs-log").textContent.includes("changes role to")', timeout=60000)
    page.wait_for_timeout(400)
    check('the role takes over: it is in the combat log and the note goes', page.input_value('#obs-role') == new and 'next thinking cycle' not in page.inner_text('#obs-role-note'))
    shot(page, 'role-applied')
    check('the role switch raised no errors', not page.errs, page.errs[:3])
    page.click('button:has-text("Pause")'); page.wait_for_timeout(400)
    page.eval_on_selector('.obs-mind', 'e => e.open = true')              # the list is inside the Mind block (S46)
    check('debug mode: tasks and actions are listed with Cancel', page.locator('.obs-tasks li button').count() > 0, page.inner_text('.obs-tasks'))
    n = page.locator('.obs-tasks li').count()
    page.evaluate("window.__btn = document.querySelector('.obs-tasks button')"); page.wait_for_timeout(600)
    check('a Cancel button is not replaced while nothing changes', page.evaluate('window.__btn === document.querySelector(".obs-tasks button")'))
    shot(page, 'tasks')
    page.click('.obs-tasks button >> nth=0'); page.wait_for_timeout(400)
    check('Cancel removes the row it belongs to', page.evaluate('!window.__btn.isConnected'), (n, page.locator('.obs-tasks li').count()))
    check('cancelling raised no errors', not page.errs, page.errs[:3])
    page.goto(BASE + '#/settings'); page.uncheck('#set-debug'); start_demo(page, 1000)
    page.select_option('select[aria-label="Inspect craft"]', craft); page.wait_for_timeout(500)
    check('debug mode off: no Role dropdown', page.locator('#obs-role').count() == 0)
    check('debug mode off: no task list and no Cancel', page.locator('.obs-tasks').count() == 0)
    page.close()

    for phone in [False, True]:
        how = 'touch' if phone else 'mouse'
        print('Menus on empty space and on the own ship, ' + how)
        kw = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True) if phone else dict(viewport={'width': 1280, 'height': 800})
        page = new_page(browser, **kw)
        craft = start_space_menus(page)
        cdp = page.context.new_cdp_session(page) if phone else None
        def open_at(ship):
            p = screen_point(page, ship, 26 if phone or ship is None else 18)   # the radius the press itself uses
            if phone:
                cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [dict(p, id=1)]}); page.wait_for_timeout(900)
                cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            else: page.mouse.click(p['x'], p['y'], button='right')
            page.wait_for_selector('.target-menu')
        def press(sel):
            if phone: page.tap(sel)
            else: page.click(sel)
            page.wait_for_timeout(400)
        def inside(): return page.evaluate("(() => { const r = document.querySelector('.target-menu').getBoundingClientRect(), s = document.querySelector('.bf').getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1; })()")
        def listed(): return page.text_content('.obs-tasks')
        open_at(None)
        check(how + ': empty space opens one row, inside the screen', page.locator('.target-menu tbody tr').count() == 1 and inside(), page.inner_text('.target-menu'))
        check(how + ': Jump here is disabled, not implemented', page.locator('.tm-cell[aria-label*="Jump here"][aria-disabled="true"][aria-label*="not implemented"]').count() == 1)
        shot(page, how + '-space')
        where = page.inner_text('.target-menu thead th >> nth=0').split('\u2192')[1].strip()
        press('.tm-cell[aria-label*="Move here"]')
        check(how + ': Move here orders a move to the clicked point and closes the table', page.locator('.target-menu').count() == 0 and 'point ' + where in listed(), (where, listed()))
        open_at(None); press('.tm-cell[aria-label*="Place marker"]')
        check(how + ': Place marker lists the marker types, inside the screen', page.locator('.tm-field button').count() > 3 and inside(), page.locator('.tm-field button').count())
        shot(page, how + '-markers')
        if phone: check('touch: marker buttons are at least 44 px tall', page.evaluate("[...document.querySelectorAll('.tm-field button')].every(b => b.getBoundingClientRect().height >= 43.5)"))
        page.evaluate("window.__n = 0"); press('.tm-field button >> nth=0')
        check(how + ': a marker type places it and closes the table', page.locator('.target-menu').count() == 0)
        open_at(craft)
        check(how + ': the own ship opens its power table, inside the screen', 'power' in page.inner_text('.target-menu thead') and inside(), page.inner_text('.target-menu'))
        shot(page, how + '-power')
        press('.tm-cell[aria-label*="Switch off"][aria-disabled="false"] >> nth=0')
        check(how + ': Switch off orders a power action', page.locator('.target-menu').count() == 0 and 'Switch off' in listed(), listed())
        open_at(craft)
        check(how + ': while it switches every cell is busy', page.locator('.tm-cell[aria-disabled="false"]').count() == 0 and 'busy' in page.inner_text('.target-menu'), page.inner_text('.target-menu'))
        shot(page, how + '-busy')
        check(how + ': the menus raised no errors', not page.errs, page.errs[:3])
        page.close()

    for phone in [False, True]:
        how = 'touch' if phone else 'mouse'
        print('Decision history, ' + how)
        kw = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True) if phone else dict(viewport={'width': 1280, 'height': 800})
        page = new_page(browser, **kw)
        craft = start_explanations(page)
        if phone: page.click('.obs summary'); page.wait_for_timeout(300)      # open the inspector again
        press = lambda sel: page.tap(sel) if phone else page.click(sel)
        page.click('.sim-controls button:has-text("Resume")')
        rows = '.obs-hist button'
        page.wait_for_function('document.querySelectorAll(".obs-hist button").length > 1', timeout=90000)
        check(how + ': the countdown says when the craft thinks next', 'next think in' in page.inner_text('.obs-next') or 'thinking' in page.inner_text('.obs-next') or 'No next decision' in page.inner_text('.obs-next'), page.inner_text('.obs-next'))
        head = lambda: page.inner_text('.obs-mind .obs-card')
        tick = lambda: page.inner_text('.obs-past:not(.obs-past-map)')
        for state in ['paused', 'running']:
            if state == 'paused': page.click('.sim-controls button:has-text("Pause")')
            else:
                page.click('.sim-controls button:has-text("Resume")')
                page.click('button[aria-label="Time scale 1 times"]')
            page.wait_for_timeout(400)
            if not phone:
                page.hover(rows + ' >> nth=1'); page.wait_for_timeout(100)
                check(how + ', ' + state + ': hovering previews why it won', page.is_visible('.dec-pop') and len(page.inner_text('.dec-pop')) > 20)
                shot(page, 'history-preview-' + state)
            press(rows + ' >> nth=1'); page.wait_for_timeout(500)
            check(how + ', ' + state + ': the past decision is marked in the panel and on the map', 'HISTORICAL decision, tick' in tick() and page.is_visible('.obs-past-map') == True)
            shown = (tick(), head())
            if state == 'running':
                page.click('button[aria-label="Time scale 5 times"]')
                n = page.locator(rows + ' >> nth=0').inner_text()
                page.wait_for_function('n => document.querySelector(".obs-hist button").innerText !== n', arg=n, timeout=90000)
                page.wait_for_timeout(300)
                check(how + ': it stays put while new decisions arrive', (tick(), head()) == shown, (shown, tick(), head()))
                page.click('button[aria-label="Time scale 1 times"]')
            check(how + ', ' + state + ': no enemy labels on a historical map', not page.evaluate('''(() => { const c = window.__bf.canvas;
              for (let y = 4; y < c.clientHeight; y += 4) for (let x = 4; x < c.clientWidth; x += 4) { const k = window.__ov.hit(x, y, false, true); if (k && !/\\|P\\d+$/.test(k)) return true; } return false; })()'''))
            shot(page, 'history-' + how + '-' + state)
            press('.obs-past:not(.obs-past-map) button'); page.wait_for_timeout(400)
            check(how + ', ' + state + ': Back to live releases it', not page.is_visible('.obs-past-map') and page.locator(rows + ' >> nth=0').get_attribute('aria-pressed') == 'true')
        page.click('.sim-controls button:has-text("Pause")')
        press(rows + ' >> nth=1'); page.wait_for_timeout(300)
        other = page.eval_on_selector('select[aria-label="Inspect craft"]', 'e => [...e.options].map(o => o.value).find(v => v && v !== e.value)')
        page.select_option('select[aria-label="Inspect craft"]', other); page.wait_for_timeout(300)
        check(how + ': another craft releases it', not page.is_visible('.obs-past-map'))
        page.select_option('select[aria-label="Inspect craft"]', craft); page.wait_for_timeout(300)
        press(rows + ' >> nth=1'); page.wait_for_timeout(300)
        page.click('.sim-controls button:has-text("Restart")'); page.wait_for_timeout(500)
        check(how + ': Restart releases it', not page.is_visible('.obs-past-map'))
        check(how + ': history raised no errors', not page.errs, page.errs[:3])
        if not phone:
            page.select_option('#obs-role', 'supplyDelivery')
            page.click('.sim-controls button:has-text("Resume")')
            page.wait_for_function("document.querySelector('.obs-mind').textContent.includes('Supply: Marking')", timeout=60000)
            page.click('.sim-controls button:has-text("Pause")'); page.wait_for_timeout(300)
            page.click('.goal-head:has-text("Supply: Marking")'); page.wait_for_timeout(400)
            text = page.inner_text('.obs-mind')
            check('an expanded supply goal lists its ship clusters as rows', 'Evaluated ship clusters' in text and '[object' not in text, text[:600])
            shot(page, 'supply-goal')
            for goal in ['Supply: Marking', 'Power management']:
                if goal != 'Supply: Marking': page.click('.goal-head:has-text("%s")' % goal); page.wait_for_timeout(300)
                items = page.locator('.goal:has(.goal-head:has-text("%s")) .goal-actions > li' % goal)
                sizes = []
                for i in range(items.count()):
                    items.nth(i).locator('.actname').hover(); page.wait_for_timeout(150)
                    sizes.append(items.nth(i).evaluate("e => [e.querySelector('.crit').getBoundingClientRect().width, e.closest('.goal').getBoundingClientRect().width]"))
                check(goal + ': every candidate action shows its criteria at a readable width', sizes and all(w > 0.85 * full for w, full in sizes), sizes)
            shot(page, 'supply-action')
        page.close()

    for phone in [False, True]:
        how = 'touch' if phone else 'mouse'
        print('Decision explanations, ' + how)
        kw = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True) if phone else dict(viewport={'width': 1280, 'height': 800})
        page = new_page(browser, **kw)
        craft = start_explanations(page)
        check(how + ': a chosen craft has sample points on the map', craft is not None)
        box = lambda sel: page.evaluate(BOX, sel)
        picked = lambda: page.input_value('select[aria-label="Inspect craft"]')
        p = page.evaluate(FIND_OBJECT)
        check(how + ': a map object can be pointed at', p is not None)
        if phone:
            page.touchscreen.tap(p['x'], p['y'])
        else:
            page.mouse.move(p['x'], p['y']); page.wait_for_selector('.poi-pop', state='visible')
            check('mouse: hovering previews the factors, not frozen', page.locator('.poi-pop.ex-frozen').count() == 0 and page.locator('.poi-pop .ex-line').count() > 0)
            check('mouse: the preview has no stray null', 'null' not in page.inner_text('.poi-pop'), page.inner_text('.poi-pop'))
            page.mouse.click(p['x'], p['y'])
        page.wait_for_selector('.poi-pop.ex-frozen'); page.wait_for_timeout(300)
        b, text = box('.poi-pop'), page.inner_text('.poi-pop')
        check(how + ': the frozen popup has a close button, task and goal scores and stays inside the picture', page.locator('.poi-pop .ex-close').count() == 1 and 'Task score' in text and 'Goal score' in text and b['inside'], b)
        check(how + ': the popup leaves the craft chosen', picked() == craft)
        if phone: check('touch: the popup takes at most about half the picture', b['h'] <= 0.52, b)
        shot(page, how + '-popup')
        if phone: page.tap('.poi-pop button.ex-ask >> nth=0')
        else: page.hover('.poi-pop button.ex-ask >> nth=0')
        page.wait_for_selector('.why-pop', state='visible')
        words = page.inner_text('.why-pop') + page.inner_text('.poi-pop')
        check(how + ': a factor line explains itself, inside the picture', len(page.inner_text('.why-pop')) > 40 and box('.why-pop')['inside'], page.inner_text('.why-pop'))
        check(how + ': no stray null or undefined in the text', not re.search(r'null|undefined|NaN', words), words)
        shot(page, how + '-why')
        def curve_shown():
            for i in range(page.locator('.poi-pop button.ex-ask').count()):
                page.focus('.poi-pop button.ex-ask >> nth=%d' % i); page.wait_for_timeout(60)
                if page.locator('.why-pop svg.ex-curve').count(): return True
            return False
        check(how + ': a curve factor draws its curve', curve_shown())
        shot(page, how + '-curve')
        page.keyboard.press('Escape'); page.wait_for_timeout(200)
        check(how + ': Escape closes the explanation first', not page.is_visible('.why-pop') and page.locator('.poi-pop.ex-frozen').count() == 1)
        if phone: page.tap('.poi-pop .ex-close')
        else:
            page.click('.poi-pop .ex-close'); page.wait_for_timeout(200)
            page.mouse.click(p['x'], p['y']); page.wait_for_selector('.poi-pop.ex-frozen'); page.wait_for_timeout(200)
            before = box('.poi-pop'); c = page.evaluate("(() => { const r = window.__bf.canvas.getBoundingClientRect(); return { x: r.left + 200, y: r.top + r.height - 120 }; })()")
            page.mouse.move(c['x'], c['y']); page.mouse.down(button='right'); page.mouse.move(c['x'] + 150, c['y'] - 40, steps=5); page.mouse.up(button='right'); page.wait_for_timeout(500); after = box('.poi-pop')
            check('mouse: the popup follows a pan of the map', (before['x'], before['y']) != (after['x'], after['y']), (before, after))
            page.mouse.wheel(0, -500); page.wait_for_timeout(600); zoomed = box('.poi-pop')
            check('mouse: the popup follows zoom', (after['x'], after['y']) != (zoomed['x'], zoomed['y']), (after, zoomed))
            page.click('.poi-pop .ex-close')
        page.wait_for_timeout(200)
        check(how + ': the close button releases it', not page.is_visible('.poi-pop'))
        # keyboard: the ranked lists of the Mind block
        if phone and not page.evaluate("document.querySelector('.obs').open"): page.click('.obs summary')
        page.eval_on_selector('.obs-mind', 'e => e.open = true'); page.wait_for_timeout(300)
        rows = page.locator('.obs-mind .ex-row')
        check(how + ': the Mind block lists sample points', rows.count() > 0 and 'sample points (' in page.inner_text('.obs-mind'))
        rows.first.focus(); page.keyboard.press('Enter'); page.wait_for_timeout(300)
        check(how + ': Enter opens a row to its factors and keeps the focus', page.evaluate("document.activeElement.classList.contains('ex-row') && document.activeElement.getAttribute('aria-expanded') === 'true'") and page.locator('.obs-mind .ex-open button.ex-ask').count() > 0)
        page.keyboard.press('Tab'); page.wait_for_timeout(200)
        check(how + ': a focused factor line explains itself, inside the picture', page.is_visible('.why-pop') and box('.why-pop')['inside'])
        page.evaluate("document.querySelector('.obs-mind').scrollTop += 12"); page.wait_for_timeout(300)
        check(how + ': the explanation of a focused line stays while the panel scrolls', page.is_visible('.why-pop') and box('.why-pop')['inside'])
        shot(page, how + '-list')
        page.keyboard.press('Escape')
        page.focus('.obs-mind .ex-open button.btn'); page.keyboard.press('Enter'); page.wait_for_selector('.poi-pop.ex-frozen')
        check(how + ': Show on map opens the popup by keyboard, focus on Close', page.evaluate("document.activeElement.classList.contains('ex-close')"))
        shot(page, how + '-from-list')
        page.keyboard.press('Escape'); page.wait_for_timeout(200)
        check(how + ': Escape releases it, focus goes back, the craft stays chosen', not page.is_visible('.poi-pop') and page.evaluate("document.activeElement.textContent") == 'Show on map' and picked() == craft)
        more = page.locator('.obs-mind button:has-text("Show all")')
        if more.count():
            n = rows.count(); more.first.click(); page.wait_for_timeout(200)
            check(how + ': show all lengthens the list', rows.count() > n, (n, rows.count()))
        check(how + ': the explanations raised no errors', not page.errs, page.errs[:3])
        page.close()

    print('Decision explanations, candidate targets')
    page = new_page(browser, viewport={'width': 1280, 'height': 800})
    page.goto(BASE + '#/menu'); page.wait_for_timeout(300)
    # the demo fleets moved within reach of each other, all Combat: Basic, so that targets are ranked at once
    page.evaluate("""(() => { const make = STS.view.createBattlefield; STS.view.createBattlefield = (...a) => (window.__bf = make(...a));
      const over = STS.ui.createOverlays; STS.ui.createOverlays = (...a) => (window.__ov = over(...a));
      const b = STS.demo.createBattle();
      b.crafts.forEach((c, i) => { c.x = b.width / 2 + (c.team ? 350 : -350); c.y = b.height / 2 + (i % 4 - 2) * 250; c.config = Object.assign({}, c.config, { role: 'frontline' }); });
      STS.state.battle = b; location.hash = '#/combat'; })()""")
    page.wait_for_selector('canvas.bf-canvas'); page.wait_for_timeout(1000)
    craft = page.eval_on_selector('select[aria-label="Inspect craft"]', 'e => e.options[1].value')
    page.select_option('select[aria-label="Inspect craft"]', craft); page.eval_on_selector('.obs-mind', 'e => e.open = true')
    page.wait_for_function('document.querySelector(".obs-mind").textContent.includes("candidate targets")', timeout=90000)
    page.click('.sim-controls button:has-text("Pause")'); page.wait_for_timeout(400)
    label = page.evaluate("""() => { const c = window.__bf.canvas, r = c.getBoundingClientRect();
      for (let y = 8; y < r.height - 8; y += 3) for (let x = 8; x < r.width - 8; x += 3) { const k = window.__ov.hit(x, y, false, true);
        if (k && !/\\|P\\d+$/.test(k) && document.elementFromPoint(r.left + x, r.top + y) === c) return { x: r.left + x, y: r.top + y, key: k }; }
      return null; }""")
    check('a candidate label can be pointed at', label is not None)
    page.mouse.click(label['x'], label['y']); page.wait_for_selector('.poi-pop.ex-frozen'); page.wait_for_timeout(300)
    target = label['key'].split('|')[1]
    check('clicking it opens the popup of that target and keeps the chosen craft', ('Target ' + target) in page.inner_text('.poi-pop') and page.input_value('select[aria-label="Inspect craft"]') == craft, page.inner_text('.poi-pop'))
    shot(page, 'candidate-popup')
    page.click('.sim-controls button:has-text("Resume")'); page.click('button[aria-label="Time scale 5 times"]')
    page.wait_for_function('document.querySelector(".poi-pop").textContent.includes("an earlier decision")', timeout=90000)
    check('a frozen popup stays on its decision while the battle goes on', page.is_visible('.poi-pop.ex-frozen') and ('Target ' + target) in page.inner_text('.poi-pop'))
    page.click('.sim-controls button:has-text("Pause")'); page.click('.poi-pop .ex-close'); page.wait_for_timeout(400)
    ship = screen_point(page, target, 18)
    page.mouse.click(ship['x'], ship['y']); page.wait_for_timeout(500)
    check('a click on the target ship still chooses that craft', page.input_value('select[aria-label="Inspect craft"]') == target, (target, page.input_value('select[aria-label="Inspect craft"]')))
    check('candidates raised no errors', not page.errs, page.errs[:3])
    page.close()

    print('A core script that fails to load')
    page = new_page(browser, block=['js/ui/lobby.js'], viewport={'width': 1280, 'height': 800})
    page.goto(BASE); page.wait_for_selector('.guard-fatal')
    check('the page says what is missing and offers Reload', 'lobby.js' in page.inner_text('.guard-fatal') and page.locator('.guard-fatal button').count() == 1, page.inner_text('.guard-fatal'))
    page.close()

    print('The optional post-processing scripts blocked')
    page = new_page(browser, block=['UnrealBloomPass'], viewport={'width': 1280, 'height': 800})
    start_demo(page); check('the battle still runs without them, no banner', sim_clock(page) != '00:00' and page.locator('#sts-guard').count() == 0)
    page.close()

    print('three.js missing')
    page = new_page(browser, block=['three.min.js'], viewport={'width': 1280, 'height': 800})
    page.goto(BASE + '#/demo'); page.wait_for_selector('.bf-error')
    check('the combat screen explains it and the banner stays away', 'cannot be drawn' in page.inner_text('.bf-error') and page.locator('#sts-guard').count() == 0)
    page.errs[:] = [e for e in page.errs if 'ERR_FAILED' not in e and 'Failed to load' not in e]; before = len(page.errs)
    if not page.evaluate("document.querySelector('.obs').open"): page.click('.obs summary')
    page.select_option('select[aria-label="Inspect craft"]', index=1); page.wait_for_timeout(400)
    check('without a picture a craft can still be inspected', page.locator('.obs-mind').is_visible() and len(page.errs) == before and page.locator('#sts-guard').count() == 0, page.errs[before:][:3])
    page.close()

    print('Phone 390 x 844, touch, 3x')
    page = new_page(browser, viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True)
    for route in ['#/menu', '#/match']:
        page.goto(BASE + route); page.wait_for_timeout(600)
        check(route + ': no sideways scroll', page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), page.evaluate('document.documentElement.scrollWidth'))
        small = page.evaluate("[...document.querySelectorAll('.btn, select, input[type=text], input[type=number]')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 43.5).map(e => e.className + ':' + Math.round(e.getBoundingClientRect().height))")
        check(route + ': every button and field is at least 44 px tall', not small, small[:4])
    shot(page, 'phone-menu')
    start_demo(page)
    page.click('.obs summary'); page.select_option('select[aria-label="Inspect craft"]', index=1); page.wait_for_timeout(500)
    check('phone: the Role dropdown is at least 44 px tall and inside the screen', page.evaluate("(() => { const r = document.querySelector('#obs-role').getBoundingClientRect(); return r.height >= 43.5 && r.left >= 0 && r.right <= innerWidth; })()"), page.evaluate("JSON.stringify(document.querySelector('#obs-role').getBoundingClientRect())"))
    shot(page, 'phone-role')
    page.wait_for_function('document.querySelector(".obs-tasks button")', timeout=60000)
    page.eval_on_selector('.obs-mind', 'e => e.open = true')
    check('phone: Cancel is at least 44 px tall and inside the screen', page.evaluate("(() => { const r = document.querySelector('.obs-tasks button').getBoundingClientRect(); return r.height >= 43.5 && r.left >= 0 && r.right <= innerWidth; })()"))
    shot(page, 'phone-tasks')
    page.click('.obs summary')
    check('phone: the touch screen matches (pointer: coarse)', page.evaluate("matchMedia('(pointer: coarse)').matches"))
    check('phone: the frame rate cap starts at 30', page.evaluate("STS.settings.get('maxFps')") == 30)
    check('phone: combat, no sideways scroll, page does not scroll', page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1 && document.documentElement.scrollHeight <= innerHeight + 1'), page.evaluate('[document.documentElement.scrollWidth, document.documentElement.scrollHeight]'))
    small = page.evaluate("[...document.querySelectorAll('.bf-bar .btn, .bf-bar select')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 43.5).map(e => (e.getAttribute('aria-label') || e.textContent) + ':' + Math.round(e.getBoundingClientRect().height))")
    check('phone: the battle controls are at least 44 px tall', not small, small[:6])
    page.wait_for_timeout(4000); shot(page, 'phone-combat')
    # one real touch: a tap on the canvas must not raise errors; a two finger pinch must zoom
    page.errs.clear()
    page.click('.sim-controls button:has-text("Pause")'); page.wait_for_timeout(600)
    cdp = page.context.new_cdp_session(page)
    def touch(kind, pts): cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': pts})
    z0 = page.screenshot()
    a, b = {'x': 150, 'y': 450, 'id': 1}, {'x': 240, 'y': 450, 'id': 2}
    touch('touchStart', [a, b])
    for i in range(1, 8):
        touch('touchMove', [dict(a, x=150 - i * 8), dict(b, x=240 + i * 8)]); page.wait_for_timeout(30)
    touch('touchEnd', []); page.wait_for_timeout(300)
    z1 = page.screenshot()
    check('phone: a pinch changes the camera', z0 != z1)
    touch('touchStart', [{'x': 200, 'y': 400, 'id': 1}]); touch('touchEnd', []); page.wait_for_timeout(200)
    check('phone: touch input raised no errors', not page.errs, page.errs[:3])
    page.close()

    print('Phone, landscape 844 x 390')
    page = new_page(browser, viewport={'width': 844, 'height': 390}, device_scale_factor=2, is_mobile=True, has_touch=True)
    start_demo(page); page.wait_for_timeout(1500); shot(page, 'phone-landscape-combat')
    h = page.evaluate("document.querySelector('.bf-bar').getBoundingClientRect().height")
    check('landscape: the header leaves most of the screen to the picture', h < 390 * 0.4, h)
    check('landscape: the inspector starts closed, so it does not cover the map', page.evaluate("!document.querySelector('.obs').open"))
    check('landscape: nothing scrolls', page.evaluate('document.documentElement.scrollHeight <= innerHeight + 1'))
    page.close()
    browser.close()

print('\n%d passed, %d failed' % (passes, len(fails)))
if fails: print('Failed: ' + '; '.join(fails)); sys.exit(1)
