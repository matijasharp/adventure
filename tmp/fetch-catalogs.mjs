import crypto from "crypto";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config({ path: ".env.local" });

const BOKUN_BASE_URL = "https://api.bokun.io";

function buildBokunHeaders(method, path) {
  const apiKey = process.env.BOKUN_API_KEY;
  const secretKey = process.env.BOKUN_SECRET_KEY;
  const date = new Date().toISOString().replace("T", " ").slice(0, 19);
  const signatureData = `${date}${apiKey}${method.toUpperCase()}${path}`;
  const signature = crypto.createHmac("sha1", secretKey).update(signatureData).digest("base64");

  return {
    "Content-Type": "application/json;charset=UTF-8",
    Accept: "application/json",
    "X-Bokun-Date": date,
    "X-Bokun-AccessKey": apiKey,
    "X-Bokun-Signature": signature,
  };
}

async function run() {
  const path = "/restapi/v2.0/price/catalogs?pageNo=0&pageSize=50";
  const headers = buildBokunHeaders("GET", path);
  try {
    const res = await fetch(`${BOKUN_BASE_URL}${path}`, { method: "GET", headers });
    const text = await res.text();
    fs.writeFileSync("tmp/catalogs_out.json", JSON.stringify(JSON.parse(text), null, 2), "utf8");
    console.log("Status:", res.status);
    console.log("Saved to tmp/catalogs_out.json");
  } catch (err) {
    console.log("Error:", err.message);
  }
}

run();
