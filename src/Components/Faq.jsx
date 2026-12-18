
import React, { useState } from "react";
import {
  ChevronDown,
  ShieldCheck,
  HelpCircle,
  MessageCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

const Faq = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const questions = [
    {
      question: "What is Growth Assets Limited ?",
      answer:
        "Growth Assets  is presented as a financial services brand focused on investment-related opportunities and financial innovation. Please ensure this description accurately reflects your company's registered activities and authorized services before publishing.",
    },
    {
      question: "How do I create an account?",
      answer:
        "Visit our website and click the Register button. Complete the registration form with your details and follow the instructions provided to set up your account.",
    },
    {
      question: "How can I make a deposit?",
      answer:
        "Log in to your account and visit the Deposit section. Follow the available payment instructions. Supported payment methods, minimum amounts, fees, and processing times should be displayed before you confirm a transaction.",
    },
    {
      question: "How do I withdraw my funds?",
      answer:
        "Log in to your account, navigate to the Withdrawal section, and follow the instructions. Withdrawal requests may be subject to identity verification, applicable fees, and processing times stated in your account terms.",
    },
    {
      question: "How long does a withdrawal take?",
      answer:
        "Processing times depend on the payment method, transaction checks, and applicable financial institution procedures. Please consult the withdrawal terms published by Growth Assets Limited for accurate timelines.",
    },
    {
      question: "Is my personal information secure?",
      answer:
        "Your privacy and the protection of your information should be handled in accordance with our privacy policy and applicable data protection requirements. Please review our Privacy Policy for details about how personal information is collected, stored, and used.",
    },
    {
      question: "Can I access my account on my mobile phone?",
      answer:
        "Yes. You can access the website through a supported mobile browser, tablet, or desktop device, provided you have an internet connection.",
    },
    {
      question: "What should I do if I forget my password?",
      answer:
        "Go to the Login page and select Forgot Password. Follow the password recovery instructions to regain access to your account.",
    },
    {
      question: "Can I lose money through investing?",
      answer:
        "Yes. All investments involve risk, but we guarrantee our steady returns because our insurance is covered and our company is registered. Past performance does not guarantee future results. Always review the relevant risks and terms before making an investment decision.",
    },
    {
      question: "How can I contact customer support?",
      answer:
        "For assistance, visit our Contact page and use the official support channels published there. Our support team can help with account-related questions and general enquiries.",
    },
  ];

  const toggleQuestion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <section
      id="faq"
      className="relative overflow-hidden bg-white py-20 md:py-28"
    >
      {/* Background decoration */}
      <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-emerald-100/60 blur-3xl" />
      <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-blue-100/40 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section heading */}
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold uppercase tracking-wider text-emerald-700">
            <HelpCircle size={17} />
            OUR FAQS
          </span>

        </div>

        <div className="grid items-start gap-12 lg:grid-cols-[0.8fr_1.2fr]">

          {/* Left information card */}
          <div className="relative overflow-hidden rounded-3xl bg-[#06172c] p-8 text-white shadow-2xl md:p-10">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-500/20 blur-2xl" />

            <div className="relative z-10">
              <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
                <ShieldCheck size={34} />
              </div>

              <h3 className="text-3xl font-bold leading-snug">
                Need More
                <span className="block text-emerald-400">Assistance?</span>
              </h3>

              <p className="mt-5 leading-7 text-gray-300">
                Couldn't find the answer you were looking for? Reach out
                through our official contact channels for further assistance.
              </p>

              <div className="my-9 h-px bg-white/10" />

              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500 text-white">
                  <MessageCircle size={23} />
                </div>

                <div>
                  <p className="text-sm text-gray-400">
                    Have another question?
                  </p>
                  <p className="font-semibold">Contact our support team</p>
                </div>
              </div>

              <Link
                to="/contact"
                className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-emerald-500 px-6 py-4 font-bold text-white transition duration-300 hover:bg-emerald-600 hover:shadow-lg hover:shadow-emerald-500/20"
              >
                Contact Us
              </Link>
            </div>
          </div>

          {/* FAQ accordion */}
          <div className="space-y-4">
            {questions.map((item, index) => (
              <div
                key={index}
                className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                  activeIndex === index
                    ? "border-emerald-300 bg-emerald-50/60 shadow-md"
                    : "border-gray-200 bg-white hover:border-emerald-200"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleQuestion(index)}
                  aria-expanded={activeIndex === index}
                  className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left md:px-6"
                >
                  <span
                    className={`text-base font-bold md:text-lg ${
                      activeIndex === index
                        ? "text-emerald-700"
                        : "text-[#06172c]"
                    }`}
                  >
                    {item.question}
                  </span>

                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                      activeIndex === index
                        ? "rotate-180 bg-emerald-600 text-white"
                        : "bg-gray-100 text-[#06172c]"
                    }`}
                  >
                    <ChevronDown size={20} />
                  </span>
                </button>

                <div
                  className={`grid transition-all duration-300 ${
                    activeIndex === index
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-6 text-sm leading-7 text-gray-600 md:px-6 md:text-base">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Faq;
