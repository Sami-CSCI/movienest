function StatCard({ label, value }) {
  return (
    <div className="rounded-xl border border-secondary bg-primary p-5 shadow-xs">
      <p className="text-sm font-medium text-tertiary">{label}</p>
      <p className="mt-1 text-3xl font-bold text-primary">{value}</p>
    </div>
  );
}

export default StatCard;
