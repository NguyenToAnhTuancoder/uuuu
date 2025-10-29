const express = require('express');
const router = express.Router();
const { Response } = require('../utils/responseHandler');
const { Authentication, Authorization } = require('../utils/authHandler');
const Product = require('../schemas/product');

// 🟢 View: USER, MOD, ADMIN
router.get('/', Authentication, Authorization('USER', 'MOD', 'ADMIN'), async (req, res) => {
  try {
    const products = await Product.find({ isDeleted: false });
    Response(res, 200, true, products);
  } catch (error) {
    Response(res, 500, false, error.message);
  }
});

// 🟢 Create: MOD, ADMIN
router.post('/', Authentication, Authorization('MOD', 'ADMIN'), async (req, res) => {
  try {
    const newProduct = new Product(req.body);
    await newProduct.save();
    Response(res, 201, true, newProduct);
  } catch (error) {
    Response(res, 400, false, error.message);
  }
});

// 🟢 Update: MOD, ADMIN
router.put('/:id', Authentication, Authorization('MOD', 'ADMIN'), async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return Response(res, 404, false, 'Product not found');
    Response(res, 200, true, updated);
  } catch (error) {
    Response(res, 400, false, error.message);
  }
});

// 🔴 Delete: ADMIN
router.delete('/:id', Authentication, Authorization('ADMIN'), async (req, res) => {
  try {
    await Product.findByIdAndUpdate(req.params.id, { isDeleted: true });
    Response(res, 200, true, 'Deleted successfully');
  } catch (error) {
    Response(res, 500, false, error.message);
  }
});

module.exports = router;