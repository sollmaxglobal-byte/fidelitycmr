import { createFileRoute, Link } from "@tanstack/react-router";
import { ShippyLayout } from "@/components/shippy/ShippyLayout";

export const Route = createFileRoute("/diplomatic")({
  head: () => ({
    meta: [
      { title: "Welcome to Navora Logistics - Premium Global Shipping Solutions" },
      {
        name: "description",
        content:
          "Secure diplomatic bag, confidential mail and sensitive equipment delivery worldwide with Navora Logistics.",
      },
    ],
  }),
  component: DiplomaticPage,
});

function DiplomaticPage() {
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
          <h1 className="mb-4 text-3xl font-bold md:text-5xl">
            Diplomatic Bag and Secure Logistics
          </h1>
          <nav className="flex justify-center" aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center justify-center space-x-2 text-primary-200">
              <li className="text-sm">
                <Link to="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <i className="fas fa-chevron-right text-xs" />
              </li>
              <li className="text-sm">
                <Link to="/services" className="transition-colors hover:text-white">
                  Services
                </Link>
              </li>
              <li>
                <i className="fas fa-chevron-right text-xs" />
              </li>
              <li className="text-sm text-white">Diplomatic Bag and Secure Logistics</li>
            </ol>
          </nav>
        </div>
      </section>

      {/* Content */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-xl shadow-lg">
                <img
                  src="/shippy/diplomatic-bag-compressor.jpg"
                  alt="Diplomatic bag and secure logistics"
                  className="h-auto w-full"
                />
              </div>
            </div>
            <div className="space-y-5 text-lg leading-relaxed text-gray-600 lg:col-span-8">
              <p className="text-justify">
                Our history incorporates more than 800 years of ensuring the Government's diplomatic
                mail is protected. This means we are experts in ensuring mail and materials are
                where they need to be, when they need to be there, securely and without compromise.
              </p>
              <p className="text-justify">
                Our service is global, including to hostile environments. We operate a secure,
                flexible and cost-effective door-to-door global service by ground and air. Our
                diplomatic courier services, known as the Navora Logistics Messengers, make sure
                sensitive material is always kept safe throughout its entire journey.
              </p>
              <p className="text-justify">
                As well as securely delivering information and materials we also manage its
                disposal. Protecting information effectively includes making sure it is disposed of
                correctly when it is no longer needed. We destroy or dispose of all sensitive items,
                ranging from paper and other documents to hardware, in a secure, environmentally
                friendly service that has a full audit trail for complete assurance.
              </p>
            </div>
          </div>

          <div className="mt-16 rounded-2xl bg-gradient-to-r from-primary-600 to-primary-800 px-6 py-12 text-center text-white">
            <h2 className="mx-auto mb-8 max-w-3xl text-2xl font-bold md:text-3xl">
              We will take care of your cargo and deliver them safe and on time.
            </h2>
            <Link
              to="/contact"
              className="inline-block rounded-lg bg-white px-8 py-4 font-medium text-primary-700 transition-colors hover:bg-gray-100"
            >
              Contact Us Now
            </Link>
          </div>
        </div>
      </section>
    </ShippyLayout>
  );
}
