// Which GPU does Remotion's headless Chrome render WebGL on?   node tools/gpu_probe.cjs
// (2026-12-16: the user asked why it "switches back to AMD"; this prints the ANGLE renderer string, e.g. NVIDIA RTX 5050)
const { openBrowser } = require('@remotion/renderer');
(async () => {
  const browser = await openBrowser('chrome', { chromiumOptions: { gl: 'angle' } });
  const page = await browser.newPage({ context: () => null, logLevel: 'info', indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {} });
  const r = await page.evaluate(() => {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return 'no webgl';
    const d = gl.getExtension('WEBGL_debug_renderer_info');
    return d ? gl.getParameter(d.UNMASKED_VENDOR_WEBGL) + ' | ' + gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  });
  console.log('WebGL renders on:', r);
  await browser.close({ silent: true });
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
