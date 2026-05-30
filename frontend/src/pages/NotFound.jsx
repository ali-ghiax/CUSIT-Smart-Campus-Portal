import { Link } from 'react-router-dom';

const NotFound = () => (
  <main className="grid min-h-screen place-items-center bg-slate-50 px-5">
    <section className="max-w-md rounded-card border border-slate-200 bg-white p-8 text-center shadow-card">
      <p className="page-kicker">404</p>
      <h1 className="mt-2 text-3xl font-black text-slate-950">Page not found</h1>
      <p className="mt-3 text-sm leading-6 text-slate-500">The page you opened does not exist in this campus workspace.</p>
      <Link to="/" className="btn-primary mt-6">
        Return home
      </Link>
    </section>
  </main>
);

export default NotFound;
