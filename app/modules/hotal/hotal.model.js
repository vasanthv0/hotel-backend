const pool = require("../../config/db");
const { nanoid } = require("nanoid");
const hotalModule = {};

hotalModule.createHotal = async (
  h_name,
  branch,
  o_name,
  o_gmail,
  o_phone,
  city,
  district,
  state,
  buy_date,
  address,
  purchase,
  license,
  payment
) => {
  try {
    const hotal_id = nanoid(15);

    const sql = `
      INSERT INTO hotal 
      (hotal_id, name, oname, ogmail, ophone, city, district, state, address, purchase, license, branch, buy_date,payment) 
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
      RETURNING *;
    `;

    const values = [
      hotal_id,
      h_name,
      o_name,
      o_gmail,
      o_phone,
      city,
      district,
      state,
      address,
      purchase,
      license,
      branch,
      buy_date,
      payment,
    ];

    const result = await pool.query(sql, values);

    return result.rows[0];
  } catch (error) {
    throw new Error(error.message);
  }
};

hotalModule.getAllHotal = async () => {
  try {
    const sql = `SELECT * FROM hotal WHERE status = 'A'`;
    const result = await pool.query(sql);

    return {
      status: true,
      message: "Active hotels fetched successfully",
      data: result.rows,
    };
  } catch (error) {
    return {
      status: false,
      message: "Database error",
      error: error.message,
    };
  }
};

hotalModule.getHotalById = async (id) => {
  // console.log("id", id);
  try {
    const sql = `SELECT * FROM hotal WHERE hotal_id = $1`;
    const result = await pool.query(sql, [id]); 

    return result.rows[0]; 
  } catch (error) {
    throw error;
  }
};

hotalModule.updateHotal = async (
  hotal_id,
  name,
  branch,
  oname,
  ogmail,
  ophone,
  city,
  district,
  state,
  buy_date,
  address,
  purchase,
  license,
  payment
) => {
  const updated_at = new Date();

  const sql = `
    UPDATE hotal
    SET
      name = $1,
      oname = $2,
      ogmail = $3,
      ophone = $4,
      city = $5,
      district = $6,
      state = $7,
      address = $8,
      purchase = $9,
      license = $10,
      branch = $11,
      buy_date = $12,
      payment = $13,
      updated_at = $14
    WHERE hotal_id = $15
    RETURNING *
  `;

  const values = [
    name,
    oname,
    ogmail,
    ophone,
    city,
    district,
    state,
    address,
    purchase,
    license,
    branch,
    buy_date,
    payment,
    updated_at,
    hotal_id,
  ];

  const result = await pool.query(sql, values);
  return result.rows[0];
};

hotalModule.deleteHotal = async (hotal_id) => {
  try {
    const sql = `UPDATE hotal SET status=$1 WHERE hotal_id = $2`;
    const result = await pool.query(sql, ["D", hotal_id]);
    return result.rows[0];
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = hotalModule;
