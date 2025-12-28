module.exports = function gameSocket(io, socket) {
  socket.onAny((event, payload) => {
    // Start Timer
    if (event.startsWith("desk:") && event.endsWith(":startTimer")) {
      const deskId = event.split(":")[1];
      io.emit(`desk:${deskId}:updateTimer`, payload);
    }

    // Status Change
    if (event.startsWith("desk:") && event.endsWith(":status")) {
      const deskId = event.split(":")[1];
      io.emit(`desk:${deskId}:updateStatus`, payload);
    }

    // Result Update
    if (event.startsWith("desk:") && event.endsWith(":result")) {
      const deskId = event.split(":")[1];
      io.emit(`desk:${deskId}:updateResult`, payload);
    }

    if (event.startsWith("desk:") && event.endsWith(":dealCard")) {
      const deskId = event.split(":")[1];
      io.emit(`desk:${deskId}:dealCard`, payload);
    }

    if (event.startsWith("desk:") && event.endsWith(":firstCard")) {
      const deskId = event.split(":")[1];
      io.emit(`desk:${deskId}:firstCard`, payload);
    }
  });
};
