import { Code2, ArrowUpRight } from "lucide-react";

export default function LanguageSelector({
  languages,
  selectedLanguage,
  onSelect,
}) {
  return (
    <section className="mb-10">
      {/* Section Heading */}
      <div className="mb-5 flex items-center gap-2">
        <Code2 size={17} className="text-gray-400" />

        <h2 className="text-base font-semibold text-white">
          Select a Language
        </h2>

        <span className="text-xs text-gray-600">
          ({languages.length})
        </span>
      </div>

      {/* Language Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {languages.map((language) => {
          const active = selectedLanguage === language.slug;

          return (
            <button
              key={language.slug}
              type="button"
              onClick={() => onSelect(language.slug)}
              className={`group flex items-center justify-between gap-3 rounded-xl border px-4 py-4 text-left transition-all duration-200 ${
                active
                  ? "border-white/30 bg-white/[0.07]"
                  : "border-white/[0.08] bg-[#141414] hover:border-white/20 hover:bg-white/[0.04]"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                {/* Language Symbol */}
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-xs font-bold transition-colors ${
                    active
                      ? "border-white/20 bg-white/10 text-white"
                      : "border-white/10 bg-white/[0.03] text-gray-400 group-hover:text-white"
                  }`}
                >
                  {language.symbol}
                </div>

                {/* Language Name */}
                <div className="min-w-0">
                  <h3
                    className={`truncate text-sm font-semibold ${
                      active ? "text-white" : "text-gray-400 group-hover:text-white"
                    }`}
                  >
                    {language.name}
                  </h3>

                  <p className="mt-1 text-[10px] text-gray-600">
                    {active ? "Selected" : "Explore course"}
                  </p>
                </div>
              </div>

              <ArrowUpRight
                size={14}
                className={`shrink-0 transition-all ${
                  active
                    ? "text-gray-300"
                    : "text-gray-700 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gray-400"
                }`}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}