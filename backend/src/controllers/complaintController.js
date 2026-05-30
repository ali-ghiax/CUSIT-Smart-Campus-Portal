import pool from '../config/db.js';

export const createComplaint = async (req, res, next) => {
  try {
    const { title, category, priority, description } = req.body;

    const [duplicates] = await pool.execute(
      `SELECT id, status FROM complaints
       WHERE user_id = ? AND LOWER(title) = LOWER(?) AND category = ?
       AND status NOT IN ('Resolved', 'Rejected')
       LIMIT 1`,
      [req.user.id, title, category],
    );

    if (duplicates.length) {
      return res.status(409).json({
        success: false,
        message: 'You already have an active complaint with this title and category',
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO complaints (user_id, title, category, priority, description)
       VALUES (?, ?, ?, ?, ?)`,
      [req.user.id, title, category, priority, description],
    );

    const [complaints] = await pool.execute('SELECT * FROM complaints WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      complaint: complaints[0],
    });
  } catch (error) {
    next(error);
  }
};

export const getMyComplaints = async (req, res, next) => {
  try {
    const [complaints] = await pool.execute(
      `SELECT * FROM complaints
       WHERE user_id = ?
       ORDER BY FIELD(priority, 'Urgent', 'High', 'Medium', 'Low'), created_at DESC`,
      [req.user.id],
    );

    res.json({ success: true, complaints });
  } catch (error) {
    next(error);
  }
};

export const getAllComplaints = async (req, res, next) => {
  try {
    const { q, category, priority, status } = req.query;
    const where = [];
    const params = [];

    if (q) {
      where.push('(c.title LIKE ? OR c.description LIKE ? OR u.name LIKE ? OR u.registration_no LIKE ?)');
      const search = `%${q}%`;
      params.push(search, search, search, search);
    }
    if (category) {
      where.push('c.category = ?');
      params.push(category);
    }
    if (priority) {
      where.push('c.priority = ?');
      params.push(priority);
    }
    if (status) {
      where.push('c.status = ?');
      params.push(status);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [complaints] = await pool.execute(
      `SELECT c.*, u.name AS student_name, u.email AS student_email, u.department, u.registration_no
       FROM complaints c
       JOIN users u ON u.id = c.user_id
       ${whereSql}
       ORDER BY FIELD(c.priority, 'Urgent', 'High', 'Medium', 'Low'), c.created_at DESC`,
      params,
    );

    const [summary] = await pool.execute(
      `SELECT status, COUNT(*) AS count
       FROM complaints
       GROUP BY status
       ORDER BY FIELD(status, 'Pending', 'In Progress', 'Escalated', 'Resolved', 'Rejected')`,
    );

    res.json({ success: true, complaints, summary });
  } catch (error) {
    next(error);
  }
};

export const updateComplaintStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, admin_response } = req.body;

    const [existing] = await pool.execute('SELECT id FROM complaints WHERE id = ?', [id]);
    if (!existing.length) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    await pool.execute(
      `UPDATE complaints
       SET status = ?, admin_response = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [status, admin_response || null, id],
    );

    const [complaints] = await pool.execute(
      `SELECT c.*, u.name AS student_name, u.registration_no
       FROM complaints c
       JOIN users u ON u.id = c.user_id
       WHERE c.id = ?`,
      [id],
    );

    res.json({
      success: true,
      message: 'Complaint status updated',
      complaint: complaints[0],
    });
  } catch (error) {
    next(error);
  }
};

export const deleteComplaint = async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM complaints WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    res.json({ success: true, message: 'Complaint deleted' });
  } catch (error) {
    next(error);
  }
};
