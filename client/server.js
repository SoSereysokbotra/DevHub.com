const express = require("express");
const path = require("path");
const { createProxyMiddleware } = require("http-proxy-middleware");
const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Serve static files from correct directories
app.use(express.static(__dirname)); // Serve from client root
app.use("/css", express.static(path.join(__dirname, "css")));
app.use("/js", express.static(path.join(__dirname, "js")));
app.use(
  "/components",
  express.static(path.join(__dirname, "html", "components"))
);
app.use(
  "/community",
  express.static(path.join(__dirname, "html", "community"))
);
app.use("/services", express.static(path.join(__dirname, "html", "services")));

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

// Auth routes
app.get("/components/auth/Login.html", (req, res) => {
  res.sendFile(
    path.join(__dirname, "html", "components", "auth", "Login.html"),
    (err) => {
      if (err) {
        console.error("Failed to send Login.html:", err);
        res.status(404).send("Login page not found");
      }
    }
  );
});

app.get("/components/auth/Signup.html", (req, res) => {
  res.sendFile(
    path.join(__dirname, "html", "components", "auth", "Signup.html"),
    (err) => {
      if (err) {
        console.error("Failed to send Signup.html:", err);
        res.status(404).send("Signup page not found");
      }
    }
  );
});

app.get("/components/auth/verify-email.html", (req, res) => {
  res.sendFile(
    path.join(__dirname, "html", "components", "auth", "verify-email.html"),
    (err) => {
      if (err) {
        console.error("Failed to send verify-email.html:", err);
        res.status(404).send("Verify email page not found");
      }
    }
  );
});

app.get("/components/auth/ForgotPassword.html", (req, res) => {
  res.sendFile(
    path.join(__dirname, "html", "components", "auth", "ForgotPassword.html"),
    (err) => {
      if (err) {
        console.error("Failed to send ForgotPassword.html:", err);
        res.status(404).send("Forgot password page not found");
      }
    }
  );
});

app.get("/components/auth/ResetPassword.html", (req, res) => {
  res.sendFile(
    path.join(__dirname, "html", "components", "auth", "ResetPassword.html"),
    (err) => {
      if (err) {
        console.error("Failed to send ResetPassword.html:", err);
        res.status(404).send("Reset Password page not found");
      }
    }
  );
});

// Community routes
app.get("/community/CommunityChat.html", (req, res) => {
  res.sendFile(
    path.join(__dirname, "html", "community", "CommunityChat.html"),
    (err) => {
      if (err) {
        console.error("Failed to send CommunityChat.html:", err);
        res.status(404).send("Community Chat page not found");
      }
    }
  );
});

app.get("/community/CreateCommunity.html", (req, res) => {
  res.sendFile(
    path.join(__dirname, "html", "community", "CreateCommunity.html"),
    (err) => {
      if (err) {
        console.error("Failed to send CreateCommunity.html:", err);
        res.status(404).send("Create Community page not found");
      }
    }
  );
});

// Dashboard route - FIXED PATH (now in html/ folder)
app.get("/dashboard", (req, res) => {
  res.sendFile(path.join(__dirname, "html", "Dashboard.html"), (err) => {
    if (err) {
      console.error("Failed to send Dashboard.html:", err);
      res.status(404).send("Dashboard page not found");
    }
  });
});

// Home route - FIXED PATH (now in html/ folder)
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "html", "Home.html"), (err) => {
    if (err) {
      console.error("Failed to send Home.html:", err);
      res.status(404).send("Home page not found");
    }
  });
});

// Catch-all route
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "html", "Home.html"), (err) => {
    if (err) {
      console.error("Failed to send Home.html:", err);
      res.status(404).send("Home page not found");
    }
  });
});

app.listen(PORT, () => {
  console.log(`Frontend server running on http://localhost:${PORT}`);
});
