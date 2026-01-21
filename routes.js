module.exports = (app) => {
  require("./app/modules/rooms/rooms.routes")(app);
  require("./app/modules/room-type/room-type.routes")(app);
  
  require("./app/modules/hotal/hotal.routes")(app);
  require("./app/modules/user/user.routes")(app);
  
  
 
  require("./app/modules/booking/booking.routes")(app);
 
  require("./app/modules/auth/auth.routes")(app);
};
