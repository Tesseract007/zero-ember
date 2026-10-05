// Review assets from the actual browser. No production mutations or form submissions.
import { chromium } from "@playwright/test";
import { mkdir, writeFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";

const base = process.env.QA_BASE_URL || "http://127.0.0.1:4321";
const out = process.env.REVIEW_OUTPUT;
const ffmpeg = process.env.REVIEW_FFMPEG;
if (!out || !ffmpeg) throw new Error("Set REVIEW_OUTPUT and REVIEW_FFMPEG.");
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
const results = [];
const pause = (page, ms = 950) => page.waitForTimeout(ms);
async function prepare(width, height = 1000) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("https://formspree.io/**", (route) => route.abort());
  await page.goto(base);
  await page.evaluate(() => document.fonts.ready);
  await pause(page, 1600);
  return { page, context };
}
async function align(page, selector, gap = 100) {
  await page.locator(selector).evaluate(
    (el, gap) =>
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - gap,
        behavior: "instant",
      }),
    gap,
  );
  await pause(page);
}
async function shot(page, name, fullPage = false) {
  await page.screenshot({ path: path.join(out, `${name}.png`), fullPage });
}
for (const width of process.env.REVIEW_RESUME ? [] : [1440, 1024, 768, 390, 320]) {
  const { page, context } = await prepare(width);
  await shot(page, `hero-${width}`);
  await align(page, "#how-it-works");
  await page
    .locator("#how-it-works")
    .screenshot({ path: path.join(out, `operating-default-${width}.png`) });
  if (width === 1440 || width === 390) {
    for (const [name, button] of [
      ["held", "Restriction or uncertainty"],
      ["approved", "Show client approval"],
      ["handoff", "Interested reply"],
    ]) {
      if (name === "approved")
        await page.getByRole("button", { name: "Quiet estimate", exact: true }).click();
      await page.getByRole("button", { name: button, exact: true }).click();
      await pause(page);
      await page
        .locator("#how-it-works")
        .screenshot({ path: path.join(out, `operating-${name}-${width}.png`) });
    }
  }
  await align(page, "#pilot");
  await page.locator("#pilot").screenshot({ path: path.join(out, `pilot-${width}.png`) });
  await align(page, ".bridge");
  await shot(page, `brand-transition-${width}`);
  await align(page, "#why-zero-ember");
  await pause(page, 1800);
  if (width === 1440 || width === 390)
    await page
      .locator("#why-zero-ember")
      .screenshot({ path: path.join(out, `blackhole-${width}.png`) });
  await align(page, "#audit");
  if (width === 1440 || width === 390)
    await page.locator("#audit").screenshot({ path: path.join(out, `audit-${width}.png`) });
  results.push({
    width,
    overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
  });
  await page.getByRole("button", { name: "Quiet estimate", exact: true }).click();
  await pause(page);
  if ([1440, 768, 390].includes(width)) await shot(page, `full-page-${width}`, true);
  await context.close();
}

