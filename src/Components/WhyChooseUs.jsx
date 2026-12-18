import {
  Users,
  SlidersHorizontal,
  ShieldCheck,
  Grid3X3,
} from "lucide-react";

const features = [
  {
    title: "Best Minds",
    description:
      "Our team of analysts and traders have the deepest and broadest experience in the financial markets, and especially in the blockchain ecosystem.",
    icon: Users,
  },
  {
    title: "Unique Asset Classes",
    description:
      "Primevestcapitallimited looks for tokens that incentivize the core actions of a protocol and/or excel in developing novel mechanisms for smart contracts.",
    icon: SlidersHorizontal,
  },
  {
    title: "Strategic Approach",
    description:
      "We focus on identifying promising opportunities through careful research, market analysis, and effective investment strategies.",
    icon: ShieldCheck,
  },
  {
    title: "Venture Backed",
    description:
      "Over $400 million in assets from several traditional VC firms from Silicon Valley have been injected into the Primevestcapitallimited project.",
    icon: Grid3X3,
  },
];

function WhyChooseUs() {
  return (
    <section className="bg-[#f7f7f5] px-5 py-20 md:px-10 lg:py-24">
      <div className="mx-auto max-w-6xl">

        {/* Heading */}
        <div className="mb-14 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#151515] md:text-4xl">
            Why Choose Primevest?
          </h2>

          <div className="mx-auto mt-5 h-[2px] w-20 bg-gray-300" />

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-gray-500 md:text-lg">
            There are countless reasons why we stand out amongst
            other investment firms, and our direct competition.
            Here are some of those reasons:
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div
                key={index}
                className="group flex min-h-[210px] items-start gap-7 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg md:p-10"
              >
                {/* Icon */}
                <div className="shrink-0 pt-1 text-gray-800">
                  <Icon
                    size={48}
                    strokeWidth={1.2}
                  />
                </div>

                {/* Content */}
                <div>
                  <h3 className="mb-3 text-xl font-semibold text-[#171717]">
                    {feature.title}
                  </h3>

                  <p className="text-[15px] leading-8 text-gray-500">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
export default WhyChooseUs;