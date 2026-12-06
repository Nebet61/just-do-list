// Just-do list — file storage for the Windows app.
// The app runs in WebView2 (Edge's engine) through Neutralinojs. This file gives the
// page a small `stationStore` API that keeps the whole list in one JSON file:
//   %APPDATA%\Just-do list\just-do-list-data.json  (plus a .bak copy of the previous save)
(() => {
  if (!window.Neutralino) return;
  Neutralino.init();

  const ready = new Promise(resolve => {
    Neutralino.events.on('ready', resolve);
    setTimeout(resolve, 3000); // never wait forever
  });
  const fs = Neutralino.filesystem;
  const win = typeof NL_OS === 'string' && NL_OS === 'Windows';
  const show = p => (win ? p.replace(/\//g, '\\') : p);
  let dir = '', file = '', bak = '', last = null, chain = Promise.resolve(true);

  async function where() {
    if (file) return;
    const base = (await Neutralino.os.getPath('data')).replace(/\\/g, '/').replace(/\/$/, '');
    dir = base + '/Just-do list';
    file = dir + '/just-do-list-data.json';
    bak = dir + '/just-do-list-data.bak.json';
    try { await fs.createDirectory(dir); } catch (e) { /* already there */ }
  }
  const valid = text => { try { JSON.parse(text); return true; } catch (e) { return false; } };

  window.stationStore = {
    get path() { return file ? show(file) : '%APPDATA%\\Just-do list\\just-do-list-data.json'; },
    async load() {
      await ready; await where();
      for (const f of [file, bak]) {
        try { const text = await fs.readFile(f); if (valid(text)) { last = text; return text; } } catch (e) { /* missing */ }
      }
      return null;
    },
    // Writes run one after another; resolves true when the file is on disk.
    save(json) {
      chain = chain.then(async () => {
        await ready; await where();
        if (last !== null && last !== json) { try { await fs.writeFile(bak, last); } catch (e) { /* backup is best effort */ } }
        await fs.writeFile(file, json);
        last = json;
        return true;
      }).catch(() => false);
      return chain;
    },
    reveal() { if (dir) Neutralino.os.open(show(dir)).catch(() => {}); }
  };

  // Closing the window: save anything pending first, then quit.
  Neutralino.events.on('windowClose', async () => {
    setTimeout(() => Neutralino.app.exit(), 1500); // fallback
    window.dispatchEvent(new Event('station:before-close'));
    try { await chain; } catch (e) { /* ignore */ }
    Neutralino.app.exit();
  });
})();
