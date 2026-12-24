require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/scholarships', require('./routes/scholarships'));
app.use('/api/admin', require('./routes/admin'));

app.get('/', (req, res) => res.send('Scholarship API is running'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`Server running on http://localhost:${PORT}`);
  try {
    await pool.query('SELECT 1');
    console.log('MySQL connected');
  } catch (e) {
    console.error('MySQL connection FAILED:', e.message);
  }
});