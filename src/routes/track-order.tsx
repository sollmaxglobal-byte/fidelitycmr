import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ShippyLayout } from "@/components/shippy/ShippyLayout";
import { PhoneLinks } from "@/components/shippy/PhoneLinks";
import { useSiteInfo } from "@/hooks/useSiteName";

export const Route = createFileRoute("/track-order")({
  head: () => ({
    meta: [
      { title: "Welcome to Navora Logistics - Premium Global Shipping Solutions" },
      {
        name: "description",
        content: "Track your Navora Logistics shipment in real time with your tracking number.",
      },
    ],
  }),
  component: TrackOrderPage,
});

const features = [
  {
    icon: "fa-map-marker-alt",
    title: "Real-Time Updates",
    text: "Stay informed with accurate, up-to-the-minute information about your shipment's location and status throughout its journey.",
  },
  {
    icon: "fa-calendar-alt",
    title: "Estimated Delivery",
    text: "Get precise delivery time estimates that help you plan and prepare for your shipment's arrival with confidence.",
  },
  {
    icon: "fa-history",
    title: "Shipment History",
    text: "Access a detailed timeline of your package's journey, including all transit points and handling activities along the route.",
  },
];

const faqs = [
  {
    q: "What information do I need to track my package?",
    a: "You only need your tracking number to track your shipment. The tracking number is a unique identifier provided to you when you ship a package with us. You can find this number on your shipping receipt, confirmation email, or the shipping label.",
  },
  {
    q: "How often is my tracking information updated?",
    a: "Our tracking system provides real-time updates whenever your package is scanned at various checkpoints throughout its journey. Typically, you'll see updates when your package is picked up, arrives at sorting facilities, departs for delivery, and when it's delivered.",
  },
  {
    q: "What should I do if my tracking isn't working?",
    a: "If your tracking information isn't appearing, first verify that you've entered the correct tracking number. There might be a delay between when your package is shipped and when tracking becomes active. If you've recently shipped your package, please allow 24 hours for the tracking information to appear in our system. If problems persist, please contact our customer service team for assistance.",
  },
  {
    q: "Can I track multiple packages at once?",
    a: "Currently, our online tracking system allows you to track one package at a time. If you need to track multiple shipments, you'll need to enter each tracking number separately. For business customers with high-volume shipping needs, please contact our business solutions team to discuss our bulk tracking options.",
  },
];

