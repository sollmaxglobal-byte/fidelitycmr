import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ShippyLayout } from "@/components/shippy/ShippyLayout";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Welcome to Navora Logistics - Premium Global Shipping Solutions" },
      {
        name: "description",
        content:
          "Navora Logistics is a privately owned, premier international freight forwarder, delivery and logistics service provider.",
      },
    ],
  }),
  component: AboutPage,
});

const companyImages = [
  "/shippy/company-slide-1.jpg",
  "/shippy/company-slide-2.jpg",
  "/shippy/company-slide-3.jpg",
];

const achievements = [
  { value: "101,273+", label: "Delivered Packages" },
  { value: "673,754+", label: "KM Per Year" },
  { value: "11+", label: "Years Experience" },
  { value: "16,714+", label: "Happy Clients" },
  { value: "8+", label: "Industry Awards" },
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

function AboutPage() {
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () => setCurrentImage((current) => (current + 1) % companyImages.length),
      4000,
    );
    return () => clearInterval(timer);
  }, []);

  return (
    <ShippyLayout>
      {/* Page Header */}
      <section className="relative flex h-96 items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/shippy/about-page-bg.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary-900/80 to-primary-700/60" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 text-center text-white sm:px-6 lg:px-8">
          <h1 className="mb-4 text-4xl font-bold md:text-6xl">About Us</h1>
          <nav className="flex justify-center" aria-label="Breadcrumb">
            <ol className="flex items-center space-x-2 text-primary-200">
              <li>
                <Link to="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <i className="fas fa-chevron-right text-xs" />
              </li>
              <li className="text-white">About Us</li>
            </ol>
          </nav>
        </div>
      </section>

      {/* Company Profile */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="space-y-6">
              <div>
                <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">
                  Company Profile
                </h2>
                <h3 className="mb-6 text-xl font-semibold text-primary-600">
                  Navora Logistics is a privately owned, premier international freight forwarder,
                  delivery and logistics service provider.
                </h3>
              </div>
              <div className="space-y-4 leading-relaxed text-gray-600">
                <p>
                  Navora Logistics has extensive experience handling and delivery sensitive domestic
                  and industrial products including consumer technology products like networking
                  equipment, desktop and mobile computers, servers, cell phones and more.
                </p>
                <p>
                  Navora Logistics delivers real-time, actionable information reliably and ensures
                  optimal efficiency and on-time activities by utilizing advanced, custom software
                  systems. Fully EDI capable, Navora Logistics's systems interface with your trading
                  partners to provide unprecedented product visibility throughout the entire supply
                  chain.
                </p>
                <p>
                  Our global regional hubs offer a wide range of mission-critical technology,
                  logistic, IT and security services to clients and its partners overseas. Through
                  our overseas secure services to more than 250 diplomatic offices, across 160
                  countries, we support around 14,000 staff globally, as well as many more from
                  other government departments co-located at posts under the One HMG ethos.
                </p>
              </div>
              <div className="flex flex-col gap-4 pt-4 sm:flex-row">
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center rounded-lg bg-primary-600 px-6 py-3 font-medium text-white transition-colors hover:bg-primary-700"
                >
                  Get In Touch
                  <i className="fas fa-arrow-right ml-2" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center rounded-lg border border-primary-600 px-6 py-3 font-medium text-primary-600 transition-colors hover:bg-primary-50"
                >
                  Our Services
                </Link>
              </div>
            </div>

            {/* Company Images Slider */}
            <div className="relative">
              <div className="relative h-96 overflow-hidden rounded-2xl shadow-2xl">
                {companyImages.map((image, index) => (
                  <div
                    key={image}
                    className={`absolute inset-0 transition-opacity duration-1000 ${
                      index === currentImage ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`Company Image ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
              <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 space-x-2">
                {companyImages.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    aria-label={`Show company image ${index + 1}`}
                    onClick={() => setCurrentImage(index)}
                    className={`h-3 w-3 rounded-full transition-all duration-300 ${
                      index === currentImage ? "bg-white" : "bg-white/50"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission, Vision & Values */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">Our Foundation</h2>
            <p className="mx-auto max-w-3xl text-xl text-gray-600">
              Built on strong values and clear vision, driving excellence in logistics
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                image: "/shippy/about_our_mission.jpg",
                icon: "fa-bullseye",
                title: "Our Mission",
                text: "Connecting people, businesses and communities to a better future – through logistics.",
              },
              {
                image: "/shippy/about_our_vision.jpg",
                icon: "fa-eye",
                title: "Our Vision",
                text: "To become the world's preferred supply chain logistics company – applying insights, service quality and innovation to create sustainable growth for business and society.",
              },
              {
                image: "/shippy/about_core_values.jpg",
                icon: "fa-heart",
                title: "Core Values",
                text: "Value Creation – Openness – Integrity – Commitment – Excellence – Mutual Respect – Customer Orientation",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="transform overflow-hidden rounded-xl bg-white shadow-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div
                  className="h-64 bg-cover bg-center"
                  style={{ backgroundImage: `url('${item.image}')` }}
                />
                <div className="p-8">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary-600">
                    <i className={`fas ${item.icon} text-xl text-white`} />
                  </div>
                  <h3 className="mb-4 text-xl font-semibold text-gray-900">{item.title}</h3>
                  <p className="leading-relaxed text-gray-600">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Safety & Security */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-2">
            <div className="space-y-6">
              <div className="mb-6 flex items-center space-x-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-green-600">
                  <i className="fas fa-shield-alt text-2xl text-white" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900">Safety First</h2>
              </div>
              <div className="space-y-4 leading-relaxed text-gray-600">
                <p>
                  At Navora Logistics, ensuring the safety of our customers, employees and our
                  communities is our priority. We understand the importance of continuous training
                  and are proud of our safety knowledge, experienced staff and ability to exceed
                  industry standards year after year.
                </p>
                <p>
                  We have established and continually maintain excellent motor carrier safety
                  ratings and low accident frequencies. As a company, we have a solid safety
                  performance history and will continue to be a leader in the area of safety and
                  compliance.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="rounded-lg bg-green-50 p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">99.9%</div>
                  <div className="text-sm text-gray-600">Safety Rating</div>
                </div>
                <div className="rounded-lg bg-green-50 p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">24/7</div>
                  <div className="text-sm text-gray-600">Monitoring</div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="mb-6 flex items-center space-x-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600">
                  <i className="fas fa-lock text-2xl text-white" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900">Advanced Security</h2>
              </div>
              <div className="space-y-4 leading-relaxed text-gray-600">
                <p>
                  At Navora Logistics, we offer industry-leading asset protection and security
                  compliance programs. We understand that our customers may have important and
                  unique needs related to homeland security regulatory compliance, high-risk
                  products, or brand protection.
                </p>
                <p>
                  By leveraging modern and proven technologies, we provide for the integrity of
                  customer assets while in-transit or at one of our facilities. We offer
                  consultation and proactive partnership to ensure that our customers' security
                  needs are met.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="rounded-lg bg-blue-50 p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">256-bit</div>
                  <div className="text-sm text-gray-600">Encryption</div>
                </div>
                <div className="rounded-lg bg-blue-50 p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">ISO</div>
                  <div className="text-sm text-gray-600">Certified</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">Our Achievements</h2>
            <p className="text-xl text-primary-200">Numbers that speak for our excellence</p>
          </div>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
            {achievements.map((item) => (
              <div key={item.label} className="text-center">
                <div className="mb-2 text-3xl font-bold md:text-4xl">{item.value}</div>
                <div className="text-sm font-medium text-primary-200 md:text-base">
                  {item.label}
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
              Trusted by industry leaders worldwide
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

      {/* Partners */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-2xl font-bold text-gray-900 md:text-3xl">Trusted Partners</h2>
            <p className="text-gray-600">Working with industry leaders worldwide</p>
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

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 py-20">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-6 text-3xl font-bold text-white md:text-4xl">
              Ready to Experience Excellence?
            </h2>
            <p className="mb-8 text-xl leading-relaxed text-primary-100">
              Join thousands of satisfied customers who trust us with their logistics needs. Get
              started with Navora Logistics today.
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                to="/contact"
                className="rounded-lg bg-white px-8 py-4 text-lg font-semibold text-primary-600 shadow-lg transition-all duration-300 hover:bg-gray-100"
              >
                Get Free Quote
              </Link>
              <Link
                to="/services"
                className="rounded-lg border-2 border-white bg-transparent px-8 py-4 text-lg font-semibold text-white transition-all duration-300 hover:bg-white hover:text-primary-600"
              >
                Our Services
              </Link>
            </div>
          </div>
        </div>
      </section>
    </ShippyLayout>
  );
}
