const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

let waiting = null;

io.on("connection", (socket) => {

  console.log("User:", socket.id);

  socket.on("find", () => {

    if (waiting) {

      const room = "room_" + Date.now();

      socket.join(room);
      waiting.join(room);

      socket.emit("match", { room, initiator: true });
      waiting.emit("match", { room, initiator: false });

      waiting = null;

    } else {
      waiting = socket;
    }

  });

  socket.on("offer", d => socket.to(d.room).emit("offer", d));
  socket.on("answer", d => socket.to(d.room).emit("answer", d));
  socket.on("ice", d => socket.to(d.room).emit("ice", d));

  socket.on("chat", d => socket.to(d.room).emit("chat", d.text));

  socket.on("disconnect", () => {
    if (waiting && waiting.id === socket.id) {
      waiting = null;
    }
  });

});

const PORT = process.env.PORT || 3000;

http.listen(PORT, () => {
  console.log("Server running on", PORT);
});