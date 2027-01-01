const userModel = require('../models/userModel');

function getProfile(req, res) {
  return res.status(200).json({
    success: true,
    data: {
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        created_at: req.user.created_at,
      },
    },
  });
}

async function getStaffList(req, res, next) {
  try {
    const staff = await userModel.findAllStaff();
    return res.status(200).json({
      success: true,
      data: { staff },
    });
  } catch (err) {
    return next(err);
  }
}

async function getUsersList(req, res, next) {
  try {
    const users = await userModel.findAllUsers();
    return res.status(200).json({
      success: true,
      data: { users },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getProfile,
  getStaffList,
  getUsersList,
};
