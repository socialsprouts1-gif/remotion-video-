#!/bin/bash
# Lumora engine for macOS. Double-click to start, close the window to stop.
# Everything lives in ~/Lumora: Node, FFmpeg, the app code, the caption model and settings.txt (your keys).
# Written for the bash 3.2 that macOS ships; nothing is installed system-wide and no admin password is needed.
set -uo pipefail
export LC_ALL=en_US.UTF-8 2>/dev/null

LUMORA="${LUMORA_HOME:-$HOME/Lumora}"
REPO=socialsprouts1-gif/remotion-video-
BRANCH=claude/ecstatic-wright-ay8vgi
NODE_VERSION=v22.24.0
SETTINGS="$LUMORA/settings.txt"
APP="$LUMORA/app"

say() { printf '\n\033[1m%s\033[0m\n' "$1"; }
stop() {
  printf '\n\033[1;31m✗ %s\033[0m\n' "$1"
  printf '\nFix this, then double-click Start Engine again. Press Return to close.\n'
  read -r _ || true
  exit 1
}
# download <url> <sha256> <target>
download() {
  curl -fL --retry 3 --connect-timeout 20 --progress-bar -o "$3.part" "$1" || stop "Download failed. Check your internet connection."
  [ "$(shasum -a 256 "$3.part" | cut -d' ' -f1)" = "$2" ] || { rm -f "$3.part"; stop "A download was damaged. Please try again."; }
  mv "$3.part" "$3"
}

printf '\033]0;Lumora Engine\007'
say "Lumora Engine"

[ "$(uname -s)" = Darwin ] || stop "This starter is for macOS."
[ "$(sw_vers -productVersion | cut -d. -f1)" -ge 12 ] || stop "This needs macOS 12 or newer. Update macOS in System Settings."
mkdir -p "$LUMORA/bin" "$LUMORA/work" || stop "Could not create the Lumora folder in your home folder."

RUNNING=$(ps -p "$(cat "$LUMORA/engine.pid" 2>/dev/null || echo 0)" -o command= 2>/dev/null)
case $RUNNING in *"Start Engine"*) stop "The engine is already running in another window." ;; esac
echo $$ > "$LUMORA/engine.pid"
trap 'rm -f "$LUMORA/engine.pid"' EXIT

# Apple silicon reports x86_64 when Terminal runs under Rosetta, so ask the hardware
if [ "$(sysctl -n hw.optional.arm64 2>/dev/null)" = 1 ]; then
  CPU=arm64
  NODE_SUM=3c50870c74752340f1413be9b5005f1b1d71dbbe8e1a890a9425568614a75b5b
  FFMPEG_SUM=a90e3db6a3fd35f6074b013f948b1aa45b31c6375489d39e572bea3f18336584
  FFPROBE_SUM=bb2db6f5d8cef919da12fbf592119a987202a8c060a886f3cab091f9cab90b64
else
  CPU=x64
  NODE_SUM=c31d8e8e0312aa534472f9bbc08745cc00df11ec32038a29a52c34a486478741
  FFMPEG_SUM=ebdddc936f61e14049a2d4b549a412b8a40deeff6540e58a9f2a2da9e6b18894
  FFPROBE_SUM=fa3add0ce901f7241abe0dfc0155d958fc834aca3f8ce61f87cc712ae669c1e0
fi

# ---------- settings ----------
if [ ! -f "$SETTINGS" ]; then
  (umask 077; cat > "$SETTINGS") <<'SETTINGS_EOF'
# Lumora engine settings. Use the SAME values as in Vercel.
# Paste each value after the = sign, then save (Command+S).
# Keep this file private: never send it to anyone.

# Supabase > Connect > Transaction pooler or Session pooler (with your real password)
DATABASE_URL=

# Upstash > your database > the address that starts with rediss://
REDIS_URL=

# Must be exactly the same as APP_SECRET in Vercel
APP_SECRET=

# Supabase > Project Settings > Storage > S3 Connection
S3_ENDPOINT=
S3_REGION=ap-northeast-1
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_BUCKET=lumora

# Claude key. Leave empty for basic edits without AI
ANTHROPIC_API_KEY=

