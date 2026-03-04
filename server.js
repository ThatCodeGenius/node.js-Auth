require("dotenv").config();
const express = require("express");
const connectToDB = require("./database/db");
const authRoutes = require("./routes/auth-routes");
const homeRoute = require("./routes/home-routes");
const adminRoute = require("./routes/admin-routes");
const uploadImageRoutes = require("./routes/image-routes");

connectToDB();

const app = express();
const PORT = process.env.PORT || 3000;

//Middleware
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/home", homeRoute);
app.use("/api/admin", adminRoute);
app.use("/api/image", uploadImageRoutes);

app.listen(PORT, () => {
  console.log(`Server is now listening on ${PORT}`);
});
