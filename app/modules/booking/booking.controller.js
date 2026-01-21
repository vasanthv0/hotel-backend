const BookingModel = require("./booking.model");
const pool = require("../../config/db");

exports.addBooking = async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      address,
      adults,
      advance,
      bookingStatus,
      branch_id,
      checkIn,
      checkOut,
      children,
      earlyCheckIn,
      email,
      extraBed,
      extraBedCharge,
      gstNumber,
      gstRequired,
      hotel_id,
      idProof,
      idnumber,
      lateCheckOut,
      mobile,
      name,
      nights,
      paymentMode,
      paymentStatus,
      pricePerNight,
      purpose,
      roomNo,
      roomType,
      specialRequest,
      totalAmount,
      roomId,
    } = req.body;

    const bookingData = {
      address,
      adults,
      advance,
      bookingStatus,
      branch_id,
      checkIn,
      checkOut,
      children,
      earlyCheckIn,
      email,
      extraBed,
      extraBedCharge,
      gstNumber,
      gstRequired,
      hotel_id,
      idProof,
      idnumber,
      lateCheckOut,
      mobile,
      name,
      nights,
      paymentMode,
      paymentStatus,
      pricePerNight,
      purpose,
      roomNo,
      roomType,
      specialRequest,
      totalAmount,
      roomId,
    };

    /** ✅ Required field validation */
    const requiredFields = [
      "name",
      "mobile",
      "checkIn",
      "checkOut",
      "roomType",
      "roomId",
    ];
    for (const field of requiredFields) {
      if (!bookingData[field]) {
        return res.status(400).json({ error: `${field} is required` });
      }
    }

    await client.query("BEGIN");

    /** ✅ Add booking */
    const booking = await BookingModel.addBooking(bookingData, client);

    /** ✅ Update room status */
    await client.query(
      `UPDATE room_det SET roomstatus = $1 WHERE room_id = $2`,
      ["Booked", roomId]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Booking added successfully",
      data: booking,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error adding booking:", err);

    return res.status(500).json({
      success: false,
      error: "Failed to add booking",
      details: err.message,
    });
  } finally {
    client.release();
  }
};

exports.getAllBookingbyid = async (req, res) => {
  try {
    const { hotelId, branchId } = req.params;

    const limit = parseInt(req.query.limit) || 5;
    const offset = parseInt(req.query.offset) || 0;

    if (!hotelId || !branchId) {
      return res.status(400).json({
        success: false,
        error: "Hotel ID and Branch ID are required",
      });
    }

    const bookings = await BookingModel.getAllBookingbyid(
      hotelId,
      branchId,
      limit,
      offset
    );

    return res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (err) {
    console.error("Error fetching bookings:", err);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch bookings",
    });
  }
};


exports.getBookingById = async (req, res) => {
  try {
    const { booking: bookingId } = req.params;
    console.log(bookingId);
    // Input validation
    if (!bookingId || typeof bookingId !== "string") {
      return res.status(400).json({
        success: false,
        error: "Valid booking ID is required",
      });
    }

    // Fetch booking data
    const bookingData = await BookingModel.getBookingById(bookingId);

    // Check if booking exists
    if (!bookingData) {
      return res.status(404).json({
        success: false,
        message: "No booking found with the provided ID",
      });
    }

    // Return success response
    return res.status(200).json({
      success: true,
      data: bookingData,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error(`Error fetching booking ${req.params.booking}:`, err);
    return res.status(500).json({
      success: false,
      error: "An error occurred while fetching the booking",
      details: err.message,
      timestamp: new Date().toISOString(),
    });
  }
};

exports.updateBooking = async (req, res) => {
  const bookingId = req.params.booking;
  const client = await pool.connect();

  try {
    if (!bookingId) {
      return res.status(400).json({ error: "Booking ID is required" });
    }

    const payload = req.body;
    console.log(payload);

    await client.query("BEGIN");

    const updatedBooking = await BookingModel.updateBooking(
      bookingId,
      payload,
      client
    );

    if (!updatedBooking) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Booking not found" });
    }

    /** Room status sync */
    let roomStatus = null;

    if (payload.booking_status === "Checked-In") roomStatus = "Occupied";
    if (payload.booking_status === "Confirmed") roomStatus = "Booked";
    if (
      payload.booking_status === "Checked-Out" ||
      payload.booking_status === "Cancelled"
    ) {
      roomStatus = "Available";
    }
    

    if (roomStatus && payload.room_id) {
      await client.query(
        `UPDATE room_det SET roomstatus = $1 WHERE room_id = $2`,
        [roomStatus, payload.room_id]
      );
      console.log("Room status updated");
    }

    await client.query("COMMIT");

    res.json({
      success: true,
      message: "Booking updated successfully",
      data: updatedBooking,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Update booking failed:", err);

    res.status(500).json({
      success: false,
      error: "Failed to update booking",
      details: err.message,
    });
  } finally {
    client.release();
  }
};


exports.deleteBooking = async (req, res) => {
  const { id } = req.params;
  try {
    const deleted = await BookingModel.deleteBooking(id);
    if (!deleted) return res.status(404).json({ message: "Booking not found" });
    res.json({ message: "Booking deleted successfully", data: deleted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.checkoutBooking = async (req, res) => {
  const bookingId = req.params.id;

  try {
    const result = await BookingModel.getBookingforcheckById(bookingId);
    const rows = result.rows;

    if (!rows.length) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const data = rows[0];

    const checkin = new Date(data.check_in);
    const checkout = new Date();

    const diffMs = checkout - checkin;
    const days = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

    const roomTotal = days * data.price;
    const tax = +(roomTotal * 0.12).toFixed(2);
    const grandTotal = +(roomTotal + tax).toFixed(2);

    await BookingModel.updateCheckout(bookingId);
    await BookingModel.updateRoomStatus(data.room_id);

    res.json({
      bookingId: data.booking_id,
      customerName: data.name,
      roomNo: data.room_no,
      checkin,
      checkout,
      days,
      roomTotal,
      tax,
      grandTotal
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Checkout failed" });
  }
};


//for admin
exports.getAllBooking = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const offset = parseInt(req.query.offset) || 0;

    const bookings = await BookingModel.getAllBooking(limit, offset);

    return res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (err) {
    console.error("Error fetching bookings:", err);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch bookings",
    });
  }
};

// for report
exports.getAllBookingreport = async (req, res) => {
  try {
    const { hotelId, branchId } = req.params;

    

    if (!hotelId || !branchId) {
      return res.status(400).json({
        success: false,
        error: "Hotel ID and Branch ID are required",
      });
    }

    const bookings = await BookingModel.getAllBookingreport(
      hotelId,
      branchId,
      
    );

    return res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (err) {
    console.error("Error fetching bookings:", err);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch bookings",
    });
  }
};


//report for admin
exports.getBookingreportforadmin = async (req, res) => {
  try {

    const bookings = await BookingModel.getBookingreportforadmin();

    return res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (err) {
    console.error("Error fetching bookings:", err);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch bookings",
    });
  }
};