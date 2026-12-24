const express = require('express');
const pool = require('../db');
const { auth, adminOnly } = require('../middleware/auth');
const { checkEligibility } = require('../utils/eligibility');

const router = express.Router();
const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD (local)

async function getProfile(userId) {
  const [rows] = await pool.query('SELECT * FROM student_profiles WHERE user_id = ?', [userId]);
  return rows[0] || null;
}

function clean(b) {
  return [
    b.title, b.provider, b.description || '', b.benefits || '', b.deadline,
    b.application_procedure || '', b.apply_link || '',
    Number(b.min_percentage) || 0,
    b.max_income === '' || b.max_income === null || b.max_income === undefined ? null : Number(b.max_income),
    b.categories || 'All', b.education_levels || 'All', b.courses || 'All',
    Number(b.min_year) || 1, Number(b.max_year) || 10,
    b.gender || 'All', b.state || 'All', b.disability_only ? 1 : 0
  ];
}

const COLS = `title, provider, description, benefits, deadline, application_procedure, apply_link,
  min_percentage, max_income, categories, education_levels, courses, min_year, max_year, gender, state, disability_only`;

// All scholarships (students also get an "eligible" flag)
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM scholarships ORDER BY deadline ASC');
    const profile = req.user.role === 'student' ? await getProfile(req.user.id) : null;
    const t = today();
    res.json(rows.map((s) => ({
      ...s,
      expired: s.deadline < t,
      eligible: profile ? checkEligibility(s, profile).eligible : null
    })));
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

// Recommended scholarships for logged-in student (must be before '/:id')
router.get('/recommended', auth, async (req, res) => {
  try {
    const profile = await getProfile(req.user.id);
    if (!profile) return res.json({ profileComplete: false, scholarships: [] });
    const [rows] = await pool.query('SELECT * FROM scholarships WHERE deadline >= CURDATE() ORDER BY deadline ASC');
    const list = rows
      .map((s) => ({ ...s, expired: false, eligible: checkEligibility(s, profile).eligible }))
      .filter((s) => s.eligible);
    res.json({ profileComplete: true, scholarships: list });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

// Single scholarship with eligibility explanation
router.get('/:id', auth, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM scholarships WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Scholarship not found' });
    const s = rows[0];
    let eligibility = null;
    if (req.user.role === 'student') {
      const profile = await getProfile(req.user.id);
      if (profile) eligibility = checkEligibility(s, profile);
    }
    res.json({ ...s, expired: s.deadline < today(), eligibility });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

// ---- Admin only ----
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const b = req.body;
    if (!b.title || !b.provider || !b.deadline) return res.status(400).json({ message: 'Title, provider and deadline are required' });
    await pool.query(`INSERT INTO scholarships (${COLS}) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, clean(b));
    res.status(201).json({ message: 'Scholarship added' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const b = req.body;
    if (!b.title || !b.provider || !b.deadline) return res.status(400).json({ message: 'Title, provider and deadline are required' });
    await pool.query(
      `UPDATE scholarships SET title=?, provider=?, description=?, benefits=?, deadline=?, application_procedure=?, apply_link=?,
       min_percentage=?, max_income=?, categories=?, education_levels=?, courses=?, min_year=?, max_year=?, gender=?, state=?, disability_only=?
       WHERE id=?`,
      [...clean(b), req.params.id]
    );
    res.json({ message: 'Scholarship updated' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await pool.query('DELETE FROM scholarships WHERE id = ?', [req.params.id]);
    res.json({ message: 'Scholarship deleted' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;