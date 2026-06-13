const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

function run(command, args) {
  console.log(`> ${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: false,
  });

  return result.status === 0;
}

function main() {
  if (process.env.PUPPETEER_SKIP_DOWNLOAD === "true" || process.env.PUPPETEER_SKIP_DOWNLOAD === "1") {
    console.log("Skipping Puppeteer browser download because PUPPETEER_SKIP_DOWNLOAD is set.");
    return;
  }

  const cacheDir = path.join(process.cwd(), ".cache", "puppeteer");

  if (fs.existsSync(cacheDir)) {
    fs.rmSync(cacheDir, { recursive: true, force: true });
    console.log("Removed stale Puppeteer cache directory.");
  }

  const browser = process.env.PUPPETEER_BROWSER || "chrome@stable";
  const attempts = [
    ["npx", ["puppeteer", "browsers", "install", browser]],
    ["npx", ["puppeteer", "browsers", "install", "chrome-headless-shell@stable"]],
  ];

  for (const [command, args] of attempts) {
    if (run(command, args)) {
      console.log("Puppeteer browser installation completed.");
      return;
    }

    console.warn("Puppeteer browser install attempt failed. Continuing so deployment can finish.");
  }

  console.warn("No Puppeteer browser could be installed during postinstall. Runtime PDF generation may fail until a browser is available.");
}

main();
