import fs from "node:fs";
// Sondea los elementos clicables de Cap-Finanzas para mapear la navegacion.
import { spawn } from 'node:child_process';
const SHELL = process.env.CHROME_SHELL ||
  'C:/Users/USUARIO/AppData/Local/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe';
const PORT = 9334;
const server = process.argv[2] || 'http://127.0.0.1:4173/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function ready() {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(`http://127.0.0.1:${PORT}/json/version`)).ok) return; } catch {}
    await sleep(500);
  }
  throw new Error('sin endpoint');
}
function connect(u) {
  return new Promise((res, rej) => {
    const ws = new WebSocket(u); let id = 0; const p = new Map();
    ws.onopen = () => res({ send(m, pr = {}) { return new Promise((r2, j2) => { const i = ++id; p.set(i, { r2, j2 }); ws.send(JSON.stringify({ id: i, method: m, params: pr })); }); }, close: () => ws.close() });
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { const { r2, j2 } = p.get(m.id); p.delete(m.id); m.error ? j2(new Error(JSON.stringify(m.error))) : r2(m.result); } };
    ws.onerror = rej;
  });
}
(async () => {
  const proc = spawn(SHELL, ['--headless=new', `--remote-debugging-port=${PORT}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', '--window-size=1920,1080', `--user-data-dir=C:/tmp/cdp-probe`], { stdio: 'ignore' });
  try {
    await ready();
    let t = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(x => x.type === 'page');
    if (!t) t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
    const c = await connect(t.webSocketDebuggerUrl);
    await c.send('Page.enable'); await c.send('Runtime.enable');
    await c.send('Page.navigate', { url: server });
    await sleep(8000);
    await c.send('Runtime.evaluate', { expression: `localStorage.setItem('cap-finanzas-license', JSON.stringify({mode:'traditional',purchasedModes:['simple','traditional']})); 'ok'` });
    await c.send('Page.reload'); await sleep(8000);
    const r0 = await c.send('Runtime.evaluate', {
      expression: `(()=>{
        const querer=['Explorar por mi cuenta','Entendido','No mostrar más','Close','Cerrar'];
        let n=0;
        for(const q of querer){
          const els=[...document.querySelectorAll('button,a,[role="button"]')];
          const el=els.find(e=>(e.innerText||'').trim().replace(/\\s+/g,' ').startsWith(q));
          if(el){try{el.click();n++}catch(e){}}
        }
        return 'clic:'+n;
      })()`, returnByValue: true,
    });
    console.log(r0.result.value);
    await sleep(2500);
    for (const q of ['Ya sé usar el programa', 'Contabilidad']) {
      const rr = await c.send('Runtime.evaluate', {
        expression: `(()=>{const els=[...document.querySelectorAll('button,a,[role="tab"],[role="button"]')];
          const el=els.find(e=>(e.innerText||'').trim().replace(/\\s+/g,' ').startsWith('${q}'));
          if(el){try{el.click()}catch(e){}; return 'ok'} return 'no'})()`, returnByValue: true,
      });
      console.log(q, '->', rr.result.value);
      await sleep(2500);
    }
    const r = await c.send('Runtime.evaluate', {
      expression: `(()=>{history.pushState({},'','/inventario');window.dispatchEvent(new PopStateEvent('popstate'));return 'ok'})()`, returnByValue: true,
    });
    console.log('nav inventario ->', r.result.value);
    await sleep(3500);
    const tt = await c.send('Runtime.evaluate', { expression: `document.body.innerText.slice(0,200)`, returnByValue: true });
    console.log('TEXTO:', tt.result.value.replace(/\n/g, ' ').slice(0, 180));
    await c.send('Page.captureScreenshot', { format: 'png' }).then(x => {
      fs.writeFileSync('C:/tmp/capturas_modulos/nav_inventario.png', Buffer.from(x.data, 'base64'));
    });
    const r2 = await c.send('Runtime.evaluate', {
      expression: `(()=>{
        const out=[];
        document.querySelectorAll('a,button,[role="tab"],[role="menuitem"],li').forEach(el=>{
          const tx=(el.innerText||el.textContent||'').trim().replace(/\\s+/g,' ').slice(0,40);
          if(!tx) return;
          const rc=el.getBoundingClientRect();
          if(rc.width<8||rc.height<8) return;
          out.push([el.tagName, tx, el.getAttribute('href')||'', Math.round(rc.x), Math.round(rc.y)].join(' ~ '));
        });
        return [...new Set(out)].slice(0,90).join('\\n');
      })()`, returnByValue: true,
    });
    console.log(r.result.value);
    c.close();
  } finally { proc.kill(); }
})().catch(e => { console.error('FALLO', e.message); process.exit(1); });
