var express = require('express');
var router = express.Router();
let users = require('../schemas/users');
let roles = require('../schemas/roles');
let { Response } = require('../utils/responseHandler'); // ✅ import

// GET all users
router.get('/', async function (req, res, next) {
  try {
    let allUsers = await users.find({ isDeleted: false }).populate({
      path: 'role',
      select: 'name',
    });
    Response(res, 200, true, allUsers); // ✅ dùng Response
  } catch (error) {
    Response(res, 500, false, error);
  }
});

// GET user by id
router.get('/:id', async function (req, res, next) {
  try {
    let getUser = await users.findById(req.params.id);
    if (!getUser || getUser.isDeleted) {
      return Response(res, 404, false, 'User not found');
    }
    Response(res, 200, true, getUser);
  } catch (error) {
    Response(res, 500, false, error);
  }
});

// POST - create new user
router.post('/', async function (req, res, next) {
  try {
    let roleName = req.body.role ? req.body.role : 'USER';
    let role = await roles.findOne({ name: roleName });
    if (!role) return Response(res, 400, false, 'Role not found');

    let newUser = new users({
      username: req.body.username,
      email: req.body.email,
      password: req.body.password,
      role: role._id,
    });

    await newUser.save();
    Response(res, 201, true, newUser);
  } catch (error) {
    Response(res, 400, false, error);
  }
});

// PUT - update user
router.put('/:id', async function (req, res, next) {
  try {
    let user = await users.findById(req.params.id);
    if (!user || user.isDeleted) return Response(res, 404, false, 'User not found');

    user.email = req.body.email ?? user.email;
    user.fullName = req.body.fullName ?? user.fullName;
    user.password = req.body.password ?? user.password;

    await user.save();
    Response(res, 200, true, user);
  } catch (error) {
    Response(res, 400, false, error);
  }
});

module.exports = router;