
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
// import Services from "./Services";

const slides = [
  {
    subtitle: "Welcome to GROWTH ASSESTS LIMITED",
    title: "We Also Invest in Early Stage Cryptocurrencies",
    description:
      "Discover investment opportunities across emerging financial technologies and digital assets.",
  },
  {
    subtitle: "SMART INVESTMENT STRATEGIES",
    title: "Invest in the Future of Technology",
    description:
      "Explore opportunities in innovative businesses and emerging technologies.",
  },
  {
    subtitle: "BUILDING WEALTH THROUGH INNOVATION",
    title: "Building a Better Investment Experience",
    description:
      "Learn about investment strategies, financial markets and portfolio management.",
  },
];

const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-[#06172c] text-white flex items-center justify-center">

      {/* FULL SCREEN BACKGROUND VIDEO */}
      <div className="absolute inset-0 z-0">

        <video
          autoPlay
          muted
          loop
          playsInline
          poster="/hero-poster.jpg"
          className="absolute inset-0 w-full h-200 object-cover"
        >
          <source
            src="/Videos/hero2-video.mp4"
            type="video/mp4"
          />
        </video>

        {/* DARK OVERLAY */}
        <div className="absolute inset-0 bg-[#06172c]/75" />

        {/* GRADIENT OVERLAY */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#06172c]/30 via-[#06172c]/60 to-[#06172c]/30" />

        {/* BOTTOM GRADIENT */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#06172c]/30 via-transparent to-[#06172c]/30" />

      </div>

      {/* ANIMATED BACKGROUND EFFECTS */}
      <div className="absolute inset-0 z-[1] pointer-events-none">

        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px]" />

        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px]" />

        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:60px_60px]" />

      </div>

      {/* HERO TEXT CONTENT */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 lg:px-12 py-32">

        <div
          key={currentSlide}
          className="max-w-4xl hero-content"
        >

          {/* SUBTITLE */}
          <p className="text-emerald-400 uppercase tracking-[4px] text-xs sm:text-sm font-semibold mb-7 hero-subtitle">

            {/* <span className="inline-block w-10 h-[2px] bg-emerald-400 mr-3 align-middle" /> */}

            {slides[currentSlide].subtitle}

          </p>

          {/* MAIN HEADING */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold leading-tight tracking-tight mb-8 hero-heading">

            {slides[currentSlide].title}

          </h1>

          {/* DESCRIPTION */}
          <p className="text-gray-200 text-base sm:text-lg md:text-xl leading-relaxed max-w-2xl mb-10 hero-description">

            {slides[currentSlide].description}

          </p>

          {/* CTA BUTTONS */}
          <div className="flex flex-col sm:flex-row gap-5 hero-buttons">

            <Link
              to="/register"
              className="inline-flex justify-center items-center bg-emerald-600 hover:bg-emerald-700 text-white px-9 py-4 font-bold transition-all duration-300 hover:-translate-y-1 shadow-xl shadow-emerald-600/30"
            >
              Register
              <span className="ml-3">→</span>
            </Link>

            {/* <Link
              to="/contact"
              className="inline-flex justify-center items-center border border-white/60 bg-white/5 backdrop-blur-md text-white hover:bg-white hover:text-[#06172c] px-9 py-4 font-bold transition-all duration-300 hover:-translate-y-1"
            >
              CONTACT US
            </Link> */}

          </div>

          {/* SLIDER INDICATORS */}
          <div className="flex items-center gap-3 mt-16">

            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                aria-label={`Show slide ${index + 1}`}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  currentSlide === index
                    ? "w-12 bg-emerald-400"
                    : "w-5 bg-white/40 hover:bg-white"
                }`}
              />
            ))}

            <span className="text-gray-300 text-xs ml-3 tracking-widest">
              0{currentSlide + 1} / 0{slides.length}
            </span>

          </div>

        </div>

      </div>
      
    </section>

    
  );
};

export default Hero;
