#!/usr/bin/env node
// Generates hover-preview assets (webm + mp4 + webp poster) for portfolio projects.
// Docs: docs/project-previews.md
import { chromium } from "playwright";
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { PROJECTS } from "../../src/shared/assets/projects.ts";

const run = promisify(execFile);
const ROOT = new URL("../..", import.meta.url).pathname;
const PUBLIC_DIR = join(ROOT, "public/projects");
const SCENARIOS = JSON.parse(await readFile(new URL("./scenarios.json", import.meta.url), "utf8"));

const OUT_W = 960;
const MIN_MS = 3000;
const MAX_MS = 5000;
const DEFAULT_VIEWPORT = { width: 1440, height: 900 };

const slugOf = (project) => project.src.split("/").pop().replace(/\.[^.]+$/, "");

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function probe(path) {
  const { stdout } = await run("ffprobe", [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height,codec_name:format=duration,size",
    "-of", "json", path,
  ]);
  const data = JSON.parse(stdout);
  const stream = data.streams?.[0] ?? {};
  return {
    width: stream.width,
    height: stream.height,
    codec: stream.codec_name,
    duration: Number(data.format?.duration ?? 0),
    size: Number(data.format?.size ?? 0),
  };
}

async function isValid(dir) {
  const files = ["preview.webm", "preview.mp4", "thumbnail.webp"];
  for (const file of files) if (!(await exists(join(dir, file)))) return false;
  const [webm, mp4] = [await probe(join(dir, "preview.webm")), await probe(join(dir, "preview.mp4"))];
  return [webm, mp4].every(
    (v) =>
      v.width === OUT_W &&
      v.duration >= MIN_MS / 1000 - 0.2 &&
      v.duration <= MAX_MS / 1000 + 0.2 &&
      v.codec,
  );
}

const scenarioFor = (slug) => ({ viewport: DEFAULT_VIEWPORT, ...(SCENARIOS.projects?.[slug] ?? SCENARIOS.default) });

