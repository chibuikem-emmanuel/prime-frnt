
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageCircle,
  Headphones,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Globe,
  Navigation,
} from "lucide-react";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  // IMPORTANT: Replace this with your actual registered office address.
  const officeLocation = "Registered with official authority. 2 Burley Hill, Allestree, Derby, England, DE22 2ET.";

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Connect your backend or email service here.
    setSubmitted(true);

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  const contactInfo = [
    {
      icon: <Mail size={25} />,
      title: "Email Address",
      details: "your-email@example.com",
      description: "Send us your enquiries anytime.",
    },
    {
      icon: <Phone size={25} />,
      title: "Phone Number",
      details: "+00 000 000 0000",
      description: "Speak directly with our team.",
    },
    {
      icon: <MapPin size={25} />,
      title: "Office Location",
      details: officeLocation,
      description: "Visit our official business office.",
    },
    {
      icon: <Clock size={25} />,
      title: "Working Hours",
      details: "Monday - Friday",
      description: "Add your official support hours.",
    },
  ];

  return (
    <div className="bg-[#071426] text-white overflow-hidden">



      {/* CONTACT FORM SECTION */}
      <section
        id="contact-form"
        className="relative py-24 px-5 md:px-12 overflow-hidden"
        style={{
          backgroundImage:
            "radial-gradient(circle at 90% 10%, rgba(37,99,235,0.15), transparent 35%)",
        }}
      >

        <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/10 blur-[130px] rounded-full" />

        <div className="relative max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">

          {/* LEFT CONTENT */}
          <div>

            <p className="text-blue-400 text-sm font-bold tracking-[4px] mb-5">
              SEND US A MESSAGE
            </p>

            <h2 className="text-4xl md:text-6xl font-extrabold leading-tight mb-7">
              Let's Start A
              <span className="block text-blue-400">
                Conversation
              </span>
            </h2>

            <p className="text-slate-400 text-base md:text-lg leading-8 mb-10">
              Have a question about our services or need assistance?
              Send us a message or contact us through our online 24/7 support chat and let us know how we can help.
            </p>

            <div className="space-y-8">

              <div className="flex items-center gap-5">

                <div className="w-14 h-14 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                  <Headphones size={26} />
                </div>

                <div>
                  <h3 className="font-bold text-lg">
                    Customer Assistance
                  </h3>

                  <p className="text-slate-400 text-sm mt-1">
                    Assistance with general enquiries.
                  </p>
                </div>

              </div>

              <div className="flex items-center gap-5">

                <div className="w-14 h-14 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                  <ShieldCheck size={26} />
                </div>

                <div>
                  <h3 className="font-bold text-lg">
                    Account Support
                  </h3>

                  <p className="text-slate-400 text-sm mt-1">
                    Help with account-related questions.
                  </p>
                </div>

              </div>

              <div className="flex items-center gap-5">

                <div className="w-14 h-14 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                  <MessageCircle size={26} />
                </div>

                <div>
                  <h3 className="font-bold text-lg">
                    General Enquiries
                  </h3>

                  <p className="text-slate-400 text-sm mt-1">
                    Questions, suggestions and feedback.
                  </p>
                </div>

              </div>

            </div>

          </div>


          {/* FORM CARD */}
          <div className="bg-[#122440] border border-blue-400/20 rounded-3xl p-7 md:p-10 shadow-2xl shadow-black/20">

            <div className="mb-8">

              <span className="text-emerald-400 text-xs font-bold tracking-[3px]">
                CONTACT OUR TEAM
              </span>

              <h3 className="text-3xl font-extrabold mt-3">
                Send A Message
              </h3>

              <p className="text-slate-400 text-sm mt-3">
                Complete the form below to submit your enquiry.
              </p>

            </div>

            {submitted && (
              <div className="bg-green-500/10 border border-green-500/30 text-green-300 p-4 rounded-xl mb-6 flex gap-3 items-center">
                <CheckCircle2 size={22} />

              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label className="block text-slate-200 text-sm font-semibold mb-3">
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  className="w-full bg-[#09182d] border border-slate-600/50 text-white px-5 py-4 rounded-xl outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/10 transition placeholder:text-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-200 text-sm font-semibold mb-3">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email address"
                  required
                  className="w-full bg-[#09182d] border border-slate-600/50 text-white px-5 py-4 rounded-xl outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/10 transition placeholder:text-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-200 text-sm font-semibold mb-3">
                  Subject
                </label>

                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="What is your enquiry about?"
                  required
                  className="w-full bg-[#09182d] border border-slate-600/50 text-white px-5 py-4 rounded-xl outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/10 transition placeholder:text-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-200 text-sm font-semibold mb-3">
                  Your Message
                </label>

                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="5"
                  placeholder="Write your message here..."
                  required
                  className="w-full bg-[#09182d] border border-slate-600/50 text-white px-5 py-4 rounded-xl outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/10 transition placeholder:text-slate-500 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition duration-300 shadow-lg shadow-blue-600/20"
              >
                Send Message
                <Send size={19} />
              </button>

            </form>

            <p className="text-center text-slate-500 text-xs mt-6">
              Please do not include passwords or sensitive financial credentials.
            </p>

          </div>

        </div>
      </section>


      {/* LOCATION AND MAP SECTION */}
      <section
        id="our-location"
        className="bg-[#0b1930] py-24 px-5 md:px-12"
      >

        <div className="max-w-7xl mx-auto">

          <div className="text-center mb-14">

            <p className="text-blue-400 text-sm font-bold tracking-[4px] mb-4">
              OUR LOCATION
            </p>

            <h2 className="text-3xl md:text-5xl font-extrabold mb-5">
              Find <span className="text-blue-400">Our Office</span>
            </h2>

            <p className="text-slate-400 max-w-2xl mx-auto leading-8">
              Find our official business location using the
              interactive map below.
            </p>

          </div>

          <div className="grid lg:grid-cols-3 gap-8 items-stretch">

            {/* LOCATION DETAILS */}
            <div className="bg-[#122440] border border-blue-400/20 rounded-2xl p-8 flex flex-col justify-center">

              <div className="w-16 h-16 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center mb-7">
                <MapPin size={32} />
              </div>

              <h3 className="text-2xl font-bold mb-5">
                Growth Assets Limited
              </h3>

              <p className="text-slate-400 text-sm leading-8 mb-8">
                Our official office location:
              </p>

              <div className="flex gap-4 items-start mb-8">

                <MapPin className="text-blue-400 shrink-0" size={22} />

                <div>
                  <h4 className="font-bold mb-2">
                    Office Address
                  </h4>

                  <p className="text-slate-400 text-sm leading-7 break-words">
                    {officeLocation}
                  </p>
                </div>

              </div>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(officeLocation)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 bg-emerald-600 hover:bg-emerald-500 text-white py-4 px-5 rounded-xl font-bold transition"
              >
                <Navigation size={19} />
                Get Directions
              </a>

            </div>


            {/* GOOGLE MAP */}
            <div className="lg:col-span-2 rounded-2xl overflow-hidden border border-blue-400/20 min-h-[400px] bg-[#122440] relative">

              <iframe
                title="PrimeInvest Capital Office Location"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(officeLocation)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                width="100%"
                height="100%"
                style={{
                  border: 0,
                  minHeight: "400px",
                  filter: "grayscale(0.65) invert(0.9) contrast(0.85)",
                }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />

            </div>

          </div>

          <div className="text-center mt-12">

            <p className="text-slate-400 text-sm leading-7">
              Please confirm our official office address before planning
              an in-person visit.
            </p>

          </div>

        </div>
      </section>


    </div>
  );
};

export default Contact;
