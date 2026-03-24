import crypto from "crypto";
import fs from "fs";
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

async function run() {
  const method = "GET";
  // Attempting to fetch pricing categories
  const path = "/pricing-category.json";
  
  const headers = buildBokunHeaders(method, path);
  const url = `${BOKUN_BASE_URL}${path}`;

  try {
    const res = await fetch(url, { method, headers });
    const text = await res.text();
    console.log("Status:", res.status);
    try {
      console.log(JSON.stringify(JSON.parse(text), null, 2));
    } catch {
      console.log(text);
    }
  } catch (err) {
    console.error(err);
  }
}

run();
