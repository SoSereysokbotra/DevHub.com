const express = require("express");
const path = require("path");
const { createProxyMiddleware } = require("http-proxy-middleware");
const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Replace your current static file configuration with:
app.use(express.static(path.join(__dirname, "html")));
app.use(express.static(path.join(__dirname, "client")));
app.use("/css", express.static(path.join(__dirname, "css")));
app.use("/js", express.static(path.join(__dirname, "js")));

// API Proxy
app.use(
  "/api",
  createProxyMiddleware({
    target: "http://localhost:5000",
    changeOrigin: true,
    secure: false,
    onProxyReq: (proxyReq, req, res) => {
      proxyReq.setHeader("X-Forwarded-For", req.ip);
    },
  })
);

app.get("/components/auth/Login.html", (req, res) => {
  res.sendFile(
    path.join(__dirname, "html", "components", "auth", "Login.html")
  );
});

app.get("/components/auth/Signup.html", (req, res) => {
  res.sendFile(
    path.join(__dirname, "html", "components", "auth", "Signup.html")
  );
});

app.get("/dashboard", (req, res) => {
  res.sendFile(path.join(__dirname, "html", "Dashboard.html"));
});

// Catch-all
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "html", "Home.html"));
});

app.listen(PORT, () => {
  console.log(`Frontend server running on http://localhost:${PORT}`);
});