# Your website
APP_URL=https://studio-mocha-kappa-83.vercel.app
SETTINGS_EOF
  say "First time: fill in your settings"
  echo "A text file is opening. Paste your values after each = sign and save it with Command+S."
  open -e "$SETTINGS"
  printf '\nWhen the file is saved, come back here and press Return. '
  read -r _ || true
fi
chmod 600 "$SETTINGS"

# ---------- tools (first time only) ----------
if [ ! -x "$LUMORA/node-$NODE_VERSION/bin/node" ]; then
  say "Downloading Node (first time only)"
  T="$LUMORA/node.tar.gz"
  download "https://nodejs.org/dist/$NODE_VERSION/node-$NODE_VERSION-darwin-$CPU.tar.gz" "$NODE_SUM" "$T"
  rm -rf "$LUMORA/node.part" && mkdir "$LUMORA/node.part" && tar xzf "$T" -C "$LUMORA/node.part" --strip-components 1 || stop "Could not unpack Node. Is the disk full?"
  mv "$LUMORA/node.part" "$LUMORA/node-$NODE_VERSION"
  rm -f "$T"
fi
for tool in ffmpeg ffprobe; do
  if [ ! -x "$LUMORA/bin/$tool" ]; then
    say "Downloading $tool (first time only)"
    SUM=$FFMPEG_SUM; [ $tool = ffprobe ] && SUM=$FFPROBE_SUM
    download "https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1/$tool-darwin-$CPU" "$SUM" "$LUMORA/bin/$tool"
    chmod +x "$LUMORA/bin/$tool"
  fi
done
export PATH="$LUMORA/node-$NODE_VERSION/bin:$PATH"
export FFMPEG_PATH="$LUMORA/bin/ffmpeg" FFPROBE_PATH="$LUMORA/bin/ffprobe"

# ---------- app code: always the version the website runs ----------
say "Getting the latest version"
cat > "$LUMORA/update.mjs" <<'NODE_EOF'
// Downloads only the app folder (the repository also holds large videos), and only when it changed.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const [repo, branch, app, next] = process.argv.slice(2);
const get = async (url, type) => {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { headers: { "user-agent": "lumora-engine", ...(type ? { accept: type } : {}) }, signal: AbortSignal.timeout(60_000) });
      if (!r.ok) throw new Error(`${r.status} from ${new URL(url).host}`);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (i >= 3) throw e;
      await new Promise((ok) => setTimeout(ok, 1000 * 2 ** i));
    }
  }
};
const api = `https://api.github.com/repos/${repo}`;
const commit = String(await get(`${api}/commits/${branch}`, "application/vnd.github.sha")).trim();
const stamp = path.join(app, ".commit");
if (fs.existsSync(stamp) && fs.readFileSync(stamp, "utf8") === commit) process.exit(0);

const { tree, truncated } = JSON.parse(await get(`${api}/git/trees/${commit}:studio?recursive=1`, "application/vnd.github+json"));
if (truncated) throw new Error("the file list is incomplete");
const files = tree.filter((f) => f.type === "blob");
const todo = [...files];
await Promise.all(Array.from({ length: 12 }, async () => {
  for (let f; (f = todo.pop()); ) {
    const data = await get(`https://raw.githubusercontent.com/${repo}/${commit}/studio/${f.path.split("/").map(encodeURIComponent).join("/")}`);
    if (crypto.createHash("sha1").update(`blob ${data.length}\0`).update(data).digest("hex") !== f.sha) throw new Error(`${f.path} arrived damaged`);
    const to = path.join(next, f.path);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, data);
  }
}));
fs.writeFileSync(path.join(next, ".commit"), commit);
console.log(`${files.length} files updated`);
NODE_EOF
rm -rf "$LUMORA/new"
if node "$LUMORA/update.mjs" "$REPO" "$BRANCH" "$APP" "$LUMORA/new"; then
  if [ -d "$LUMORA/new" ]; then
    # keep the installed packages; they are refreshed below only when the list changed
    if [ -d "$APP/node_modules" ]; then mv "$APP/node_modules" "$LUMORA/new/node_modules"; fi
    rm -rf "$APP" && mv "$LUMORA/new" "$APP"
  fi
elif [ -f "$APP/.commit" ]; then
  echo "Could not check for updates. Using the version already on this Mac."
