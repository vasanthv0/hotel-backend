const pool = require("../../config/db");


const { nanoid } = require("nanoid");
const roomtypeModel = {};

roomtypeModel.getRoomTypesByHotelBranch = async (hotelId, branchId) => {
  try {
    const result = await pool.query(
      `
      SELECT 
        rt.id,
        rt.room_id,
        rt.hotal_id,
        rt.branch_id,
        rt.bed_type,
        rt.price,
        rt.max_person,
        rt.status,
        h.name AS hotal_name
      FROM room_type rt
      JOIN hotal h ON h.hotal_id = rt.hotal_id
      WHERE rt.hotal_id = $1
        AND rt.branch_id = $2
        AND rt.status = 'A'
      ORDER BY rt.id DESC
      `,
      [hotelId, branchId]
    );

    return {
      hotal_name: result.rows.length ? result.rows[0].hotal_name : null,
      data: result.rows,
    };
  } catch (err) {
    console.error('DB Error (getRoomTypesByHotelBranch):', err);
    throw err;
  }
};


roomtypeModel.createRoomType = async (
  hotal_id,
  branch,
  bed_type,
  price,
  max_person
) => {
  console.log("hotal", hotal_id);
  let room_id = nanoid(15);
  
  const result = await pool.query(
    `INSERT INTO room_type (room_id, hotal_id, branch_id, bed_type, price, max_person)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [room_id, hotal_id, branch, bed_type, price, max_person]
  );
  // console.log("result",result);
  return result.rows[0];
};

roomtypeModel.getAllRoomTypesWithHotel = async (
  limit,
  offset,
  sortBy = 'id',
  sortOrder = 'DESC'
) => {
  try {
    const allowedSortColumns = ['id', 'price', 'bed_type', 'max_person'];
    const safeSortBy = allowedSortColumns.includes(sortBy) ? sortBy : 'id';
    const safeSortOrder = sortOrder === 'ASC' ? 'ASC' : 'DESC';

    const result = await pool.query(
      `SELECT
          rt.room_id,
          rt.bed_type,
          rt.price,
          rt.branch_id,
          rt.max_person,
          rt.hotal_id,
          h.name AS hotal_name,
          COUNT(*) OVER() AS total_count
       FROM room_type rt
       JOIN hotal h ON h.hotal_id = rt.hotal_id
       ORDER BY rt.${safeSortBy} ${safeSortOrder}
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return {
      roomtypes: result.rows,
      totalCount: result.rows.length
        ? Number(result.rows[0].total_count)
        : 0
    };

  } catch (error) {
    console.error('Error in getAllRoomTypesWithHotel:', error.message);
    throw error;
  }
};


roomtypeModel.deleteRoom = async (roomId) => {
  try {
    const sql = `UPDATE room_type SET status = $1 WHERE room_id = $2 RETURNING *`;
    const result = await pool.query(sql, ["D", roomId]);

    if (!result.rows[0]) {
      throw new Error("Room not found");
    }

    return result.rows[0];
  } catch (error) {
    throw error;
  }
};
roomtypeModel.getRoomTypeById = async (roomId) => {
  const result = await pool.query(
    `SELECT
        rt.room_id,
        rt.bed_type,
        rt.price,
        rt.branch_id,
        rt.max_person,
        rt.hotal_id,
        h.name AS hotal_name
     FROM room_type rt
     JOIN hotal h
       ON h.hotal_id = rt.hotal_id
     WHERE rt.room_id = $1`,
    [roomId]
  );

  return result.rows[0];
};


roomtypeModel.updateRoomType = async (bed_type, price, max_person, roomId) => {
  const sql = `
    UPDATE room_type
    SET
      bed_type = $1,
      price = $2,
      max_person = $3
    WHERE room_id = $4
    RETURNING *
  `;

  const values = [bed_type, price, max_person, roomId];

  const result = await pool.query(sql, values);
  return result.rows[0];
};

roomtypeModel.getRoomTypesByHotelAndBranch = async (hotal_id, branch_id) => {
  if (!hotal_id || !branch_id) {
    throw new Error('Hotel ID and Branch ID are required');
  }

  try {
    const result = await pool.query(
      `SELECT *
       FROM room_type
       WHERE hotal_id = $1 AND branch_id = $2 AND status = 'A'
       ORDER BY id DESC`,
      [hotal_id, branch_id]
    );

    return result.rows;
  } catch (err) {
    console.error('DB Error (getRoomTypesByHotelAndBranch):', err);
    throw err;
  }
};

module.exports = roomtypeModel;