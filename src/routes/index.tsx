import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ShippyLayout } from "@/components/shippy/ShippyLayout";
import { TrackForm } from "@/components/shippy/TrackForm";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Welcome to Navora Logistics - Premium Global Shipping Solutions" },
      {
        name: "description",
        content:
          "Navora Logistics is a global logistics service provider offering premium shipping, courier, freight and real-time shipment tracking services worldwide.",
      },
    ],
  }),
  component: HomePage,
});

const slides = [
  {
    image: "/shippy/home-main.jpg",
    title: "Leading Global",
    accent: "Logistics Service",
    text: "We offer a full range of global freight services with unmatched reliability and speed.",
  },
  {
    image: "/shippy/company-slide-1.jpg",
    title: "Fastest & Reliable",
    accent: "Courier Service",
    text: "We offer a full range of global, ocean-freight services including FCL, LCL and consolidation.",
  },
  {
    image: "/shippy/slide3.jpg",
    title: "Professional",
    accent: "Freight Solutions",
    text: "Professional shipping solutions tailored to meet your business needs worldwide.",
  },
  {
    image: "/shippy/t1.jpg",
    title: "Industry Standard",
    accent: "Warehousing",
    text: "Comprehensive and scalable warehousing solutions for modern businesses.",
  },
];

const services = [
  {
    image: "/shippy/service1.jpg",
    icon: "fa-plane",
    title: "Air Freight",
    text: "Navora Logistics, as an IATA-endorsed air forwarder, offers professional and reliable global air-freight solutions.",
    to: "/services",
  },
  {
    image: "/shippy/service2.jpg",
    icon: "fa-ship",
    title: "Sea/Ocean Freight",
    text: "International ocean freight shipping import and export services. FCL, LCL shipments, port to port or door to door.",
    to: "/services",
  },
  {
    image: "/shippy/service3.jpg",
    icon: "fa-truck",
    title: "Road Transportation",
    text: "Highly experienced and dependable, Navora Logistics is a trusted partner in domestic road transportation.",
    to: "/services",
  },
  {
    image: "/shippy/service4.jpg",
    icon: "fa-shield-alt",
    title: "Diplomatic Bag & Secure Logistics",
    text: "Global secure mail and equipment delivery service with complete confidence and security.",
    to: "/diplomatic",
  },
  {
    image: "/shippy/service5.jpg",
    icon: "fa-warehouse",
    title: "Warehousing",
    text: "Shared and dedicated warehousing solutions supported by state-of-the-art technology and warehouse services.",
    to: "/services",
  },
  {
    image: "/shippy/service6.jpg",
    icon: "fa-box",
    title: "Packaging & Storage",
    text: "Professional packaging and storage solutions for raw materials, electronics, and finished goods with cargo insurance.",
    to: "/services",
  },
];

const reasons = [
  {
    icon: "fa-map-marker-alt",
    title: "Track & Trace",
    text: "Fast and reliable way to check the real-time status of your shipment with our advanced tracking system.",
  },
  {
    icon: "fa-shield-alt",
    title: "Secure Warehousing",
    text: "We leverage a network of operational warehousing facilities with state-of-the-art security systems.",
  },
  {
    icon: "fa-shipping-fast",
    title: "Express Delivery",
    text: "We service your shipments via a diverse operating infrastructure for fastest delivery times.",
  },
  {
    icon: "fa-truck",
    title: "Domestic Services",
    text: "Next business day delivery for time-sensitive parcels with comprehensive domestic coverage.",
  },
  {
    icon: "fa-globe",
    title: "Global Coverage",
    text: "US, Europe & Worldwide coverage by sea & air. We offer a broad range of international freight services.",
  },
  {
    icon: "fa-headset",
    title: "24/7 Support",
    text: "Get excellent 24/7 online support and expert advice from our dedicated customer service team.",
  },
];

const stats = [
  { icon: "fa-box", value: "101,273+", label: "Delivered Packages" },
  { icon: "fa-route", value: "673,754+", label: "KM Per Year" },
  { icon: "fa-smile", value: "16,714+", label: "Happy Clients" },
  { icon: "fa-globe", value: "160+", label: "Countries Served" },
];

const metrics = [
  {
    icon: "fa-shipping-fast",
    title: "Delivery Performance",
    value: "99.8%",
    sub: "On-Time Delivery",
    text: "Industry-leading on-time delivery performance across all shipping methods",
  },
  {
    icon: "fa-search-location",
    title: "Tracking Precision",
    value: "Real-time",
    sub: "GPS Accuracy",
    text: "Advanced tracking systems with minute-by-minute updates and GPS precision",
  },
  {
    icon: "fa-star",
    title: "Client Satisfaction",
    value: "4.9/5",
    sub: "Average Rating",
    text: "Outstanding client satisfaction across all our logistics services",
  },
];

