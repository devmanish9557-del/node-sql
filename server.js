require("dotenv").config();

const express = require("express");
const app = express();

app.use(express.json());

const routes = require("./routes/index");

app.use("/api", routes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});