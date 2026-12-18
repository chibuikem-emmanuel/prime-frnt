import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "Starter Plan",
    rate: "5%",
    days: 3,
    minimum: "$100",
    maximum: "$4,999",
  },
  {
    name: "Standard Plan",
    rate: "7%",
    days: 5,
    minimum: "$5,000",
    maximum: "$9,999",
    featured: true,
  },
  {
    name: "Premium Plan",
    rate: "9%",
    days: 10,
    minimum: "$10,000",
    maximum: "$50,000",
  },
  {
    name: "Real Estate Plan",
    rate: "12%",
    days: 21,
    minimum: "$20,000",
    maximum: "Unlimited",
  },
];

function PlansPage() {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    if (!("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <main
      ref={sectionRef}
      className="relative isolate min-h-screen overflow-hidden bg-[#f4f8f6] px-5 py-20 text-slate-800 sm:px-8 lg:px-12"
    >
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-200/40 blur-3xl" />
        <div className="absolute right-0 top-1/2 h-80 w-80 rounded-full bg-teal-100/60 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(15,80,65,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,80,65,0.035)_1px,transparent_1px)] bg-[size:48px_48px]" />
      </div>

      <div className="mx-auto max-w-7xl">
        <header
          className={`mx-auto max-w-2xl text-center transition-all duration-700 motion-reduce:transition-none ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-800">
            OUR PLANS
          </p>

          <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight text-[#153c34] sm:text-5xl">
            Affordable Investment Plans
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
            Explore the plan details and investment ranges shown below.
          </p>
        </header>

        <div className="mt-14 grid items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan, index) => (
            <article
              key={plan.name}
              style={{ transitionDelay: `${index * 110}ms` }}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border p-7 shadow-[0_18px_50px_-28px_rgba(15,55,45,0.35)] transition-all duration-700 hover:-translate-y-2 hover:shadow-[0_26px_60px_-28px_rgba(15,55,45,0.45)] motion-reduce:transform-none motion-reduce:transition-none ${
                plan.featured
                  ? "border-emerald-950/10 bg-slate-900 text-white"
                  : "border-emerald-950/10 bg-slate-900 text-white"
              } ${
                isVisible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-8 opacity-0"
              }`}
            >
              {plan.featured && (
                <span className="absolute right-4 top-4 rounded-full bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-950">
                  Popular
                </span>
              )}

              <p
                className={`text-sm font-semibold uppercase tracking-[0.12em] ${
                  plan.featured ? "text-white" : "text-white"
                }`}
              >
                {plan.name}
              </p>

              <div className="mt-7 min-h-28">
                <p
                  className={`font-serif text-4xl font-semibold leading-tight sm:text-[2.6rem] ${
                    plan.featured ? "text-white" : "text-white"
                  }`}
                >
                  {plan.rate}
                </p>
                <p
                  className={`mt-2 text-sm leading-6 ${
                    plan.featured ? "text-white" : "text-white"
                  }`}
                >
                  Daily profit for {plan.days} days
                </p>
              </div>

              <div
                className={`my-6 h-px ${
                  plan.featured ? "bg-white/20" : "bg-emerald-950/10"
                }`}
              />

              <dl className="space-y-5 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <dt className={plan.featured ? "text-white" : "text-white"}>
                    Min investment
                  </dt>
                  <dd className="text-right font-semibold">{plan.minimum}</dd>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <dt className={plan.featured ? "text-white" : "text-white"}>
                    Max investment
                  </dt>
                  <dd className="text-right font-semibold">{plan.maximum}</dd>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <dt className={plan.featured ? "text-white" : "text-white"}>
                    Duration
                  </dt>
                  <dd className="text-right font-semibold">
                    {plan.days} {plan.days === 1 ? "day" : "days"}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <dt className={plan.featured ? "text-white" : "text-white"}>
                    ROI shown
                  </dt>
                  <dd
                    className={`text-right font-semibold ${
                      plan.featured ? "text-white" : "text-white"
                    }`}
                  >
                    {plan.rate}
                  </dd>
                </div>
              </dl>

              <Link
                to="/register"
                className={`mt-8 inline-flex min-h-12 items-center justify-center rounded-md px-5 text-xs font-bold uppercase tracking-[0.15em] transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
                  plan.featured
                    ? "bg-emerald-600 text-emerald-950 hover:bg-emerald-700"
                    : "bg-emerald-600 text-white hover:bg-emerald-700"
                }`}
              >
                Get started
              </Link>
            </article>
          ))}
        </div>

      </div>
    </main>
  );
}
export default PlansPage