// Isolated Electron integration test. Never opens the installed app or a client page.
const { app, BrowserWindow, ipcMain, webContents } = require('electron');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { spawn, execFileSync } = require('node:child_process');
const React = require('react');
const { renderToString } = require('react-dom/server');
const root = path.join(__dirname, '..');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'pagetweaker-react-'));
app.setPath('userData', profile);
const baseline = process.argv.includes('--reproduce-unsafe-restore');
const packagedApp = process.env.PAGE_TWEAKER_TEST_APP;
const evidenceDir = path.resolve(process.env.PAGE_TWEAKER_EVIDENCE_DIR || path.join(root, 'out/react-recovery-evidence'));
const sockets = [];
const evidence = [];
let child;
async function connectTarget(port, match) {
  const target = await poll(async () => (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(match));
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  sockets.push(socket);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let nextId = 0;
  const pending = new Map();
  socket.addEventListener('message', event => { const message = JSON.parse(event.data); const request = pending.get(message.id); if (!request) return; pending.delete(message.id); message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result); });
  const command = (method, params = {}) => new Promise((resolve, reject) => { const id = ++nextId; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
  return { command, evaluate: async expression => { const response = await command('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text); return response.result.value; } };
}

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
const html = `<!doctype html><html><head><meta charset="utf-8"><style>#target{font-size:22px;color:rgb(12,34,56);padding-left:7px}</style></head><body><div id="root">${markup}</div><script>${bundle}</script><script>
window.errors=[]; window.hydrated=false; window.serverEpoch=__SERVER_EPOCH__;
window.watchForReconnect=()=>{let offline=false;const timer=setInterval(async()=>{try{const response=await fetch('/health',{cache:'no-store'});const epoch=await response.json();if(offline||epoch!==window.serverEpoch){clearInterval(timer);location.reload();}}catch{offline=true;window.connectionState='offline';}},100);};
window.startHydration=()=>{
  const {createElement:e,useState,useEffect}=window.ReactClient.React;
  function Fixture(){const [count,setCount]=useState(0);useEffect(()=>{window.hydrated=true;},[]);return e('section',{id:'target'},e('button',{id:'counter',onClick:()=>setCount(c=>c+1)},'Count '+count));}
  window.ReactClient.hydrateRoot(document.querySelector('#root'),e(Fixture),{onRecoverableError:error=>window.errors.push(error.message)});
};
</script></body></html>`;
let serverEpoch = 0;
const server = http.createServer((req, res) => { if (req.url === '/health') { res.setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify(serverEpoch)); } res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(html.replace('__SERVER_EPOCH__', String(serverEpoch))); });
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function poll(check, timeout = 15000) { const deadline = Date.now() + timeout; while (Date.now() < deadline) { const value = await check(); if (value) return value; await delay(50); } throw new Error('Timed out waiting for React preview state'); }

app.whenReady().then(async () => {
  let window;
  try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const url = `http://127.0.0.1:${server.address().port}/fixture`;
    let exported;
    let evaluate, debugPort, shellCommand;
    const artifact = {};
    if (packagedApp) {
      const childProfile = path.join(profile, 'packaged'); fs.mkdirSync(childProfile);
      let startupErrors = '';
      child = spawn(path.join(packagedApp, 'Contents/MacOS/AI PagePolish by PageTweaker'), ['--remote-debugging-port=0', `--user-data-dir=${childProfile}`], { stdio: ['ignore', 'ignore', 'pipe'] });
      child.stderr.on('data', data => { startupErrors = (startupErrors + data).slice(-2000); });
      debugPort = await poll(() => { if (child.exitCode !== null || child.signalCode !== null) throw new Error(`Packaged test app exited before debugger startup: ${startupErrors}`); const portFile = path.join(childProfile, 'DevToolsActivePort'); return fs.existsSync(portFile) ? Number(fs.readFileSync(portFile, 'utf8').split('\n')[0]) : null; }, 30000);
      ({ evaluate, command: shellCommand } = await connectTarget(debugPort, item => item.type === 'page' && item.url.includes('/src/index.html')));
      const shellPath = path.join(packagedApp, 'Contents/Resources/app.asar/src/index.html');
      await poll(() => evaluate(`decodeURIComponent(location.pathname)===${JSON.stringify(shellPath)}`).catch(() => false));
      await poll(() => evaluate(`typeof state==='object' && Boolean(window.pageTweaker)`).catch(() => false));
      artifact.sourceHashes = {};
      for (const file of ['src/renderer.js', 'src/page-preload.cjs', 'src/index.html', 'src/shell.css', 'src/main.cjs', 'src/shell-preload.cjs']) {
        const hash = content => crypto.createHash('sha256').update(content).digest('hex');
        artifact.sourceHashes[file] = hash(fs.readFileSync(path.join(packagedApp, 'Contents/Resources/app.asar', file)));
        assert.equal(artifact.sourceHashes[file], hash(fs.readFileSync(path.join(root, file))), `Packaged source differs: ${file}`);
      }
      artifact.asarSha256 = crypto.createHash('sha256').update(require('original-fs').readFileSync(path.join(packagedApp, 'Contents/Resources/app.asar'))).digest('hex');
      artifact.userAgent = await evaluate('navigator.userAgent');
      console.log('Testing packaged app:', packagedApp);
    } else {
      ipcMain.handle('app-version', () => app.getVersion());
      ipcMain.handle('capture-page', async (_event, id) => (await webContents.fromId(id).capturePage()).toDataURL());
      ipcMain.handle('export-bundle', (_event, bundle) => { exported = bundle; return { path: path.join(profile, 'handoff.zip'), name: 'handoff.zip' }; });
      window = new BrowserWindow({ show: false, width: 1440, height: 940, webPreferences: { preload: path.join(root, 'src/shell-preload.cjs'), contextIsolation: true, webviewTag: true } });
      await window.loadFile(path.join(root, 'src/index.html'));
      evaluate = code => window.webContents.executeJavaScript(code);
    }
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
    if (packagedApp) {
      await shellCommand('Emulation.setDeviceMetricsOverride', { width: 980, height: 680, deviceScaleFactor: 1, mobile: false });
      await poll(() => evaluate('innerWidth===980'));
      assert.equal(await evaluate(`document.documentElement.scrollWidth <= innerWidth`), true, 'App must fit the minimum viewport width');
      assert.equal(await evaluate(`[...document.querySelectorAll('header button,footer button')].filter(button=>!button.hidden).every(button=>{const box=button.getBoundingClientRect();return box.x>=0 && box.right<=innerWidth && box.y>=0 && box.bottom<=innerHeight;})`), true, 'Toolbar and restore controls must remain visible');
      const screenshot = await shellCommand('Page.captureScreenshot', { format: 'png' });
      fs.mkdirSync(evidenceDir, { recursive: true });
      fs.writeFileSync(path.join(evidenceDir, 'packaged-paused-980.png'), Buffer.from(screenshot.data, 'base64'));
      await shellCommand('Emulation.clearDeviceMetricsOverride');
      await poll(() => evaluate('innerWidth===1440'));
    }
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

    // Reselect an already edited target: reset must not reuse its edited selection snapshot.
    await guest(`document.querySelector('#target').click();true`);
    await poll(() => evaluate(`state.selected?.style.fontSize==='25px'`));
    await evaluate(`resetSelected()`);
    assert.equal(await guest(`getComputedStyle(document.querySelector('#target')).fontSize`), '22px');
    assert.equal(await evaluate(`document.querySelector('[data-style="font-size"]').value`), '22', 'Whole-selector reset must immediately show the actual restored font size');
    assert.equal(await evaluate(`document.querySelector('#text').value`), await guest(`document.querySelector('#target').textContent`));
    await evaluate(`(() => { const size=document.querySelector('[data-style="font-size"]');size.value='26';size.dispatchEvent(new Event('input',{bubbles:true}));const color=document.querySelector('[data-style="color"]');color.value='#ff0000';color.dispatchEvent(new Event('input',{bubbles:true})); })()`);
    await poll(() => guest(`getComputedStyle(document.querySelector('#target')).fontSize==='26px' && getComputedStyle(document.querySelector('#target')).color==='rgb(255, 0, 0)'`));
    await guest(`document.querySelector('#target').click();true`);
    await poll(() => evaluate(`state.selected?.style.fontSize==='26px'`));
    await evaluate(`document.querySelector('[data-reset-style="font-size"]').click()`);
    await poll(() => evaluate(`status.textContent.startsWith('Reset only font-size')`));
    assert.equal(await evaluate(`document.querySelector('[data-style="font-size"]').value`), '22', 'Single-property reset must immediately show the actual restored size');
    assert.equal(await evaluate(`document.querySelector('[data-style="color"]').value`), '#ff0000');
    assert.equal(await guest(`getComputedStyle(document.querySelector('#target')).color`), 'rgb(255, 0, 0)');
    assert.equal(await evaluate(`document.querySelector('[data-reset-style="color"]').classList.contains('modified')`), true);
    await evaluate(`resetSelected()`);
    assert.equal(await evaluate(`document.querySelector('[data-hex-for="color"]').value`), '#0c2238');
    await guest(`document.body.insertAdjacentHTML('beforeend','<p class="reset-sample" id="reset-first" style="font-size:18px">First</p><p class="reset-sample" id="reset-second" style="font-size:24px">Second</p>');document.querySelector('#reset-second').click();true`);
    await poll(() => evaluate(`state.selected?.selector==='#reset-second'`));
    await evaluate(`setScope(state.selected.scopes.find(scope=>scope.selector==='.reset-sample'));const size=document.querySelector('[data-style="font-size"]');size.value='26';size.dispatchEvent(new Event('input',{bubbles:true}));`);
    await poll(() => guest(`getComputedStyle(document.querySelector('#reset-first')).fontSize==='26px'`));
    await guest(`document.querySelector('#reset-second').click();true`);
    await poll(() => evaluate(`state.selected?.style.fontSize==='26px'`));
    await evaluate(`setScope(state.selected.scopes.find(scope=>scope.selector==='.reset-sample'));document.querySelector('[data-reset-style="font-size"]').click()`);
    await poll(() => evaluate(`status.textContent.startsWith('Reset only font-size')`));
    assert.equal(await evaluate(`document.querySelector('[data-style="font-size"]').value`), '24', 'Repeated scope must read the inspected target, not the first matching node');
    assert.deepEqual(await guest(`[...document.querySelectorAll('.reset-sample')].map(element=>getComputedStyle(element).fontSize)`), ['18px','24px']);
    await evaluate(`state.cssTweaks.delete(scopedKey(state.scope.key))`);
    await guest(`document.querySelectorAll('.reset-sample').forEach(element=>element.remove());true`);
    await evaluate(`state.cssTweaks.set(scopedKey('exact:#target'),{'font-size':'25px'});applyCurrentBreakpoint()`);
    console.log('PASS: whole-selector and property reset readbacks match restored DOM without reselection and preserve unrelated edits.');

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
    if (packagedApp) {
      const exportPath = await evaluate('state.handoffPath');
      assert.ok(exportPath, `Packaged handoff failed: ${await evaluate('status.textContent')}`);
      assert.equal(path.dirname(exportPath), path.join(app.getPath('downloads'), 'AI PagePolish by PageTweaker Handoffs'));
      assert.match(path.basename(exportPath), /^page-tweaker-handoff-.*\.zip$/);
      exported = { handoff: JSON.parse(execFileSync('/usr/bin/unzip', ['-p', exportPath, '*/handoff.json'], { encoding: 'utf8' })), annotatedImages: Object.fromEntries(execFileSync('/usr/bin/unzip', ['-Z1', exportPath], { encoding: 'utf8' }).split('\n').filter(name => name.endsWith('-annotated.png')).map(name => [name, true])) };
      fs.mkdirSync(evidenceDir, { recursive: true });
      fs.renameSync(exportPath, path.join(evidenceDir, path.basename(exportPath)));
    }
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

    // Safe dev-server disconnect/reconnect with active preview edits.
    const serverPort = server.address().port;
    const restartServer = async () => { await new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }); serverEpoch += 1; await new Promise(resolve => server.listen(serverPort, '127.0.0.1', resolve)); };
    const verifyRecoveredPage = async () => {
      await poll(() => guest(`window.hydrated===false && window.serverEpoch===${serverEpoch}`).catch(() => false));
      await poll(() => evaluate(`previewRestorePending && !document.querySelector('#restorePreview').hidden`));
      assert.equal(await guest(`document.querySelector('#counter').textContent`), 'Count 0');
      assert.equal(await evaluate(`state.textChanges.get(scopedKey('#counter'))`), 'Route preview');
      await guest(`window.startHydration();true`);
      await poll(() => guest('window.hydrated'));
      await evaluate(`restorePreview()`);
      assert.equal(await guest(`document.querySelector('#counter').textContent`), 'Route preview');
      assert.deepEqual(await guest('window.errors'), []);
    };
    await guest(`window.watchForReconnect();true`);
    await new Promise(resolve => { server.close(resolve); server.closeAllConnections(); });
    await poll(() => guest(`window.connectionState==='offline'`));
    serverEpoch += 1;
    await new Promise(resolve => server.listen(serverPort, '127.0.0.1', resolve));
    await verifyRecoveredPage();
    console.log('PASS: fixture server outage/reconnect reloads cleanly and retains active saved edits.');
    evidence.push('server-outage-reconnect');

    // Freeze/thaw only this disposable guest renderer, never the user's Mac.
    let lifecycle;
    if (packagedApp) lifecycle = await connectTarget(debugPort, item => item.url === route);
    else {
      const debuggerSession = webContents.fromId(await evaluate('page.getWebContentsId()')).debugger;
      debuggerSession.attach('1.3');
      lifecycle = { command: (method, params) => debuggerSession.sendCommand(method, params) };
    }
    await lifecycle.command('Page.setWebLifecycleState', { state: 'frozen' });
    await lifecycle.command('Page.setWebLifecycleState', { state: 'active' });
    assert.equal(await guest(`document.querySelector('#counter').textContent`), 'Route preview');
    assert.deepEqual(await guest('window.errors'), []);
    console.log('PASS: isolated renderer freeze/resume retains active preview edits.');
    evidence.push('renderer-freeze-resume');
    await guest(`window.watchForReconnect();true`);
    await lifecycle.command('Page.setWebLifecycleState', { state: 'frozen' });
    await restartServer();
    await lifecycle.command('Page.setWebLifecycleState', { state: 'active' });
    await verifyRecoveredPage();
    console.log('PASS: server replacement while frozen recovers after renderer resume without hydration mismatch.');
    evidence.push('server-replacement-while-frozen');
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
    fs.mkdirSync(evidenceDir, { recursive: true });
    fs.writeFileSync(path.join(evidenceDir, packagedApp ? 'packaged-check.json' : 'source-check.json'), JSON.stringify({ passed: true, checkedAt: new Date().toISOString(), packagedApp: packagedApp || null, artifact, fixtureReact: React.version, checkGroups: 12, lifecycleChecks: evidence, physicalMacSleepTested: false }, null, 2));
  } catch (error) { console.error(error); fs.mkdirSync(evidenceDir, { recursive: true }); fs.writeFileSync(path.join(evidenceDir, packagedApp ? 'packaged-check.json' : 'source-check.json'), JSON.stringify({ passed: false, checkedAt: new Date().toISOString(), error: error.message }, null, 2)); process.exitCode = 1; }
  finally { for (const socket of sockets) socket.close(); window?.destroy(); if (child && child.exitCode === null && child.signalCode === null) { const exited = new Promise(resolve => child.once('exit', resolve)); child.kill('SIGTERM'); await exited; } if (server.listening) await new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }); app.quit(); }
});
app.on('quit', () => fs.rmSync(profile, { recursive: true, force: true }));
