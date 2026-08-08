const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/session-token", authController.generateSessionToken);

router.post("/auth/login", authController.login);

router.get(
  "/users",
  authMiddleware,
  userController.getUsers
);

router.post(
  "/users",
  authMiddleware,
  userController.createUser
);

module.exports = router;