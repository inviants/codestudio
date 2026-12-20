import { ChevronDown } from "lucide-react";

const languages = [
  { id: "javascript", name: "JavaScript" },
  { id: "python", name: "Python" },
  { id: "java", name: "Java" },
  { id: "cpp", name: "C++" },
];

function LanguageSelector({ language, setLanguage }) {
  return (
    <div className="relative">
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        aria-label="Programming language"
        className="h-9 appearance-none rounded-lg border border-line-strong bg-surface-2 pl-3 pr-9 text-xs font-medium text-ink outline-none transition hover:bg-surface-3 focus:border-brand"
      >
        {languages.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>

      <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-3" />
    </div>
  );
}

export default LanguageSelector;
