import puppeteer from "puppeteer-core";
const base = process.env.BASE ?? "http://localhost:3101";
const res = await fetch(`${base}/api/containers?sort=free`);
const { containers } = await res.json();
const box = containers.find((c) => c.type.includes("RF")) ?? containers[0];
const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"],
  headless: true,
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto(`${base}/containers/${encodeURIComponent(box.number)}`, { waitUntil: "networkidle2", timeout: 90000 });
await new Promise((r) => setTimeout(r, 2500));
// force 3D if the fallback is showing
const forced = await page.evaluate(() => {
  const btn = [...document.querySelectorAll("button")].find((b) => /spin in 3d/i.test(b.textContent));
  if (btn) { btn.click(); return true; }
  return false;
});
await new Promise((r) => setTimeout(r, 3500));
const fps = await page.evaluate(
  () =>
    new Promise((resolve) => {
      let frames = 0;
      const start = performance.now();
      function tick() {
        frames++;
        if (performance.now() - start < 3000) requestAnimationFrame(tick);
        else resolve({ fps: Math.round((frames / (performance.now() - start)) * 1000), canvas: !!document.querySelector("canvas"), webgl: (() => { const c = document.querySelector("canvas"); return !!(c && (c.getContext("webgl2") || c.getContext("webgl"))); })() });
      }
      requestAnimationFrame(tick);
    }),
);
console.log(JSON.stringify({ box: box.number, forced3D: forced, ...fps }));
await browser.close();
