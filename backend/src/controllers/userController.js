import pool from '../config/db.js';

export const getStudents = async (req, res, next) => {
  try {
    const { q } = req.query;
    const params = [];
    let whereSql = "WHERE u.role = 'student'";

    if (q) {
      whereSql += ' AND (u.name LIKE ? OR u.email LIKE ? OR u.registration_no LIKE ? OR u.department LIKE ?)';
      const search = `%${q}%`;
      params.push(search, search, search, search);
    }

    const [students] = await pool.execute(
      `SELECT u.id, u.name, u.email, u.department, u.semester, u.registration_no, u.created_at,
              (SELECT COUNT(*) FROM complaints c WHERE c.user_id = u.id) AS complaints_count,
              (SELECT COUNT(*) FROM event_registrations er WHERE er.user_id = u.id) AS event_registrations_count,
              (
                SELECT fg.group_name
                FROM fyp_members fm
                JOIN fyp_groups fg ON fg.id = fm.group_id
                WHERE fm.user_id = u.id
                ORDER BY fg.created_at DESC
                LIMIT 1
              ) AS fyp_group_name
       FROM users u
       ${whereSql}
       ORDER BY u.created_at DESC`,
      params,
    );

    res.json({ success: true, students });
  } catch (error) {
    next(error);
  }
};
