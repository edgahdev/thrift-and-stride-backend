// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');

// Load environment variables
dotenv.config();

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log('✅ MongoDB connected successfully');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error);
  });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Health check
app.get('/', (req, res) => {
  res.send('API is running...');
});

/**
 * ------------------------
 * PESAPAL PAYMENT ROUTES
 * ------------------------
 */
const PESAPAL_CONSUMER_KEY = process.env.PESAPAL_CONSUMER_KEY;
const PESAPAL_CONSUMER_SECRET = process.env.PESAPAL_CONSUMER_SECRET;
const PESAPAL_BASE_URL = 'https://pay.pesapal.com/v3';

// Get OAuth Token
app.get('/api/pesapal/token', async (req, res) => {
  try {
    const response = await axios.post(`${PESAPAL_BASE_URL}/api/Auth/RequestToken`, {
      consumer_key: PESAPAL_CONSUMER_KEY,
      consumer_secret: PESAPAL_CONSUMER_SECRET,
    });

    res.json(response.data);
  } catch (error) {
    console.error('❌ Error getting token:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to get Pesapal token' });
  }
});

// Initiate Payment
app.post('/api/pesapal/pay', async (req, res) => {
  try {
    const { amount, description, email, phone_number, first_name, last_name } = req.body;

    // Step 1: Get token
    const tokenResponse = await axios.post(`${PESAPAL_BASE_URL}/api/Auth/RequestToken`, {
      consumer_key: PESAPAL_CONSUMER_KEY,
      consumer_secret: PESAPAL_CONSUMER_SECRET,
    });
    const token = tokenResponse.data.token;

    // Step 2: Submit order request
    const orderResponse = await axios.post(
      `${PESAPAL_BASE_URL}/api/Transactions/SubmitOrderRequest`,
      {
        id: `${Date.now()}`,
        currency: 'KES',
        amount,
        description,
        callback_url: 'http://localhost:3000/payment-success',
        cancellation_url: 'http://localhost:3000/payment-cancelled',
        notification_id: 'YOUR_PESAPAL_NOTIFICATION_ID',
        branch: 'Online Store',
        billing_address: {
          email_address: email,
          phone_number,
          country_code: 'KE',
          first_name,
          last_name,
        },
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    res.json(orderResponse.data);
  } catch (error) {
    console.error('❌ Payment initiation error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Payment initiation failed' });
  }
});