else
  stop "Could not download the app. Check your internet connection."
fi
rm -rf "$LUMORA/new"
cd "$APP" || stop "The app folder is missing."

LOCK=$(shasum -a 256 package-lock.json | cut -d' ' -f1)
if [ "$(cat node_modules/.lumora 2>/dev/null)" != "$LOCK" ]; then
  say "Installing (this can take a few minutes)"
  npm ci --no-audit --no-fund --loglevel=error || stop "Installing failed. Check your internet connection and free disk space."
  echo "$LOCK" > node_modules/.lumora
fi

# ---------- check the settings, then start ----------
cat > .engine.mts <<'NODE_EOF'
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";

const lumora = process.env.LUMORA!;
const wrong = (what: string, fix: string): never => {
  console.error(`\n✗ ${what}\n  ${fix}`);
  process.exit(3);
};

// forgiving: quotes (also curly ones from TextEdit), spaces and extra lines pasted from Vercel are fine
const given: Record<string, string> = {};
for (const line of fs.readFileSync(`${lumora}/settings.txt`, "utf8").split(/\r?\n|\r/)) {
  const m = line.match(/^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=(.*)$/);
  const value = m?.[2].trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, "").trim();
  if (m && value) given[m[1]] = value;
}
const missing = ["DATABASE_URL", "REDIS_URL", "APP_SECRET", "S3_ENDPOINT", "S3_REGION", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY", "S3_BUCKET", "APP_URL"].filter((k) => !given[k]);
if (missing.length) wrong(`These settings are empty: ${missing.join(", ")}`, "Paste the same values as in Vercel.");
if (given.APP_SECRET.length < 32) wrong("APP_SECRET is too short.", "Copy the full value you use in Vercel.");
if (/\[?YOUR-PASSWORD\]?/.test(given.DATABASE_URL)) wrong("DATABASE_URL still says [YOUR-PASSWORD].", "Replace that part with your database password.");

let dbUrl: URL;
try {
  dbUrl = new URL(given.DATABASE_URL);
  if (!/^postgres(ql)?:$/.test(dbUrl.protocol)) throw 0;
} catch {
  wrong("DATABASE_URL doesn't look right.", "It starts with postgresql://. If your password has special characters, reset it to letters and numbers only.");
}
// Vercel uses Supabase's port 6543; a program that stays on needs the same address on port 5432
if (dbUrl!.port === "6543") {
  dbUrl!.port = "5432";
  dbUrl!.searchParams.delete("pgbouncer");
  dbUrl!.searchParams.delete("connection_limit");
}
if (!dbUrl!.searchParams.has("connect_timeout")) dbUrl!.searchParams.set("connect_timeout", "30");
if (!/^rediss?:\/\//.test(given.REDIS_URL)) wrong("REDIS_URL doesn't look right.", "In Upstash, copy the address that starts with rediss:// (not https://).");

Object.assign(process.env, given, {
  DATABASE_URL: dbUrl!.toString(),
  NODE_ENV: "production",
  STORAGE_DRIVER: "s3",
  STORAGE_DIR: `${lumora}/work`,
  SPEECH_MODEL_DIR: `${lumora}/models`,
  RENDER_CONCURRENCY: given.RENDER_CONCURRENCY || String(os.totalmem() > 12e9 ? Math.max(2, Math.min(6, Math.floor(os.cpus().length / 2))) : 2),
});
delete process.env.ENABLE_MOCK_PROVIDER;

const reason = (e: unknown) => String((e as Error)?.message ?? e).split("\n").filter(Boolean).pop()!.replace(/\/\/[^@\s]*@/g, "//…@").slice(0, 200);
const within = <T,>(p: Promise<T>, s: number) => Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error("no answer")), s * 1000))]);

