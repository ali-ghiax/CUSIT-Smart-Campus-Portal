import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import FormInput from '../../components/FormInput';
import Loader from '../../components/Loader';
import { useAuth } from '../../context/AuthContext';
import campusPhoto from '../../assets/cusit-campus-login.jpeg';

const cusitLogoUrl = 'https://cityuniversity.edu.pk/wp-content/uploads/2021/06/cusit-logo-white.png';

const Login = () => {
  const { login, user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: 'admin@cusit.edu.pk',
      password: 'Admin@123',
    },
  });

  if (loading) return <Loader fullScreen />;
  if (isAuthenticated) return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />;

  const onSubmit = async (values) => {
    const loggedInUser = await login(values);
    navigate(loggedInUser.role === 'admin' ? '/admin' : '/student', { replace: true });
  };

  return (
    <main className="relative h-[100dvh] overflow-hidden bg-primary">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${campusPhoto})` }} />
      <div className="absolute inset-0 bg-slate-950/70" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(20,184,166,0.22),transparent_32%),linear-gradient(90deg,rgba(9,36,63,0.82),rgba(9,36,63,0.44),rgba(15,23,42,0.68))]" />

      <div className="relative z-10 grid h-full lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden h-full overflow-hidden px-12 py-8 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="relative flex items-center gap-3">
            <div className="flex h-14 w-28 items-center justify-center rounded-2xl bg-white/12 px-3">
              <img src={cusitLogoUrl} alt="CUSIT logo" className="max-h-10 w-auto object-contain" />
            </div>
            <div>
              <p className="text-sm font-black uppercase tracking-wide">CUSIT</p>
              <p className="text-sm text-white/75">Smart Campus Portal</p>
            </div>
          </div>
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="relative max-w-xl">
            <p className="mb-4 inline-flex rounded-full bg-white/12 px-4 py-2 text-sm font-bold text-white/85">Skillathon 2026 SaaS Demo</p>
            <h1 className="text-5xl font-black leading-tight tracking-normal">One secure workspace for campus services.</h1>
            <p className="mt-6 text-lg leading-8 text-white/78">
              Complaints, events, FYP coordination, approvals, and announcements are connected in a role-based academic workflow.
            </p>
          </motion.div>
          <div className="relative grid grid-cols-3 gap-3 text-sm">
            {['JWT Auth', 'MySQL Driven', 'Responsive UI'].map((item) => (
              <div key={item} className="rounded-2xl border border-white/15 bg-white/10 p-4 font-bold backdrop-blur">
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="relative flex h-full items-center justify-center px-5 py-4">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
            <div className="mb-4 lg:hidden">
              <div className="mb-4 flex h-14 w-28 items-center justify-center rounded-2xl bg-primary px-3">
                <img src={cusitLogoUrl} alt="CUSIT logo" className="max-h-10 w-auto object-contain" />
              </div>
              <p className="text-xs font-black uppercase tracking-wide text-white/80">CUSIT Skillathon 2026</p>
            </div>
            <div className="rounded-card border border-white/50 bg-white/95 p-5 shadow-card backdrop-blur-xl sm:p-6">
              <div className="mb-5">
                <div className="mb-4 flex h-14 w-28 items-center justify-center rounded-2xl bg-primary px-3">
                  <img src={cusitLogoUrl} alt="CUSIT logo" className="max-h-10 w-auto object-contain" />
                </div>
                <h2 className="text-2xl font-black text-slate-950">Welcome back</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">Use admin credentials for full control or register as a student for personal workflows.</p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <FormInput label="Email" type="email" error={errors.email?.message} {...register('email', { required: 'Email is required' })} />
                <FormInput label="Password" type="password" error={errors.password?.message} {...register('password', { required: 'Password is required' })} />
                <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Signing in...' : 'Sign in'} <ArrowRight size={18} />
                </button>
              </form>

              <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                <p className="font-bold text-slate-900">Demo admin</p>
                <p>admin@cusit.edu.pk / Admin@123</p>
                <p className="mt-2 font-bold text-slate-900">Demo students</p>
                <p>ayesha.khan@cusit.edu.pk / Student@123</p>
              </div>

              <p className="mt-4 text-center text-sm text-slate-500">
                New student?{' '}
                <Link to="/register" className="font-bold text-primary">
                  Create account
                </Link>
              </p>
            </div>
            <p className="mt-3 text-center text-xs font-bold uppercase tracking-wide text-white/80">
              Developed by Muhammad Ali Ghias
            </p>
          </motion.div>
        </section>
      </div>
    </main>
  );
};

export default Login;
