const userModel = require("../models/userModel");

exports.getUsers = (req, res) => {
  userModel.getUsers((err, result) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to get users",
      });
    }

    return res.status(200).json({
      success: true,
      users: result,
    });
  });
};

exports.createUser = (req, res) => {
  const user = req.body;

  userModel.createUser(user, (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.status(201).json({
      message: "User created successfully",
      id: result.insertId
    });
  });
};