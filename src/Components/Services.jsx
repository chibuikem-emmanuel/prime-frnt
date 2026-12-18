import {
  HandCoins,
  ChartNoAxesCombined,
  ChartArea
} from "lucide-react";

const Services = () => {
  return (
    <section className="w-full bg-white py-24 px-6">

      <div className="max-w-7xl mx-auto">

        <div className="grid grid-cols-1 md:grid-cols-3 gap-14">

          {/* First Service */}
          <div>
            <HandCoins
              size={48}
              className="text-teal-700 mb-7"
            />

            <h2 className="text-2xl font-serif font-bold mb-5">
              Consultancy & Business
            </h2>

            <p className="text-gray-500 leading-8">
              We created our first sustainable investment
              and analysis system in the late 1990s and have
              been continuously developing ever since.
            </p>
          </div>

          {/* Second Service */}
          <div>
            <ChartNoAxesCombined
              size={48}
              className="text-teal-700 mb-7"
            />

            <h2 className="text-2xl font-serif font-bold mb-5">
              Financial Advice
            </h2>

            <p className="text-gray-500 leading-8">
              Leveraging on our global reach and expertise,
              we deliver market intelligence and wealth
              management know-how that matters to our clients.
            </p>
          </div>

          {/* Third Service */}
          <div>
            <ChartArea
              size={48}
              className="text-teal-700 mb-7"
            />

            <h2 className="text-2xl font-serif font-bold mb-5">
              Planning & Research
            </h2>

            <p className="text-gray-500 leading-8">
              Our investment research team covers a broad
              spectrum of financial markets and investment
              opportunities.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Services;