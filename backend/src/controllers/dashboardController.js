import pool from '../config/db.js';

const first = (rows) => rows[0] || {};

export const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      [studentRows],
      [complaintRows],
      [eventRows],
      [registrationRows],
      [fypRows],
      [complaintStatus],
      [eventRegistrationChart],
      [fypProgressChart],
      [monthlyActivity],
      [latestComplaints],
      [upcomingEvents],
      [pendingFyp],
      [recentRegistrations],
    ] = await Promise.all([
      pool.execute("SELECT COUNT(*) AS total_students FROM users WHERE role = 'student'"),
      pool.execute(
        `SELECT COUNT(*) AS total_complaints,
                COALESCE(SUM(status = 'Pending'), 0) AS pending_complaints,
                COALESCE(SUM(status = 'Resolved'), 0) AS resolved_complaints
         FROM complaints`,
      ),
      pool.execute("SELECT COUNT(*) AS active_events FROM events WHERE status = 'Open' AND event_date >= CURDATE()"),
      pool.execute("SELECT COUNT(*) AS total_event_registrations FROM event_registrations WHERE status = 'Registered'"),
      pool.execute(
        `SELECT COUNT(*) AS fyp_groups,
                COALESCE(SUM(status IN ('Pending', 'In Review')), 0) AS pending_fyp_reviews
         FROM fyp_groups`,
      ),
      pool.execute('SELECT status AS name, COUNT(*) AS value FROM complaints GROUP BY status ORDER BY value DESC'),
      pool.execute(
        `SELECT title AS name, registered_seats AS registrations, total_seats
         FROM events
         ORDER BY event_date ASC
         LIMIT 6`,
      ),
      pool.execute(
        `SELECT fg.group_name AS name,
                COALESCE(ROUND(COUNT(DISTINCT CASE WHEN m.status = 'Approved' THEN m.id END) / NULLIF(COUNT(DISTINCT m.id), 0) * 100), 0) AS progress
         FROM fyp_groups fg
         LEFT JOIN milestones m ON m.group_id = fg.id
         GROUP BY fg.id
         ORDER BY fg.created_at DESC
         LIMIT 6`,
      ),
      pool.execute(
        `SELECT DATE_FORMAT(created_at, '%b') AS month, COUNT(*) AS activity
         FROM (
           SELECT created_at FROM complaints
           UNION ALL SELECT registered_at AS created_at FROM event_registrations
           UNION ALL SELECT created_at FROM fyp_groups
         ) AS activity_log
         WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
         GROUP BY YEAR(created_at), MONTH(created_at), DATE_FORMAT(created_at, '%b')
         ORDER BY MIN(created_at)`,
      ),
      pool.execute(
        `SELECT c.id, c.title, c.category, c.priority, c.status, c.created_at, u.name AS student_name
         FROM complaints c
         JOIN users u ON u.id = c.user_id
         ORDER BY c.created_at DESC
         LIMIT 5`,
      ),
      pool.execute(
        `SELECT id, title, venue, event_date, start_time, total_seats, registered_seats, status
         FROM events
         WHERE event_date >= CURDATE()
         ORDER BY event_date ASC
         LIMIT 5`,
      ),
      pool.execute(
        `SELECT fg.id, fg.group_name, fg.project_title, fg.status, fg.created_at, u.name AS leader_name
         FROM fyp_groups fg
         JOIN users u ON u.id = fg.leader_id
         WHERE fg.status IN ('Pending', 'In Review')
         ORDER BY fg.created_at DESC
         LIMIT 5`,
      ),
      pool.execute(
        `SELECT er.id, er.registered_at, e.title AS event_title, u.name AS student_name, u.registration_no
         FROM event_registrations er
         JOIN events e ON e.id = er.event_id
         JOIN users u ON u.id = er.user_id
         ORDER BY er.registered_at DESC
         LIMIT 5`,
      ),
    ]);

    res.json({
      success: true,
      cards: {
        totalStudents: first(studentRows).total_students || 0,
        totalComplaints: first(complaintRows).total_complaints || 0,
        pendingComplaints: first(complaintRows).pending_complaints || 0,
        resolvedComplaints: first(complaintRows).resolved_complaints || 0,
        activeEvents: first(eventRows).active_events || 0,
        totalEventRegistrations: first(registrationRows).total_event_registrations || 0,
        fypGroups: first(fypRows).fyp_groups || 0,
        pendingFypReviews: first(fypRows).pending_fyp_reviews || 0,
      },
      charts: {
        complaintStatus,
        eventRegistrationChart,
        fypProgressChart,
        monthlyActivity,
      },
      tables: {
        latestComplaints,
        upcomingEvents,
        pendingFyp,
        recentRegistrations,
      },
      quickActions: ['Create event', 'Add announcement', 'Review complaints', 'Assign supervisor'],
    });
  } catch (error) {
    next(error);
  }
};

