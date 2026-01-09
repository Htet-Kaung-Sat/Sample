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

    if (event.startsWith("desk:") && event.endsWith(":deleteLastCard")) {
      const deskId = event.split(":")[1];
      io.emit(`desk:${deskId}:deleteLastCard`, payload);
    }

    if (event.startsWith("desk:") && event.endsWith(":finish-session")) {
      const deskId = event.split(":")[1];
      io.emit(`desk:${deskId}:finish-session`, payload);
    }

    if (
      event.startsWith("desk:") &&
      event.includes(":user:") &&
      event.endsWith(":net-amount")
    ) {
      const parts = event.split(":");
      const deskId = parts[1];
      const userId = parts[3];

      io.emit(`desk:${deskId}:user:${userId}:net-amount`, payload);
    }

    if (event.startsWith("desk:") && event.endsWith(":invalid-game")) {
      const deskId = event.split(":")[1];
      io.emit(`desk:${deskId}:invalid-game`);
    }
  });
};
