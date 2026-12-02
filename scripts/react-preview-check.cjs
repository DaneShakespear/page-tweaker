// Isolated Electron integration test. Never opens the installed app or a client page.
const { app, BrowserWindow, ipcMain, webContents } = require('electron');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const React = require('react');
const { renderToString } = require('react-dom/server');
const root = path.join(__dirname, '..');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'pagetweaker-react-'));
app.setPath('userData', profile);
const baseline = process.argv.includes('--reproduce-unsafe-restore');

// Bundle the installed, pinned CommonJS React development modules for the fixture.
function browserBundle(entry) {
  const modules = [];
  const ids = new Map();
  function add(file) {
    if (ids.has(file)) return ids.get(file);
    const id = modules.length;
    ids.set(file, id); modules.push('');
    const code = fs.readFileSync(file, 'utf8').replace(/require\(["']([^"']+)["']\)/g, (_, name) => `require(${add(require.resolve(name, { paths: [path.dirname(file)] }))})`);
    modules[id] = `function(module,exports,require){${code}\n}`;
    return id;
  }
  const entryId = add(entry);
  return `(()=>{const process={env:{NODE_ENV:'development'}},modules=[${modules.join(',')}],cache={};function require(id){if(!cache[id]){const module=cache[id]={exports:{}};modules[id](module,module.exports,require);}return cache[id].exports;}window.ReactClient=require(${entryId});})()`;
}
const bundle = browserBundle(path.join(__dirname, 'fixtures/react-client.cjs'));
const markup = renderToString(React.createElement('section', { id: 'target' }, React.createElement('button', { id: 'counter' }, 'Count 0')));
const html = `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="root">${markup}</div><script>${bundle}</script><script>
window.errors=[]; window.hydrated=false;
window.startHydration=()=>{
  const {createElement:e,useState,useEffect}=window.ReactClient.React;
  function Fixture(){const [count,setCount]=useState(0);useEffect(()=>{window.hydrated=true;},[]);return e('section',{id:'target'},e('button',{id:'counter',onClick:()=>setCount(c=>c+1)},'Count '+count));}
  window.ReactClient.hydrateRoot(document.querySelector('#root'),e(Fixture),{onRecoverableError:error=>window.errors.push(error.message)});
};
</script></body></html>`;
const server = http.createServer((req, res) => { res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(html); });
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function poll(check) { for (let i = 0; i < 100; i++) { const value = await check(); if (value) return value; await delay(50); } throw new Error('Timed out waiting for React preview state'); }