const recognition = [
  { icon: "fa-calendar-check", value: "11+ Years", label: "Industry Experience" },
  { icon: "fa-shield-alt", value: "ISO 27001", label: "Security Certification" },
  { icon: "fa-trophy", value: "8+ Awards", label: "Industry Recognition" },
];

const testimonials = [
  {
    quote:
      "Given my past experiences with other logistics companies, I can say without exception that the services provided by Navora Logistics greatly exceed industry standards.",
    initials: "MP",
    name: "Monique Pete",
    role: "Logistics Manager, Martrax Inc.",
  },
  {
    quote:
      "More than once, Navora Logistics has 'saved the day', delivering our cargo on time with short notice. They have won my gratitude and loyalty with their 'can do' approach.",
    initials: "SA",
    name: "Steve Anderson",
    role: "President/Owner, Duplication Factory",
  },
  {
    quote:
      "I am very pleased with the service provided by Navora Logistics. They find good carriers and use them regularly so we get a high level of service. Their communication is outstanding.",
    initials: "CB",
    name: "Cathy Beckman",
    role: "Logistics Team, Oxea Chemicals",
  },
];

function HomePage() {
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSlide((current) => (current + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const active = slides[slide];

  return (
    <ShippyLayout>
      {/* Hero Section */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
        {slides.map((item, index) => (
          <div
            key={item.image}
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${
              index === slide ? "opacity-100" : "opacity-0"
            }`}
            style={{ backgroundImage: `url('${item.image}')` }}
          />
        ))}
        <div className="absolute inset-0 bg-black/50" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 text-center text-white sm:px-6 lg:px-8">
          <h1 className="mb-6 text-4xl font-bold leading-tight md:text-6xl lg:text-7xl">
            {active.title}
            <br />
            <span className="text-primary-400">{active.accent}</span>
          </h1>
          <p className="mx-auto mb-8 max-w-3xl text-xl leading-relaxed text-gray-200 md:text-2xl">
            {active.text}
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/about"
              className="transform rounded-lg bg-primary-600 px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-primary-700 hover:shadow-xl"
            >
              Learn More
            </Link>
            <Link
              to="/contact"
              className="rounded-lg border-2 border-white bg-transparent px-8 py-4 text-lg font-semibold text-white transition-all duration-300 hover:bg-white hover:text-gray-900"
            >
              Contact Us <i className="fas fa-arrow-right ml-2" />
            </Link>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 space-x-2">
          {slides.map((item, index) => (
            <button
              key={item.image}
              type="button"
              aria-label={`Show slide ${index + 1}`}
              onClick={() => setSlide(index)}
              className={`h-3 w-3 rounded-full transition-all duration-300 ${
                index === slide ? "bg-primary-500" : "bg-white/50"
              }`}
            />
          ))}
        </div>

        <div className="absolute bottom-8 left-8 animate-bounce text-white">
          <div className="flex flex-col items-center">
            <span className="mb-2 text-sm">Scroll Down</span>
            <i className="fas fa-chevron-down" />
          </div>
        </div>
      </section>

      {/* Track & Trace Section */}
      <section className="relative z-20 -mt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-white p-8 shadow-2xl md:p-12">
            <div className="mb-8 text-center">
              <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">
                Track &amp; Trace Your Shipment
              </h2>
              <p className="text-lg text-gray-600">
                Enter your tracking number to get real-time updates on your package
              </p>
            </div>
            <div className="mx-auto max-w-2xl">
              <TrackForm variant="hero" />
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">Our Services</h2>
            <p className="mx-auto max-w-3xl text-xl text-gray-600">
              Comprehensive shipping and logistics solutions tailored to your business needs
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.title}
                className="group transform overflow-hidden rounded-xl bg-white shadow-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div
                  className="relative h-64 bg-cover bg-center"
                  style={{ backgroundImage: `url('${service.image}')` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-60" />
                  <div className="absolute left-4 top-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-600">
                      <i className={`fas ${service.icon} text-xl text-white`} />
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="mb-3 text-xl font-semibold text-gray-900">{service.title}</h3>
                  <p className="mb-4 text-gray-600">{service.text}</p>
                  <Link
                    to={service.to}
                    className="inline-flex items-center font-medium text-primary-600 hover:text-primary-700"
                  >
                    Learn More <i className="fas fa-arrow-right ml-2 text-sm" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">Why Choose Us</h2>
            <p className="mx-auto max-w-3xl text-xl text-gray-600">
              Trusted by thousands of customers worldwide for reliable and professional logistics
              solutions
            </p>
          </div>
          <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-3">
            {reasons.map((reason) => (
              <div key={reason.title} className="group text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-600 transition-transform duration-300 group-hover:scale-110">
                  <i className={`fas ${reason.icon} text-2xl text-white`} />
                </div>
                <h3 className="mb-4 text-xl font-semibold text-gray-900">{reason.title}</h3>
                <p className="leading-relaxed text-gray-600">{reason.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats & Achievements */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">Our Impact &amp; Achievements</h2>
            <p className="mx-auto max-w-2xl text-xl text-primary-200">
              Delivering excellence across the globe with industry-leading standards
            </p>
          </div>

          <div className="mb-12 grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl bg-white/10 p-4 text-center backdrop-blur-sm transition-all duration-300 hover:bg-white/15"
              >
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
                  <i className={`fas ${stat.icon} text-xl text-white`} />
                </div>
                <div className="mb-2 text-3xl font-bold md:text-4xl">{stat.value}</div>
                <div className="text-sm font-medium text-primary-200 md:text-base">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          <div className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {metrics.map((metric) => (
              <div
                key={metric.title}
                className="rounded-xl bg-white/10 p-6 backdrop-blur-sm transition-all duration-300 hover:bg-white/15"
              >
                <div className="mb-4 flex items-center">
                  <div className="mr-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
                    <i className={`fas ${metric.icon} text-white`} />
                  </div>
                  <h3 className="text-xl font-semibold">{metric.title}</h3>
                </div>
                <div className="mb-2 flex items-center">
                  <div className="mr-2 text-3xl font-bold">{metric.value}</div>
                  <div className="text-primary-200">{metric.sub}</div>
                </div>
                <p className="text-sm text-primary-200">{metric.text}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {recognition.map((item) => (
              <div
                key={item.value}
                className="flex items-center rounded-xl bg-white/10 p-4 backdrop-blur-sm transition-all duration-300 hover:bg-white/15"
              >
                <div className="mr-4 flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-white/20">
                  <i className={`fas ${item.icon} text-xl text-white`} />
                </div>
                <div>
                  <div className="text-2xl font-bold">{item.value}</div>
                  <div className="text-sm text-primary-200">{item.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">
              What Our Clients Say
            </h2>
            <p className="mx-auto max-w-3xl text-xl text-gray-600">
              Hear from our satisfied customers about their experience with our logistics solutions
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {testimonials.map((item) => (
              <div
                key={item.name}
                className="transform rounded-xl bg-white p-8 shadow-lg transition-all duration-500 hover:scale-105"
              >
                <div className="mb-4 flex items-center">
                  <div className="flex text-yellow-400">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <i key={index} className="fas fa-star" />
                    ))}
                  </div>
                </div>
                <blockquote className="mb-6 leading-relaxed text-gray-600">
                  "{item.quote}"
                </blockquote>
                <div className="flex items-center">
                  <div className="mr-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary-600 font-semibold text-white">
                    {item.initials}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{item.name}</div>
                    <div className="text-sm text-gray-500">{item.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-2xl font-bold text-gray-900 md:text-3xl">Trusted Partners</h2>
            <p className="text-gray-600">
              Working with industry leaders to provide the best logistics solutions
            </p>
          </div>
          <div className="grid grid-cols-2 items-center gap-8 opacity-60 transition-opacity duration-300 hover:opacity-100 md:grid-cols-5">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="flex justify-center">
                <img
                  src={`/shippy/partner-0${n}.png`}
                  alt="Partner Logo"
                  className="h-12 object-contain grayscale transition-all duration-300 hover:grayscale-0"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 py-20">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-6 text-3xl font-bold text-white md:text-4xl">
              Ready to Ship with Confidence?
            </h2>
            <p className="mb-8 text-xl leading-relaxed text-primary-100">
              Get started with our professional logistics services today. Contact us for a free
              quote and experience the difference.
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                to="/contact"
                className="rounded-lg bg-white px-8 py-4 text-lg font-semibold text-primary-600 shadow-lg transition-all duration-300 hover:bg-gray-100"
              >
                Get Free Quote
              </Link>
              <Link
                to="/track-order"
                className="rounded-lg border-2 border-white bg-transparent px-8 py-4 text-lg font-semibold text-white transition-all duration-300 hover:bg-white hover:text-primary-600"
              >
                Track Shipment
              </Link>
            </div>
          </div>
        </div>
      </section>
    </ShippyLayout>
  );
}
