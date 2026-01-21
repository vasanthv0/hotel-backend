const validateToken = require("../../middleware/jwt.js");
const rbac = require("../../middleware/rbac.middleware.js");
const controller = require("./auth.controller.js");

module.exports = (app) => {
  app.post("/login", controller.login);
  // app.post("/refresh-token", controller.refreshToken);
  // app.post("/logout", controller.logout);
  // app.get(
  //   "/hotel/:hotelId/bookings",
  //   validateToken,
  //   (req, res, next) =>
  //     rbac("manager", parseInt(req.params.hotelId))(req, res, next),
  //   controller.getBookings
  // );
  // app.get(
  //   "/admin/users",
  //   validateToken,
  //   (req, res, next) => rbac("admin")(req, res, next),
  //   controller.getAllUsers
  // );
};
