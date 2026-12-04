// Captura modulos de Cap-Finanzas por CDP (sin dependencias externas).
// Uso: node captura_modulos.mjs <server-url> <outdir>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SHELL = process.env.CHROME_SHELL ||
  'C:/Users/USUARIO/AppData/Local/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe';
const PORT = 9333;
const server = process.argv[2] || 'http://127.0.0.1:4173/';
const outdir = process.argv[3] || 'capturas_modulos';
fs.mkdirSync(outdir, { recursive: true });

const MOD_NEGOCIOS = ['inventario', 'rrhh', 'banca', 'facturacion', 'crm', 'bi'];
const MOD_SIMPLE = ['presupuesto', 'calendario', 'resumen', 'aprender'];

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function waitForEndpoint() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) return;
    } catch {}
    await sleep(500);
  }
  throw new Error('no arranco el endpoint CDP');
}

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 0;
    const pending = new Map();
    ws.onopen = () => resolve({
      send(method, params = {}) {
        return new Promise((res, rej) => {
          const mid = ++id;
          pending.set(mid, { res, rej });
          ws.send(JSON.stringify({ id: mid, method, params }));
        });
      },
      close: () => ws.close(),
    });
    ws.onmessage = ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(JSON.stringify(msg.error)));
        else res(msg.result);
      }
    };
    ws.onerror = e => reject(e);
  });
}

async function shot(cli, file) {
  const r = await cli.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  fs.writeFileSync(path.join(outdir, file), Buffer.from(r.data, 'base64'));
  console.log('shot:', file);
}

