const express = require("express");
const axios = require("axios");
require("dotenv").config();

const router = express.Router();

const CONSUMER_KEY = process.env.PESAPAL_CONSUMER_KEY;
const CONSUMER_SECRET = process.env.PESAPAL_CONSUMER_SECRET;
const CALLBACK_URL = process.env.PESAPAL_CALLBACK_URL;

// Get OAuth token
async function getAccessToken() {
  const response = await axios.post("https://pay.pesapal.com/v3/api/Auth/RequestToken", {
    consumer_key: CONSUMER_KEY,
    consumer_secret: CONSUMER_SECRET
  });
  return response.data.token;
}

// Initiate order
router.post("/initiate-payment", async (req, res) => {
  try {
    const token = await getAccessToken();

    const orderDetails = {
      id: Date.now().toString(),
      currency: "KES",
      amount: req.body.amount,
      description: "Thrift & Stride Purchase",
      callback_url: CALLBACK_URL,
      notification_id: "test-notification-id",
      branch: "Main Branch",
      billing_address: {
        email_address: req.body.email,
        phone_number: req.body.phone,
        first_name: req.body.firstName,
        last_name: req.body.lastName
      }
    };

    const response = await axios.post("https://pay.pesapal.com/v3/api/Transactions/SubmitOrderRequest", orderDetails, {
      headers: { Authorization: `Bearer ${token}` }
    });

    res.json(response.data);
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({ error: "Payment initiation failed" });
  }
});

module.exports = router;
