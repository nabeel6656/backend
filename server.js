// server.js
import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();
app.use(cors({ origin: "*" }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

const hosts = new Set();
const cameras = new Map();

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("registerHost", () => {
    hosts.add(socket.id);
    console.log("✅ Host registered:", socket.id);
  });

  socket.on("registerCamera", () => {
    cameras.set(socket.id, socket.id);
    console.log("🎥 Camera registered:", socket.id);

    for (const hostId of hosts) {
      io.to(hostId).emit("cameraJoined", socket.id);
    }
  });

  socket.on("offer", ({ offer }) => {
    for (const hostId of hosts) {
      io.to(hostId).emit("offer", { offer, from: socket.id });
    }
  });

  socket.on("answer", ({ to, answer }) => {
    io.to(to).emit("answer", { answer });
  });

  socket.on("iceCandidate", ({ to, candidate }) => {
    io.to(to).emit("iceCandidate", { candidate });
  });

  socket.on("disconnect", () => {
    hosts.delete(socket.id);
    cameras.delete(socket.id);
    console.log("❌ Client disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