function TrackOrderPage() {
  const navigate = useNavigate();
  const [trackingNumber, setTrackingNumber] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const { supportPhones } = useSiteInfo();

  return (
    <ShippyLayout>
      {/* Hero */}
      <section className="relative bg-gradient-to-r from-primary-700 to-primary-800 py-24 md:py-32">
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="mb-6 text-4xl font-bold text-white md:text-5xl">
              Track &amp; Trace Your Shipment
            </h1>
            <p className="mx-auto max-w-2xl text-xl text-primary-100">
              Real-time tracking for your packages, delivered with precision and care
            </p>
            <nav className="mt-8 flex justify-center" aria-label="Breadcrumb">
              <ol className="flex items-center space-x-2 text-sm text-primary-200">
                <li>
                  <Link to="/" className="transition-colors hover:text-white">
                    Home
                  </Link>
                </li>
                <li className="flex items-center">
                  <i className="fas fa-chevron-right mx-1 text-primary-300" />
                  <span className="font-medium text-white">Track &amp; Trace Shipment</span>
                </li>
              </ol>
            </nav>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1440 120"
            className="fill-current text-white"
          >
            <path d="M0,96L80,80C160,64,320,32,480,32C640,32,800,64,960,69.3C1120,75,1280,53,1360,42.7L1440,32L1440,120L1360,120C1280,120,1120,120,960,120C800,120,640,120,480,120C320,120,160,120,80,120L0,120Z" />
          </svg>
        </div>
      </section>

      {/* Tracking Form */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="rounded-xl bg-white p-6 shadow-lg md:p-8">
                <h2 className="mb-2 text-2xl font-bold text-gray-900">Track Your Shipment</h2>
                <p className="mb-6 text-gray-600">
                  Here's the fastest way to check the status of your shipment. No need to call
                  Customer Service – our online results give you real-time, detailed progress as
                  your shipment speeds through the Shyp Direct network.
                </p>

                <form
                  className="space-y-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const number = trackingNumber.trim();
                    if (!number) return;
                    navigate({ to: "/trackingresult", search: { number } });
                  }}
                >
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Tracking Number
                    </label>
                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <i className="fas fa-search text-gray-400" />
                      </div>
                      <input
                        required
                        type="text"
                        value={trackingNumber}
                        onChange={(event) => setTrackingNumber(event.target.value)}
                        placeholder="Enter your tracking number"
                        className="block w-full rounded-lg border border-gray-300 py-3 pl-10 pr-12 text-gray-900 focus:border-primary-500 focus:ring-primary-500"
                      />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                        <button
                          type="button"
                          onClick={() => setTrackingNumber("")}
                          className="text-gray-400 hover:text-gray-500"
                          aria-label="Clear"
                        >
                          {trackingNumber.length > 0 && <i className="fas fa-times-circle" />}
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center rounded-lg border border-transparent bg-primary-600 px-6 py-3 text-base font-medium text-white shadow-sm transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                  >
                    <i className="fas fa-search mr-2" />
                    Track Shipment
                  </button>
                </form>

                <div className="mt-8 border-t border-gray-200 pt-6">
                  <h3 className="mb-3 text-lg font-semibold text-gray-900">Tracking Tips</h3>
                  <ul className="space-y-2 text-sm text-gray-600">
                    {[
                      "Your tracking number can be found on your shipping confirmation email",
                      "Tracking numbers typically contain 10-15 characters",
                      "Updates are available 24/7 and reflect real-time status",
                    ].map((tip) => (
                      <li key={tip} className="flex items-start">
                        <i className="fas fa-check-circle mr-2 mt-0.5 text-primary-500" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="order-1 flex justify-center lg:order-2 lg:col-span-7 lg:justify-end">
              <div className="relative">
                <div className="absolute -left-6 -top-6 h-24 w-24 rounded-full bg-primary-100 opacity-70" />
                <div className="absolute -bottom-6 -right-6 h-32 w-32 rounded-full bg-primary-50 opacity-70" />
                <img
                  src="/shippy/tracking.jpg"
                  alt="Package Tracking"
                  className="relative z-10 max-w-full rounded-xl shadow-lg lg:max-w-lg xl:max-w-xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <span className="text-sm font-semibold uppercase tracking-wider text-primary-600">
              Tracking Features
            </span>
            <h2 className="mb-4 mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
              Real-Time Tracking Benefits
            </h2>
            <p className="mx-auto max-w-3xl text-lg text-gray-600">
              Monitor your shipments with precision and confidence using our advanced tracking
              system
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl bg-white p-8 shadow-md transition-all duration-300 hover:shadow-lg"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary-100">
                  <i className={`fas ${feature.icon} text-xl text-primary-600`} />
                </div>
                <h3 className="mb-3 text-xl font-bold text-gray-900">{feature.title}</h3>
                <p className="text-gray-600">{feature.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900">Frequently Asked Questions</h2>
            <p className="text-lg text-gray-600">
              Find answers to common tracking and shipping questions
            </p>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div key={faq.q} className="overflow-hidden rounded-lg border border-gray-200">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  aria-expanded={openFaq === index}
                  className="flex w-full items-center justify-between bg-white px-6 py-4 text-left text-lg font-medium text-gray-900 transition-colors hover:bg-gray-50"
                >
                  <span>{faq.q}</span>
                  <i
                    className={`fas fa-chevron-down text-gray-500 transition-transform ${
                      openFaq === index ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === index && (
                  <div className="bg-gray-50 px-6 py-4">
                    <p className="text-gray-600">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div>
              <h2 className="mb-6 text-3xl font-bold">Need Additional Help With Your Shipment?</h2>
              <p className="mb-8 text-xl text-primary-100">
                Our customer service team is available to assist you with any questions or concerns
                about your shipment.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/contact"
                  className="inline-flex items-center rounded-lg border border-transparent bg-white px-6 py-3 text-base font-medium text-primary-700 transition-colors hover:bg-gray-100"
                >
                  <i className="fas fa-envelope mr-2" />
                  Contact Support
                </Link>
                <div className="inline-flex flex-col justify-center rounded-lg border border-white px-6 py-3 text-left">
                  <span className="text-sm font-medium text-white">
                    <i className="fas fa-phone-alt mr-2" />
                    Call or SMS
                  </span>
                  <PhoneLinks numbers={supportPhones} tone="dark" className="mt-1" />
                </div>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="mx-auto flex max-w-sm items-center justify-center rounded-2xl bg-white/10 p-10 backdrop-blur-sm">
                <i className="fas fa-headset text-8xl text-white/80" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </ShippyLayout>
  );
}
