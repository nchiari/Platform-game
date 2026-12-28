const { chromium, webkit } = require("playwright");
module.exports = function launchBrowser() {
  switch (process.env.BROWSER || "chromium") {
    case "webkit":
      return webkit.launch({ executablePath: webkit.executablePath() });
    case "chromium":
      return chromium.launch({
        executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
      });
    default:
      throw new Error("BROWSER debe ser webkit o chromium");
  }
};
