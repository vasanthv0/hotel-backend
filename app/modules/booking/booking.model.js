const { nanoid } = require("nanoid");
const pool = require("../../config/db");

const bookingModel = {};

bookingModel.addBooking = async (bookingData, client) => {
  const booking_id = nanoid(9);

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
  } = bookingData;

  const query = `
    INSERT INTO booking (
      booking_id,
      name,
      mobile,
      email,
      address,
      idproof,
      idnumber,
      check_in,
      check_out,
      nights,
      adult,
      children,
      purpose,
      room_type,
      room_no,
      price,
      extra_bed,
      extra_bed_charge,
      total_amount,
      advance,
      payment_mode,
      payment_status,
      booking_status,
      hotal_id,
      branch,
      early_check_in,
      gst_number,
      gst_required,
      late_check_out,
      special_request,
      room_id
    )
    VALUES (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,
      $11,$12,$13,$14,$15,$16,$17,$18,$19,$20,
      $21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31
    )
    RETURNING *;
  `;

  const values = [
    booking_id,
    name,
    mobile,
    email,
    address,
    idProof,
    idnumber,
    checkIn,
    checkOut,
    nights,
    adults,
    children,
    purpose,
    roomType,
    roomNo,
    pricePerNight,
    extraBed,
    extraBedCharge,
    totalAmount,
    advance,
    paymentMode,
    paymentStatus,
    bookingStatus,
    hotel_id,
    branch_id,
    earlyCheckIn,
    gstNumber,
    gstRequired,
    lateCheckOut,
    specialRequest,
    roomId,
  ];

  const result = await client.query(query, values);
  return result.rows[0];
};

bookingModel.getAllBookingbyid = async (
  hotelId,
  branchId,
  limit,
  offset
) => {
  try {
    const query = `
      SELECT *
      FROM booking
      WHERE hotal_id = $1
        AND branch = $2
        AND status = 'A'
      ORDER BY id DESC
      LIMIT $3 OFFSET $4
    `;

    const result = await pool.query(query, [
      hotelId,
      branchId,
      limit,
      offset,
    ]);

    return result.rows;
  } catch (error) {
    throw new Error(`Error getting bookings: ${error.message}`);
  }
};


bookingModel.updateBooking = async (
  bookingId,
  {
    address,
    adult,
    advance,
    booking_status,
    branch_id,
    check_in,
    check_out,
    children,
    email,
    extra_bed,
    extra_bed_charge,
    hotel_id,
    idproof,
    idnumber,
    mobile,
    name,
    nights,
    payment_mode,
    payment_status,
    price,
    purpose,
    room_id,
    room_no,
    room_type,
    total_amount,
  },
  client
) => {
  const query = `
    UPDATE booking
    SET
      name = $1,
      mobile = $2,
      email = $3,
      address = $4,
      idnumber = $5,
      check_in = $6,
      check_out = $7,
      nights = $8,
      adult = $9,
      children = $10,
      purpose = $11,
      room_type = $12,
      room_no = $13,
      price = $14,
      extra_bed = $15,
      extra_bed_charge = $16,
      total_amount = $17,
      advance = $18,
      payment_mode = $19,
      payment_status = $20,
      booking_status = $21,
      hotal_id = $22,
      branch = $23,
      room_id = $24,
      updated_at = NOW(),
      idproof = $25
    WHERE booking_id = $26
    RETURNING *;
  `;

  const values = [
    name,
    mobile,
    email,
    address,
    idnumber,
    check_in,
    check_out,
    nights,
    adult,
    children,
    purpose,
    room_type,
    room_no,
    price,
    extra_bed,
    extra_bed_charge,
    total_amount,
    advance,
    payment_mode,
    payment_status,
    booking_status,
    hotel_id,
    branch_id,
    room_id,
    idproof,
    bookingId,
  ];
  console.log("values", values);

  const result = await client.query(query, values);
  return result.rows[0];
};


bookingModel.deleteBooking = async (id) => {
  const result = await pool.query(
    "UPDATE  booking SET status='D' WHERE booking_id=$1 RETURNING *",
    [id]
  );
  return result.rows[0];
};

bookingModel.getBookingforcheckById = async (id) => {
  return pool.query(
    `SELECT * FROM booking WHERE booking_id = $1`,
    [id]
  );
};

bookingModel.updateCheckout = async (bookingId) => {
  return pool.query(
    `UPDATE booking
       SET check_out = NOW(),
           booking_status = 'Checked-Out'
       WHERE booking_id = $1`,
    [bookingId]
  );
};

bookingModel.updateRoomStatus = async (roomId) => {
  return pool.query(
    `UPDATE room_det
       SET roomstatus = 'Available'
       WHERE room_id = $1`,
    [roomId]
  );
};

// bookingModel.getBookingById = async (id) => {
//   // console.log("id", id);
//   try {
//     const sql = `SELECT * FROM booking WHERE booking_id = $1`;
//     const result = await pool.query(sql, [id]);

//     return result.rows[0];
//   } catch (error) {
//     throw error;
//   }
// };

bookingModel.getBookingById = async (bookingId) => {
  try {
    if (!bookingId) {
      throw new Error("Booking ID is required");
    }

    // Join with rooms table to get room details
    const query = `
  SELECT *
  FROM "booking"
  WHERE booking_id = $1
  AND status = 'A'
`;

    const result = await pool.query(query, [bookingId]);

    if (!result.rows.length) {
      return null;
    }

    // Add calculated fields
    const booking = result.rows[0];
    booking.total_nights = Math.ceil(
      (new Date(booking.check_out) - new Date(booking.check_in)) /
        (1000 * 60 * 60 * 24)
    );
    booking.total_guests = booking.adult + booking.children;

    return booking;
  } catch (error) {
    throw new Error(`Error getting booking by ID: ${error.message}`);
  }
};


//for admin
bookingModel.getAllBooking = async (limit, offset) => {
  try {
    const query = `
      SELECT b.*, h.name AS hotal_name
      FROM booking b
      LEFT JOIN hotal h ON b.hotal_id = h.hotal_id
      WHERE b.status = 'A'
      ORDER BY b.id DESC
      LIMIT $1 OFFSET $2
    `;

    const result = await pool.query(query, [limit, offset]);
    return result.rows;
  } catch (error) {
    throw new Error(error.message);
  }
};

//report
bookingModel.getAllBookingreport = async (
  hotelId,
  branchId,
 
) => {
  try {
    const query = `
      SELECT *
      FROM booking
      WHERE hotal_id = $1
        AND branch = $2
        AND status = 'A'
      ORDER BY id DESC
    `;

    const result = await pool.query(query, [
      hotelId,
      branchId,
    ]);

    return result.rows;
  } catch (error) {
    throw new Error(`Error getting bookings: ${error.message}`);
  }
};

//report for admin
bookingModel.getBookingreportforadmin = async (
 
) => {
  try {
    const query = `
      SELECT *
      FROM booking
      WHERE  status = 'A'
      ORDER BY id DESC
    `;

    const result = await pool.query(query);

    return result.rows;
  } catch (error) {
    throw new Error(`Error getting bookings: ${error.message}`);
  }
};
module.exports = bookingModel;
