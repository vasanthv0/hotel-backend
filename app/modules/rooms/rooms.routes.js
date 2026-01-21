const { app } = require("express");
const roomsController = require("./rooms.controller");

module.exports = (app) => {

  app.get('/roomtype/:hotelId/:branchId', roomsController.getRoomTypesByHotelBranch);
   app.get('/getallrooms/:hid/:bid', roomsController.getRoomsByHotelBranch);
  app.get("/getallrooms", roomsController.getAllRooms);
  app.get("/getrooms/:roomId", roomsController.getRoomById);
  app.post("/rooms", roomsController.createRooms);
  app.put("/roomsupdate/:roomId", roomsController.updateRooms);
  app.delete("/roomsdelete/:id", roomsController.deleteRooms);
  
};
