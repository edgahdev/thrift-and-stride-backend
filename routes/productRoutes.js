const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const verifyToken = require('../middleware/verifyToken');

// ➕ Add Product (Admin only)
router.post('/add', verifyToken, async (req, res) => {
  try {
    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({ message: '⚠️ Admin access required' });
    }

    const newProduct = new Product(req.body);
    const savedProduct = await newProduct.save();

    res.status(201).json({ message: '✅ Product added successfully', product: savedProduct });
  } catch (error) {
    console.error('Error adding product:', error);
    res.status(500).json({ message: '💥 Server error while adding product', error: error.message });
  }
});

// 📦 Get All Products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: '💥 Server error while fetching products' });
  }
});

// 🗑 Delete Product (Admin only)
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({ message: '⚠️ Admin access required' });
    }

    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    if (!deletedProduct) {
      return res.status(404).json({ message: '❌ Product not found' });
    }

    res.json({ message: '🗑 Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: '💥 Server error while deleting product' });
  }
});

// ✏️ Update Product (Admin only)
router.put('/:id', verifyToken, async (req, res) => {
  try {
    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({ message: '⚠️ Admin access required' });
    }

    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedProduct) {
      return res.status(404).json({ message: '❌ Product not found' });
    }

    res.json({ message: '✏️ Product updated successfully', product: updatedProduct });
  } catch (error) {
    res.status(500).json({ message: '💥 Server error while updating product', error: error.message });
  }
});

module.exports = router;
