import pool from '../config/db.js';

const activeFypStatuses = ['Pending', 'In Review', 'Approved'];

const placeholders = (items) => items.map(() => '?').join(', ');

const getGroupDetailsById = async (groupId) => {
  const [groups] = await pool.execute(
    `SELECT fg.*, s.name AS supervisor_name, s.email AS supervisor_email, s.department AS supervisor_department,
            u.name AS leader_name, u.registration_no AS leader_registration
     FROM fyp_groups fg
     LEFT JOIN supervisors s ON s.id = fg.supervisor_id
     JOIN users u ON u.id = fg.leader_id
     WHERE fg.id = ?`,
    [groupId],
  );

  if (!groups.length) return null;

  const [members] = await pool.execute(
    `SELECT fm.*, u.name, u.email, u.department, u.semester, u.registration_no
     FROM fyp_members fm
     JOIN users u ON u.id = fm.user_id
     WHERE fm.group_id = ?
     ORDER BY FIELD(fm.role, 'Leader', 'Member'), u.name`,
    [groupId],
  );

  const [milestones] = await pool.execute(
    `SELECT * FROM milestones
     WHERE group_id = ?
     ORDER BY due_date ASC, created_at ASC`,
    [groupId],
  );

  const approvedCount = milestones.filter((milestone) => milestone.status === 'Approved').length;
  const progress = milestones.length ? Math.round((approvedCount / milestones.length) * 100) : 0;

  return { ...groups[0], members, milestones, progress };
};

export const createGroup = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    const { group_name, project_title, project_description, members = [] } = req.body;
    const identifiers = [...new Set((members || []).map((item) => String(item).trim()).filter(Boolean))];

    await connection.beginTransaction();

    let memberUsers = [];
    if (identifiers.length) {
      const marks = placeholders(identifiers);
      const [rows] = await connection.execute(
        `SELECT id, name, email, registration_no
         FROM users
         WHERE role = 'student' AND (email IN (${marks}) OR registration_no IN (${marks}))`,
        [...identifiers, ...identifiers],
      );
      memberUsers = rows;

      const foundKeys = new Set(rows.flatMap((user) => [user.email.toLowerCase(), user.registration_no?.toLowerCase()]));
      const missing = identifiers.filter((identifier) => !foundKeys.has(identifier.toLowerCase()));
      if (missing.length) {
        await connection.rollback();
        return res.status(404).json({
          success: false,
          message: `Member not found: ${missing.join(', ')}`,
        });
      }
    }

    const memberIds = new Set([req.user.id, ...memberUsers.map((user) => user.id)]);
    if (memberIds.size < 1 || memberIds.size > 4) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'FYP group must include 1 to 4 students' });
    }

    const memberIdList = [...memberIds];
    const activeMarks = placeholders(activeFypStatuses);
    const memberMarks = placeholders(memberIdList);
    const [activeRows] = await connection.execute(
      `SELECT u.name, fg.group_name
       FROM fyp_members fm
       JOIN fyp_groups fg ON fg.id = fm.group_id
       JOIN users u ON u.id = fm.user_id
       WHERE fm.user_id IN (${memberMarks}) AND fg.status IN (${activeMarks})`,
      [...memberIdList, ...activeFypStatuses],
    );

    if (activeRows.length) {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: `${activeRows[0].name} is already part of active FYP group "${activeRows[0].group_name}"`,
      });
    }

    const [result] = await connection.execute(
      `INSERT INTO fyp_groups (group_name, project_title, project_description, leader_id)
       VALUES (?, ?, ?, ?)`,
      [group_name, project_title, project_description, req.user.id],
    );

    for (const userId of memberIdList) {
      await connection.execute('INSERT INTO fyp_members (group_id, user_id, role) VALUES (?, ?, ?)', [
        result.insertId,
        userId,
        userId === req.user.id ? 'Leader' : 'Member',
      ]);
    }

    await connection.commit();
    const group = await getGroupDetailsById(result.insertId);

    res.status(201).json({ success: true, message: 'FYP group submitted for review', group });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

