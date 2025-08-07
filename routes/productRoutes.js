// routes/productRoutes.js
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const verifyToken = require('../middleware/verifyToken');

// ➕ Add a product (Admin only)
router.post('/add', verifyToken, async (req, res) => {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ message: '⚠️ You must be logged in as admin.' });
  }

  try {
    const { title, imageUrl, price, category, description, size } = req.body;

    const newProduct = new Product({
      title,
      imageUrl,
      price,
      category,
      description,
      size,
    });

    await newProduct.save();
    res.status(201).json({ message: '✅ Product added successfully', product: newProduct });
  } catch (err) {
    console.error('❌ Error adding product:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// 📥 Get all products (public)
router.get('/', async (req, res) => {
  try {
    const products = await Product.find();
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch products', error: err.message });
  }
});

// ❌ Delete product by ID (Admin only)
router.delete('/:id', verifyToken, async (req, res) => {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ message: '⚠️ You must be logged in as admin to delete products.' });
  }

  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: '🗑️ Product deleted successfully.' });
  } catch (err) {
    console.error('❌ Error deleting product:', err.message);
    res.status(500).json({ message: 'Error deleting product', error: err.message });
  }
});

module.exports = router;
