import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { NavoraLogo } from "./NavoraLogo";
import { PhoneLinks } from "./PhoneLinks";
import { useSiteInfo } from "@/hooks/useSiteName";

const serviceLinks = [
  { to: "/services", label: "Sea/Ocean Freight", icon: "fa-ship" },
  { to: "/services", label: "Road Transportation", icon: "fa-truck" },
  { to: "/services", label: "Air Freight", icon: "fa-plane" },
  { to: "/services", label: "Warehousing", icon: "fa-warehouse" },
  { to: "/services", label: "Packaging & Storage", icon: "fa-box" },
  { to: "/diplomatic", label: "Diplomatic Services", icon: "fa-shield-alt" },
] as const;

const navLink =
  "text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors border-b-2 border-transparent hover:border-primary-600";

function HeaderTrackForm({ onDone }: { onDone?: () => void }) {
  const navigate = useNavigate();
  const [value, setValue] = useState("");

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        const number = value.trim();
        if (!number) return;
        navigate({ to: "/trackingresult", search: { number } });
        onDone?.();
      }}
    >
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">Track Your Shipment</label>
        <input
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Enter tracking number..."
          className="w-full rounded-lg border border-gray-300 px-4 py-2 transition-all focus:border-transparent focus:ring-2 focus:ring-primary-500"
          required
        />
      </div>
      <button
        type="submit"
        className="w-full rounded-lg bg-primary-600 px-4 py-2 font-medium text-white transition-colors hover:bg-primary-700"
      >
        <i className="fas fa-search mr-2" />
        Track Now
      </button>
    </form>
  );
}

