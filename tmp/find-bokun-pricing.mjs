import crypto from "crypto";
import dotenv from "dotenv";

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

async function tryEndpoint(path) {
  const headers = buildBokunHeaders("GET", path);
  try {
    const res = await fetch(`${BOKUN_BASE_URL}${path}`, { method: "GET", headers });
    const text = await res.text();
    console.log(`\nEndpoint: ${path}`);
    console.log("Status:", res.status);
    if (res.status === 200) {
      console.log("Success! Preview:", text.slice(0, 500));
    }
  } catch (err) {
    console.log(`Error on ${path}:`, err.message);
  }
}

async function run() {
  const endpoints = [
    "/pricing-category.json",
    "/pricingCategory.json",
    "/pricing-category.json/active",
    "/pricingCategory.json/list",
    "/restapi/v2.0/pricing-category",
    "/restapi/v2.0/pricingCategory",
    "/restapi/v2.0/pricing-categories",
    "/pricing-categories.json"
  ];
  for (const ep of endpoints) {
    await tryEndpoint(ep);
  }
}

run();
