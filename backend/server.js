const express = require("express");
const ErrorHandler = require("./middleware/error");
const connectDatabase = require("./db/Database");
const app = express();

const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const socketIO = require("../socket/node_modules/socket.io");

// config: always load from backend/config/.env (same as seed) regardless of cwd
if (process.env.NODE_ENV !== "PRODUCTION") {
  require("dotenv").config({
    path: path.join(__dirname, "config", ".env"),
  });
}
// connect db
connectDatabase();

// create server
const server = app.listen(process.env.PORT || 8000, () => {
  console.log(`Server is running on http://localhost:${process.env.PORT || 8000}`);
});

// attach socket.io to the same HTTP server for single-port Cloudflare Tunnel demo
const io = socketIO(server, {
  cors: {
    origin: true,
    credentials: true,
  },
});
let socketUsers = [];
const socketMessages = {};
const addSocketUser = (userId, socketId) => {
  !socketUsers.some((u) => u.userId === userId) && socketUsers.push({ userId, socketId });
};
const removeSocketUser = (socketId) => {
  socketUsers = socketUsers.filter((u) => u.socketId !== socketId);
};
const getSocketUser = (receiverId) => socketUsers.find((u) => u.userId === receiverId);

io.on("connection", (socket) => {
  socket.on("addUser", (userId) => {
    addSocketUser(userId, socket.id);
    io.emit("getUsers", socketUsers);
  });
  socket.on("sendMessage", ({ senderId, receiverId, text, images }) => {
    const message = { senderId, receiverId, text, images, seen: false };
    const user = getSocketUser(receiverId);
    if (!socketMessages[receiverId]) socketMessages[receiverId] = [message];
    else socketMessages[receiverId].push(message);
    if (user?.socketId) io.to(user.socketId).emit("getMessage", message);
  });
  socket.on("messageSeen", ({ senderId, receiverId, messageId }) => {
    const user = getSocketUser(senderId);
    if (socketMessages[senderId]) {
      const msg = socketMessages[senderId].find(
        (m) => m.receiverId === receiverId && m.id === messageId
      );
      if (msg) {
        msg.seen = true;
        if (user?.socketId) {
          io.to(user.socketId).emit("messageSeen", { senderId, receiverId, messageId });
        }
      }
    }
  });
  socket.on("updateLastMessage", ({ lastMessage, lastMessagesId }) => {
    io.emit("getLastMessage", { lastMessage, lastMessagesId });
  });
  socket.on("disconnect", () => {
    removeSocketUser(socket.id);
    io.emit("getUsers", socketUsers);
  });
});

app.set("trust proxy", 1);

// middlewares
app.use(express.json());
app.use(cookieParser());

// Live terminal access log (proves real-time requests hitting local server)
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "-";
    const ts = new Date().toLocaleTimeString("zh-CN", { hour12: false });
    console.log(`[${ts}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms) from ${ip}`);
  });
  next();
});
// Enable CORS for local dev and Cloudflare Tunnel origins
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use("/", express.static(path.join(__dirname, "uploads")));

app.get("/test", (req, res) => {
  res.send("Hello World!");
});

app.get("/api/v2/info", (req, res) => {
  res.json({
    project: "Multi-Vendor E-Commerce Platform",
    author: "Fan Jiarun (范嘉润)",
    runtime: `Node.js ${process.version}`,
    uptimeSeconds: Math.floor(process.uptime()),
    serverTime: new Date().toISOString(),
  });
});

app.use(bodyParser.urlencoded({ extended: true, limit: "50mb" }));

// routes
const user = require("./controller/user");
const shop = require("./controller/shop");
const product = require("./controller/product");
const event = require("./controller/event");
const coupon = require("./controller/coupounCode");
const payment = require("./controller/payment");
const order = require("./controller/order");
const message = require("./controller/message");
const conversation = require("./controller/conversation");
const withdraw = require("./controller/withdraw");
app.use("/api/v2/withdraw", withdraw);

// end points
app.use("/api/v2/user", user);
app.use("/api/v2/conversation", conversation);
app.use("/api/v2/message", message);
app.use("/api/v2/order", order);
app.use("/api/v2/shop", shop);
app.use("/api/v2/product", product);
app.use("/api/v2/event", event);
app.use("/api/v2/coupon", coupon);
app.use("/api/v2/payment", payment);

// Serve built React frontend on the same port when frontend/build exists
const frontendBuildDir = path.join(__dirname, "..", "frontend", "build");
if (fs.existsSync(path.join(frontendBuildDir, "index.html"))) {
  app.use(express.static(frontendBuildDir));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/") || req.path.startsWith("/socket.io")) {
      return next();
    }
    return res.sendFile(path.join(frontendBuildDir, "index.html"));
  });
}

// it'for errhendel
app.use(ErrorHandler);

// Handling Uncaught Exceptions
process.on("uncaughtException", (err) => {
  console.log(`Error: ${err.message}`);
  console.log(`shutting down the server for handling UNCAUGHT EXCEPTION! 💥`);
});

// unhandled promise rejection
process.on("unhandledRejection", (err) => {
  console.log(`Shutting down the server for ${err.message}`);
  console.log(`shutting down the server for unhandle promise rejection`);

  server.close(() => {
    process.exit(1);
  });
});
