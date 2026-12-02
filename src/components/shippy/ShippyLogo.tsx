import { Link } from "@tanstack/react-router";

type ShippyLogoProps = {
  variant?: "dark" | "light";
  className?: string;
  link?: boolean;
};

const LOGO_SRC = "/shippy/logo.png";

export function ShippyLogo({ variant = "dark", className = "", link = false }: ShippyLogoProps) {
  const logo = (
    <img
      src={LOGO_SRC}
      alt="Shippy Express"
      className={`h-12 w-auto ${variant === "light" ? "brightness-0 invert" : ""} ${className}`}
    />
  );

  return link ? (
    <Link to="/" aria-label="Shippy Express home">
      {logo}
    </Link>
  ) : (
    logo
  );
}
