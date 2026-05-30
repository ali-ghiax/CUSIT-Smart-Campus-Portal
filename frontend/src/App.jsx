import { Navigate, Route, Routes } from 'react-router-dom';
import Toast from './components/Toast';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import NotFound from './pages/NotFound';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRegistrations from './pages/admin/AdminRegistrations';
import AdminStudents from './pages/admin/AdminStudents';
import ComplaintDetails from './pages/admin/ComplaintDetails';
import EventRegistrations from './pages/admin/EventRegistrations';
import FypDetails from './pages/admin/FypDetails';
import ManageAnnouncements from './pages/admin/ManageAnnouncements';
import ManageComplaints from './pages/admin/ManageComplaints';
import ManageEvents from './pages/admin/ManageEvents';
import ManageFypGroups from './pages/admin/ManageFypGroups';
import Announcements from './pages/student/Announcements';
import Events from './pages/student/Events';
import FypGroup from './pages/student/FypGroup';
import MyComplaints from './pages/student/MyComplaints';
import MyEventRegistrations from './pages/student/MyEventRegistrations';
import Profile from './pages/student/Profile';
import StudentDashboard from './pages/student/StudentDashboard';
import SubmitComplaint from './pages/student/SubmitComplaint';
import ProtectedRoute from './routes/ProtectedRoute';
import { useAuth } from './context/AuthContext';

const HomeRedirect = () => {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />;
};

const App = () => (
  <>
    <Toast />
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<DashboardLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="complaints" element={<ManageComplaints />} />
          <Route path="complaints/:id" element={<ComplaintDetails />} />
          <Route path="events" element={<ManageEvents />} />
          <Route path="registrations" element={<AdminRegistrations />} />
          <Route path="events/:id/registrations" element={<EventRegistrations />} />
          <Route path="fyp" element={<ManageFypGroups />} />
          <Route path="fyp/:id" element={<FypDetails />} />
          <Route path="announcements" element={<ManageAnnouncements />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="student" />}>
        <Route path="/student" element={<DashboardLayout />}>
          <Route index element={<StudentDashboard />} />
          <Route path="complaints/new" element={<SubmitComplaint />} />
          <Route path="complaints" element={<MyComplaints />} />
          <Route path="events" element={<Events />} />
          <Route path="registrations" element={<MyEventRegistrations />} />
          <Route path="fyp" element={<FypGroup />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  </>
);

export default App;
