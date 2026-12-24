const express = require('express');
const pool = require('../db');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM student_profiles WHERE user_id = ?', [req.user.id]);
    res.json(rows[0] || null);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/', auth, async (req, res) => {
  try {
    const b = req.body;
    const required = ['gender', 'state', 'category', 'education_level', 'course', 'year_of_study', 'percentage', 'family_income'];
    for (const f of required) {
      if (b[f] === undefined || b[f] === null || b[f] === '') return res.status(400).json({ message: `${f.replace(/_/g, ' ')} is required` });
    }
    const pct = Number(b.percentage);
    const income = Number(b.family_income);
    const year = Number(b.year_of_study);
    if (isNaN(pct) || pct < 0 || pct > 100) return res.status(400).json({ message: 'Percentage must be between 0 and 100' });
    if (isNaN(income) || income < 0) return res.status(400).json({ message: 'Family income must be a positive number' });
    if (isNaN(year) || year < 1 || year > 10) return res.status(400).json({ message: 'Year of study must be between 1 and 10' });

    await pool.query(
      `INSERT INTO student_profiles
        (user_id, phone, dob, gender, state, category, education_level, course, year_of_study, percentage, family_income, disability)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE
        phone=VALUES(phone), dob=VALUES(dob), gender=VALUES(gender), state=VALUES(state),
        category=VALUES(category), education_level=VALUES(education_level), course=VALUES(course),
        year_of_study=VALUES(year_of_study), percentage=VALUES(percentage),
        family_income=VALUES(family_income), disability=VALUES(disability)`,
      [req.user.id, b.phone || null, b.dob || null, b.gender, b.state, b.category, b.education_level,
       b.course, year, pct, income, b.disability ? 1 : 0]
    );
    res.json({ message: 'Profile saved' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;