export const getStudentDashboard = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [
      [complaintRows],
      [eventRows],
      [notificationRows],
      [fypRows],
      [recentComplaints],
      [upcomingRegisteredEvents],
      [announcements],
      [timeline],
    ] = await Promise.all([
      pool.execute(
        `SELECT COUNT(*) AS my_complaints,
                COALESCE(SUM(status = 'Pending'), 0) AS pending_complaints
         FROM complaints
         WHERE user_id = ?`,
        [userId],
      ),
      pool.execute(
        `SELECT COUNT(*) AS registered_events,
                COALESCE(SUM(e.event_date >= CURDATE()), 0) AS upcoming_events
         FROM event_registrations er
         JOIN events e ON e.id = er.event_id
         WHERE er.user_id = ? AND er.status = 'Registered'`,
        [userId],
      ),
      pool.execute(
        `SELECT COUNT(*) AS unread_notifications
         FROM announcements a
         LEFT JOIN notification_reads nr ON nr.announcement_id = a.id AND nr.user_id = ?
         WHERE a.audience IN ('All', 'Students')
           AND (a.expiry_date IS NULL OR a.expiry_date >= CURDATE())
           AND nr.id IS NULL`,
        [userId],
      ),
      pool.execute(
        `SELECT fg.id, fg.group_name, fg.project_title, fg.status,
                COALESCE(ROUND(COUNT(DISTINCT CASE WHEN m.status = 'Approved' THEN m.id END) / NULLIF(COUNT(DISTINCT m.id), 0) * 100), 0) AS progress
         FROM fyp_groups fg
         JOIN fyp_members fm ON fm.group_id = fg.id
         LEFT JOIN milestones m ON m.group_id = fg.id
         WHERE fm.user_id = ?
         GROUP BY fg.id
         ORDER BY fg.created_at DESC
         LIMIT 1`,
        [userId],
      ),
      pool.execute(
        `SELECT id, title, category, priority, status, admin_response, updated_at
         FROM complaints
         WHERE user_id = ?
         ORDER BY updated_at DESC
         LIMIT 5`,
        [userId],
      ),
      pool.execute(
        `SELECT er.id, er.registered_at, e.title, e.venue, e.event_date, e.start_time, e.end_time
         FROM event_registrations er
         JOIN events e ON e.id = er.event_id
         WHERE er.user_id = ? AND e.event_date >= CURDATE()
         ORDER BY e.event_date ASC
         LIMIT 5`,
        [userId],
      ),
      pool.execute(
        `SELECT a.*, nr.read_at
         FROM announcements a
         LEFT JOIN notification_reads nr ON nr.announcement_id = a.id AND nr.user_id = ?
         WHERE a.audience IN ('All', 'Students') AND (a.expiry_date IS NULL OR a.expiry_date >= CURDATE())
         ORDER BY FIELD(a.priority, 'Urgent', 'Important', 'Normal'), a.created_at DESC
         LIMIT 5`,
        [userId],
      ),
      pool.execute(
        `SELECT 'Complaint' AS type, title, status, updated_at AS occurred_at
         FROM complaints
         WHERE user_id = ?
         UNION ALL
         SELECT 'Event', e.title, er.status, er.registered_at
         FROM event_registrations er
         JOIN events e ON e.id = er.event_id
         WHERE er.user_id = ?
         UNION ALL
         SELECT 'FYP', fg.project_title, fg.status, fg.updated_at
         FROM fyp_groups fg
         JOIN fyp_members fm ON fm.group_id = fg.id
         WHERE fm.user_id = ?
         ORDER BY occurred_at DESC
         LIMIT 8`,
        [userId, userId, userId],
      ),
    ]);

    const fyp = first(fypRows);
    res.json({
      success: true,
      cards: {
        myComplaints: first(complaintRows).my_complaints || 0,
        pendingComplaints: first(complaintRows).pending_complaints || 0,
        registeredEvents: first(eventRows).registered_events || 0,
        upcomingEvents: first(eventRows).upcoming_events || 0,
        fypStatus: fyp.status || 'Not submitted',
        fypProgress: fyp.progress || 0,
        notifications: first(notificationRows).unread_notifications || 0,
      },
      sections: {
        recentComplaints,
        upcomingRegisteredEvents,
        fyp,
        announcements,
        timeline,
      },
    });
  } catch (error) {
    next(error);
  }
};
