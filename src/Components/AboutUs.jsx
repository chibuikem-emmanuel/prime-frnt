import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  ArrowUpRight,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Coins,
  Lightbulb,
  ShieldCheck,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

function useScrollReveal() {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(element);
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, isVisible];
}

const values = [
  {
    icon: ShieldCheck,
    title: "Integrity & Trust",
    description:
      "We value transparency, accountability, and ethical business practices in every professional relationship.",
  },
  {
    icon: Target,
    title: "Strategic Thinking",
    description:
      "We emphasize research, careful planning, and informed decision-making in financial activities.",
  },
  {
    icon: Lightbulb,
    title: "Innovation",
    description:
      "We explore modern financial technologies and evolving market opportunities.",
  },
  {
    icon: TrendingUp,
    title: "Long-Term Vision",
    description:
      "We believe sustainable financial development requires discipline, patience, and responsible strategies.",
  },
];

const strengths = [
  "Professional and responsible service",
  "Research-driven financial strategies",
  "Commitment to transparency",
  "Focus on informed decision-making",
  "Continuous learning and improvement",
  "Client-focused communication",
];

const incomeSources = [
  {
    title: "Real Estate",
    description:
      "Income may come from rent, property-related cash flows, or changes in an asset’s value.",
    Icon: Building2,
  },
  {
    title: "Indices",
    description:
      "Index products track groups of assets. Their value changes as the underlying markets rise or fall.",
    Icon: BarChart3,
  },
  {
    title: "Stocks",
    description:
      "Investors may receive dividends or gain if share prices rise. Returns are not assured.",
    Icon: TrendingUp,
  },
  {
    title: "Cryptos",
    description:
      "Digital asset values can change sharply. They can rise or fall, and losses are possible.",
    Icon: Coins,
  },
  {
    title: "Energies",
    description:
      "Energy prices respond to global supply, demand, and events that can move markets.",
    Icon: Zap,
  },
  {
    title: "Forex",
    description:
      "Currency values move relative to one another, creating gains or losses as exchange rates change.",
    Icon: ArrowLeftRight,
  },
];

