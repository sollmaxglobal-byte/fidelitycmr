import { createFileRoute, Link } from "@tanstack/react-router";
import { ShippyLayout } from "@/components/shippy/ShippyLayout";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Welcome to Navora Logistics - Premium Global Shipping Solutions" },
      {
        name: "description",
        content:
          "Air freight, ocean freight, road transportation, warehousing, packaging and diplomatic logistics from Navora Logistics.",
      },
    ],
  }),
  component: ServicesPage,
});

const services = [
  {
    image: "/shippy/service1.jpg",
    title: "Air Freight",
    text: "Navora Logistics, as an IATA-endorsed air forwarder, offers its customers professional and reliable global, air-freight solutions.",
    tags: ["Express Delivery", "Global Coverage", "Priority Shipping"],
  },
  {
    image: "/shippy/service2.jpg",
    title: "Sea/Ocean Freight",
    text: "We offer international ocean freight shipping import and export services. Full container loads or less than container LCL shipments, port to port or door to door.",
    tags: ["FCL Shipping", "LCL Options", "Port to Door"],
  },
  {
    image: "/shippy/service3.jpg",
    title: "Road Transportation",
    text: "Highly experienced and dependable, Navora Logistics is a trusted partner in domestic road transportation, offering expert logistics solutions.",
    tags: ["Same-Day Delivery", "Last Mile", "Regional Coverage"],
  },
  {
    image: "/shippy/service4.jpg",
    title: "Diplomatic Bag and Secure Logistics",
    text: "Our service is global, send and receive mail and equipment around the world securely with complete confidence.",
    tags: ["High Security", "Confidential", "Diplomatic Channels"],
  },
  {
    image: "/shippy/service5.jpg",
    title: "Warehousing",
    text: "We offer shared and dedicated warehousing solutions supported by state of the art technology as part of our suite of warehouse services.",
    tags: ["Inventory Management", "Distribution", "Fulfillment"],
  },
  {
    image: "/shippy/service6.jpg",
    title: "Packaging & Storage",
    text: "Whether its client's shipments comprise raw materials, electronics or finished goods, we offers the right level of storage and cargo insurance.",
    tags: ["Custom Packaging", "Secure Storage", "Cargo Insurance"],
  },
];

