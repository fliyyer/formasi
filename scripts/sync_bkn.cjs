const fs = require("fs");
const path = require("path");
const https = require("https");

const OUTPUT_PATH = path.join(__dirname, "../public/data/spf.json");
const BKN_URL = "https://api-rekrutmen.bkn.go.id/portal/api/spf";

async function fetchBknData() {
  console.log(`[sync] Fetching live data from ${BKN_URL}...`);

  return new Promise((resolve, reject) => {
    const req = https.get(
      BKN_URL,
      {
        headers: {
          Accept: "application/json",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        },
      },
      (res) => {
        if (res.statusCode !== 200) {
          return reject(new Error(`BKN upstream HTTP status: ${res.statusCode}`));
        }

        let raw = "";
        res.on("data", (chunk) => {
          raw += chunk;
        });

        res.on("end", () => {
          try {
            const parsed = JSON.parse(raw);
            resolve(parsed);
          } catch (e) {
            reject(new Error(`Failed to parse JSON: ${e.message}`));
          }
        });
      }
    );

    req.on("error", (err) => reject(err));
    req.setTimeout(30000, () => {
      req.destroy();
      reject(new Error("Request timeout after 30 seconds"));
    });
  });
}

async function main() {
  try {
    const response = await fetchBknData();

    if (!response || !Array.isArray(response.data)) {
      throw new Error("Invalid payload: response.data is not an array");
    }

    const cpnsItems = response.data.filter((x) => x.jenis_pengadaan === "CPNS");
    const instansiList = [...new Set(cpnsItems.map((x) => x.instansi))].sort();

    console.log(`[sync] Total raw records: ${response.data.length}`);
    console.log(`[sync] Total CPNS records: ${cpnsItems.length}`);
    console.log(`[sync] Total CPNS Instansi: ${instansiList.length}`);
    console.log(`[sync] Instansi list:`, instansiList);

    if (cpnsItems.length === 0) {
      throw new Error("Safety check failed: CPNS items count is 0. Aborting write to prevent data wipe.");
    }

    response.synced_at = new Date().toISOString();
    response.cpns_count = cpnsItems.length;
    response.instansi_count = instansiList.length;

    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(response), "utf8");
    console.log(`[sync] Successfully written to ${OUTPUT_PATH}`);
  } catch (err) {
    console.error(`[sync ERROR] ${err.message}`);
    process.exit(1);
  }
}

main();
