import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

const languages = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "es", label: "Español" },
  { code: "de", label: "Deutsch" },
  { code: "pt", label: "Português" },
  { code: "ar", label: "العربية" },
  { code: "zh", label: "简体中文" },
  { code: "hi", label: "हिन्दी" },
];

function LanguageSticker() {
  const { i18n, t } = useTranslation();

  const [language, setLanguage] = useState(() => {
    if (typeof window === "undefined") return "en";

    return (
      window.localStorage.getItem("growthAssetsLanguage") ||
      i18n.resolvedLanguage ||
      "en"
    );
  });

  useEffect(() => {
    i18n.changeLanguage(language);

    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

    window.localStorage.setItem("growthAssetsLanguage", language);
  }, [i18n, language]);

  return (
    <div className="fixed bottom-5 left-5 z-[1000] w-52 rounded-xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/15">
      <label
        htmlFor="growth-assets-language"
        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500"
      >
        <span aria-hidden="true" className="mr-2 text-emerald-700">
          ◉
        </span>
        {t("common.language")}
      </label>

      <select
        id="growth-assets-language"
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
      >
        {languages.map((item) => (
          <option key={item.code} value={item.code}>
            {item.label}
          </option>
        ))}
      </select>
    </div>
  );
}
export default LanguageSticker