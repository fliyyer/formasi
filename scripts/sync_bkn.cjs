const fs = require("fs");
const path = require("path");
const https = require("https");
const zlib = require("zlib");

const OUTPUT_PATH = path.join(__dirname, "../public/data/spf.json.gz");
const EVENT_URL = "https://api-rekrutmen.bkn.go.id/portal/api/event";
const SPF_BASE_URL = "https://api-rekrutmen.bkn.go.id/portal/api/spf";
const FALLBACK_EVENT_ID = "01a1f6d0-b9de-7098-8ffc-ea929f5ad285"; // Seleksi CASN Nasional 2026

const MAX_RETRIES = 4;
const BASE_DELAY_MS = 3000;
const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504]);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fetchOnce(url, timeoutMs = 60000) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        headers: {
          Accept: "application/json",
          Origin: "https://sscasn.bkn.go.id",
          Referer: "https://sscasn.bkn.go.id/",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        },
      },
      (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          const err = new Error(`BKN upstream HTTP status: ${res.statusCode}`);
          err.statusCode = res.statusCode;
          return reject(err);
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
    req.setTimeout(timeoutMs, () => {
      req.destroy();
      reject(new Error(`Request timeout after ${timeoutMs / 1000} seconds`));
    });
  });
}

async function fetchWithRetry(url, timeoutMs = 60000) {
  let lastError;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await fetchOnce(url, timeoutMs);
    } catch (err) {
      lastError = err;
      const isRetryable =
        !err.statusCode || RETRYABLE_STATUS_CODES.has(err.statusCode);
      if (!isRetryable || attempt === MAX_RETRIES) {
        break;
      }
      const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1);
      console.warn(
        `[sync] Attempt ${attempt}/${MAX_RETRIES} failed (${err.message}). Retrying in ${delay / 1000}s...`
      );
      await sleep(delay);
    }
  }

  throw lastError;
}

async function resolveNasionalEventId() {
  try {
    console.log(`[sync] Resolving active event from ${EVENT_URL}...`);
    const eventRes = await fetchWithRetry(EVENT_URL, 15000);
    if (eventRes && Array.isArray(eventRes.data)) {
      const nasional = eventRes.data.find(
        (e) =>
          typeof e.nama_event === "string" &&
          e.nama_event.toLowerCase().includes("nasional")
      );
      if (nasional && nasional.event_id) {
        console.log(
          `[sync] Found event: ${nasional.nama_event} (${nasional.event_id})`
        );
        return nasional.event_id;
      }
    }
  } catch (err) {
    console.warn(
      `[sync] Could not resolve event list (${err.message}), using fallback event_id: ${FALLBACK_EVENT_ID}`
    );
  }
  return FALLBACK_EVENT_ID;
}

async function fetchBknData() {
  const eventId = await resolveNasionalEventId();
  const targetUrl = `${SPF_BASE_URL}/${eventId}`;
  console.log(`[sync] Fetching live data from ${targetUrl}...`);
  return fetchWithRetry(targetUrl, 60000);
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

    const compressed = zlib.gzipSync(Buffer.from(JSON.stringify(response), "utf8"), {
      level: 9,
    });
    fs.writeFileSync(OUTPUT_PATH, compressed);
    console.log(
      `[sync] Successfully written ${(compressed.length / 1024 / 1024).toFixed(2)} MB to ${OUTPUT_PATH}`
    );
  } catch (err) {
    console.error(`[sync ERROR] ${err.message}`);
    process.exit(1);
  }
}

main();