// Smooth scroll driven by rAF so the recording shows easing instead of a jump.
async function smoothScroll(page, distance, duration) {
  await page.evaluate(
    ([dist, ms]) =>
      new Promise((resolve) => {
        const startY = window.scrollY;
        const t0 = performance.now();
        const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
        const step = (now) => {
          const p = Math.min(1, (now - t0) / ms);
          window.scrollTo(0, startY + dist * ease(p));
          if (p < 1) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      }),
    [distance, duration],
  );
}

async function dismissOverlays(page) {
  const labels = [/^(accept|accept all|agree|got it|allow all|terima|setuju|saya setuju)$/i];
  for (const label of labels) {
    try {
      const button = page.getByRole("button", { name: label }).first();
      if (await button.isVisible({ timeout: 800 })) await button.click({ timeout: 2000 });
    } catch {
      /* no banner */
    }
  }
}

async function target(page, action) {
  if (action.selector) return page.locator(action.selector).first();
  if (action.text) {
    return page.getByRole("link", { name: action.text, exact: false })
      .or(page.getByRole("button", { name: action.text, exact: false }))
      .first();
  }
  return null;
}

async function perform(page, action) {
  switch (action.type) {
    case "wait":
      await page.waitForTimeout(action.duration ?? 500);
      return action.duration ?? 500;
    case "scroll":
      await smoothScroll(page, action.distance ?? 400, action.duration ?? 1200);
      return action.duration ?? 1200;
    case "move":
      await page.mouse.move(action.x ?? 0, action.y ?? 0, { steps: 12 });
      return 300;
    case "hover": {
      const el = await target(page, action);
      if (!el) throw new Error(`hover target not found: ${action.text ?? action.selector}`);
      await el.hover({ timeout: 5000 });
      return 0;
    }
    case "click": {
      const el = await target(page, action);
      if (!el) throw new Error(`click target not found: ${action.text ?? action.selector}`);
      await el.click({ timeout: 5000 });
      return 400;
    }
    case "navigate":
      await page.goto(action.url, { waitUntil: "domcontentloaded", timeout: 45000 });
      await settle(page);
      return 0;
    default:
      throw new Error(`unknown action type: ${action.type}`);
  }
}

// Wait for the page to be visually worth recording: load, fonts, images, then network quiescence.
async function settle(page) {
  await page.waitForLoadState("load", { timeout: 30000 }).catch(() => {});
  await page
    .evaluate(async () => {
      await document.fonts?.ready;
      // Lazy images below the fold never fire load until scrolled, so cap the wait.
      const pending = [...document.images].filter((i) => !i.complete && i.loading !== "lazy");
      await Promise.race([
        Promise.all(
          pending.map(
            (i) =>
              new Promise((r) => {
                i.addEventListener("load", r, { once: true });
                i.addEventListener("error", r, { once: true });
              }),
          ),
        ),
        new Promise((r) => setTimeout(r, 4000)),
      ]);
    })
    .catch(() => {});
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
}

async function encode(raw, start, duration, dir, viewport) {
  const trim = ["-ss", String(start), "-t", String(duration), "-i", raw, "-an"];
  const filter = ["-vf", `scale=${OUT_W}:-2:flags=lanczos,fps=30`];

  await run("ffmpeg", ["-y", ...trim, ...filter, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "34",
    "-row-mt", "1", "-pix_fmt", "yuv420p", join(dir, "preview.webm")], { maxBuffer: 1 << 26 });
  await run("ffmpeg", ["-y", ...trim, ...filter, "-c:v", "libx264", "-preset", "slow", "-crf", "27",
    "-profile:v", "high", "-movflags", "+faststart", "-pix_fmt", "yuv420p",
    join(dir, "preview.mp4")], { maxBuffer: 1 << 26 });
  // This Homebrew ffmpeg ships without libwebp, so the poster goes through cwebp.
  const frame = join(dir, "thumbnail.png");
  await run("ffmpeg", ["-y", ...trim, "-frames:v", "1", ...filter, frame], { maxBuffer: 1 << 26 });
  await run("cwebp", ["-quiet", "-q", "82", frame, "-o", join(dir, "thumbnail.webp")]);
  await rm(frame, { force: true });

  const [webm, mp4] = [await probe(join(dir, "preview.webm")), await probe(join(dir, "preview.mp4"))];
  const expect = {
    width: OUT_W,
    height: Math.round((OUT_W * viewport.height) / viewport.width / 2) * 2,
    min: MIN_MS / 1000 - 0.2,
    max: MAX_MS / 1000 + 0.2,
  };
  for (const [name, v] of [["webm", webm], ["mp4", mp4]]) {
    if (v.width !== expect.width || v.height !== expect.height)
      throw new Error(`${name} is ${v.width}x${v.height}, expected ${expect.width}x${expect.height}`);
    if (v.duration < expect.min || v.duration > expect.max)
      throw new Error(`${name} is ${v.duration.toFixed(2)}s, expected ${expect.min}-${expect.max}s`);
  }
  return { webm, mp4 };
}

async function generate(project, scenario) {
  const slug = slugOf(project);
  const dir = join(PUBLIC_DIR, slug);
  await mkdir(dir, { recursive: true });
  const rawDir = await mkdtemp(join(tmpdir(), `preview-${slug}-`));
  const viewport = scenario.viewport ?? DEFAULT_VIEWPORT;
  const browser = await chromium.launch();
  let raw;
  let start = 0;
  let elapsed = 0;

  try {
    const startedAt = Date.now();
    const context = await browser.newContext({
      viewport,
      recordVideo: { dir: rawDir, size: viewport },
      reducedMotion: "reduce", // previews show content, not entrance animations
    });
    const page = await context.newPage();
    await page.goto(project.href, { waitUntil: "domcontentloaded", timeout: 60000 });
    await settle(page);
    await dismissOverlays(page);

    start = Math.max(0, (Date.now() - startedAt) / 1000);
    for (const action of scenario.actions) elapsed += await perform(page, action);
    if (elapsed < MIN_MS) {
      await page.waitForTimeout(MIN_MS - elapsed);
      elapsed = MIN_MS;
    }

    const video = page.video();
    await context.close();
    raw = await video.path();
  } finally {
    await browser.close();
  }

  try {
    const duration = Math.min(elapsed, MAX_MS) / 1000;
    const assets = await encode(raw, start, duration, dir, viewport);
    return { dir, viewport, ...assets };
  } finally {
    await rm(rawDir, { recursive: true, force: true });
  }
}

const args = new Set(process.argv.slice(2));
const getFlag = (name) => {
  const hit = process.argv.slice(2).find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.split("=")[1] : undefined;
};
const force = args.has("--force");
const only = getFlag("project") ?? (args.has("--project") ? process.argv[process.argv.indexOf("--project") + 1] : undefined);

if (args.has("--help")) {
  console.log(`Usage: pnpm previews:generate [--project <slug>] [--force]

  --project <slug>  generate a single project preview
  --force           regenerate even when valid assets already exist

Projects: ${PROJECTS.map(slugOf).join(", ")}`);
  process.exit(0);
}

const selected = only ? PROJECTS.filter((p) => slugOf(p) === only) : PROJECTS;
if (!selected.length) {
  console.error(`Unknown project "${only}". Known: ${PROJECTS.map(slugOf).join(", ")}`);
  process.exit(1);
}

const results = { generated: [], skipped: [], failed: [] };
for (const project of selected) {
  const slug = slugOf(project);
  const dir = join(PUBLIC_DIR, slug);
  const scenario = scenarioFor(slug);
  process.stdout.write(`${slug} ... `);
  if (!force && (await isValid(dir))) {
    console.log("skipped (assets up to date)");
    results.skipped.push(slug);
    continue;
  }
  try {
    const out = await generate(project, scenario);
    const size = (n) => `${Math.round(n / 1024)} KB`;
    console.log(`ok  ${out.webm.width}x${out.webm.height}  ${out.webm.duration.toFixed(2)}s  ` +
      `webm ${size(out.webm.size)}  mp4 ${size(out.mp4.size)}`);
    results.generated.push({ slug, ...out });
  } catch (error) {
    console.log(`FAILED  ${error.message}`);
    results.failed.push({ slug, reason: error.message });
  }
}

const total = results.generated.reduce((sum, r) => sum + r.webm.size + r.mp4.size, 0);
console.log(`\n${results.generated.length} generated, ${results.skipped.length} skipped, ${results.failed.length} failed` +
  (total ? `  |  video total ${(total / 1024).toFixed(0)} KB` : ""));
if (results.failed.length) {
  for (const f of results.failed) console.error(`  ${f.slug}: ${f.reason}`);
  process.exit(1);
}
