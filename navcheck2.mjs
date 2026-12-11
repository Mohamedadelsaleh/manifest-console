import puppeteer from "puppeteer-core";
const base = process.env.BASE;
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox","--disable-dev-shm-usage","--font-render-hinting=none"], headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await page.goto(`${base}/`, { waitUntil: "networkidle2", timeout: 90000 });
await new Promise(r => setTimeout(r, 1200));
const before = await page.evaluate(() => {
  const nav = [...document.querySelectorAll('nav[aria-label="Sections"]')].find(n => n.clientWidth > 0);
  return { scrollWidth: nav.scrollWidth, clientWidth: nav.clientWidth, canScroll: nav.scrollWidth > nav.clientWidth };
});
await page.screenshot({ path: "shots/fix/phone-01-overview.png", fullPage: true });
await page.evaluate(() => { const n = [...document.querySelectorAll('nav[aria-label="Sections"]')].find(x => x.clientWidth > 0); n.scrollLeft = n.scrollWidth; });
await new Promise(r => setTimeout(r, 700));
const after = await page.evaluate(() => {
  const nav = [...document.querySelectorAll('nav[aria-label="Sections"]')].find(n => n.clientWidth > 0);
  const last = [...nav.querySelectorAll("a")].pop();
  const r = last.getBoundingClientRect();
  return { scrolledTo: Math.round(nav.scrollLeft), lastLabel: last.textContent.trim(), lastRight: Math.round(r.right), viewport: window.innerWidth };
});
await page.screenshot({ path: "shots/fix/nav-scrolled.png", clip: { x: 0, y: 0, width: 390, height: 200 } });
console.log(JSON.stringify({ before, after }));
await browser.close();