(async () => {
  const proc = spawn(SHELL, [
    '--headless=new', `--remote-debugging-port=${PORT}`, '--no-first-run',
    '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars',
    '--window-size=1920,1080', '--force-device-scale-factor=1',
    '--user-data-dir=C:/tmp/cdp-profile-cap',
  ], { stdio: 'ignore' });
  try {
    await waitForEndpoint();
    let targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    let page = targets.find(t => t.type === 'page');
    if (!page) {
      page = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
    }
    const cli = await connect(page.webSocketDebuggerUrl);
    await cli.send('Page.enable');
    await cli.send('Runtime.enable');

    const evalJS = expr => cli.send('Runtime.evaluate', { expression: expr, returnByValue: true });
    const txt = async () => (await evalJS(`document.body.innerText.slice(0,120)`)).result.value.replace(/\s+/g, ' ');
    const shot = async file => {
      const r = await cli.send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(outdir, file), Buffer.from(r.data, 'base64'));
      console.log('shot:', file);
    };

    await cli.send('Page.navigate', { url: server });
    await sleep(8000);

    const preparar = async mode => {
      await evalJS(`localStorage.setItem('cap-finanzas-license', JSON.stringify({mode:'${mode}',purchasedModes:['simple','traditional']})); 'ok'`);
      await cli.send('Page.reload');
      await sleep(8000);
      for (const q of ['Explorar por mi cuenta', 'Ya sé usar el programa', 'Entendido', 'No mostrar más', 'Close']) {
        await evalJS(`(()=>{const els=[...document.querySelectorAll('button,a,[role="button"],[role="tab"]')];
          const el=els.find(e=>(e.innerText||'').trim().replace(/\s+/g,' ').startsWith('${q}'));
          if(el){try{el.click()}catch(e){}} return 'ok'})()`);
        await sleep(900);
      }
      await evalJS(`(()=>{
        const malo=/periodo de prueba gratuito|modo demo/i;
        document.querySelectorAll('div,section,aside,header').forEach(el=>{
          const rc=el.getBoundingClientRect();
          const tx=(el.innerText||'');
          if(malo.test(tx) && (rc.height<90 || tx.length<220)){ el.style.display='none'; }
        });
        return 'ok'})()`);
      await sleep(500);
      await evalJS(`(()=>{const b=[...document.querySelectorAll('button')].find(e=>/Activar/.test(e.innerText));
        if(b){let p=b;for(let i=0;i<5&&p;i++){p=p.parentElement;if(p&&(p.innerText||'').length<300){p.style.display='none';break}}} return 'ok'})()`);
      await sleep(500);
    };

    if (process.argv[5] === 'demo') {
      await cli.send('Page.navigate', { url: server + '/?demo=empresarial' });
      await sleep(14000);
      await preparar('negocios');
      console.log('demo empresarial activo');
    }

    const TABS = { balance: 'Balance', resultados: 'Resultados' };
    const cerrarGuia = async () => {
      for (let ronda = 0; ronda < 5; ronda++) {
        const q = await evalJS(`(()=>{
          const txt=document.body.innerText||'';
          if(!/Bolsas|Recorr|guía en|Explor/i.test(txt)) return 'libre';
          // callouts de ayuda / estados vacios con CTA de onboarding
          let best=null;
          document.querySelectorAll('div,section,aside,form').forEach(e=>{
            const t=(e.innerText||'');
            if(/ya se usar el programa/i.test(t) && (!best || t.length < best.innerText.length)) best=e;
          });
          if(best){ try{best.parentElement.removeChild(best);}catch(_){} }
          document.querySelectorAll('[role="dialog"],[data-radix-dialog-content],div[class*="Dialog"],div[class*="modal"],div[class*="Modal"]')
            .forEach(e=>{ try{e.style.setProperty('display','none','important');}catch(_){} });
          const norm = x => (x||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
          const opciones=['ocultar guia','volver a mis datos','explorar por mi cuenta','ya se usar el programa',
                          'entendido','no mostrar mas','close','empezar de cero'];
          for(const t of opciones){
            const b=[...document.querySelectorAll('button,a,[role="button"]')].find(e=>norm(e.innerText).trim().replace(/\s+/g,' ')===t);
            if(b){try{b.click()}catch(e){};return 'click '+t;}
          }
          return 'sin boton';
        })()`);
        let qs = (typeof q === 'string') ? q : '';
        if (!qs && q && q.result) { qs = typeof q.result.value === 'string' ? q.result.value : ''; }
        await sleep(1200);
        if (qs.startsWith('libre')) { console.log('   guia: libre'); return; }
        console.log('   guia:', qs);
      }
    };

    const ir = async ruta => {
      if (/\?|tab=/.test(ruta)) {
        await cli.send('Page.navigate', { url: `${server.replace(/\/$/, '')}/${ruta}` });
        await sleep(7000);
        await preparar('negocios');
      } else {
        await evalJS(`(()=>{history.pushState({},'','/${ruta}');window.dispatchEvent(new PopStateEvent('popstate'));return 'ok'})()`);
        await sleep(4200);
      }
      await cerrarGuia();
      const m = ruta.match(/[?&]tab=([a-z]+)/);
      if (m) {
        const idx = { diario: 0, mayor: 1, balance: 2, resultados: 3 }[m[1]];
        if (idx !== undefined) {
          await evalJS(`(()=>{
            const t=[...document.querySelectorAll('[role="tab"]')];
            const e=t[${idx}];
            if(e){ const r=e.getBoundingClientRect();
              const opt={bubbles:true,cancelable:true,view:window,clientX:r.x+r.width/2,clientY:r.y+r.height/2};
              ['pointerdown','mousedown','pointerup','mouseup','click'].forEach(type=>{
                const Ev = type.startsWith('pointer')?window.PointerEvent:window.MouseEvent;
                try{e.dispatchEvent(new Ev(type,opt));}catch(_){}
              });
            }
            return 'tab '+${idx}+' de '+t.length;
          })()`);
          await sleep(2500);
          await cerrarGuia();
        }
      }
      await sleep(1200);
      const clave = ruta.replace(/^\//, '').split('?')[0].replace('contabilidad-tab-', '');
      const tab = TABS[clave];
      if (tab) {
        await evalJS(`(()=>{
          const q=${JSON.stringify(tab)};
          const els=[...document.querySelectorAll('[role=\"tab\"],button,a')];
          const el=els.find(e=>((e.innerText||'').replace(/\s+/g,' ').trim()===q)||(((e.innerText||'').includes(q))&&(e.getAttribute('role')==='tab')));
          if(el){el.click();return 'click '+ ${JSON.stringify(tab)}}
          return 'no tab'})()`);
        await sleep(3500);
      }
    };

    await preparar('traditional');
    const solo = process.argv[4];
    if (solo) {
      for (const m of solo.split(',').map(x => x.trim())) {
        await ir(m);
        console.log(`  [x/${m}] ${(await txt()).slice(0, 70)}`);
        await shot(`x_${m.replace(/[^a-z0-9]+/gi, '-')}.png`);
      }
    }
    for (const m of (solo ? [] : MOD_NEGOCIOS)) { await ir(m); console.log(`  [neg/${m}] ${(await txt()).slice(0, 70)}`); await shot(`neg_${m}.png`); }

    await preparar('simple');
    for (const m of (solo ? [] : MOD_SIMPLE)) { await ir(m); console.log(`  [sim/${m}] ${(await txt()).slice(0, 70)}`); await shot(`sim_${m}.png`); }

    cli.close();
  } finally {
    proc.kill();
  }
})().catch(e => { console.error('FALLO:', e.message); process.exit(1); });
