const gameSocket = require("./game.socket.js");
const registerScannerEvents  =  require("./scanner.socket.js");

module.exports = function mainSocket(io) {
  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.id}`.bgCyan.white);

    gameSocket(io, socket);

    registerScannerEvents(io, socket);
  });
};
