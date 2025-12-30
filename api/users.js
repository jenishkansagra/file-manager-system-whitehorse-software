import pool from "../db.js";

export default async function handler(req, res) {
  try {
    const result = await pool.query("SELECT NOW()");
    res.status(200).json({
      success: true,
      time: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
}
