const ChartCard = ({ title, action, children }) => (
  <section className="rounded-card border border-slate-200 bg-white p-5 shadow-soft">
    <div className="mb-4 flex items-center justify-between gap-4">
      <h2 className="text-base font-bold text-slate-950">{title}</h2>
      {action}
    </div>
    <div className="h-72">{children}</div>
  </section>
);

export default ChartCard;
