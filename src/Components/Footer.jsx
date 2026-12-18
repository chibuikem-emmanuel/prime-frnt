import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  X,
} from "lucide-react";

function GrowthAssetsMark() {
  return (
    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-emerald-300/20 bg-gradient-to-br from-[#123E38] to-[#071C25] shadow-lg shadow-emerald-950/20">
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className="h-8 w-8">
        <path d="M8 39H40" stroke="#A7F3D0" strokeOpacity=".45" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="10" y="28" width="6" height="10" rx="1.5" fill="#34D399" fillOpacity=".55" />
        <rect x="21" y="22" width="6" height="16" rx="1.5" fill="#34D399" fillOpacity=".75" />
        <rect x="32" y="15" width="6" height="23" rx="1.5" fill="#34D399" />
        <path d="M9 25L19 18L27 21L39 9" stroke="#D1FAE5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M31 9H39V17" stroke="#D1FAE5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

const contactItems = [
  {
    icon: Mail,
    title: "Email our team",
    value: "support@growthassetslimited.com",
    href: "mailto:support@growthassetslimited.com",
  },
  {
    icon: MapPin,
    title: "Office",
    value: "2 Burley Hill, Allestree, Derby, England, DE22 2ET",
  },
  {
    icon: Clock3,
    title: "Support hours",
    value: "Available 24/7",
  },
];

const quickLinks = [
  { label: "Home", to: "/" },
  { label: "About us", to: "/aboutus" },
  { label: "Investment plans", to: "/plans" },
  { label: "FAQs", to: "/faq" },
];

const accountLinks = [
  { label: "Contact us", to: "/contact" },
  { label: "Client login", to: "/login" },
  { label: "Create an account", to: "/register" },
];

function Footer({ onSubscribe }) {
  const [chatOpen, setChatOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribeMessage, setSubscribeMessage] = useState("");

  async function handleSubscribe(event) {
    event.preventDefault();
    setSubscribeMessage("");

    if (!onSubscribe) {
      setSubscribeMessage("Newsletter signup is not connected yet.");
      return;
    }

    try {
      await onSubscribe(email.trim());
      setEmail("");
      setSubscribeMessage("Thanks — your email has been submitted.");
    } catch (error) {
      setSubscribeMessage(error?.message || "We could not submit your email. Please try again.");
    }
  }

  return (
    <footer className="relative bg-[#0b1220] text-slate-300">
      <div className="h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />

      <div className="border-b border-slate-700/60 bg-[#111827]">
        <div className="mx-auto grid max-w-7xl gap-3 px-5 py-5 sm:px-8 lg:grid-cols-3 lg:gap-5 lg:px-10 lg:py-6">
          {contactItems.map(({ icon: Icon, title, value, href }) => {
            const content = (
              <div className="flex min-h-[76px] items-center gap-4 rounded-lg border border-slate-700/60 bg-[#151f32]/70 px-4 py-4 transition hover:border-emerald-500/30">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-emerald-500/10 text-emerald-300">
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">{title}</span>
                  <span className="mt-1 block break-words text-sm font-medium text-slate-100">{value}</span>
                </span>
              </div>
            );

            return href ? (
              <a key={title} href={href} className="rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400">{content}</a>
            ) : (
              <div key={title}>{content}</div>
            );
          })}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1.2fr] lg:gap-12">
          <div>
            <Link to="/" aria-label="Growth Assets Limited home" className="group inline-flex items-center gap-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400">
              <GrowthAssetsMark />
              <span className="flex flex-col leading-none">
                <span className="whitespace-nowrap text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                  Growth <span className="text-emerald-300">Assets</span>
                </span>
                <span className="mt-1.5 text-[9px] font-semibold tracking-[0.28em] text-slate-400">LIMITED</span>
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
              Clear information and considered tools for people making decisions about their financial future.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Growth Assets Limited
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-white">Explore</h2>
            <ul className="mt-5 space-y-3">
              {quickLinks.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="group inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-emerald-300">
                    <span className="h-px w-0 bg-emerald-400 transition-all group-hover:w-3" />{item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-white">Client support</h2>
            <ul className="mt-5 space-y-3">
              {accountLinks.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="group inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-emerald-300">
                    <span className="h-px w-0 bg-emerald-400 transition-all group-hover:w-3" />{item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-white">News and updates</h2>
            <p className="mt-4 text-sm leading-6 text-slate-400">
              Receive occasional company news and updates in your inbox.
            </p>
            <form onSubmit={handleSubscribe} className="mt-5 flex rounded-lg border border-slate-600 bg-[#0b1220] p-1 focus-within:border-emerald-500/70">
              <label htmlFor="footer-email" className="sr-only">Email address</label>
              <input
                id="footer-email"
                type="email"
                name="email"
                placeholder="Your email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500"
              />
              <button type="submit" aria-label="Subscribe to updates" className="grid h-10 w-11 shrink-0 place-items-center rounded-md bg-emerald-600 text-white transition hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-300">
                <Send size={16} />
              </button>
            </form>
            {subscribeMessage && <p role="status" className="mt-3 text-xs leading-5 text-slate-400">{subscribeMessage}</p>}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-700/60 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Growth Assets Limited. All rights reserved.</p>
          <p className="tracking-wide">Growth Assets Limited</p>
        </div>
      </div>

      <div className="fixed bottom-5 right-5 z-[999]">
        {chatOpen && (
          <div className="absolute bottom-[76px] right-0 w-[calc(100vw-2.5rem)] max-w-sm overflow-hidden rounded-2xl border border-slate-700 bg-[#111827] shadow-2xl shadow-black/40">
            <div className="border-b border-slate-700/70 bg-[#151f32] p-5 text-white">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-bold">Growth Assets Support</h2>
                  <p className="mt-1 text-xs text-slate-400">We’re here to help</p>
                </div>
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-400/10" />
              </div>
            </div>
            <div className="p-5">
              <p className="rounded-xl border border-slate-700/60 bg-[#0b1220] p-4 text-sm leading-6 text-slate-300">
                Need assistance? Send a message to our support team and we’ll help direct your request.
              </p>
              <Link to="/contact" onClick={() => setChatOpen(false)} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500">
                Contact support <ArrowRight size={16} />
              </Link>
            </div>
            <div className="border-t border-slate-700/60 px-5 py-3 text-center text-[11px] text-slate-500">Growth Assets Limited</div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setChatOpen((open) => !open)}
          className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/40 bg-[#111827] text-emerald-200 shadow-xl shadow-black/30 transition hover:scale-105 hover:bg-emerald-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:ring-offset-2 focus:ring-offset-[#0b1220]"
          aria-label={chatOpen ? "Close support chat" : "Open support chat"}
          aria-expanded={chatOpen}
        >
          {chatOpen ? <X size={21} /> : <MessageCircle size={21} />}
        </button>
      </div>
    </footer>
  );
}

export default Footer;
