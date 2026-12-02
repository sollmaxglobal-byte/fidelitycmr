import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";

type Variant = "hero" | "footer" | "page" | "order";

const styles: Record<Variant, { form: string; input: string; button: string; label: string }> = {
  hero: {
    form: "flex flex-col sm:flex-row gap-4",
    input:
      "w-full px-6 py-4 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all",
    button:
      "bg-primary-600 text-white px-8 py-4 rounded-lg hover:bg-primary-700 transition-all duration-300 font-semibold text-lg shadow-lg hover:shadow-xl whitespace-nowrap",
    label: "",
  },
  page: {
    form: "flex flex-col sm:flex-row gap-4",
    input:
      "w-full px-6 py-4 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all",
    button:
      "bg-primary-600 text-white px-8 py-4 rounded-lg hover:bg-primary-700 transition-all duration-300 font-semibold text-lg shadow-lg hover:shadow-xl whitespace-nowrap",
    label: "",
  },
  footer: {
    form: "space-y-2",
    input:
      "w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm",
    button:
      "w-full bg-primary-600 text-white py-2 px-3 rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium",
    label: "",
  },
  order: {
    form: "space-y-4",
    input:
      "block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 text-gray-900",
    button:
      "w-full flex justify-center items-center px-6 py-3 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors",
    label: "block text-sm font-medium text-gray-700 mb-2",
  },
};

export function TrackForm({
  variant = "hero",
  defaultValue = "",
  label,
}: {
  variant?: Variant;
  defaultValue?: string;
  label?: string;
}) {
  const navigate = useNavigate();
  const [value, setValue] = useState(defaultValue);
  const s = styles[variant];

  return (
    <form
      className={s.form}
      method="get"
      action="/trackingresult"
      onSubmit={(event) => {
        event.preventDefault();
        const number = value.trim();
        if (!number) return;
        navigate({ to: "/trackingresult", search: { number } });
      }}
    >
      <div className="flex-1">
        {label && <label className={s.label}>{label}</label>}
        <div className="relative">
          <input
            name="number"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Enter your tracking number..."
            aria-label="Tracking number"
            className={s.input}
            required
          />
          {variant === "order" && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <i className="fas fa-search text-gray-400" />
            </div>
          )}
        </div>
      </div>
      <button type="submit" className={s.button}>
        <i className="fas fa-search mr-2" />
        Track Shipment
      </button>
    </form>
  );
}
