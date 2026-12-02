const express = require("express");
const { loadEnvFile } = require("node:process");
const authRoutes = require("./routes/auth");

const app = express();
app.disable("x-powered-by");
app.use("/api", authRoutes);

if (require.main === module) {
  try {
    loadEnvFile();
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const port = Number(process.env.PORT || 8000);
  app.listen(port, process.env.HOST || "127.0.0.1", () => {
    console.log(`Server listening on port ${port}`);
  });
}

module.exports = app;
