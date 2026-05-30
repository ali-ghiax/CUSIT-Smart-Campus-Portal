import pool from '../config/db.js';

const isPastDate = (dateValue) => {
  const eventDate = new Date(dateValue);
  const today = new Date();
  eventDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return eventDate < today;
};

export const createEvent = async (req, res, next) => {
  try {
    const { title, description, venue, event_date, start_time, end_time, total_seats, status = 'Open' } = req.body;

    const [result] = await pool.execute(
      `INSERT INTO events (title, description, venue, event_date, start_time, end_time, total_seats, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, venue, event_date, start_time, end_time, total_seats, status, req.user.id],
    );

    const [events] = await pool.execute('SELECT * FROM events WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Event created successfully', event: events[0] });
  } catch (error) {
    next(error);
  }
};

export const getEvents = async (req, res, next) => {
  try {
    const { status, q } = req.query;
    const where = [];
    const params = [];

    if (status) {
      where.push('e.status = ?');
      params.push(status);
    }
    if (q) {
      where.push('(e.title LIKE ? OR e.venue LIKE ? OR e.description LIKE ?)');
      const search = `%${q}%`;
      params.push(search, search, search);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    let sql = `
      SELECT e.*, u.name AS created_by_name, (e.total_seats - e.registered_seats) AS available_seats`;

    if (req.user.role === 'student') {
      sql += ', er.status AS my_registration_status';
    }

    sql += `
      FROM events e
      JOIN users u ON u.id = e.created_by`;

    if (req.user.role === 'student') {
      sql += ' LEFT JOIN event_registrations er ON er.event_id = e.id AND er.user_id = ?';
      params.unshift(req.user.id);
    }

    sql += ` ${whereSql} ORDER BY e.event_date ASC, e.start_time ASC`;

    const [events] = await pool.execute(sql, params);
    res.json({ success: true, events });
  } catch (error) {
    next(error);
  }
};

export const getEventById = async (req, res, next) => {
  try {
    const [events] = await pool.execute(
      `SELECT e.*, u.name AS created_by_name, (e.total_seats - e.registered_seats) AS available_seats
       FROM events e
       JOIN users u ON u.id = e.created_by
       WHERE e.id = ?`,
      [req.params.id],
    );

    if (!events.length) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    let myRegistration = null;
    if (req.user.role === 'student') {
      const [rows] = await pool.execute(
        'SELECT id, status, registered_at FROM event_registrations WHERE event_id = ? AND user_id = ? LIMIT 1',
        [req.params.id, req.user.id],
      );
      myRegistration = rows[0] || null;
    }

    res.json({ success: true, event: events[0], myRegistration });
  } catch (error) {
    next(error);
  }
};

export const updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, venue, event_date, start_time, end_time, total_seats, status = 'Open' } = req.body;

    const [existing] = await pool.execute('SELECT registered_seats FROM events WHERE id = ?', [id]);
    if (!existing.length) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    if (Number(total_seats) < existing[0].registered_seats) {
      return res.status(400).json({ success: false, message: 'Total seats cannot be less than registered seats' });
    }

    const nextStatus = Number(total_seats) === existing[0].registered_seats ? 'Full' : status;
    await pool.execute(
      `UPDATE events
       SET title = ?, description = ?, venue = ?, event_date = ?, start_time = ?, end_time = ?,
           total_seats = ?, status = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [title, description, venue, event_date, start_time, end_time, total_seats, nextStatus, id],
    );

    const [events] = await pool.execute('SELECT * FROM events WHERE id = ?', [id]);
    res.json({ success: true, message: 'Event updated', event: events[0] });
  } catch (error) {
    next(error);
  }
};

export const deleteEvent = async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM events WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    res.json({ success: true, message: 'Event deleted' });
  } catch (error) {
    next(error);
  }
};

export const registerForEvent = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [events] = await connection.execute('SELECT * FROM events WHERE id = ? FOR UPDATE', [req.params.id]);
    if (!events.length) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const event = events[0];
    if (isPastDate(event.event_date)) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Registration is closed because the event date has passed' });
    }
    if (['Full', 'Closed', 'Cancelled'].includes(event.status)) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: `Registration is not available for ${event.status.toLowerCase()} events` });
    }
    if (event.registered_seats >= event.total_seats) {
      await connection.execute("UPDATE events SET status = 'Full' WHERE id = ?", [event.id]);
      await connection.commit();
      return res.status(400).json({ success: false, message: 'Event seats are full' });
    }

    const [duplicates] = await connection.execute(
      "SELECT id FROM event_registrations WHERE event_id = ? AND user_id = ? AND status <> 'Cancelled' LIMIT 1",
      [event.id, req.user.id],
    );
    if (duplicates.length) {
      await connection.rollback();
      return res.status(409).json({ success: false, message: 'You are already registered for this event' });
    }

    await connection.execute('INSERT INTO event_registrations (event_id, user_id) VALUES (?, ?)', [event.id, req.user.id]);
    const nextRegisteredSeats = event.registered_seats + 1;
    const nextStatus = nextRegisteredSeats >= event.total_seats ? 'Full' : 'Open';
    await connection.execute('UPDATE events SET registered_seats = ?, status = ? WHERE id = ?', [
      nextRegisteredSeats,
      nextStatus,
      event.id,
    ]);

    await connection.commit();

    res.status(201).json({ success: true, message: 'Event registration successful' });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'You are already registered for this event' });
    }
    next(error);
  } finally {
    connection.release();
  }
};

export const getMyRegistrations = async (req, res, next) => {
  try {
    const [registrations] = await pool.execute(
      `SELECT er.*, e.title, e.description, e.venue, e.event_date, e.start_time, e.end_time, e.total_seats, e.registered_seats
       FROM event_registrations er
       JOIN events e ON e.id = er.event_id
       WHERE er.user_id = ?
       ORDER BY e.event_date ASC`,
      [req.user.id],
    );

    res.json({ success: true, registrations });
  } catch (error) {
    next(error);
  }
};

export const getAllRegistrations = async (req, res, next) => {
  try {
    const { q, status } = req.query;
    const where = [];
    const params = [];

    if (q) {
      where.push('(e.title LIKE ? OR e.venue LIKE ? OR u.name LIKE ? OR u.registration_no LIKE ?)');
      const search = `%${q}%`;
      params.push(search, search, search, search);
    }

    if (status) {
      where.push('er.status = ?');
      params.push(status);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [registrations] = await pool.execute(
      `SELECT er.*, e.title AS event_title, e.venue, e.event_date, e.start_time, e.end_time,
              u.name AS student_name, u.email, u.department, u.semester, u.registration_no
       FROM event_registrations er
       JOIN events e ON e.id = er.event_id
       JOIN users u ON u.id = er.user_id
       ${whereSql}
       ORDER BY er.registered_at DESC`,
      params,
    );

    res.json({ success: true, registrations });
  } catch (error) {
    next(error);
  }
};

export const getRegistrationsByEvent = async (req, res, next) => {
  try {
    const [registrations] = await pool.execute(
      `SELECT er.*, u.name, u.email, u.department, u.semester, u.registration_no
       FROM event_registrations er
       JOIN users u ON u.id = er.user_id
       WHERE er.event_id = ?
       ORDER BY er.registered_at DESC`,
      [req.params.id],
    );

    res.json({ success: true, registrations });
  } catch (error) {
    next(error);
  }
};
