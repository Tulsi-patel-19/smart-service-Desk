const categoryModel = require('../models/categoryModel');

async function getCategories(req, res, next) {
  try {
    const categories = await categoryModel.findAll();
    return res.status(200).json({
      success: true,
      data: { categories },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getCategories,
};
