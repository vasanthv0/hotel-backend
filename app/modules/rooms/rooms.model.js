const pool = require("../../config/db");

const { nanoid } = require("nanoid");
const roomModel = {};

roomModel.addRoom = async (
 hotel_id ,branch_id, floor ,room_no, room_type_id ,ac_type, description,roomstatus
) => {
  const room_id = nanoid(10);
  const result = await pool.query(
    `INSERT INTO room_det (room_id,hotal_id, branch_id, floor, room_no, ac_type, room_type_id ,description,roomstatus)
     VALUES ($1, $2, $3, $4, $5, $6, $7,$8,$9)
     RETURNING *`,
    [ room_id,hotel_id ,branch_id, floor ,room_no, ac_type, room_type_id , description,roomstatus]
  );
  return result.rows[0];
};

roomModel.getRoomTypesByHotelBranch = async ( hotelId, branchId) => {
  const result = await pool.query(
    `SELECT room_id, bed_type, max_person, price
     FROM room_type
     WHERE hotal_id = $1
     AND branch_id = $2`,
    [hotelId, branchId]
  );
  return result.rows;
};


roomModel.checkRoomExists = async (hotel_id , branch_id, room_no,floor) => {
  const result = await pool.query(
    `SELECT * FROM room_det WHERE hotal_id =$1 AND branch_id = $2 AND floor = $3 AND room_no = $4`,
    [hotel_id , branch_id, floor, room_no]
  );
  return result.rows.length > 0;
};


roomModel.getAllRooms = async (limit, offset) => {
  try {
    // console.log("hello room model", limit, offset);

    // Proper validation
    if (Number.isNaN(Number(limit)) || Number.isNaN(Number(offset))) {
      throw new Error('Limit and offset must be valid numbers');
    }

    limit = Math.max(1, parseInt(limit));
    offset = Math.max(0, parseInt(offset));

    const result = await pool.query(
      `SELECT 
        rd.hotal_id,
        rd.branch_id,
        rd.room_id,
        rd.floor,
        rd.room_no,
        rd.ac_type,
        rd.room_type_id,
        rd.description,
        rd.roomstatus,
        h.name AS hotal_name,
        rt.bed_type AS bedtype,
        rt.max_person AS max_person,
        rt.price AS price,
        COUNT(*) OVER() AS total_count
       FROM room_det rd
       LEFT JOIN room_type rt ON rd.room_type_id = rt.room_id
       LEFT JOIN hotal h ON rd.hotal_id = h.hotal_id
       WHERE rd.status = 'A'
       ORDER BY rd.id DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return {
      rooms: result.rows,
      totalCount: result.rows.length ? Number(result.rows[0].total_count) : 0
    };

  } catch (error) {
    console.error('Error in getAllRooms:', error.message);
    throw error;
  }
};


roomModel.getRoomById = async (roomId) => {
  try {
    // Input validation
    if (!roomId) {
      throw new Error('Room ID is required');
    }

    const result = await pool.query(
      `SELECT
       rd.hotal_id,
       rd.branch_id, 
       rd.room_id,
       rd.floor,
       rd.room_no,
       rd.ac_type,
       rd.room_type_id,
       rd.description,
       h.name AS hotal_name,
       rt.bed_type AS bedtype
       FROM room_det rd
       JOIN room_type rt ON rd.room_type_id = rt.room_id
       JOIN hotal h ON rd.hotal_id = h.hotal_id
       WHERE rd.room_id = $1
       AND rd.status = 'A'`,
      [roomId]
    );

    // Check if room exists
    if (!result.rows[0]) {
      throw new Error('Room not found');
    }

    return result.rows[0];

  } catch (error) {
    // Log error for debugging
    console.error('Error in getRoomById:', error);
    throw error;
  }
};


roomModel.updateRoom = async (floor, room_no, ac_type, bedtype, description, roomId) => {
  try {
    // Input validation
    if (!roomId) {
      throw new Error('Room ID is required');
    }

    // Check if room exists before updating
    const roomExists = await pool.query(
      'SELECT room_id FROM room_det WHERE room_id = $1 AND status = $2',
      [roomId, 'A']
    );

    if (!roomExists.rows.length) {
      throw new Error('Room not found or already deleted');
    }

    const result = await pool.query(
      `UPDATE room_det 
       SET floor = $1, 
           room_no = $2, 
           ac_type = $3, 
           room_type_id = $4, 
           description = $5
       WHERE room_id = $6
       AND status = 'A'
       RETURNING *`,
      [floor, room_no, ac_type, bedtype, description, roomId]
    );

    if (!result.rows[0]) {
      throw new Error('Failed to update room');
    }

    return result.rows[0];

  } catch (error) {
    console.error('Error in updateRoom:', error);
    throw error;
  }
};
roomModel.deleteRoom = async (id) => {
  // console.log(id);
  const result = await pool.query(
    "UPDATE room_det SET status = $1 WHERE room_id = $2 RETURNING *",
    ["D",id]
  );
  return result.rows[0];
};

roomModel.getRoom_Type_id = async (bed_type) => {
  const result = await pool.query(
    "SELECT * FROM room_type WHERE bed_type = $1",
    [bed_type]
  );
  return result.rows[0]; // return single record
};



roomModel.getRoomsByHotelBranch = async (hid, bid) => {
  try {
    if (!hid || !bid) {
      throw new Error('Hotel ID and Branch ID are required');
    }

    const query = `
      SELECT 
        rd.room_id,
        rd.id,
        rd.floor,
        rd.room_no,
        rd.ac_type,
        rd.room_type_id,
        rd.description,
        rd.roomstatus,
        rd.hotal_id,
        rd.branch_id,
        rt.bed_type,
        rt.max_person,
        rt.price,
        h.name AS hotal_name
      FROM room_det rd
      LEFT JOIN room_type rt 
        ON rd.room_type_id = rt.room_id
      LEFT JOIN hotal h ON rd.hotal_id = h.hotal_id 
      WHERE rd.hotal_id = $1
        AND rd.branch_id = $2
        AND rd.status = 'A'
      ORDER BY rd.id DESC
    `;

    const { rows } = await pool.query(query, [hid, bid]);
    return rows;

  } catch (error) {
    console.error('[Model] getRoomsByHotelBranch:', error.message);
    throw error;
  }
};



module.exports = roomModel;
