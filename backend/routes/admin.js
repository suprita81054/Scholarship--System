const express = require('express');
const pool = require('../db');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', auth, adminOnly, async (req, res) => {
  try {
    const [[s]] = await pool.query("SELECT COUNT(*) AS c FROM users WHERE role='student'");
    const [[p]] = await pool.query('SELECT COUNT(*) AS c FROM student_profiles');
    const [[t]] = await pool.query('SELECT COUNT(*) AS c FROM scholarships');
    const [[a]] = await pool.query('SELECT COUNT(*) AS c FROM scholarships WHERE deadline >= CURDATE()');
    res.json({ students: s.c, profiles: p.c, scholarships: t.c, active: a.c });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/students', auth, adminOnly, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, p.course, p.education_level, p.category, p.percentage, p.family_income
       FROM users u LEFT JOIN student_profiles p ON p.user_id = u.id
       WHERE u.role = 'student' ORDER BY u.id DESC`
    );
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;