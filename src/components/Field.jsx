export const inputClass =
  "w-full rounded-lg border border-primary bg-primary px-3.5 py-2.5 text-primary shadow-xs outline-none focus:border-brand focus:ring-2 focus:ring-brand";

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-secondary">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-sm text-error-primary">{error}</span>}
    </label>
  );
}

export default Field;
