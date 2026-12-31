function ErrorBox({ text }) {
  if (!text) return null;

  return (
    <p role="alert" className="my-4 rounded-lg bg-error-primary p-3 text-sm font-medium text-error-primary">
      {text}
    </p>
  );
}

export default ErrorBox;
