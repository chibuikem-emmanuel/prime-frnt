import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import {
  captureReferralCodeFromUrl,
  getPendingReferralCode,
  registerUser,
} from "../api/api";

const countries = [
  "United States",
  "United Kingdom",
  "Canada",
  "Switzerland",
  "Germany",
  "France",
  "Sweden", 
  "Belgium",
  "Nigeria",
  "Ghana",
  "South Africa",

  // Persian & Central Asia
  "Iran",
  "Afghanistan",
  "Tajikistan",
  "Kurdistan",
  "Uzbekistan",
  "Kazakhstan",
  "Kyrgyzstan",
  "Turkmenistan",

  // Middle East / West Asia
  "United Arab Emirates",
  "Saudi Arabia",
  "Qatar",
  "Kuwait",
  "Bahrain",
  "Oman",
  "Turkey",
  "Iraq",
  "Jordan",
  "Lebanon",
  "Israel",
  "Palestine",
  "Syria",
  "Yemen",
  "Cyprus",
  "Armenia",
  "Azerbaijan",
  "Georgia",

  // South Asia
  "India",
  "Pakistan",
  "Bangladesh",
  "Sri Lanka",
  "Nepal",
  "Bhutan",
  "Maldives",

  // East Asia
  "China",
  "Japan",
  "South Korea",
  "North Korea",
  "Taiwan",
  "Hong Kong",
  "Macau",
  "Mongolia",

  // Southeast Asia
  "Singapore",
  "Malaysia",
  "Thailand",
  "Vietnam",
  "Indonesia",
  "Philippines",
  "Cambodia",
  "Laos",
  "Myanmar",
  "Brunei",
  "Timor-Leste",
];

const inputClasses =
  "mt-2 min-h-14 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/10";

