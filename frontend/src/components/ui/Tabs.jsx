import { useState } from "react";
export function Tabs({ tabs, initial = 0, onChange }) {
  const [idx, setIdx] = useState(initial);

  return (
    <div className="w-full">
      <div
        role="tablist"
        aria-label="Tabs"
        className="w-full bg-gray-100 border border-gray-200 rounded-lg p-1 flex items-center gap-1"
      >
        {tabs.map((t, i) => {
          const active = i === idx;
          return (
            <button
              key={t.label}
              role="tab"
              aria-selected={active}
              aria-disabled={t.disabled ? true : undefined}
              disabled={!!t.disabled}
              onClick={() => {
                if (t.disabled) return;
                setIdx(i);
                onChange?.(i);
              }}
              className={`flex-1 text-sm font-medium py-2 px-3 rounded-md transition-colors
                ${active
                  ? "bg-white text-gray-900 shadow-sm ring-1 ring-gray-200"
                  : t.disabled
                  ? "text-gray-400 cursor-not-allowed opacity-60"
                  : "text-gray-700 hover:text-gray-900 hover:bg-gray-200"}
              `}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4">{tabs[idx]?.content}</div>
    </div>
  );
}
