import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Button } from "@/components/base/buttons/button";
import api, { getErrorMessage } from "../api";
import { useAuth } from "../AuthContext";
import ErrorBox from "../components/ErrorBox";
import Field, { inputClass } from "../components/Field";

function Signup() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to={location.state?.from || "/dashboard"} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setErrors({});
    setSending(true);

    try {
      const res = await api.post("/auth/signup", { name, email, password });
      login(res.data);
    } catch (err) {
      setErrors(err.response?.data?.errors || {});
      setError(getErrorMessage(err));
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-bold text-primary">Create your account</h1>
      <p className="mt-2 text-tertiary">Save movies and find them again on any device.</p>
      <ErrorBox text={error} />

      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-5">
        <Field label="Name" error={errors.name}>
          <input type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Email" error={errors.email}>
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Password (at least 8 characters)" error={errors.password}>
          <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </Field>
        <Button type="submit" size="lg" isDisabled={sending}>{sending ? "Creating..." : "Sign up"}</Button>
      </form>

      <p className="mt-6 text-center text-sm text-tertiary">
        Already have an account?{" "}
        <Link to="/login" state={location.state} className="font-semibold text-brand-secondary">Log in</Link>
      </p>
    </div>
  );
}

export default Signup;
