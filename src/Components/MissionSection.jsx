import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const missionCards = [
  {
    title: "Company Certificate",
    description: "We are duly registered and regulated, by SEC 7 ECB.",
    className: "lg:mt-[300px] bg-[#142F36]",
    delay: 0,
  },
  {
    title: "Online Trading",
    description:
      "Join us today and increase your potential profit. No need to pay commissions and our platform is active daily.",
    image:
      "https://i.pinimg.com/736x/63/82/79/63827936ed1dca60e742ab37c24adc5d.jpg",
    imageAlt: "Investment professionals reviewing market information",
    className: "lg:mt-[70px] bg-[#14798B]",
    delay: 140,
  },
  {
    title: "Secure Platform",
    description:
      "We give our traders great protection within their individual accounts, 5% to 10% referral bonus for each client referral.",
    image:
      "https://i.pinimg.com/236x/e5/58/11/e55811081f74f333d92a30b5bc4f3a5b.jpg",
    imageAlt: "A secure digital finance application",
    className: "lg:mt-0 bg-[#14798B]",
    delay: 280,
  },
];

function MissionSection() {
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
          observer.unobserve(section);
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="mission"
      className="overflow-hidden bg-[#F6F9FA] px-6 py-16 sm:px-10 lg:px-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1480px]">
        <header
          className={`max-w-3xl transition-all duration-700 ease-out ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-6 opacity-0"
          }`}
        >
          <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-[#14798B]">
            OUR PURPOSE
          </p>

          <h1 className="font-serif text-5xl tracking-[-0.035em] text-[#142F36] sm:text-6xl">
            Our mission
          </h1>

          <p className="mt-5 max-w-[720px] text-base leading-8 text-[#687579] sm:text-lg">
            Our company is on a mission to empower individual investors to take
            control of their financial lives.
          </p>
        </header>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-3">
          {missionCards.map((card) => (
            <article
              key={card.title}
              style={{
                transitionDelay: isVisible ? `${card.delay}ms` : "0ms",
              }}
              className={`overflow-hidden text-white shadow-[0_18px_40px_rgba(15,44,52,0.16)] transition-all duration-700 ease-out hover:-translate-y-2 hover:shadow-[0_26px_55px_rgba(15,44,52,0.24)] ${card.className} ${
                isVisible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-10 opacity-0"
              }`}
            >
              {card.image && (
                <div className="h-[240px] overflow-hidden sm:h-[280px]">
                  <img
                    src={card.image}
                    alt={card.imageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                  />
                </div>
              )}

              <div className="min-h-[325px] p-8 sm:p-10">
                <h2 className="font-serif text-2xl font-semibold sm:text-[27px]">
                  {card.title}
                </h2>

                <p className="mt-5 text-base leading-[1.7] text-white/80">
                  {card.description}
                </p>

                <Link
                  to="/register"
                  className="mt-6 inline-flex items-center gap-3 text-sm font-medium tracking-wide text-cyan-200 transition-all duration-200 hover:gap-4 hover:text-white"
                >
                  LEARN MORE
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
export default MissionSection