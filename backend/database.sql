CREATE DATABASE IF NOT EXISTS cusit_smart_campus
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE cusit_smart_campus;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS notification_reads;
DROP TABLE IF EXISTS announcements;
DROP TABLE IF EXISTS milestones;
DROP TABLE IF EXISTS fyp_members;
DROP TABLE IF EXISTS fyp_groups;
DROP TABLE IF EXISTS supervisors;
DROP TABLE IF EXISTS event_registrations;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'student') NOT NULL DEFAULT 'student',
  department VARCHAR(120),
  semester VARCHAR(40),
  registration_no VARCHAR(80) UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE complaints (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  category ENUM('IT Support', 'Hostel', 'Transport', 'Examination', 'Accounts', 'Academics', 'Library', 'Other') NOT NULL,
  priority ENUM('Low', 'Medium', 'High', 'Urgent') NOT NULL DEFAULT 'Medium',
  description TEXT NOT NULL,
  status ENUM('Pending', 'In Progress', 'Resolved', 'Rejected', 'Escalated') NOT NULL DEFAULT 'Pending',
  admin_response TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_complaints_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  venue VARCHAR(160) NOT NULL,
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  total_seats INT NOT NULL,
  registered_seats INT NOT NULL DEFAULT 0,
  status ENUM('Open', 'Full', 'Closed', 'Cancelled') NOT NULL DEFAULT 'Open',
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_events_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT chk_events_seats CHECK (total_seats > 0),
  CONSTRAINT chk_events_registered CHECK (registered_seats >= 0 AND registered_seats <= total_seats)
) ENGINE=InnoDB;

CREATE TABLE event_registrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  user_id INT NOT NULL,
  status ENUM('Registered', 'Cancelled', 'Attended') NOT NULL DEFAULT 'Registered',
  registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_registrations_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  CONSTRAINT fk_registrations_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uq_event_user (event_id, user_id)
) ENGINE=InnoDB;