async function record(name, width, setup, action) {
  if (process.env.REVIEW_RESUME && (await stat(path.join(out, `${name}.mp4`)).catch(() => null)))
    return;
  const { page, context } = await prepare(width, width < 600 ? 844 : 1000);
  await setup(page);
  const frames = [];
  const session = await context.newCDPSession(page);
  session.on("Page.screencastFrame", (event) => {
    frames.push({ data: event.data, time: event.metadata.timestamp });
    void session.send("Page.screencastFrameAck", { sessionId: event.sessionId }).catch(() => {});
  });
  await session.send("Page.startScreencast", {
    format: "jpeg",
    quality: 85,
    maxWidth: width,
    maxHeight: width < 600 ? 844 : 1000,
    everyNthFrame: 1,
  });
  await pause(page, 600);
  await action(page);
  await pause(page, 1100);
  await session.send("Page.stopScreencast");
  await context.close();
  const dir = path.join(out, "frames", name);
  await mkdir(dir, { recursive: true });
  const concat = [];
  for (let i = 0; i < frames.length; i++) {
    const file = `${String(i).padStart(5, "0")}.jpg`;
    await writeFile(path.join(dir, file), Buffer.from(frames[i].data, "base64"));
    concat.push(
      `file '${file}'`,
      `duration ${Math.max(0.016, (frames[i + 1]?.time || frames[i].time + 0.6) - frames[i].time)}`,
    );
  }
  concat.push(`file '${String(frames.length - 1).padStart(5, "0")}.jpg'`);
  await writeFile(path.join(dir, "frames.ffconcat"), concat.join("\n"));
  const encoded = spawnSync(
    ffmpeg,
    [
      "-y",
      "-v",
      "error",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      path.join(dir, "frames.ffconcat"),
      "-vf",
      "fps=30,format=yuv420p",
      "-c:v",
      "libx264",
      "-crf",
      "23",
      "-preset",
      "fast",
      "-movflags",
      "+faststart",
      path.join(out, `${name}.mp4`),
    ],
    { encoding: "utf8" },
  );
  if (encoded.status !== 0) throw new Error(encoded.stderr);
  console.log(`Recorded ${name}: ${frames.length} real browser frames`);
}
async function scrollBy(page, distance, steps = 30) {
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, distance / steps);
    await pause(page, 35);
  }
}
await record(
  "01-hero-idle-pointer",
  1440,
  async () => {},
  async (page) => {
    await pause(page, 1600);
    await page.mouse.move(1350, 450, { steps: 65 });
    await pause(page, 700);
    await page.mouse.move(900, 180, { steps: 65 });
    await pause(page, 700);
    await page.mouse.move(30, 20, { steps: 45 });
    await pause(page, 1200);
  },
);
await record(
  "02-hero-to-operation",
  1440,
  async () => {},
  async (page) => {
    await scrollBy(page, 900, 65);
  },
);
await record(
  "03-operating-states",
  1440,
  (page) => align(page, "#how-it-works"),
  async (page) => {
    await page.getByRole("button", { name: "Restriction or uncertainty" }).click();
    await pause(page, 1400);
    await page.getByRole("button", { name: "Quiet estimate", exact: true }).click();
    await pause(page, 400);
    await page.getByRole("button", { name: "Show client approval" }).click();
    await pause(page, 1600);
    await page.getByRole("button", { name: "Interested reply", exact: true }).click();
    await pause(page, 1800);
  },
);
await record(
  "04-pilot-progression",
  1440,
  (page) => align(page, "#pilot"),
  async (page) => {
    await page.getByRole("button", { name: "Start small. Stay involved." }).click();
    await pause(page, 1700);
    await page.getByRole("button", { name: "Close with context." }).click();
    await pause(page, 1700);
    await page.getByRole("button", { name: "Agree the start." }).click();
    await pause(page, 1000);
  },
);
await record(
  "05-brand-transition",
  1440,
  (page) => align(page, ".pilot-bottom", 380),
  async (page) => {
    await scrollBy(page, 470, 60);
  },
);
await record(
  "06-blackhole-entry",
  1440,
  (page) => align(page, ".bridge", 250),
  async (page) => {
    await scrollBy(page, 570, 70);
    await pause(page, 2200);
  },
);
await record(
  "07-mobile-390",
  390,
  (page) => align(page, "#how-it-works", 80),
  async (page) => {
    await page.getByRole("button", { name: "Restriction or uncertainty" }).click();
    await pause(page, 1000);
    await page.getByRole("button", { name: "Interested reply", exact: true }).click();
    await pause(page, 1200);
    await align(page, "#pilot", 80);
    await page.getByRole("button", { name: "Start small. Stay involved." }).click();
    await pause(page, 1000);
    await page.getByRole("button", { name: "Close with context." }).click();
    await pause(page, 1000);
  },
);
await browser.close();
await writeFile(
  path.join(out, "capture-results.json"),
  JSON.stringify(
    {
      base,
      results,
      errors,
      note: "Actual browser frames, no visual retouching. Local production build. Recordings demonstrate interaction, not device frame-rate performance.",
    },
    null,
    2,
  ),
);
const files = (await readdir(out)).filter((file) => /\.(png|mp4)$/.test(file));
await writeFile(
  path.join(out, "index.html"),
  `<!doctype html><meta charset="utf-8"><title>Zero Ember Phase 2 review</title><style>body{background:#eef0e9;color:#10241d;font:16px/1.5 system-ui;margin:40px;max-width:1400px}section{margin:40px 0}img,video{display:block;max-width:100%;max-height:850px}a{color:inherit}h1{font-size:36px}</style><h1>Selective Light V2: Phase 2 review</h1><p>Local production build. Preview only. Production untouched.</p><p>Actual browser captures. Motion clips are interaction proof, not a frame-rate benchmark.</p>${files.map((file) => `<section><h2><a href="${file}">${file}</a></h2>${file.endsWith("mp4") ? `<video controls preload="metadata" src="${file}"></video>` : `<img loading="lazy" src="${file}">`}</section>`).join("")}`,
);
console.log(JSON.stringify({ out, files: files.length, errors, results }));
