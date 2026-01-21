
const hotalController = require("./hotal.controller");



module.exports = (app) => {
  app.get("/gethotal", hotalController.getAllHotal);
  app.get("/hotaledit/:id", hotalController.getHotalByID);
  app.post("/hotal", hotalController.createHotal);
  app.put('/hotalupdate/:id', hotalController.updateHotal);
  app.delete("/hotaldelete/:id", hotalController.deleteHotal);
};