function ServicesPage() {
  return (
    <ShippyLayout>
      {/* Page Header */}
      <section className="relative bg-gradient-to-r from-primary-700 to-primary-800 py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="mb-4 text-4xl font-bold text-white md:text-6xl">Our Services</h1>
          <p className="mx-auto max-w-3xl text-xl text-primary-100">
            Comprehensive logistics solutions tailored to your unique shipping needs
          </p>
          <nav className="mt-6 flex justify-center" aria-label="Breadcrumb">
            <ol className="flex items-center space-x-2 text-primary-200">
              <li>
                <Link to="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <i className="fas fa-chevron-right text-xs" />
              </li>
              <li className="text-white">Our Services</li>
            </ol>
          </nav>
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

      {/* Services Introduction */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <span className="text-sm font-semibold uppercase tracking-wider text-primary-600">
              What We Offer
            </span>
            <h2 className="mb-4 mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
              Comprehensive Logistics Solutions
            </h2>
            <p className="mx-auto max-w-3xl text-lg text-gray-600">
              From air freight to specialized diplomatic services, we provide end-to-end logistics
              solutions designed to meet your unique shipping requirements with efficiency and
              reliability.
            </p>
          </div>
        </div>
      </section>

      {/* Main Services Grid */}
      <section className="bg-white pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.title}
                className="group overflow-hidden rounded-xl bg-white shadow-md transition-all duration-300 hover:shadow-xl"
              >
                <div className="relative h-60 overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary-900/70 to-transparent" />
                  <div className="absolute inset-0 flex items-end p-6">
                    <h3 className="text-xl font-bold text-white">{service.title}</h3>
                  </div>
                </div>
                <div className="p-6">
                  <p className="mb-4 text-gray-600">{service.text}</p>
                  <div className="mb-4 flex flex-wrap gap-2">
                    {service.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-primary-100 px-3 py-1 text-xs text-primary-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <Link
                    to="/contact"
                    className="inline-flex items-center font-medium text-primary-600 transition-colors hover:text-primary-800"
                  >
                    Learn more
                    <i className="fas fa-arrow-right ml-2 text-sm transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Network Services */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-xl shadow-lg">
                <img
                  src="/shippy/service-right-1.jpg"
                  alt="Global Network Services"
                  className="h-auto w-full"
                />
              </div>
            </div>
            <div className="lg:col-span-8">
              <span className="text-sm font-semibold uppercase tracking-wider text-primary-600">
                Global Presence
              </span>
              <h2 className="mb-6 mt-2 text-3xl font-bold text-gray-900">Network Services</h2>
              <div className="space-y-4 text-lg leading-relaxed text-gray-600">
                <p>
                  Our customers overseas require a global and local responsive secure support
                  network, which we expertly deliver worldwide. In the United States, we provide
                  translation and interpretation into more than 60 languages by experts who
                  understand your legal, political and business environment. Our trusted staff are
                  security cleared, we can ensure yours are too through our national security
                  vetting service.
                </p>
                <p>
                  Our global regional hubs offer a wide range of mission-critical technology,
                  logistic, IT and security services to clients and its partners overseas. Through
                  our overseas secure services to more than 250 diplomatic offices, across 160
                  countries, we support around 14,000 staff globally, as well as many more from
                  other government departments co-located at posts under the One HMG ethos. We
                  provide complete confidence that information and goods are where they need to be,
                  when they need to be, uncompromised.
                </p>
                <p>
                  Our United States based services includes translation, interpreting and national
                  security vetting. Our translators and interpreters work from and into more than 60
                  languages and ensure your message is communicated accurately, consistently and
                  professionally in a language your audience understands. We provide an efficient,
                  one-stop shop for all your translation and interpreting requirements and have
                  subject matter experts who know the legal, political and business environments you
                  are working in.
                </p>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
                {[
                  { icon: "fa-globe", title: "Global Coverage", text: "160+ countries worldwide" },
                  {
                    icon: "fa-language",
                    title: "Translation Services",
                    text: "60+ languages supported",
                  },
                  {
                    icon: "fa-shield-alt",
                    title: "Security Vetting",
                    text: "National security standards",
                  },
                  {
                    icon: "fa-building",
                    title: "Diplomatic Offices",
                    text: "250+ locations served",
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-center space-x-3">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-100">
                      <i className={`fas ${item.icon} text-primary-600`} />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{item.title}</h4>
                      <p className="text-sm text-gray-600">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <span className="text-sm font-semibold uppercase tracking-wider text-primary-600">
              Our Advantages
            </span>
            <h2 className="mb-4 mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
              Why Choose Our Services
            </h2>
            <p className="mx-auto max-w-3xl text-lg text-gray-600">
              With decades of experience in the logistics industry, we offer reliable, secure, and
              efficient shipping solutions that meet your unique requirements.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                icon: "fa-shipping-fast",
                title: "Fast & Reliable",
                text: "Our expedited shipping services ensure your cargo reaches its destination on time, every time, with real-time tracking capabilities.",
              },
              {
                icon: "fa-lock",
                title: "Secure Handling",
                text: "Advanced security protocols and careful handling procedures protect your valuable shipments throughout the entire logistics process.",
              },
              {
                icon: "fa-globe-americas",
                title: "Global Network",
                text: "Our extensive international network allows us to deliver seamless logistics solutions across borders with local expertise.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl bg-gray-50 p-8 transition-all duration-300 hover:shadow-md"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary-100">
                  <i className={`fas ${item.icon} text-xl text-primary-600`} />
                </div>
                <h3 className="mb-3 text-xl font-bold text-gray-900">{item.title}</h3>
                <p className="text-gray-600">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="mb-6 text-3xl font-bold md:text-4xl">
            We will take care of your cargo and deliver them safe and on time.
          </h2>
          <p className="mx-auto mb-10 max-w-2xl text-xl text-primary-100">
            Experience premium shipping and logistics services with our dedicated team of
            professionals.
          </p>
          <Link
            to="/contact"
            className="inline-block rounded-lg bg-white px-8 py-4 font-medium text-primary-700 transition-colors hover:bg-gray-100"
          >
            Contact Us Now
          </Link>
        </div>
      </section>
    </ShippyLayout>
  );
}
