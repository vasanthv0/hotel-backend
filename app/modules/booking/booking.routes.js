const { application } = require("express");
const BookingController = require('./booking.controller');

module.exports = (app) => {
  app.post('/addroomBooking', BookingController.addBooking);
  app.get('/getbookingbyid/:hotelId/:branchId', BookingController.getAllBookingbyid);
  app.get('/getbookingbyidd/:booking', BookingController.getBookingById);
  app.put('/bookingupdate/:booking', BookingController.updateBooking);
  app.delete('/bookingdelete/:id', BookingController.deleteBooking);

  app.post('/checkout/:id', BookingController.checkoutBooking);

   app.get('/getallbooking', BookingController.getAllBooking);//for admin

   app.get('/getbookingreport/:hotelId/:branchId', BookingController.getAllBookingreport);//for report
   app.get('/getbookingreportforadmin', BookingController.getBookingreportforadmin);//for report admin
};