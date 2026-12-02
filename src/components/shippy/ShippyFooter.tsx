import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ShippyLogo } from "./ShippyLogo";

const quickLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/services", label: "Our Services" },
  { to: "/track-order", label: "Track Shipment" },
  { to: "/contact", label: "Contact Us" },
  { to: "/diplomatic", label: "Diplomatic Services" },
] as const;

const socials = ["fa-facebook-f", "fa-twitter", "fa-linkedin-in", "fa-instagram"];

function FooterTrackForm() {
  const navigate = useNavigate();
  const [value, setValue] = useState("");

  return (
    <form
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        const number = value.trim();
        if (!number) return;
        navigate({ to: "/trackingresult", search: { number } });
      }}
    >
      <input
        type="text"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Enter tracking number..."
        className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white placeholder-gray-400 transition-all focus:border-transparent focus:ring-2 focus:ring-primary-500"
      />
      <button
        type="submit"
        className="w-full rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700"
      >
        <i className="fas fa-search mr-1" />
        Track
      </button>
    </form>
  );
}

export function ShippyFooter() {
  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      {/* Main Footer Content */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Company Info */}
          <div className="lg:col-span-2">
            <div className="mb-6">
              <img
                src="/shippy/logo.png"
                alt="Shippy Express"
                className="mb-4 h-12 w-auto brightness-0 invert"
              />
            </div>
            <h3 className="mb-4 text-xl font-semibold text-white">Shippy Express</h3>
            <p className="mb-6 leading-relaxed text-gray-300">
              Providing Smart Logistics Solutions Across The World. We deliver excellence in
              shipping, courier services, and package tracking with our global network of trusted
              partners.
            </p>
            <div className="flex space-x-4">
              {socials.map((icon) => (
                <a
                  key={icon}
                  href="#"
                  aria-label="Social link"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-600 transition-colors hover:bg-primary-700"
                >
                  <i className={`fab ${icon} text-white`} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-6 text-lg font-semibold text-white">Quick Links</h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="flex items-center text-gray-300 transition-colors hover:text-primary-400"
                  >
                    <i className="fas fa-chevron-right mr-2 text-xs text-primary-500" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="mb-6 text-lg font-semibold text-white">Contact Info</h4>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-600">
                  <i className="fas fa-envelope text-sm text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Email Us</p>
                  <a
                    href="mailto:support@developerplug.com"
                    className="text-white transition-colors hover:text-primary-400"
                  >
                    support@developerplug.com
                  </a>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-600">
                  <i className="fas fa-phone text-sm text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Call Us</p>
                  <p className="text-white">TOLL FREE Support</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-600">
                  <i className="fas fa-clock text-sm text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Working Hours</p>
                  <p className="text-white">24/7 Global Support</p>
                </div>
              </div>
            </div>

            {/* Quick Track */}
            <div className="mt-8">
              <h5 className="mb-3 text-sm font-semibold text-white">Quick Track</h5>
              <FooterTrackForm />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-gray-700">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between space-y-4 md:flex-row md:space-y-0">
            <div className="text-center md:text-left">
              <p className="text-sm text-gray-400">
                Copyright © {new Date().getFullYear()} Shippy Express. All rights reserved.
              </p>
            </div>
            <div className="flex items-center space-x-6 text-sm">
              <a href="#" className="text-gray-400 transition-colors hover:text-primary-400">
                Privacy Policy
              </a>
              <a href="#" className="text-gray-400 transition-colors hover:text-primary-400">
                Terms of Service
              </a>
              <a href="#" className="text-gray-400 transition-colors hover:text-primary-400">
                Shipping Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