export const getMyFyp = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT fg.id
       FROM fyp_groups fg
       JOIN fyp_members fm ON fm.group_id = fg.id
       WHERE fm.user_id = ?
       ORDER BY fg.created_at DESC
       LIMIT 1`,
      [req.user.id],
    );

    if (!rows.length) {
      const [supervisors] = await pool.execute('SELECT * FROM supervisors ORDER BY name ASC');
      return res.json({ success: true, group: null, supervisors });
    }

    const group = await getGroupDetailsById(rows[0].id);
    const [supervisors] = await pool.execute('SELECT * FROM supervisors ORDER BY name ASC');
    res.json({ success: true, group, supervisors });
  } catch (error) {
    next(error);
  }
};

export const getAllGroups = async (req, res, next) => {
  try {
    const [groups] = await pool.execute(
      `SELECT fg.*, s.name AS supervisor_name, u.name AS leader_name,
              COUNT(DISTINCT fm.id) AS member_count,
              COUNT(DISTINCT m.id) AS milestone_count,
              COALESCE(ROUND(COUNT(DISTINCT CASE WHEN m.status = 'Approved' THEN m.id END) / NULLIF(COUNT(DISTINCT m.id), 0) * 100), 0) AS progress
       FROM fyp_groups fg
       JOIN users u ON u.id = fg.leader_id
       LEFT JOIN supervisors s ON s.id = fg.supervisor_id
       LEFT JOIN fyp_members fm ON fm.group_id = fg.id
       LEFT JOIN milestones m ON m.group_id = fg.id
       GROUP BY fg.id, s.name, u.name
       ORDER BY FIELD(fg.status, 'Pending', 'In Review', 'Approved', 'Rejected', 'Completed'), fg.created_at DESC`,
    );

    const [supervisors] = await pool.execute('SELECT * FROM supervisors ORDER BY name ASC');
    res.json({ success: true, groups, supervisors });
  } catch (error) {
    next(error);
  }
};

export const getGroupById = async (req, res, next) => {
  try {
    const group = await getGroupDetailsById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'FYP group not found' });
    }
    res.json({ success: true, group });
  } catch (error) {
    next(error);
  }
};

export const reviewGroup = async (req, res, next) => {
  try {
    const { status } = req.body;
    const [result] = await pool.execute('UPDATE fyp_groups SET status = ? WHERE id = ?', [status, req.params.id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'FYP group not found' });
    }

    const group = await getGroupDetailsById(req.params.id);
    res.json({ success: true, message: `FYP group marked as ${status}`, group });
  } catch (error) {
    next(error);
  }
};

export const assignSupervisor = async (req, res, next) => {
  try {
    const { supervisor_id } = req.body;
    const [supervisors] = await pool.execute('SELECT id FROM supervisors WHERE id = ?', [supervisor_id]);
    if (!supervisors.length) {
      return res.status(404).json({ success: false, message: 'Supervisor not found' });
    }

    const [result] = await pool.execute('UPDATE fyp_groups SET supervisor_id = ? WHERE id = ?', [supervisor_id, req.params.id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'FYP group not found' });
    }

    const group = await getGroupDetailsById(req.params.id);
    res.json({ success: true, message: 'Supervisor assigned successfully', group });
  } catch (error) {
    next(error);
  }
};

export const createMilestone = async (req, res, next) => {
  try {
    const { title, description, due_date, status = 'Pending', remarks = null } = req.body;
    const [groups] = await pool.execute('SELECT id FROM fyp_groups WHERE id = ?', [req.params.id]);
    if (!groups.length) {
      return res.status(404).json({ success: false, message: 'FYP group not found' });
    }

    const [result] = await pool.execute(
      `INSERT INTO milestones (group_id, title, description, due_date, status, remarks)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.params.id, title, description, due_date, status, remarks],
    );

    const [milestones] = await pool.execute('SELECT * FROM milestones WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Milestone created', milestone: milestones[0] });
  } catch (error) {
    next(error);
  }
};

export const updateMilestone = async (req, res, next) => {
  try {
    const allowed = ['title', 'description', 'due_date', 'status', 'remarks'];
    const updates = [];
    const params = [];

    for (const field of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates.push(`${field} = ?`);
        params.push(req.body[field] || null);
      }
    }

    if (!updates.length) {
      return res.status(400).json({ success: false, message: 'No milestone fields were provided' });
    }

    params.push(req.params.id);
    const [result] = await pool.execute(
      `UPDATE milestones SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      params,
    );

    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Milestone not found' });
    }

    const [milestones] = await pool.execute('SELECT * FROM milestones WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Milestone updated', milestone: milestones[0] });
  } catch (error) {
    next(error);
  }
};

export const getSupervisors = async (req, res, next) => {
  try {
    const [supervisors] = await pool.execute('SELECT * FROM supervisors ORDER BY department, name');
    res.json({ success: true, supervisors });
  } catch (error) {
    next(error);
  }
};