CREATE TABLE supervisors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  department VARCHAR(120) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE fyp_groups (
  id INT AUTO_INCREMENT PRIMARY KEY,
  group_name VARCHAR(160) NOT NULL,
  project_title VARCHAR(220) NOT NULL,
  project_description TEXT NOT NULL,
  leader_id INT NOT NULL,
  supervisor_id INT NULL,
  status ENUM('Pending', 'In Review', 'Approved', 'Rejected', 'Completed') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_fyp_leader FOREIGN KEY (leader_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_fyp_supervisor FOREIGN KEY (supervisor_id) REFERENCES supervisors(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE fyp_members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  group_id INT NOT NULL,
  user_id INT NOT NULL,
  role ENUM('Leader', 'Member') NOT NULL DEFAULT 'Member',
  CONSTRAINT fk_fyp_members_group FOREIGN KEY (group_id) REFERENCES fyp_groups(id) ON DELETE CASCADE,
  CONSTRAINT fk_fyp_members_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uq_fyp_group_user (group_id, user_id)
) ENGINE=InnoDB;

CREATE TABLE milestones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  group_id INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  due_date DATE NOT NULL,
  status ENUM('Pending', 'Submitted', 'Approved', 'Needs Revision') NOT NULL DEFAULT 'Pending',
  remarks TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_milestones_group FOREIGN KEY (group_id) REFERENCES fyp_groups(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE announcements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  priority ENUM('Normal', 'Important', 'Urgent') NOT NULL DEFAULT 'Normal',
  audience ENUM('All', 'Students', 'Admins') NOT NULL DEFAULT 'All',
  expiry_date DATE NULL,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_announcements_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE notification_reads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  announcement_id INT NOT NULL,
  user_id INT NOT NULL,
  read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reads_announcement FOREIGN KEY (announcement_id) REFERENCES announcements(id) ON DELETE CASCADE,
  CONSTRAINT fk_reads_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uq_announcement_user (announcement_id, user_id)
) ENGINE=InnoDB;

INSERT INTO users (id, name, email, password, role, department, semester, registration_no) VALUES
(1, 'CUSIT Admin', 'admin@cusit.edu.pk', '$2b$10$y2xx97Kq/IbCjPzDyiLEkum6SQTEjUesgvd/FuInl8sCcpL7IJoqW', 'admin', 'Administration', NULL, NULL),
(2, 'Ayesha Khan', 'ayesha.khan@cusit.edu.pk', '$2b$10$qZRd.he.LRjuevecjQzh/OBoekAjqngkRmRca54GY8AuODTuMwDXC', 'student', 'Computer Science', '6th', 'CUSIT-BSCS-2022-001'),
(3, 'Haris Ali', 'haris.ali@cusit.edu.pk', '$2b$10$qZRd.he.LRjuevecjQzh/OBoekAjqngkRmRca54GY8AuODTuMwDXC', 'student', 'Software Engineering', '6th', 'CUSIT-BSSE-2022-014'),
(4, 'Mina Shah', 'mina.shah@cusit.edu.pk', '$2b$10$qZRd.he.LRjuevecjQzh/OBoekAjqngkRmRca54GY8AuODTuMwDXC', 'student', 'Computer Science', '8th', 'CUSIT-BSCS-2021-022'),
(5, 'Zain Ullah', 'zain.ullah@cusit.edu.pk', '$2b$10$qZRd.he.LRjuevecjQzh/OBoekAjqngkRmRca54GY8AuODTuMwDXC', 'student', 'Data Science', '4th', 'CUSIT-BSDS-2023-008'),
(6, 'Sara Noor', 'sara.noor@cusit.edu.pk', '$2b$10$qZRd.he.LRjuevecjQzh/OBoekAjqngkRmRca54GY8AuODTuMwDXC', 'student', 'Artificial Intelligence', '8th', 'CUSIT-BSAI-2021-033');

INSERT INTO supervisors (id, name, email, department) VALUES
(1, 'Dr. Farhan Ahmed', 'farhan.ahmed@cusit.edu.pk', 'Computer Science'),
(2, 'Dr. Saima Noor', 'saima.noor@cusit.edu.pk', 'Software Engineering'),
(3, 'Engr. Kamran Yousaf', 'kamran.yousaf@cusit.edu.pk', 'Artificial Intelligence');

INSERT INTO complaints (id, user_id, title, category, priority, description, status, admin_response, created_at, updated_at) VALUES
(1, 2, 'WiFi disconnects in CS lab', 'IT Support', 'High', 'The lab network disconnects every few minutes during practical work.', 'In Progress', 'IT team has started a diagnostic check for the second-floor router.', '2026-05-01 09:10:00', '2026-05-06 12:30:00'),
(2, 3, 'Bus route delay near Hayatabad', 'Transport', 'Medium', 'The morning bus arrives late at Hayatabad stop almost daily.', 'Pending', NULL, '2026-05-03 08:20:00', '2026-05-03 08:20:00'),
(3, 4, 'Transcript fee challan issue', 'Accounts', 'Urgent', 'The portal shows paid status but accounts office cannot verify my challan.', 'Escalated', 'Escalated to accounts manager for payment reconciliation.', '2026-05-04 11:45:00', '2026-05-07 14:10:00'),
(4, 5, 'Library database access expired', 'Library', 'Low', 'Digital library access asks for renewal even though semester is active.', 'Resolved', 'Access has been renewed through the library subscription panel.', '2026-04-22 16:05:00', '2026-04-25 10:20:00'),
(5, 6, 'FYP room projector not working', 'Academics', 'High', 'The FYP presentation room projector does not detect HDMI input.', 'Rejected', 'Room equipment was tested and found operational; please book technical support before presentation.', '2026-05-08 13:25:00', '2026-05-10 09:40:00');

INSERT INTO events (id, title, description, venue, event_date, start_time, end_time, total_seats, registered_seats, status, created_by) VALUES
(1, 'Skillathon 2026 Orientation', 'Kickoff briefing for CUSIT Skillathon participants, rules, judging criteria, and project tracks.', 'Main Auditorium', '2026-06-08', '10:00:00', '12:00:00', 120, 3, 'Open', 1),
(2, 'AI in Campus Automation Workshop', 'Hands-on workshop on using AI for smart campus services and academic workflows.', 'CS Lab 2', '2026-06-21', '11:00:00', '14:00:00', 35, 2, 'Open', 1),
(3, 'Final Year Project Expo', 'FYP showcase with faculty panels, industry guests, and project feedback sessions.', 'Innovation Hall', '2026-07-04', '09:30:00', '16:00:00', 80, 1, 'Open', 1),
(4, 'Cybersecurity Awareness Seminar', 'Awareness session on secure passwords, phishing, and safe academic account usage.', 'Seminar Room B', '2026-07-18', '13:00:00', '15:00:00', 60, 0, 'Open', 1);

INSERT INTO event_registrations (id, event_id, user_id, status, registered_at) VALUES
(1, 1, 2, 'Registered', '2026-05-09 09:00:00'),
(2, 1, 3, 'Registered', '2026-05-09 09:05:00'),
(3, 1, 5, 'Registered', '2026-05-10 11:15:00'),
(4, 2, 2, 'Registered', '2026-05-10 12:25:00'),
(5, 2, 4, 'Registered', '2026-05-11 08:45:00'),
(6, 3, 6, 'Registered', '2026-05-11 10:30:00');

INSERT INTO fyp_groups (id, group_name, project_title, project_description, leader_id, supervisor_id, status, created_at, updated_at) VALUES
(1, 'Code Nexus', 'AI Complaint Routing for Smart Campus', 'A machine-assisted complaint routing system that detects urgency and suggests responsible departments.', 2, 1, 'Approved', '2026-04-15 10:00:00', '2026-05-05 09:30:00'),
(2, 'Campus Sync', 'Unified Event and Attendance Platform', 'A centralized event registration platform with QR attendance and seat analytics.', 4, 2, 'Pending', '2026-05-02 14:20:00', '2026-05-02 14:20:00'),
(3, 'Insight Lab', 'Predictive FYP Milestone Tracker', 'A dashboard that predicts milestone delays from submission patterns and supervisor feedback.', 6, 3, 'In Review', '2026-05-06 11:10:00', '2026-05-08 15:30:00');

INSERT INTO fyp_members (group_id, user_id, role) VALUES
(1, 2, 'Leader'),
(1, 3, 'Member'),
(2, 4, 'Leader'),
(2, 5, 'Member'),
(3, 6, 'Leader');

INSERT INTO milestones (id, group_id, title, description, due_date, status, remarks) VALUES
(1, 1, 'Proposal Defense', 'Submit and defend the approved FYP proposal.', '2026-05-25', 'Approved', 'Proposal accepted with minor scope clarifications.'),
(2, 1, 'SRS Submission', 'Upload complete software requirements specification.', '2026-06-10', 'Submitted', 'Under faculty review.'),
(3, 2, 'Proposal Review', 'Initial review of problem statement and expected deliverables.', '2026-05-28', 'Pending', NULL),
(4, 3, 'Literature Survey', 'Submit related work, gap analysis, and methodology notes.', '2026-06-01', 'Needs Revision', 'Add more recent references and improve evaluation plan.'),
(5, 3, 'Prototype Sprint', 'Prepare initial working prototype for supervisor demo.', '2026-06-20', 'Pending', NULL);

INSERT INTO announcements (id, title, message, priority, audience, expiry_date, created_by, created_at, updated_at) VALUES
(1, 'Skillathon registration verification', 'All Skillathon teams must verify their registration records with the department coordinator before the orientation.', 'Urgent', 'Students', '2026-06-07', 1, '2026-05-09 09:15:00', '2026-05-09 09:15:00'),
(2, 'Library digital access renewed', 'Digital library subscriptions have been renewed for all active students for the summer term.', 'Normal', 'All', '2026-07-31', 1, '2026-05-06 12:00:00', '2026-05-06 12:00:00'),
(3, 'FYP supervisor allocation window', 'Approved FYP groups should confirm supervisor availability before the next milestone review.', 'Important', 'Students', '2026-06-15', 1, '2026-05-08 10:20:00', '2026-05-08 10:20:00'),
(4, 'Admin data cleanup drive', 'Department admins should close resolved complaints and archive outdated event records this week.', 'Important', 'Admins', '2026-05-31', 1, '2026-05-05 13:40:00', '2026-05-05 13:40:00'),
(5, 'Old examination notice', 'This expired notice is included to demonstrate expiry-date filtering in the student announcement feed.', 'Normal', 'Students', '2026-04-30', 1, '2026-04-15 08:30:00', '2026-04-15 08:30:00');

INSERT INTO notification_reads (announcement_id, user_id, read_at) VALUES
(2, 2, '2026-05-07 10:00:00'),
(3, 2, '2026-05-09 13:15:00'),
(2, 3, '2026-05-07 10:10:00');
