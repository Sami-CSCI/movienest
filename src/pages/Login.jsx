import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Button } from "@/components/base/buttons/button";
import api, { getErrorMessage } from "../api";
import { useAuth } from "../AuthContext";
import ErrorBox from "../components/ErrorBox";
import Field, { inputClass } from "../components/Field";

function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to={location.state?.from || "/dashboard"} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSending(true);

    try {
      const res = await api.post("/auth/login", { email, password });
      login(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-bold text-primary">Log in</h1>
      <p className="mt-2 text-tertiary">Welcome back. Your favourites are waiting.</p>
      <ErrorBox text={error} />

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
        <Field label="Email">
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Password">
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </Field>
        <Button type="submit" size="lg" isDisabled={sending}>{sending ? "Logging in..." : "Log in"}</Button>
      </form>

      <p className="mt-6 text-center text-sm text-tertiary">
        No account yet?{" "}
        <Link to="/signup" state={location.state} className="font-semibold text-brand-secondary">Sign up</Link>
      </p>
    </div>
  );
}

export default Login;
