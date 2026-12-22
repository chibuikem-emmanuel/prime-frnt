
import {
  CheckCircle2,
  Play,
} from "lucide-react";

import { Link } from "react-router-dom";

const Welcome = () => {
  const features = [
    "Professional team",
    "Have been certified",
    "Quality of our research",
    "Breadth of our capabilities",
    "Trustworthy",
    "High integrity",
    "Providing the best service",
    "Global reach of our business",
  ];

  return (
    <section className="bg-white py-20 md:py-28 px-6 lg:px-16">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

        {/* LEFT IMAGE */}
        <div className="relative group">
          <img
            src="https://images.pexels.com/photos/4911663/pexels-photo-4911663.jpeg"
            alt="Business professional"
            className="w-full h-[350px] md:h-[480px] object-cover shadow-lg"
          />

          {/* Play Button */}
          <button
            type="button"
            aria-label="Play company introduction"
            className="absolute -right-5 top-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-[#268d91] text-white flex items-center justify-center shadow-lg hover:bg-slate-800 transition duration-300"
          >
            <Play size={25} fill="white" />
          </button>
        </div>

        {/* RIGHT CONTENT */}
        <div>
          <p className="text-[#268d91] font-semibold text-lg mb-5 font-serif">
            Welcome To Growth Assets Limited
          </p>

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-[#292929] leading-tight mb-6">
            We Aim To Be The Best Investment Manager In The World
          </h2>

          <p className="text-gray-500 text-base leading-7 mb-8">
            To be a successful trading firm through the application
            of the highest professional standards.
          </p>

          {/* Features */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 mb-9">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <CheckCircle2
                  size={18}
                  className="text-[#268d91] shrink-0"
                />

                <span className="text-gray-600 text-sm md:text-base">
                  {feature}
                </span>
              </div>
            ))}
          </div>

          {/* About Button */}
          <Link
            to="/aboutus"
            className="inline-block bg-[#268d91] hover:bg-slate-800 text-white px-9 py-4 text-sm font-bold tracking-wider transition duration-300"
          >
            ABOUT US
          </Link>
        </div>

      </div>
    </section>
  );
};

export default Welcome;
