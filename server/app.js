// app.js
require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const { errorHandler } = require("../server/src/middlewares/errorMiddleware");
const authRoutes = require("../server/src/routes/authRoutes");
const communityRoutes = require("../server/src/routes/communityRoutes");
const connectDB = require("../server/src/config/database/db"); 

const app = express();

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Middleware
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);
app.use(cookieParser());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/communities", communityRoutes);

// Error handling
app.use(errorHandler);

// Connect to Database and start server
connectDB().then(() => {
  app.listen(process.env.PORT || 5000, () => {
    console.log(`Server running on port ${process.env.PORT || 5000}`);
  });
});