function RegisterPage({ onRegister }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [referredBy, setReferredBy] = useState(() => getPendingReferralCode());
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: "error" | "success", text: string }
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const refParam =
      searchParams.get("ref") ||
      searchParams.get("referral") ||
      searchParams.get("referred_by");
    if (refParam) {
      const clean = refParam.trim();
      captureReferralCodeFromUrl(`?ref=${encodeURIComponent(clean)}`);
      setReferredBy(clean);
      return;
    }

    const saved = getPendingReferralCode();
    if (saved) {
      setReferredBy(saved);
    }
  }, [searchParams]);

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback(null);

    const form = event.currentTarget;
    const raw = Object.fromEntries(new FormData(form).entries());

    if (raw.password !== raw.confirmPassword) {
      setFeedback({ type: "error", text: "Your passwords do not match." });
      return;
    }

    const baseUsername = String(raw.fullName || "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    const emailPrefix = String(raw.email || "")
      .split("@")[0]
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    const username = baseUsername || emailPrefix || `user${Date.now()}`;

    const cleanRef = String(
      raw.referredBy || referredBy || getPendingReferralCode() || ""
    ).trim();

    const payload = {
      username,
      full_name: raw.fullName,
      email: raw.email,
      password: raw.password,
      phone_number: raw.phone,
      country: raw.country,
      ...(cleanRef ? { referred_by: cleanRef } : {}),
    };

    try {
      setSubmitting(true);
      if (onRegister) {
        await onRegister(payload);
      } else {
        await registerUser(payload);
      }
      setFeedback({ type: "success", text: "Your account has been created." });
      form.reset();
      setReferredBy("");
      navigate("/login?registered=success", { replace: true });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "We couldn't create your account. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-slate-950 text-slate-100 lg:grid-cols-[1.08fr_0.92fr]">
      {/* Image and brand panel */}
      <section className="relative isolate flex min-h-[380px] flex-col justify-between overflow-hidden bg-slate-800 p-7 sm:p-10 lg:min-h-screen lg:px-16 lg:py-12">
        <img
          src="https://plus.unsplash.com/premium_photo-1661351504318-02221954f4fd?w=600&auto=format&fit=crop&q=60"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 z-0 h-full w-full object-cover object-center opacity-80"
        />

        <div className="absolute inset-0 z-[1] bg-gradient-to-r from-slate-950/85 via-slate-950/60 to-slate-950/35" />

        <Link
          to="/"
          className="relative z-10 flex w-fit items-center gap-3"
          aria-label="Growth Assets Limited home"
        >
          <span className="grid h-12 w-12 place-items-center rounded-xl border border-emerald-300/50 bg-slate-950/40 shadow-lg shadow-black/10">
            <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className="h-8 w-8">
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
            <span className="font-serif text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Growth <span className="italic text-emerald-300">Assets</span>
            </span>
            <span className="mt-0.5 text-[9px] font-medium tracking-[0.28em] text-white/65">
              LIMITED
            </span>
          </span>
        </Link>

        <div className="relative z-10 max-w-xl py-12">
          <p className="text-xs font-semibold tracking-[0.2em] text-emerald-300">
            INVEST WITH INTENTION
          </p>

          <h1 className="mt-5 font-serif text-5xl leading-[1.05] tracking-tight text-white sm:text-6xl xl:text-7xl">
            Your next chapter
            <br />
            in investing
            <br />
            <em className="font-normal text-emerald-300">starts here.</em>
          </h1>

          <p className="mt-6 max-w-md text-base leading-8 text-white/80 sm:text-lg">
            Create your Growth Assets account and take the next step toward
            your financial goals.
          </p>
        </div>
      </section>

      {/* Registration form */}
      <section className="flex min-h-screen items-center justify-center bg-slate-900 px-6 py-12 sm:px-10 lg:px-14">
        <div className="w-full max-w-lg">
          <div className="mb-8 flex items-center gap-2 text-sm text-emerald-300">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-400/10">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-4 w-4">
                <path
                  d="m5 12 4 4L19 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            Growth Assets Limited
          </div>

          <h2 className="font-serif text-4xl tracking-tight text-white sm:text-5xl">
            Create your account
          </h2>

          <p className="mt-3 text-sm text-slate-400 sm:text-base">
            Enter your details to get started.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 grid gap-5">
            <label className="block text-sm font-medium text-slate-200">
              Full name
              <input
                className={inputClasses}
                type="text"
                name="fullName"
                autoComplete="name"
                placeholder="Enter your full name"
                required
              />
            </label>

            <label className="block text-sm font-medium text-slate-200">
              Email address
              <input
                className={inputClasses}
                type="email"
                name="email"
                autoComplete="email"
                placeholder="name@example.com"
                required
              />
            </label>

            <label className="block text-sm font-medium text-slate-200">
              Password
              <span className="relative block">
                <input
                  className={`${inputClasses} pr-12`}
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="new-password"
                  placeholder="Create a password"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((shown) => !shown)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-emerald-300"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
              <span className="mt-2 block text-xs font-normal text-slate-500">
                Use at least 8 characters.
              </span>
            </label>

            <label className="block text-sm font-medium text-slate-200">
              Confirm password
              <span className="relative block">
                <input
                  className={`${inputClasses} pr-12`}
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((shown) => !shown)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-emerald-300"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            <label className="block text-sm font-medium text-slate-200">
              Phone number
              <input
                className={inputClasses}
                type="tel"
                name="phone"
                autoComplete="tel"
                placeholder="+1 (568) 000 000"
                required
              />
            </label>

            <label className="block text-sm font-medium text-slate-200">
              Country of residence
              <select
                className={`${inputClasses} appearance-none`}
                name="country"
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Choose your country
                </option>
                {countries.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-200">
              Referral ID (optional)
              <input
                className={inputClasses}
                type="text"
                name="referredBy"
                value={referredBy}
                onChange={(e) => setReferredBy(e.target.value)}
                placeholder="Enter referrer user ID if invited"
              />
            </label>

            <label className="flex items-start gap-3 text-xs leading-5 text-slate-400">
              <input
                className="mt-1 h-4 w-4 shrink-0 accent-emerald-400"
                type="checkbox"
                name="agreeToTerms"
                required
              />
              <span>
                I agree to the{" "}
                <Link className="text-emerald-300 hover:underline" to="/terms">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link className="text-emerald-300 hover:underline" to="/privacy">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            {feedback && (
              <p
                className={
                  "rounded-lg border px-4 py-3 text-sm " +
                  (feedback.type === "error"
                    ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                    : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300")
                }
                role="status"
              >
                {feedback.text}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 min-h-14 rounded-lg bg-emerald-600 px-6 text-xs font-bold tracking-[0.14em] text-white transition hover:-translate-y-0.5 hover:bg-emerald-500 hover:shadow-lg hover:shadow-emerald-950/20 disabled:cursor-wait disabled:opacity-70"
            >
              {submitting ? "CREATING ACCOUNT…" : "CREATE ACCOUNT"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-400">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-emerald-300 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default RegisterPage;