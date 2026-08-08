const db = require("../config/db");

const getUsers = (callback) => {
  db.query(
    "SELECT * FROM users",
    callback
  );
};

const createUser = (user, callback) => {
  db.query(
    "INSERT INTO users SET ?",
    user,
    callback
  );
};

module.exports = {
  getUsers,
  createUser
};