app.whenReady().then(async () => {
  let window;
  try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const url = `http://127.0.0.1:${server.address().port}/fixture`;
    ipcMain.handle('app-version', () => app.getVersion());
    ipcMain.handle('capture-page', async (_event, id) => (await webContents.fromId(id).capturePage()).toDataURL());
    let exported;
    ipcMain.handle('export-bundle', (_event, bundle) => { exported = bundle; return { path: path.join(profile, 'handoff.zip'), name: 'handoff.zip' }; });
    window = new BrowserWindow({ show: false, width: 1440, height: 940, webPreferences: { preload: path.join(root, 'src/shell-preload.cjs'), contextIsolation: true, webviewTag: true } });
    await window.loadFile(path.join(root, 'src/index.html'));
    const evaluate = code => window.webContents.executeJavaScript(code);
    const guest = code => evaluate(`page.executeJavaScript(${JSON.stringify(code)})`);
    await evaluate(`state.source=${JSON.stringify(url)};state.pageOrder=[state.source];state.cssTweaks.set(scopedKey('exact:#target'),{'font-size':'25px'});state.textChanges.set(scopedKey('#counter'),'Edited counter');document.querySelector('#empty').hidden=true;page.src=state.source;`);
    await poll(() => guest(`Boolean(window.startHydration)` ).catch(() => false));
    await poll(() => evaluate(`status.textContent.includes('Click an element') || !document.querySelector('#restorePreview')?.hidden`));
    if (baseline) {
      await evaluate(`applyCurrentBreakpoint()`);
      await poll(() => guest(`document.querySelector('#counter').textContent==='Edited counter'`));
      await guest(`window.startHydration();true`);
      await poll(() => guest(`window.hydrated`));
      assert.match((await guest('window.errors')).join('\n'), /Hydration failed/);
      console.log('REPRODUCED: automatic saved-edit restoration before delayed React hydration causes a hydration mismatch.');
      return;
    }
    assert.equal(await guest(`document.querySelector('#counter').textContent`), 'Count 0');
    await guest(`window.startHydration();true`);
    await poll(() => guest('window.hydrated'));
    assert.deepEqual(await guest('window.errors'), []);
    await evaluate(`document.querySelector('#restorePreview').click()`);
    await poll(() => evaluate(`status.textContent.includes('Saved preview edits restored')`));
    assert.equal(await guest(`document.querySelector('#counter').textContent`), 'Edited counter');
    console.log('PASS: saved edits wait for explicit restoration; delayed hydration is clean.');
    // Discard text edits, restore the original nodes, then exercise style-only resets.
    await evaluate(`state.textChanges.clear();applyCurrentBreakpoint({reset:true})`);
    await guest(`window.originalButton=document.querySelector('#counter');window.nativeClicks=0;window.originalButton.addEventListener('click',()=>window.nativeClicks++);true`);
    await evaluate(`applyCurrentBreakpoint({reset:true})`);
    assert.equal(await guest(`window.originalButton===document.querySelector('#counter')`), true);
    await guest(`document.querySelector('#counter').click();true`);
    await poll(() => guest(`document.querySelector('#counter').textContent==='Count 1'`));
    assert.equal(await guest('window.nativeClicks'), 1);
    assert.deepEqual(await guest('window.errors'), []);
    console.log('PASS: style reset preserves child identity, native listeners and React updates.');
    await guest(`document.querySelector('#target').click();true`);
    await poll(() => evaluate(`state.selected?.selector === '#target'`));
    await evaluate(`executeSelected('restore', {})`);
    assert.equal(await guest(`window.originalButton===document.querySelector('#counter')`), true);
    await evaluate(`setBreakpoint('mobile')`);
    await evaluate(`setBreakpoint('desktop')`);
    assert.equal(await guest(`window.originalButton===document.querySelector('#counter')`), true);
    await guest(`document.querySelector('#counter').click();true`);
    await poll(() => guest(`document.querySelector('#counter').textContent==='Count 2'`));
    assert.equal(await guest('window.nativeClicks'), 2);
    console.log('PASS: selected reset and breakpoint switching retain working React controls.');

    // Reload the guest directly, retaining the shell's saved edits as a dev reload would.
    await evaluate(`state.textChanges.set(scopedKey('#counter'),'Saved after reload');page.reload()`);
    await poll(() => guest(`window.hydrated===false`).catch(() => false));
    await poll(() => evaluate(`!document.querySelector('#restorePreview').hidden`));
    assert.equal(await guest(`document.querySelector('#counter').textContent`), 'Count 0');
    const savedCaptures = await evaluate(`JSON.stringify(state.annotatedImages)`);
    await evaluate(`setBreakpoint('mobile')`);
    await evaluate(`setBreakpoint('desktop')`);
    assert.equal(await guest(`document.querySelector('#counter').textContent`), 'Count 0');
    assert.equal(await evaluate(`JSON.stringify(state.annotatedImages)`), savedCaptures);
    await evaluate(`createHandoff()`);
    assert.match(await evaluate('status.textContent'), /Restore saved preview edits before creating a handoff/);
    assert.equal(exported, undefined);
    await guest(`window.startHydration();true`);
    await poll(() => guest('window.hydrated'));
    await evaluate(`restorePreview()`);
    assert.equal(await guest(`document.querySelector('#counter').textContent`), 'Saved after reload');
    assert.deepEqual(await guest('window.errors'), []);
    await evaluate(`createHandoff()`);
    assert.equal(exported.handoff.pages[0].previewTextEvidence[0].previewText, 'Saved after reload');
    assert.equal(exported.handoff.pages[0].previewStyleEvidence[0].previewValues['font-size'], '25px');
    assert.ok(Object.keys(exported.annotatedImages).length > 0);
    console.log('PASS: reload pauses saved edits; explicit restore preserves text/style export evidence and capture.');

    // Same-document route changes also pause restoration, without a timer-based guess.
    const route = `${url}-route`;
    await evaluate(`state.textChanges.set(JSON.stringify([${JSON.stringify(route)},state.breakpoint,'#counter']),'Route preview')`);
    await guest(`history.pushState({},'',${JSON.stringify(route)});true`);
    await poll(() => evaluate(`state.source===${JSON.stringify(route)} && !document.querySelector('#restorePreview').hidden`));
    assert.equal(await guest(`document.querySelector('#counter').textContent`), 'Saved after reload');
    await evaluate(`restorePreview()`);
    assert.equal(await guest(`document.querySelector('#counter').textContent`), 'Route preview');
    console.log('PASS: same-document navigation requires explicit saved-edit restoration.');
    // A recorded selector missing from a changed page must fail visibly.
    await evaluate(`state.cssTweaks.set(scopedKey('exact:#removed'),{color:'red'});document.querySelector('#restorePreview').hidden=false;document.querySelector('#restorePreview').click()`);
    await poll(() => evaluate(`status.textContent.includes('Could not restore saved preview edits')`));
    assert.equal(await evaluate(`document.querySelector('#restorePreview').hidden`), false);
    assert.match(await evaluate('status.textContent'), /no longer match/);
    assert.equal(await evaluate('previewRestorePending'), true);
    assert.equal(await evaluate('state.cssTweaks.size'), 2);
    console.log('PASS: missing targets produce a visible failure and retain saved feedback.');
    await evaluate(`state.cssTweaks.delete(scopedKey('exact:#removed'));window.realPageSend=page.send;page.send=()=>{};restorePreview()`);
    assert.match(await evaluate('status.textContent'), /Could not restore saved preview edits.*did not finish restoring/);
    assert.equal(await evaluate('pendingSessions.size'), 0);
    await evaluate(`page.send=window.realPageSend;restorePreview()`);
    assert.equal(await evaluate('status.textContent'), 'Saved preview edits restored.');
    console.log('PASS: acknowledgement timeout is visible, clears the request, and permits retry.');
    await evaluate(`page.send=()=>{throw new Error('Preview disconnected')};restorePreview()`);
    assert.match(await evaluate('status.textContent'), /Could not restore saved preview edits: Preview disconnected/);
    assert.equal(await evaluate('pendingSessions.size'), 0);
    await evaluate(`page.send=window.realPageSend;restorePreview()`);
    assert.equal(await evaluate('previewRestorePending'), false);
    console.log('PASS: a disconnected bridge reports failure without leaking a pending request.');
  } catch (error) { console.error(error); process.exitCode = 1; }
  finally { window?.destroy(); await new Promise(resolve => server.close(resolve)); app.quit(); }
});
app.on('quit', () => fs.rmSync(profile, { recursive: true, force: true }));
