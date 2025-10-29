const express = require('express');
const router = express.Router();
const { Response } = require('../utils/responseHandler');
const { Authentication, Authorization } = require('../utils/authHandler');
const Category = require('../schemas/category');

// 🟢 View: USER, MOD, ADMIN
router.get('/', Authentication, Authorization('USER', 'MOD', 'ADMIN'), async (req, res) => {
  try {
    const categories = await Category.find({ isDeleted: false });
    Response(res, 200, true, categories);
  } catch (error) {
    Response(res, 500, false, error.message);
  }
});

// 🟢 Create: MOD, ADMIN
router.post('/', Authentication, Authorization('MOD', 'ADMIN'), async (req, res) => {
  try {
    const newCategory = new Category(req.body);
    await newCategory.save();
    Response(res, 201, true, newCategory);
  } catch (error) {
    Response(res, 400, false, error.message);
  }
});

// 🟢 Update: MOD, ADMIN
router.put('/:id', Authentication, Authorization('MOD', 'ADMIN'), async (req, res) => {
  try {
    const updated = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return Response(res, 404, false, 'Category not found');
    Response(res, 200, true, updated);
  } catch (error) {
    Response(res, 400, false, error.message);
  }
});

// 🔴 Delete: ADMIN
router.delete('/:id', Authentication, Authorization('ADMIN'), async (req, res) => {
  try {
    await Category.findByIdAndUpdate(req.params.id, { isDeleted: true });
    Response(res, 200, true, 'Deleted successfully');
  } catch (error) {
    Response(res, 500, false, error.message);
  }
});

module.exports = router;