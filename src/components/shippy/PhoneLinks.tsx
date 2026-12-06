import { MessageSquare, Phone } from "lucide-react";
import type { SupportPhone } from "@/hooks/useSiteName";
import { smsHref, telHref } from "@/lib/phone";

const TONES = {
  light: {
    number: "text-primary-600 hover:text-primary-700",
    action: "text-primary-600 hover:text-primary-700",
    label: "text-gray-500",
  },
  dark: {
    number: "text-white hover:text-primary-200",
    action: "text-primary-200 hover:text-white",
    label: "text-gray-400",
  },
} as const;

/**
 * Every support line with one-tap Call and SMS links. Used in the site header,
 * footer and contact pages so the admin's numbers appear site-wide.
 */
export function PhoneLinks({
  numbers,
  tone = "light",
  layout = "list",
  align = "left",
  showLabel = true,
  className = "",
}: {
  numbers: SupportPhone[];
  tone?: keyof typeof TONES;
  layout?: "list" | "inline";
  align?: "left" | "center";
  showLabel?: boolean;
  className?: string;
}) {
  if (!numbers.length) return null;
  const styles = TONES[tone];

  return (
    <ul
      className={`${
        layout === "inline" ? "flex flex-wrap items-center gap-x-4 gap-y-1" : "space-y-2"
      } ${className}`}
    >
      {numbers.map((phone) => (
        <li
          key={phone.id}
          className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${
            align === "center" ? "justify-center" : ""
          }`}
        >
          <a
            href={telHref(phone.number)}
            className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors ${styles.number}`}
          >
            <Phone className="h-3.5 w-3.5" />
            {phone.number}
          </a>
          <a
            href={smsHref(phone.number)}
            className={`inline-flex items-center gap-1 text-xs font-medium transition-colors ${styles.action}`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            SMS
          </a>
          {showLabel && phone.label ? (
            <span className={`text-xs ${styles.label}`}>{phone.label}</span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
