module.exports = (app) => {
  require("./app/modules/rooms/rooms.routes")(app);
  require("./app/modules/bar/bar.routes")(app);
  // require("./app/modules/auth/auth.routes")(app);
  require("./app/modules/hotal/hotal.routes")(app);
  require("./app/modules/barinventory/barinventory.routes")(app);
  require("./app/modules/booking/booking.routes")(app);
  require("./app/modules/bill/bill.routes")(app);
};
