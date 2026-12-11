import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const base = process.env.BASE ?? "http://localhost:3100";
const out = process.env.OUT ?? "shots";
const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
const viewports = (process.env.VPS ?? "phone,tablet,desktop").split(",");
const vpMap = {
  phone: { width: 390, height: 844, dpr: 1 },
  tablet: { width: 820, height: 1180, dpr: 1 },
  desktop: { width: 1440, height: 900, dpr: 1 },
};

mkdirSync(out, { recursive: true });

const res = await fetch(`${base}/api/containers?sort=free`);
const { containers } = await res.json();
const sample = containers.find((c) => c.status === "on_hold") ?? containers[0];
const held = containers.find((c) => c.status === "on_hold") ?? sample;

const routes = [
  ["/", "01-overview"],
  ["/voyages", "02-voyages"],
  ["/voyages/MNF-2411E", "03-voyage-detail"],
  ["/containers", "04-containers"],
  [`/containers/${encodeURIComponent(held.number)}`, "05-container-detail"],
  ["/exceptions", "06-exceptions"],
  ["/bookings", "07-bookings"],
  ["/ports", "08-ports"],
  ["/type-proof", "09-type-proof"],
];

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none", "--force-color-profile=srgb"],
  headless: true,
});

for (const vpName of viewports) {
  const vp = vpMap[vpName];
  const page = await browser.newPage();
  await page.setViewport({
    width: vp.width,
    height: vp.height,
    deviceScaleFactor: vp.dpr,
    isMobile: vp.width < 500,
    hasTouch: vp.width < 900,
  });
  for (const [route, label] of routes) {
    if (only && !only.includes(label)) continue;
    await page.goto(base + route, { waitUntil: "networkidle2", timeout: 90000 });
    await new Promise((r) => setTimeout(r, 1600));
    await page.screenshot({ path: `${out}/${vpName}-${label}.png`, fullPage: process.env.FULL !== "0" });
    const h = await page.evaluate(() => document.body.scrollHeight);
    console.log(vpName, label, `${vp.width}x${h}`);
  }
  await page.close();
}

await browser.close();
