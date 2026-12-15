import { firefox } from "playwright";
import { readdirSync, readFileSync } from "node:fs";
const browser = await firefox.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1060, height: 480 },
  });
  for (const file of readdirSync("logs").filter((f) => f.endsWith(".json"))) {
    const { id, path, body, status, result } = JSON.parse(
      readFileSync("logs/" + file),
    );
    if (status >= 500) continue;
    await page.setContent(`<style>
 body{margin:0;background:#f1f5f9;font:18px sans-serif;color:#172944}
 main{padding:36px}header{display:flex;justify-content:space-between;background:#17324e;color:white;padding:22px;font:bold 21px monospace}
 strong{color:${status === 200 ? "#88f2cd" : "#ffce86"}}
 h3{font-size:15px;text-transform:uppercase;letter-spacing:2px;margin-top:30px}
 pre{white-space:pre-wrap;overflow-wrap:anywhere;background:white;padding:22px;font:17px/1.55 monospace;border-left:4px solid #218475}
 </style><main><header><span></span><strong></strong></header><h3>JSON request</h3><pre></pre><h3>HTTP response · application/json</h3><pre></pre></main>`);
    await page
      .locator("span")
      .evaluate(
        (e, t) => (e.textContent = t),
        "POST " +
          path +
          (id === "3-outage" ? " (simulated search outage)" : ""),
      );
    await page
      .locator("strong")
      .evaluate(
        (e, t) => (e.textContent = t),
        status + " " + (status === 200 ? "OK" : "Bad Request"),
      );
    await page
      .locator("pre")
      .evaluateAll(
        (els, values) =>
          els.forEach(
            (el, i) => (el.textContent = JSON.stringify(values[i], null, 2)),
          ),
        [body, result],
      );
    await page
      .locator("main")
      .screenshot({ path: "screenshots/" + id + ".png" });
  }
} finally {
  await browser.close();
}
