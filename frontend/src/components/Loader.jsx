const Loader = ({ label = 'Loading', fullScreen = false }) => (
  <div className={fullScreen ? 'flex min-h-screen items-center justify-center bg-slate-50' : 'flex min-h-48 items-center justify-center'}>
    <div className="text-center">
      <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-slate-200 border-t-primary" />
      <p className="mt-4 text-sm font-medium text-slate-500">{label}</p>
    </div>
  </div>
);

export default Loader;
