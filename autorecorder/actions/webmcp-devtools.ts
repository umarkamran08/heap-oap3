import { createServer } from 'node:net';
import { chromium, type Locator } from 'playwright';
import { glideClick, glideTo, visibleWithin } from '../core/glide-click';
import { sleep } from '../core/overlays/cursor';
import { carryCursorToNextPage, ensureOverlays, TASKBAR_HEIGHT } from '../core/overlays/taskbar';
import { checkpoint, logAction, probeText } from '../core/timeline';
import { type PageActionHandler } from '../core/types';

/** A free local port for the inspected Chrome's DevTools endpoint. */
function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const s = createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address() as { port: number };
      s.close(() => resolve(port));
    });
  });
}

/**
 * WebMCP: list and call `searchOrders` in Chrome DevTools' own WebMCP pane (Application > WebMCP).
 * No chat message is sent: the browser calls the page's handler directly.
 *
 * The app opens in a second Chromium with the page's flag on (chrome://flags/#enable-webmcp-testing =
 * WebMCPTesting) and a DevTools port; the filmed page then opens that Chromium's own bundled DevTools,
 * attached to the app tab (the app mirrored on the left, DevTools on the right). Nothing is drawn by us.
 * `devToolsWebMCPSupport` is what chrome://flags/#devtools-webmcp-support sets for a docked DevTools.
 */
export const runWebmcpDevtoolsAction: PageActionHandler = async (page, config, _root, ctx) => {
  const port = await freePort();
  const origin = `http://127.0.0.1:${port}`;
  const chrome = await chromium.launch({
    headless: true,
    channel: 'chromium', // full Chromium: the headless shell has no DevTools
    args: ['--enable-features=WebMCP,WebMCPTesting,DevToolsWebMCPSupport', `--remote-debugging-port=${port}`, `--remote-allow-origins=${origin}`, '--blink-settings=preferredColorScheme=1'],
  });
  // Kept up until the take ends: closing it earlier puts "DevTools was disconnected" on the last frames.
  page.once('close', () => void chrome.close().catch(() => {}));

  const app = await (await chrome.newContext({ viewport: { width: 900, height: 940 }, colorScheme: 'light' })).newPage();
  await app.goto(config.demoUrl, { waitUntil: 'domcontentloaded', timeout: ctx.timeouts.demoNavMs });
  // A plain loop: waitForFunction takes the async predicate's promise itself as true.
  let registered = false;
  for (const end = Date.now() + 60000; !registered && Date.now() < end; await sleep(500)) {
    registered = await app
      .evaluate(async () => {
        const mc = (document as any).modelContext;
        return !!mc && (await mc.getTools()).some((t: { name: string }) => t.name === 'searchOrders');
      })
      .catch(() => false);
  }
  if (!registered) ctx.fail('searchOrders was never registered on document.modelContext.');
  // Next.js "N Issues" pill (QA-RULES §1): the engine already logged and closed it on the filmed page.
  await sleep(1500);
  const closed = await app
    .evaluate(() => {
      const b = document.querySelector('nextjs-portal')?.shadowRoot?.querySelector<HTMLElement>('[data-issues-collapse]');
      b?.click();
      return !!b;
    })
    .catch(() => false);
  if (closed) await sleep(500);

  const targets = (await (await fetch(`${origin}/json/list`)).json()) as { id: string; type: string; url: string }[];
  const target = targets.find((t) => t.type === 'page' && t.url.startsWith(config.demoUrl));
  if (!target) throw new Error('the app tab is not in the inspected Chrome');

  await page.addInitScript(
    ({ host, bar }) => {
      if (location.host !== host) return;
      (globalThis as any).hostConfigForTesting = { devToolsWebMCPSupport: { enabled: true } };
      // Pane sizes a person would drag to, and room for the taskbar.
      localStorage.setItem('inspector-view.screencast-split-view-state', JSON.stringify({ vertical: { size: 1240 } }));
      localStorage.setItem('webmcp-split-view', JSON.stringify({ horizontal: { size: 560 } }));
      localStorage.setItem('webmcp-details-split-view', JSON.stringify({ vertical: { size: 560 } }));
      localStorage.setItem('webmcp-call-split-view', JSON.stringify({ vertical: { size: 560 } }));
      const css = new CSSStyleSheet();
      css.replaceSync(`body{height:calc(100% - ${bar}px)!important}`);
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, css];
    },
    { host: `127.0.0.1:${port}`, bar: TASKBAR_HEIGHT },
  );
  await sleep(1200);
  await carryCursorToNextPage(page);
  await page.goto(`${origin}/devtools/inspector.html?ws=127.0.0.1:${port}/devtools/page/${target.id}&panel=resources`, {
    waitUntil: 'domcontentloaded',
    timeout: 30000,
  });
  await ensureOverlays(page, 'chrome');
  logAction('open', 'devtools:application');

  const pane = page.getByRole('treeitem', { name: 'WebMCP' }).first();
  if (!(await visibleWithin(pane, 30000))) throw new Error('DevTools shows no WebMCP pane');
  await sleep(800);
  await glideClick(page, pane);

  // 1. The tool is in the list.
  const tool = page.locator('.tool-list').getByText('searchOrders', { exact: true }).first();
  const listed = await visibleWithin(tool, 10000);
  void checkpoint('webmcp-listed', 'searchOrders in DevTools > WebMCP > Available Tools', () => listed);
  if (!listed) {
    ctx.fail('DevTools lists no searchOrders under Available Tools.');
    return;
  }
  await glideTo(page, tool, 1500);
  await glideClick(page, tool);

  // 2. Call it with { "status": "open" }. The editor's box spans two lines: aim at the text itself.
  const value: Locator = page.locator('devtools-suggestion-input devtools-editable-content').last();
  if (!(await visibleWithin(value, 8000))) throw new Error('DevTools shows no status field for searchOrders');
  await glideClick(page, value);
  await page.keyboard.type('open', { delay: 110 });
  await sleep(600);
  await page.keyboard.press('Tab'); // Enter takes the first suggestion ("delivered"), not the typed word
  await sleep(600);
  const typed = ((await value.textContent().catch(() => '')) ?? '').trim();
  if (typed !== 'open') ctx.warn(`the status field holds "${typed}", not "open"`);
  await glideClick(page, page.locator('.webmcp-run-tool-button'));

  // 3. The handler's own result, in the call log's Output tab.
  const row = page.locator('.call-log tr').filter({ hasText: 'searchOrders' }).first();
  const ran = await visibleWithin(row.filter({ hasText: 'Completed' }), 15000);
  if (await row.isVisible().catch(() => false)) {
    await glideClick(page, row);
    await sleep(500);
    await glideClick(page, page.locator('.call-log').getByRole('tab', { name: 'Output' }));
    await sleep(700);
  }
  const output = page.locator('.call-log').getByRole('treeitem', { name: /status: "open"/ }).first();
  const ok = ran && (await visibleWithin(output, 5000));
  void checkpoint('webmcp-result', 'searchOrders returned the open orders', () => ok && probeText(output));
  if (!ran) ctx.fail('Run tool did not complete: no Completed searchOrders call in the DevTools log.');
  else if (!ok) ctx.fail('searchOrders ran from DevTools but its Output shows no open order.');
  await sleep(3500);
};
