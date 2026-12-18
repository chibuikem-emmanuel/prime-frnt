import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { fetchUserProfile, loginUser } from "../api/api";

function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback("");

    const formData = Object.fromEntries(
      new FormData(event.currentTarget).entries()
    );

    try {
      setSubmitting(true);
      const authData = await loginUser({
        email: formData.email,
        password: formData.password,
      });

      const profile = await fetchUserProfile();
      const isAdmin = Boolean(profile?.is_staff || profile?.is_superuser);

      if (onLogin) {
        await onLogin({ ...formData, authData, profile, isAdmin });
      } else {
        navigate(isAdmin ? "/admin/dashboard" : "/dashboard", { replace: true });
      }
    } catch (err) {
      setFeedback(
        err?.message || "We couldn't sign you in. Check your details and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="grid min-h-screen lg:grid-cols-[1.4fr_1fr]">
        {/* Market image */}
        <section className="relative min-h-[280px] overflow-hidden bg-slate-900 sm:min-h-[380px] lg:min-h-screen">
          <img
            src="/Images/login-image.png"
            alt="Financial market charts displayed on a mobile phone"
            className="absolute inset-0 h-full w-full object-cover px-4"
          />

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-slate-950/10"
          />
        </section>

        {/* Login form */}
        <section className="flex items-center justify-center px-6 py-14 sm:px-12 lg:px-16">
          <div className="w-full max-w-[410px]">
            {/* Growth Assets logo */}
            <Link
              to="/"
              className="mb-8 inline-flex items-center gap-3"
              aria-label="Growth Assets Limited home"
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl border border-emerald-300/50 bg-slate-900 shadow-lg">
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  aria-hidden="true"
                  className="h-8 w-8"
                >
                  <path
                    d="M7 39.5h34"
                    stroke="#D7BD79"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M12 36V25m9 11V19m9 17V14"
                    stroke="#55D6A5"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <path
                    d="m10 21 10-7 8 3 10-9"
                    stroke="#E7CC82"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M31 8h7v7"
                    stroke="#E7CC82"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>

              <span className="flex flex-col">
                <span className="font-serif text-2xl font-semibold tracking-tight text-white">
                  Growth <span className="italic text-emerald-300">Assets</span>
                </span>
                <span className="mt-0.5 text-[9px] font-medium tracking-[0.28em] text-slate-400">
                  LIMITED
                </span>
              </span>
            </Link>

            <h1 className="text-3xl font-medium text-slate-200 sm:text-4xl">
              Log into your account
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                className="font-medium text-emerald-400 hover:underline"
              >
                Register here
              </Link>
            </p>

            <form onSubmit={handleSubmit} className="mt-14 space-y-5">
              <label className="sr-only" htmlFor="email">
                Email address
              </label>

              <div className="relative">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Email address"
                  required
                  className="h-[54px] w-full rounded-lg border border-slate-700 bg-slate-900 px-4 pr-12 text-base text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-5 w-5"
                  >
                    <path d="M12 12a4.2 4.2 0 1 0 0-8.4A4.2 4.2 0 0 0 12 12Zm0 2c-4.1 0-7.4 2.1-7.4 4.7V21h14.8v-2.3c0-2.6-3.3-4.7-7.4-4.7Z" />
                  </svg>
                </span>
              </div>

              <label className="sr-only" htmlFor="password">
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Password"
                  required
                  className="h-[54px] w-full rounded-lg border border-slate-700 bg-slate-900 px-4 pr-12 text-base text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((shown) => !shown)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-emerald-400"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              <div className="flex items-center justify-between gap-4">
                <label className="flex items-center gap-2 text-sm text-slate-400">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    className="h-4 w-4 rounded border-slate-600 accent-emerald-500"
                  />
                  Remember me
                </label>

                <Link
                  to="/reset-password"
                  className="text-sm text-slate-400 hover:text-emerald-400"
                >
                  Forgot your login?{" "}
                  <span className="text-emerald-400">Reset password</span>
                </Link>
              </div>

              {feedback && (
                <p className="text-sm text-red-400" role="status">
                  {feedback}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="h-[54px] w-full rounded-lg bg-emerald-600 text-sm font-bold tracking-[0.08em] text-white transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-500 hover:shadow-lg hover:shadow-emerald-900/20 disabled:cursor-wait disabled:opacity-70"
              >
                {submitting ? "SIGNING IN…" : "SIGN IN"}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}

export default LoginPage;