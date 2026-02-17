const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  socket.on("join-room", ({ roomId, userName }) => {
    socket.join(roomId);

    const clients = io.sockets.adapter.rooms.get(roomId);

    if (clients.size === 1) {
      // First user
      socket.emit("waiting");
    } else {
      // Second user joined
      socket.to(roomId).emit("ready", { userName });
    }
  });

  socket.on("offer", ({ roomId, offer, userName }) => {
    socket.to(roomId).emit("offer", { offer, userName });
  });

  socket.on("answer", ({ roomId, answer, userName }) => {
    socket.to(roomId).emit("answer", { answer, userName });
  });

  socket.on("ice-candidate", ({ roomId, candidate }) => {
    socket.to(roomId).emit("ice-candidate", candidate);
  });

  socket.on("disconnect", () => {
    console.log("Disconnected:", socket.id);
  });
});

server.listen(5000, () => console.log("Server running on 5000"));
