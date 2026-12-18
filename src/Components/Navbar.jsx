import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";

function GrowthAssetsLogo({ onClick }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="Growth Assets Ltd home"
      className="group flex items-center gap-3"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-emerald-300/20 bg-gradient-to-br from-[#123E38] to-[#071C25] shadow-lg shadow-emerald-950/25 transition duration-300 group-hover:scale-105 group-hover:border-emerald-300/50">
        <svg
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="h-8 w-8"
        >
          <path
            d="M8 39H40"
            stroke="#A7F3D0"
            strokeOpacity=".45"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <rect
            x="10"
            y="28"
            width="6"
            height="10"
            rx="1.5"
            fill="#34D399"
            fillOpacity=".55"
          />
          <rect
            x="21"
            y="22"
            width="6"
            height="16"
            rx="1.5"
            fill="#34D399"
            fillOpacity=".75"
          />
          <rect
            x="32"
            y="15"
            width="6"
            height="23"
            rx="1.5"
            fill="#34D399"
          />
          <path
            d="M9 25L19 18L27 21L39 9"
            stroke="#D1FAE5"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M31 9H39V17"
            stroke="#D1FAE5"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      <span className="flex flex-col leading-none">
        <span className="whitespace-nowrap text-[17px] font-bold tracking-[0.08em] text-white sm:text-lg">
          GROWTH <span className="text-emerald-400">ASSETS</span>
        </span>
        <span className="mt-1.5 text-[9px] font-medium tracking-[0.28em] text-slate-400">
          LIMITED
        </span>
      </span>
    </Link>
  );
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "HOME", path: "/" },
    { name: "ABOUT", path: "/AboutUs" },
    { name: "FAQS", path: "/Faq" },
    { name: "PLANS", path: "/plans" },
    { name: "CONTACT", path: "/contact" },
  ];

  return (
    <nav
      className={`sticky top-0 z-50 w-full transition-all duration-500 ${
        scrolled
          ? "border-b border-emerald-500/20 bg-[#06172c]/95 shadow-xl shadow-black/20 backdrop-blur-xl"
          : "border-b border-white/10 bg-[#06172c]"
      }`}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <GrowthAssetsLogo onClick={() => setMenuOpen(false)} />

          {/* Desktop navigation */}
          <div className="hidden items-center gap-9 md:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.path === "/"}
                className={({ isActive }) =>
                  `group relative text-xs font-semibold tracking-widest transition duration-300 ${
                    isActive
                      ? "text-emerald-400"
                      : "text-gray-300 hover:text-emerald-400"
                  }`
                }
              >
                {link.name}
                <span className="absolute -bottom-2 left-0 h-[2px] w-0 bg-emerald-400 transition-all duration-300 group-hover:w-full" />
              </NavLink>
            ))}

            <Link
              to="/register"
              className="border border-emerald-500/60 px-6 py-3 text-xs font-bold tracking-wider text-emerald-400 transition duration-300 hover:bg-emerald-500 hover:text-white"
            >
              REGISTER
            </Link>

            <Link
              to="/login"
              className="bg-emerald-600 px-7 py-3 text-xs font-bold tracking-wider text-white shadow-lg shadow-emerald-600/20 transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-700"
            >
              LOGIN
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 text-emerald-400 transition hover:bg-white/10 md:hidden"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
          >
            {menuOpen ? (
              <span className="text-3xl leading-none">×</span>
            ) : (
              <span className="text-2xl leading-none">☰</span>
            )}
          </button>
        </div>

        {/* Mobile navigation */}
        <div
          id="mobile-navigation"
          className={`overflow-hidden transition-all duration-500 md:hidden ${
            menuOpen
              ? "max-h-[520px] pb-6 opacity-100"
              : "max-h-0 opacity-0"
          }`}
        >
          <div className="flex flex-col gap-2 border-t border-white/10 pt-5">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.path === "/"}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-4 py-3 text-sm font-semibold tracking-wider transition ${
                    isActive
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "text-gray-300 hover:bg-white/5 hover:text-emerald-400"
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}

            <Link
              to="/register"
              onClick={() => setMenuOpen(false)}
              className="mt-3 border border-emerald-500/40 bg-white/5 py-3 text-center text-sm font-bold text-emerald-400"
            >
              REGISTER
            </Link>

            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="bg-emerald-600 py-3 text-center text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              LOGIN
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
export default Navbar