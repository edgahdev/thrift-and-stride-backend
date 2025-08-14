const express = require("express");
const axios = require("axios");
const router = express.Router();

const PESAPAL_CONSUMER_KEY = process.env.PESAPAL_CONSUMER_KEY;
const PESAPAL_CONSUMER_SECRET = process.env.PESAPAL_CONSUMER_SECRET;
const PESAPAL_BASE_URL = "https://pay.pesapal.com/v3";

// Function to get OAuth token
async function getPesapalToken() {
  const tokenResponse = await axios.post(`${PESAPAL_BASE_URL}/api/Auth/RequestToken`, {
    consumer_key: PESAPAL_CONSUMER_KEY,
    consumer_secret: PESAPAL_CONSUMER_SECRET,
  });
  return tokenResponse.data.token;
}

/**
 * TRACK ORDER STATUS
 * Example usage: GET /api/orders/track/:orderId
 */
router.get("/track/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;

    // Step 1: Get Pesapal token
    const token = await getPesapalToken();

    // Step 2: Track order status
    const trackResponse = await axios.get(
      `${PESAPAL_BASE_URL}/api/Transactions/GetTransactionStatus?orderTrackingId=${orderId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    res.json(trackResponse.data);
  } catch (error) {
    console.error("❌ Error tracking order:", error.response?.data || error.message);
    res.status(500).json({ error: "Failed to track order" });
  }
});

module.exports = router;
