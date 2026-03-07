#!/usr/bin/env node
// Usage: node update-release.mjs <ttv|yt> <version> <build-number> <platform> <download-url>

import { createHash } from "crypto";
import { createWriteStream, readFileSync, writeFileSync, unlinkSync } from "fs";
import { get as httpGet } from "http";
import { get as httpsGet } from "https";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const [type, version, buildNumber, platform, downloadUrl] = process.argv.slice(2);

const SUPPORTED_PLATFORMS = ["windows"];

if (!type || !version || !buildNumber || !platform || !downloadUrl) {
  console.error("Usage: node update-release.mjs <ttv|yt> <version> <build-number> <platform> <download-url>");
  process.exit(1);
}

if (!SUPPORTED_PLATFORMS.includes(platform)) {
  console.error(`Platform must be one of: ${SUPPORTED_PLATFORMS.join(", ")}`);
  process.exit(1);
}

if (isNaN(Number(buildNumber)) || !Number.isInteger(Number(buildNumber))) {
  console.error("Build number must be an integer");
  process.exit(1);
}

if (type !== "ttv" && type !== "yt") {
  console.error('Type must be "ttv" or "yt"');
  process.exit(1);
}

const jsonPath = join(__dirname, `../public/app-${type}.json`);
const tmpFile = join(__dirname, `../tmp-download-${Date.now()}`);

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = createWriteStream(dest);

    function doGet(url) {
      const getter = url.startsWith("https") ? httpsGet : httpGet;
      getter(url, (res) => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          doGet(res.headers.location);
          return;
        }
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }
        res.pipe(file);
        file.on("finish", () => file.close(resolve));
      }).on("error", reject);
    }

    doGet(url);
  });
}

async function main() {
  try {
    console.log(`Downloading ${downloadUrl} ...`);
    await download(downloadUrl, tmpFile);
    console.log("Download complete. Calculating MD5...");

    const data = readFileSync(tmpFile);
    const md5 = createHash("md5").update(data).digest("hex");
    console.log(`MD5: ${md5}`);

    unlinkSync(tmpFile);

    const config = JSON.parse(readFileSync(jsonPath, "utf8"));
    config[platform].latestBuildNumber = Number(buildNumber);
    config[platform].latestVersion = version;
    config[platform].downloadUrl = downloadUrl;
    config[platform].md5 = md5;

    writeFileSync(jsonPath, JSON.stringify(config, null, 2) + "\n", "utf8");
    console.log(`Updated ${jsonPath}`);
  } catch (err) {
    try { unlinkSync(tmpFile); } catch {}
    console.error("Error:", err.message);
    process.exit(1);
  }
}

main();
