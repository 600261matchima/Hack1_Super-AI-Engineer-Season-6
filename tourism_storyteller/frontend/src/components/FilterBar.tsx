import { FILTER_OPTIONS } from "../types";
import type { FilterCategory, Language } from "../types";

interface FilterBarProps {
  active: FilterCategory;
  language: Language;
  onChange: (cat: FilterCategory) => void;
}

export default function FilterBar({ active, language, onChange }: FilterBarProps) {
  return (
    <div className="px-4">
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            onClick={() => onChange(opt.key)}
            className={`chip ${active === opt.key ? "chip-active" : "chip-inactive"}`}
          >
            <span className="mr-1">{opt.icon}</span>
            {language === "en" ? opt.labelEn : opt.labelZh}
          </button>
        ))}
      </div>
    </div>
  );
}