function AboutUs() {
  const [heroRef, heroVisible] = useScrollReveal();
  const [introRef, introVisible] = useScrollReveal();
  const [valuesRef, valuesVisible] = useScrollReveal();
  const [commitmentRef, commitmentVisible] = useScrollReveal();
  const [incomeRef, incomeVisible] = useScrollReveal();

  return (
    <div className="min-h-screen bg-[#f5f8fc]">
      {/* Hero */}
      <section
        ref={heroRef}
        className="relative isolate min-h-[620px] overflow-hidden bg-[#06172c] sm:min-h-[700px]"
      >
        <img
          src="https://i.pinimg.com/736x/a0/2b/e4/a02be45eab212270a8b110329145fbf1.jpg"
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover object-center transition duration-1000 ease-out motion-reduce:transition-none ${
            heroVisible ? "scale-100 opacity-40" : "scale-110 opacity-0"
          }`}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#06172c]/95 via-[#06172c]/75 to-[#06172c]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06172c]/65 via-transparent to-[#06172c]/20" />

        <div className="relative z-10 mx-auto flex min-h-[620px] max-w-7xl items-center px-6 py-20 sm:min-h-[700px] lg:px-16">
          <div
            className={`max-w-3xl transition-all duration-700 ease-out motion-reduce:transition-none ${
              heroVisible
                ? "translate-y-0 opacity-100"
                : "translate-y-8 opacity-0"
            }`}
          >
            <span className="mb-6 inline-block text-sm font-semibold uppercase tracking-[4px] text-emerald-300">
              About Growth Assets Limited
            </span>

            <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
              Building a Future Through
              <span className="text-emerald-400">
                {" "}Financial Innovation.
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-gray-200 sm:text-lg">
              Discover Growth Assets Ltd, our business philosophy, our values, and our
              commitment to professional financial services.
            </p>

            <Link
              to="/contact"
              className="mt-9 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-8 py-4 font-semibold text-white transition duration-300 hover:-translate-y-1 hover:bg-emerald-700 hover:shadow-lg hover:shadow-emerald-950/30"
            >
              Contact Us
              <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* About introduction */}
      <section
        ref={introRef}
        className="px-6 py-20 md:py-28 lg:px-16"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <div
            className={`relative transition-all duration-700 ${
              introVisible
                ? "translate-x-0 opacity-100"
                : "-translate-x-8 opacity-0"
            }`}
          >
            <img
              src="https://images.pexels.com/photos/7691759/pexels-photo-7691759.jpeg"
              alt="Financial professionals working together"
              className="h-[350px] w-full rounded-2xl object-cover shadow-xl md:h-[500px]"
            />

            <div className="absolute -bottom-6 -right-3 max-w-[230px] rounded-xl bg-[#06172c] p-6 text-white shadow-xl md:-right-6 md:p-8">
              <BriefcaseBusiness
                className="mb-3 text-emerald-400"
                size={32}
              />
              <h2 className="text-xl font-bold">Growth Assets</h2>
              <p className="mt-2 text-sm text-gray-300">
                Professional financial services and investment insights.
              </p>
            </div>
          </div>

          <div
            className={`pt-6 transition-all duration-700 delay-150 lg:pt-0 ${
              introVisible
                ? "translate-x-0 opacity-100"
                : "translate-x-8 opacity-0"
            }`}
          >
            <span className="text-sm font-bold uppercase tracking-[3px] text-emerald-600">
              Who We Are
            </span>

            <h2 className="mb-7 mt-4 text-3xl font-bold leading-tight text-[#06172c] md:text-5xl">
              Welcome to Growth Assets Ltd
            </h2>

            <p className="mb-5 leading-8 text-gray-600">
              At Growth Assets, we believe that financial development begins with
              knowledge, discipline, research, and informed decision-making.
              Our goal is to provide a professional experience centered on
              responsible financial practices.
            </p>

            <p className="mb-8 leading-8 text-gray-600">
              We focus on understanding financial markets, examining potential
              opportunities, and providing information that supports informed
              decisions. Our philosophy emphasizes transparency,
              accountability, and a long-term perspective.
            </p>

            <div className="grid gap-5 sm:grid-cols-2">
              {[
                "Professional Standards",
                "Client Commitment",
                "Transparency",
                "Strategic Research",
              ].map((item, index) => (
                <div
                  key={item}
                  style={{ transitionDelay: `${index * 80}ms` }}
                  className={`flex items-center gap-3 transition-all duration-500 ${
                    introVisible
                      ? "translate-y-0 opacity-100"
                      : "translate-y-4 opacity-0"
                  }`}
                >
                  <CheckCircle2 className="shrink-0 text-emerald-600" />
                  <span className="font-medium text-gray-700">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Core values */}
      <section
        ref={valuesRef}
        className="bg-white px-6 py-20 md:py-28 lg:px-16"
      >
        <div className="mx-auto max-w-7xl">
          <div
            className={`mx-auto mb-14 max-w-2xl text-center transition-all duration-700 ${
              valuesVisible
                ? "translate-y-0 opacity-100"
                : "translate-y-6 opacity-0"
            }`}
          >
            <span className="text-sm font-bold uppercase tracking-[3px] text-emerald-600">
              Our Core Values
            </span>

            <h2 className="mt-4 text-3xl font-bold text-[#06172c] md:text-5xl">
              The Principles That Guide Us
            </h2>

            <p className="mt-5 leading-7 text-gray-500">
              Our values shape how we work, communicate, and approach financial
              opportunities.
            </p>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, description }, index) => (
              <article
                key={title}
                style={{ transitionDelay: `${index * 100}ms` }}
                className={`group rounded-2xl border border-gray-100 bg-[#f7fafc] p-8 shadow-sm transition-all duration-700 hover:-translate-y-2 hover:bg-[#06172c] hover:shadow-xl ${
                  valuesVisible
                    ? "translate-y-0 opacity-100"
                    : "translate-y-8 opacity-0"
                }`}
              >
                <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-100 transition group-hover:bg-emerald-500/20">
                  <Icon
                    size={28}
                    className="text-emerald-600 transition group-hover:text-emerald-400"
                  />
                </div>

                <h3 className="mb-4 text-xl font-bold text-[#06172c] transition group-hover:text-white">
                  {title}
                </h3>

                <p className="text-sm leading-7 text-gray-500 transition group-hover:text-gray-300">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Our commitment */}
      <section
        ref={commitmentRef}
        className="bg-[#06172c] px-6 py-20 md:py-28 lg:px-16"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <div
            className={`transition-all duration-700 ${
              commitmentVisible
                ? "translate-x-0 opacity-100"
                : "-translate-x-8 opacity-0"
            }`}
          >
            <span className="text-sm font-bold uppercase tracking-[3px] text-emerald-400">
              Our Commitment
            </span>

            <h2 className="mb-7 mt-4 text-3xl font-bold leading-tight text-white md:text-5xl">
              Professionalism, Responsibility and Transparency
            </h2>

            <p className="mb-6 leading-8 text-gray-300">
              We understand that trust is an important part of every business
              relationship. We aim to maintain professional standards,
              communicate clearly, and treat clients with respect.
            </p>

            <p className="leading-8 text-gray-300">
              Financial markets involve uncertainty and risk. We believe that
              responsible practices, clear information, and an understanding of
              potential risks are essential to informed financial decisions.
            </p>
          </div>

          <div
            className={`rounded-2xl border border-emerald-500/20 bg-[#0b2542] p-8 transition-all duration-700 delay-150 md:p-10 ${
              commitmentVisible
                ? "translate-x-0 opacity-100"
                : "translate-x-8 opacity-0"
            }`}
          >
            <h3 className="mb-8 text-2xl font-bold text-white">
              What Defines Our Approach?
            </h3>

            <div className="space-y-6">
              {strengths.map((item, index) => (
                <div
                  key={item}
                  style={{ transitionDelay: `${index * 70}ms` }}
                  className={`flex items-center gap-4 transition-all duration-500 ${
                    commitmentVisible
                      ? "translate-y-0 opacity-100"
                      : "translate-y-3 opacity-0"
                  }`}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/10">
                    <CheckCircle2 className="text-emerald-400" size={18} />
                  </div>
                  <p className="text-sm text-gray-300 md:text-base">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How income may be generated */}
      <section
        ref={incomeRef}
        className="overflow-hidden bg-[#dce7eb] px-6 py-20 sm:px-10 md:py-28 lg:px-16"
      >
        <div className="mx-auto max-w-7xl">
          <header
            className={`mx-auto max-w-3xl text-center transition-all duration-700 ${
              incomeVisible
                ? "translate-y-0 opacity-100"
                : "translate-y-6 opacity-0"
            }`}
          >

            <h2 className="mt-4 font-serif text-4xl leading-tight text-[#153b40] sm:text-5xl">
              How We Generate Income
            </h2>

            <p className="mt-5 text-base leading-8 text-[#617276] sm:text-lg">
              Different markets have different potential sources of income and
              different risks. Here are the asset classes Growth Assets explores.
            </p>
          </header>

          <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {incomeSources.map(({ title, description, Icon }, index) => (
              <article
                key={title}
                style={{
                  transitionDelay: incomeVisible ? `${index * 100}ms` : "0ms",
                }}
                className={`group min-h-[270px] border border-white bg-white p-8 text-[#06172c] shadow-sm transition-all duration-500 hover:-translate-y-2 hover:border-[#06172c] hover:bg-[#06172c] hover:shadow-xl sm:p-10 ${
                  incomeVisible
                    ? "translate-y-0 opacity-100"
                    : "translate-y-8 opacity-0"
                }`}
              >
                <Icon
                  size={42}
                  strokeWidth={1.6}
                  className="text-[#14798b] transition-colors duration-300 group-hover:text-emerald-400"
                  aria-hidden="true"
                />

                <h3 className="mt-8 font-serif text-2xl font-semibold text-[#153b40] transition-colors duration-300 group-hover:text-white">
                  {title}
                </h3>

                <p className="mt-4 leading-7 text-gray-600 transition-colors duration-300 group-hover:text-gray-300">
                  {description}
                </p>
              </article>
            ))}
          </div>

        </div>
      </section>
    </div>
  );
}
export default AboutUs