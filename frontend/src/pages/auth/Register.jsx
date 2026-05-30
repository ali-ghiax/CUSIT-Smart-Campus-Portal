import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, GraduationCap } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import FormInput from '../../components/FormInput';
import Loader from '../../components/Loader';
import { useAuth } from '../../context/AuthContext';

const Register = () => {
  const { register: registerStudent, user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  if (loading) return <Loader fullScreen />;
  if (isAuthenticated) return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />;

  const onSubmit = async (values) => {
    const newUser = await registerStudent(values);
    navigate(newUser.role === 'admin' ? '/admin' : '/student', { replace: true });
  };

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <div className="mx-auto max-w-3xl">
        <Link to="/login" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-primary">
          <ArrowLeft size={17} /> Back to login
        </Link>
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-card border border-slate-200 bg-white p-7 shadow-card">
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="page-kicker">Student registration</p>
              <h1 className="mt-2 text-3xl font-black text-slate-950">Create your campus account</h1>
              <p className="mt-2 text-sm text-slate-500">Student accounts can submit complaints, register for events, manage FYP details, and read announcements.</p>
            </div>
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-white">
              <GraduationCap size={28} />
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 md:grid-cols-2">
            <FormInput label="Full Name" error={errors.name?.message} {...register('name', { required: 'Name is required', minLength: { value: 3, message: 'Name is too short' } })} />
            <FormInput label="Email" type="email" error={errors.email?.message} {...register('email', { required: 'Email is required' })} />
            <FormInput label="Department" error={errors.department?.message} {...register('department', { required: 'Department is required' })} />
            <FormInput label="Semester" error={errors.semester?.message} placeholder="6th" {...register('semester', { required: 'Semester is required' })} />
            <FormInput label="Registration No" error={errors.registration_no?.message} placeholder="CUSIT-BSCS-2026-001" {...register('registration_no', { required: 'Registration number is required' })} />
            <FormInput
              label="Password"
              type="password"
              error={errors.password?.message}
              {...register('password', {
                required: 'Password is required',
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/,
                  message: 'Use uppercase, lowercase, number, and symbol',
                },
              })}
            />
            <button type="submit" className="btn-primary md:col-span-2" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account...' : 'Create student account'} <ArrowRight size={18} />
            </button>
          </form>
        </motion.section>
      </div>
    </main>
  );
};

export default Register;