export function ShippyHeader() {
  const [servicesOpen, setServicesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const [mobileServices, setMobileServices] = useState(false);
  const { siteName, contactEmail, supportPhones } = useSiteInfo();

  return (
    <header className="relative z-50 bg-white shadow-lg">
      {/* Top Bar */}
      <div className="bg-primary-700 py-2 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <i className="fas fa-clock text-primary-200" />
                <span>Open 24/7 for Global Logistics</span>
              </div>
              <div className="hidden items-center space-x-2 md:flex">
                <i className="fas fa-phone text-primary-200" />
                <PhoneLinks numbers={supportPhones} tone="dark" layout="inline" showLabel={false} />
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <i className="fas fa-envelope text-primary-200" />
                <a
                  href={`mailto:${contactEmail}`}
                  className="transition-colors hover:text-primary-200"
                >
                  {contactEmail}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            {/* Logo */}
            <div className="flex flex-shrink-0 items-center">
              <NavoraLogo link name={siteName} />
            </div>

            {/* Desktop Navigation */}
            <div className="hidden items-center space-x-8 lg:flex">
              <Link
                to="/"
                className="border-b-2 border-transparent px-3 py-2 text-sm font-medium text-gray-900 transition-colors hover:border-primary-600 hover:text-primary-600"
                activeProps={{ className: "border-primary-600 text-primary-600" }}
              >
                Home
              </Link>
              <Link
                to="/about"
                className={navLink}
                activeProps={{ className: "border-primary-600 text-primary-600" }}
              >
                About
              </Link>
              <div
                className="relative"
                onMouseEnter={() => setServicesOpen(true)}
                onMouseLeave={() => setServicesOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setServicesOpen((value) => !value)}
                  aria-haspopup="true"
                  aria-expanded={servicesOpen}
                  className={`${navLink} flex items-center`}
                >
                  Services
                  <i className="fas fa-chevron-down ml-1 text-xs" />
                </button>
                {servicesOpen && (
                  <div className="absolute left-0 top-full mt-2 w-64 rounded-lg border border-gray-200 bg-white py-2 shadow-xl">
                    {serviceLinks.map((item) => (
                      <Link
                        key={item.label}
                        to={item.to}
                        className="block px-4 py-3 text-sm text-gray-700 transition-colors hover:bg-primary-50 hover:text-primary-600"
                      >
                        <i className={`fas ${item.icon} mr-3 text-primary-600`} />
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              <Link
                to="/track-order"
                className={navLink}
                activeProps={{ className: "border-primary-600 text-primary-600" }}
              >
                Track Shipment
              </Link>
              <Link
                to="/contact"
                className={navLink}
                activeProps={{ className: "border-primary-600 text-primary-600" }}
              >
                Contact
              </Link>
            </div>

            {/* Search & CTA */}
            <div className="hidden items-center space-x-4 lg:flex">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSearchOpen((value) => !value)}
                  className="p-2 text-gray-500 transition-colors hover:text-primary-600"
                  aria-label="Track shipment"
                >
                  <i className="fas fa-search text-lg" />
                </button>
                {searchOpen && (
                  <div className="absolute right-0 top-full z-[9999] mt-2 w-80 rounded-lg border border-gray-200 bg-white p-4 shadow-2xl">
                    <HeaderTrackForm onDone={() => setSearchOpen(false)} />
                  </div>
                )}
              </div>
              <Link
                to="/contact"
                className="rounded-lg bg-primary-600 px-6 py-2 font-medium text-white transition-colors hover:bg-primary-700"
              >
                Get Quote
              </Link>
            </div>

            {/* Mobile buttons */}
            <div className="flex items-center space-x-2 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileSearch((value) => !value)}
                className="p-3 text-gray-500 transition-colors hover:text-primary-600"
                aria-label="Search"
              >
                <i className="fas fa-search text-lg" />
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen((value) => !value)}
                className="p-3 text-gray-500 transition-colors hover:text-primary-600"
                aria-label="Toggle menu"
              >
                <i className={`fas ${mobileOpen ? "fa-times" : "fa-bars"} text-xl`} />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Search */}
        {mobileSearch && (
          <div className="border-t border-gray-200 bg-gray-50 px-4 py-4 lg:hidden">
            <HeaderTrackForm onDone={() => setMobileSearch(false)} />
          </div>
        )}

        {/* Mobile Navigation */}
        {mobileOpen && (
          <div className="border-t border-gray-200 bg-white lg:hidden">
            <div className="space-y-2 px-4 py-6">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 font-medium text-gray-900 transition-colors hover:bg-primary-50 hover:text-primary-600"
              >
                Home
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-gray-700 transition-colors hover:bg-primary-50 hover:text-primary-600"
              >
                About
              </Link>
              <div>
                <button
                  type="button"
                  onClick={() => setMobileServices((value) => !value)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-gray-700 transition-colors hover:bg-primary-50 hover:text-primary-600"
                >
                  Services
                  <i
                    className={`fas fa-chevron-down text-xs transition-transform ${mobileServices ? "rotate-180" : ""}`}
                  />
                </button>
                {mobileServices && (
                  <div className="mt-2 space-y-2 pl-6">
                    {serviceLinks.map((item) => (
                      <Link
                        key={item.label}
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-lg px-3 py-2 text-gray-600 transition-colors hover:bg-primary-50 hover:text-primary-600"
                      >
                        <i className={`fas ${item.icon} mr-2 text-primary-600`} />
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              <Link
                to="/track-order"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-gray-700 transition-colors hover:bg-primary-50 hover:text-primary-600"
              >
                Track Shipment
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-gray-700 transition-colors hover:bg-primary-50 hover:text-primary-600"
              >
                Contact
              </Link>
              <div className="border-t border-gray-200 px-3 pb-1 pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Call or SMS
                </p>
                <PhoneLinks numbers={supportPhones} />
              </div>
              <div className="border-t border-gray-200 pt-4">
                <Link
                  to="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="block w-full rounded-lg bg-primary-600 px-4 py-3 text-center font-medium text-white transition-colors hover:bg-primary-700"
                >
                  Get Quote
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
