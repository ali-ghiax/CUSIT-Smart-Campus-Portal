import pool from '../config/db.js';

export const createAnnouncement = async (req, res, next) => {
  try {
    const { title, message, priority, audience, expiry_date = null } = req.body;
    const [result] = await pool.execute(
      `INSERT INTO announcements (title, message, priority, audience, expiry_date, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, message, priority, audience, expiry_date || null, req.user.id],
    );

    const [announcements] = await pool.execute('SELECT * FROM announcements WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Announcement published', announcement: announcements[0] });
  } catch (error) {
    next(error);
  }
};

export const getAnnouncements = async (req, res, next) => {
  try {
    const params = [req.user.id];
    let whereSql = '';

    if (req.user.role === 'student') {
      whereSql = "WHERE a.audience IN ('All', 'Students') AND (a.expiry_date IS NULL OR a.expiry_date >= CURDATE())";
    }

    const [announcements] = await pool.execute(
      `SELECT a.*, u.name AS created_by_name, nr.read_at,
              CASE WHEN a.expiry_date IS NOT NULL AND a.expiry_date < CURDATE() THEN 1 ELSE 0 END AS is_expired
       FROM announcements a
       JOIN users u ON u.id = a.created_by
       LEFT JOIN notification_reads nr ON nr.announcement_id = a.id AND nr.user_id = ?
       ${whereSql}
       ORDER BY FIELD(a.priority, 'Urgent', 'Important', 'Normal'), a.created_at DESC`,
      params,
    );

    res.json({ success: true, announcements });
  } catch (error) {
    next(error);
  }
};

export const updateAnnouncement = async (req, res, next) => {
  try {
    const { title, message, priority, audience, expiry_date = null } = req.body;
    const [result] = await pool.execute(
      `UPDATE announcements
       SET title = ?, message = ?, priority = ?, audience = ?, expiry_date = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [title, message, priority, audience, expiry_date || null, req.params.id],
    );

    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }

    const [announcements] = await pool.execute('SELECT * FROM announcements WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Announcement updated', announcement: announcements[0] });
  } catch (error) {
    next(error);
  }
};

export const markAnnouncementRead = async (req, res, next) => {
  try {
    await pool.execute(
      `INSERT INTO notification_reads (announcement_id, user_id)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE read_at = CURRENT_TIMESTAMP`,
      [req.params.id, req.user.id],
    );

    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    next(error);
  }
};

export const deleteAnnouncement = async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM announcements WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }

    res.json({ success: true, message: 'Announcement deleted' });
  } catch (error) {
    next(error);
  }
};
