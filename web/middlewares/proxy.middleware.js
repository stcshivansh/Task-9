import crypto, { sign } from "crypto";
import express from 'express'
export default function verifyWebhook(req, res, next) {
  console.log("Verify webhook invoked");
  let hmac;
  let data;
  try {
    hmac = req.headers["x-shopify-hmac-sha256"];
    data = JSON.stringify(req.body);
  } catch (e) {
    console.log(
      `Webhook request failed from: ${req.get("X-Shopify-Shop-Domain")}`
    );
  }
  if (!hmac) {
    console.log("hmac undefined");
  } else if (!data || typeof data !== "object") {
    console.log("data undefined");
  }
  const sharedSecret = process.env.SHOPIFY_API_SECRET;
  console.log("secret is ",sharedSecret)
  const calculatedSignature = crypto
    .createHmac("sha256", sharedSecret)
    .update(data)
    .digest('base64');

  const signatureOk = crypto.timingSafeEqual(Buffer.from(calculatedSignature), Buffer.from(hmac))
  if (!signatureOk) {
    console.log("Webhook Not Verified");
    console.log("Your signature",calculatedSignature)
    console.log("expected signature",hmac)
    return res.status(401).send({ error: "unauthorized" });
  } else {
    console.log("Webhook Verified");
    return next();
  }

}