async function main() {
  const { db } = await import("./src/server/db");
  const asset = await within(db.asset.findFirst({ orderBy: { createdAt: "desc" }, select: { id: true, storageKey: true } }), 45).catch((e) =>
    wrong("Can't open the database.", `Check DATABASE_URL and its password, and that the Supabase project isn't paused. (${reason(e)})`));
  console.log("✓ Database");

  const { default: IORedis } = await import("ioredis");
  const redis = new IORedis(given.REDIS_URL, { maxRetriesPerRequest: 1, retryStrategy: () => null, lazyConnect: true });
  let redisError: unknown;
  redis.on("error", (e) => (redisError = e));
  await within(redis.connect().then(() => redis.ping()), 20).catch((e) => wrong("Can't reach Upstash.", `Check REDIS_URL. (${reason(redisError ?? e)})`));
  redis.disconnect();
  console.log("✓ Queue");

  const { S3Client, ListObjectsV2Command } = await import("@aws-sdk/client-s3");
  const s3 = new S3Client({ endpoint: given.S3_ENDPOINT, region: given.S3_REGION, forcePathStyle: true, credentials: { accessKeyId: given.S3_ACCESS_KEY_ID, secretAccessKey: given.S3_SECRET_ACCESS_KEY } });
  await within(s3.send(new ListObjectsV2Command({ Bucket: given.S3_BUCKET, MaxKeys: 1 })), 30).catch((e) =>
    wrong("Can't open the video storage.", `Check the five S3_ settings. (${(e as Error).name}: ${reason(e)})`));
  console.log("✓ Storage");

  // the engine reads videos through the website with links signed by APP_SECRET
  if (asset?.storageKey) {
    const { absoluteSigned } = await import("./src/server/storage/sign");
    const r = await fetch(absoluteSigned(`/api/media/${asset.id}`, 600), { headers: { range: "bytes=0-0" }, signal: AbortSignal.timeout(30_000) }).catch((e) =>
      wrong("Can't reach your website.", `Check APP_URL. (${reason(e)})`));
    if (r!.status === 401) wrong("APP_SECRET is not the same as in Vercel.", "Copy the exact value from Vercel, or set the same new one in both places.");
    await r!.body?.cancel();
    if (r!.status >= 400) console.warn(`! The website answered ${r!.status} for your newest video. Starting anyway.`);
    else console.log("✓ Website");
  } else console.log("- Website not checked yet: no videos uploaded");
  console.log(given.ANTHROPIC_API_KEY ? "✓ Claude key added" : "- No Claude key: edits will be basic, without AI");
  await db.$disconnect();

  if (process.env.LUMORA_CHECK_ONLY) process.exit(0);
  console.log("\nStarting… the first start and the first captions also download Chrome (about 100 MB) and the speech model (about 560 MB).\n");
  const worker = spawn(process.execPath, ["node_modules/tsx/dist/cli.mjs", "worker/render-worker.ts"], { stdio: ["ignore", "pipe", "inherit"] });
  worker.stdout.on("data", (d: Buffer) => {
    process.stdout.write(d);
    if (d.includes("[worker] listening"))
      console.log(`\n✓ THE ENGINE IS ON. Open ${given.APP_URL}\n\n  Keep this window open and the lid open while videos are being made.\n  To stop the engine, close this window.\n`);
  });
  let stopping = false;
  for (const s of ["SIGINT", "SIGTERM", "SIGHUP"] as const)
    process.on(s, () => {
      stopping = true;
      worker.kill("SIGTERM");
      setTimeout(() => process.exit(0), 8000).unref();
    });
  worker.on("close", (code) => process.exit(stopping ? 0 : code || 1));
}
main().catch((e) => wrong("The engine could not start.", reason(e)));
NODE_EOF

while :; do
  say "Checking your settings"
  LUMORA="$LUMORA" node node_modules/tsx/dist/cli.mjs .engine.mts &
  ENGINE=$!
  trap 'kill -TERM $ENGINE 2>/dev/null; wait $ENGINE 2>/dev/null; rm -f "$LUMORA/engine.pid"; exit 0' HUP INT TERM
  # keeps the Mac awake for as long as the engine runs (closing the lid still makes it sleep)
  caffeinate -i -w $ENGINE &
  wait $ENGINE
  CODE=$?
  trap - HUP INT TERM
  case $CODE in
    0) exit 0 ;;
    3)
      echo; echo "Your settings file is opening. Fix it, save it with Command+S, then press Return here."
      open -e "$SETTINGS"
      read -r _ || exit 1 ;;
    *) stop "The engine stopped. Take a screenshot of this window (hide any passwords) and send it for help." ;;
  esac
done
