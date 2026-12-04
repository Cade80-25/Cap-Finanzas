// Captura las pestanas de Contabilidad con datos demo cargados (?demo=1).
// Uso: node captura_tabs.mjs <outdir> [tabs_csv]
import { spawn } from 'node:child_process';

const SHELL = 'C:/Users/USUARIO/AppData/Local/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe';
const PORT = 9341;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function ready() {
  for (let i = 0; i < 80; i++) {
    try { if ((await fetch(`http://127.0.0.1:${PORT}/json/version`)).ok) return; } catch {}
    await sleep(500);
  }
  throw new Error('no endpoint');
}
function connect(u) {
  return new Promise((res, rej) => {
    const ws = new WebSocket(u); let id = 0; const pend = new Map();
    ws.onopen = () => res({
      send(m, pr = {}) { return new Promise((r2, j2) => { const i = ++id; pend.set(i, { r2, j2 }); ws.send(JSON.stringify({ id: i, method: m, params: pr })); }); },
      close: () => ws.close(),
    });
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const { r2, j2 } = pend.get(m.id); pend.delete(m.id); m.error ? j2(new Error(JSON.stringify(m.error))) : r2(m.result); } };
    ws.onerror = rej;
  });
}

(async () => {
  const outdir = process.argv[2] || 'C:/tmp/capturas_tabs';
  const tabs = (process.argv[3] || 'diario,mayor,balance,resultados').split(',').map(s => s.trim());
  const proc = spawn(SHELL, ['--headless=new', `--remote-debugging-port=${PORT}`, '--no-first-run',
    '--no-default-browser-check', '--disable-gpu', '--window-size=1920,1080',
    '--user-data-dir=C:/tmp/cdp-probe-tabs'], { stdio: 'ignore' });
  try {
    await ready();
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    const page = list.find(x => x.type === 'page') || await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
    const c = await connect(page.webSocketDebuggerUrl);
    await c.send('Runtime.enable'); await c.send('Page.enable');

    const evalJS = async expr => {
      const r = await c.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      return r.result ? r.result.value : null;
    };
    const cerrarModales = async () => {
      for (let ronda = 0; ronda < 4; ronda++) {
        const queda = await evalJS(`(()=>{
          const txt=document.body.innerText||'';
          if(!/(Recorr|gu.a en|per.odo de prueba)/.test(txt)) return 'libre';
          const textos=['Ocultar guía','Volver a mis datos','Explorar por mi cuenta','Ya sé usar el programa',
                        'Entendido','No mostrar más','Close','Cerrar','Saltar'];
          let dio=null;
          for(const t of textos){
            const b=[...document.querySelectorAll('button,a,[role="button"]')].find(e=>(e.innerText||'').trim().replace(/\s+/g,' ')===t);
            if(b){b.click();dio=t;break;}
          }
          return 'quedan '+txt.length+' chars; click='+(dio||'ninguno');
        })()`);
        console.log('   limpieza', ronda, queda);
        await sleep(1200);
        if ((queda || '').startsWith('libre')) break;
      }
    };
    const licencia = async () => {
      await evalJS(`(()=>{try{localStorage.setItem('capfinanzas_license','{"plan":"negocios","active":true}');}catch(e){}return 'ok'})()`);
    };

    await c.send('Page.navigate', { url: 'http://127.0.0.1:4173/' });
    await sleep(7000);
    await licencia();
    await cerrarModales();
    // cargar datos de ejemplo
    await c.send('Page.navigate', { url: 'http://127.0.0.1:4173/?demo=1' });
    await sleep(9000);
    console.log('demo:', (await evalJS(`document.body.innerText.slice(0,90)`))?.replace(/\n/g, ' '));
    await cerrarModales();

    for (const t of tabs) {
      await c.send('Page.navigate', { url: `http://127.0.0.1:4173/contabilidad?tab=${t}` });
      await sleep(8000);
      await licencia();
      await cerrarModales();
      const ruta = `${outdir}/neg_${t}.png`;
      const shot = await c.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      const fs = await import('node:fs');
      fs.writeFileSync(ruta, Buffer.from(shot.data, 'base64'));
      const panel = await evalJS(`(()=>{const h=[...document.querySelectorAll('h1,h2,h3')].map(e=>e.innerText.trim()).slice(0,2);return h.join(' | ')})()`);
      console.log(`shot neg_${t}.png  panel="${panel}"`);
    }
    c.close();
  } finally { proc.kill(); }
})().catch(e => { console.error('FALLO', e.message); process.exit(1); });
