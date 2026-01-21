const { app } = require("express");
const roomController = require("./room-type.controller");

module.exports = (app) => {

  app.get('/roomtypebyhid/:hotelId/:branchId', roomController.getRoomTypesByHotelBranch);
  app.post("/addroomtype", roomController.createRoomType);
  app.get("/roomtype", roomController.getAllRoomtype);
  app.delete("/deleteroom/:id", roomController.deleteRooms);
  app.get('/roomtype/:roomId',roomController.getRoomTypeByID);
  app.put('/roomupdate/:roomId', roomController.updateRoom);



};