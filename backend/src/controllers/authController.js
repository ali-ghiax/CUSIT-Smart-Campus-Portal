import bcrypt from 'bcryptjs';
import pool from '../config/db.js';
import generateToken from '../utils/generateToken.js';

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  department: user.department,
  semester: user.semester,
  registration_no: user.registration_no,
  created_at: user.created_at,
});

export const register = async (req, res, next) => {
  try {
    const { name, email, password, department, semester, registration_no } = req.body;

    const [existing] = await pool.execute(
      'SELECT id FROM users WHERE email = ? OR registration_no = ? LIMIT 1',
      [email, registration_no],
    );

    if (existing.length) {
      return res.status(409).json({ success: false, message: 'Email or registration number already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      `INSERT INTO users (name, email, password, role, department, semester, registration_no)
       VALUES (?, ?, ?, 'student', ?, ?, ?)`,
      [name, email, hashedPassword, department, semester, registration_no],
    );

    const [users] = await pool.execute(
      'SELECT id, name, email, role, department, semester, registration_no, created_at FROM users WHERE id = ?',
      [result.insertId],
    );
    const user = users[0];

    res.status(201).json({
      success: true,
      message: 'Student account created successfully',
      token: generateToken(user),
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const [users] = await pool.execute('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
    if (!users.length) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    res.json({
      success: true,
      message: 'Login successful',
      token: generateToken(user),
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};
