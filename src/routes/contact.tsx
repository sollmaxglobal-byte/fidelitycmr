import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ShippyLayout } from "@/components/shippy/ShippyLayout";
import { PhoneLinks } from "@/components/shippy/PhoneLinks";
import { submitContactMessage } from "@/lib/shippy.functions";
import { useSiteInfo } from "@/hooks/useSiteName";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Welcome to Navora Logistics - Premium Global Shipping Solutions" },
      {
        name: "description",
        content:
          "Contact the Navora Logistics team for shipping quotes, tracking help and logistics support.",
      },
    ],
  }),
  component: ContactPage,
});

const faqs = [
  {
    q: "How can I track my shipment?",
    a: "You can track your shipment by entering your tracking number in our online tracking system on the home page or track shipment page. Alternatively, you can contact our customer service team with your tracking number for assistance.",
  },
  {
    q: "What shipping services do you offer?",
    a: "We offer a comprehensive range of shipping services including air freight, sea/ocean freight, road transportation, express delivery, diplomatic shipping, and specialized logistics solutions. Each service is tailored to meet specific shipping requirements and timeframes.",
  },
  {
    q: "How do I get a shipping quote?",
    a: 'You can request a shipping quote by filling out the contact form on this page with details about your shipment, or by clicking the "Get Quote" button in the navigation menu. Our team will promptly respond with a competitive quote based on your specific shipping needs.',
  },
  {
    q: "What are your delivery timeframes?",
    a: "Delivery timeframes vary depending on the shipping service, destination, and any customs requirements. Express services typically deliver within 1-3 business days, while standard services may take 3-7 business days. International shipping timeframes depend on the destination country and chosen shipping method.",
  },
];

const field =
  "w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors";

function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [state, setState] = useState<{
    status: "idle" | "loading" | "ok" | "error";
    message?: string;
  }>({ status: "idle" });
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const { contactEmail, supportPhones } = useSiteInfo();

  return (
    <ShippyLayout>
      {/* Page Header */}
      <section className="relative bg-gradient-to-r from-primary-700 to-primary-900 py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="mb-4 text-4xl font-bold text-white md:text-6xl">Contact Us</h1>
          <p className="mx-auto max-w-3xl text-xl text-primary-100">
            We're here to help with your shipping and logistics needs. Reach out to our team for
            assistance.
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
              <li className="text-white">Contact</li>
            </ol>
          </nav>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">Get In Touch</h2>
            <p className="mx-auto max-w-3xl text-lg text-gray-600">
              Contact our customer support team for immediate assistance with your shipments or
              logistics queries.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="rounded-xl border border-gray-100 bg-white p-8 text-center shadow-lg transition-shadow hover:shadow-xl">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
                <i className="fas fa-phone text-xl text-primary-600" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">Call Us</h3>
              <p className="mb-4 text-gray-600">Our support team is available 24/7</p>
              <PhoneLinks numbers={supportPhones} align="center" />
            </div>
            <div className="rounded-xl border border-gray-100 bg-white p-8 text-center shadow-lg transition-shadow hover:shadow-xl">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
                <i className="fas fa-envelope text-xl text-primary-600" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">Email Us</h3>
              <p className="mb-4 text-gray-600">Send us an email for any inquiry</p>
              <a
                href={`mailto:${contactEmail}`}
                className="text-lg font-medium text-primary-600 hover:underline"
              >
                {contactEmail}
              </a>
            </div>
            <div className="rounded-xl border border-gray-100 bg-white p-8 text-center shadow-lg transition-shadow hover:shadow-xl">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
                <i className="fas fa-map-marker-alt text-xl text-primary-600" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">Our Location</h3>
              <p className="mb-4 text-gray-600">Our head office is located at</p>
              <p className="text-lg font-medium text-primary-600">San Diego- California</p>
            </div>
          </div>
        </div>
      </section>

      {/* Global Network Map */}
      <section className="bg-gray-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900">Our Global Network</h2>
            <p className="mx-auto max-w-2xl text-lg text-gray-600">
              We operate a global network of shipping routes and logistics partners to serve you
              better.
            </p>
          </div>
          <div className="overflow-hidden rounded-2xl bg-white shadow-md">
            <div className="p-6">
              <div className="relative h-80 w-full overflow-hidden rounded-lg bg-blue-50 md:h-96">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="max-w-md transform rounded-xl bg-white/90 p-6 text-center shadow-lg transition-transform duration-300 hover:scale-105">
                    <div className="mx-auto mb-4 flex h-16 w-16 animate-pulse items-center justify-center rounded-full bg-primary-600">
                      <i className="fas fa-map-marker-alt text-xl text-white" />
                    </div>
                    <h3 className="mb-2 text-xl font-bold text-gray-900">Our Headquarters</h3>
                    <p className="mb-2 font-medium text-primary-600">Navora Logistics</p>
                    <p className="text-gray-700">San Diego- California</p>
                  </div>
                </div>
                <div className="absolute inset-0">
                  {[
                    { top: "25%", left: "45%" },
                    { top: "30%", left: "25%" },
                    { top: "30%", left: "80%" },
                    { top: "60%", left: "70%" },
                  ].map((pos, index) => (
                    <div key={index}>
                      <div
                        className="absolute h-1 w-1 animate-ping rounded-full bg-primary-500"
                        style={pos}
                      />
                      <div className="absolute h-2 w-2 rounded-full bg-primary-500" style={pos} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-4 text-center md:grid-cols-4">
                {[
                  { icon: "fa-plane", label: "Air Routes" },
                  { icon: "fa-ship", label: "Sea Routes" },
                  { icon: "fa-truck", label: "Ground Routes" },
                  { icon: "fa-warehouse", label: "Distribution Centers" },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg bg-primary-50 px-4 py-3">
                    <i className={`fas ${item.icon} mb-2 text-primary-600`} />
                    <p className="text-sm font-medium text-gray-700">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="space-y-8">
              <div>
                <h2 className="mb-6 text-3xl font-bold text-gray-900">
                  Let's Discuss Your Shipping Needs
                </h2>
                <p className="mb-8 text-lg text-gray-600">
                  Whether you need a quick quote, have a question about our services, or want to
                  request a specialized logistics solution, our team is ready to help.
                </p>
              </div>
              <div className="space-y-6">
                {[
                  {
                    icon: "fa-headset",
                    title: "Customer Support",
                    text: "24/7 dedicated support for all shipping inquiries",
                  },
                  {
                    icon: "fa-truck",
                    title: "Fast Response",
                    text: "Quick turnaround on shipping quotes and inquiries",
                  },
                  {
                    icon: "fa-shield-alt",
                    title: "Secure Communications",
                    text: "Your information is encrypted and securely handled",
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start space-x-4">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-100">
                      <i className={`fas ${item.icon} text-primary-600`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{item.title}</h3>
                      <p className="text-gray-600">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-lg">
              <h3 className="mb-6 text-2xl font-bold text-gray-900">Send Us a Message</h3>
              <form
                className="space-y-6"
                onSubmit={async (event) => {
                  event.preventDefault();
                  setState({ status: "loading" });
                  try {
                    const result = await submitContactMessage({ data: form });
                    setState({
                      status: "ok",
                      message:
                        result.status === "sent"
                          ? "Thanks! Your message has been sent — our team will reply shortly."
                          : "Thanks! Your message has been received and queued for our team.",
                    });
                    setForm({ name: "", email: "", phone: "", subject: "", message: "" });
                  } catch (error) {
                    setState({ status: "error", message: (error as Error).message });
                  }
                }}
              >
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Full Name
                    </label>
                    <input
                      type="text"
                      placeholder="John Doe"
                      required
                      value={form.name}
                      onChange={(event) => setForm({ ...form, name: event.target.value })}
                      className={field}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="john@example.com"
                      required
                      value={form.email}
                      onChange={(event) => setForm({ ...form, email: event.target.value })}
                      className={field}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      placeholder="+1 (555) 000-0000"
                      value={form.phone}
                      onChange={(event) => setForm({ ...form, phone: event.target.value })}
                      className={field}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">Subject</label>
                    <input
                      type="text"
                      placeholder="Shipping inquiry"
                      value={form.subject}
                      onChange={(event) => setForm({ ...form, subject: event.target.value })}
                      className={field}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Your Message
                  </label>
                  <textarea
                    rows={5}
                    placeholder="Tell us about your shipment..."
                    required
                    value={form.message}
                    onChange={(event) => setForm({ ...form, message: event.target.value })}
                    className={`${field} resize-none`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={state.status === "loading"}
                  className="inline-flex w-full items-center justify-center rounded-lg bg-primary-600 px-6 py-3 font-medium text-white transition-colors hover:bg-primary-700 disabled:opacity-60"
                >
                  {state.status === "loading" ? (
                    <i className="fas fa-spinner fa-spin mr-2" />
                  ) : (
                    <i className="fas fa-paper-plane mr-2" />
                  )}
                  Send Message
                </button>
                {state.message && (
                  <p
                    className={`text-sm ${
                      state.status === "error" ? "text-red-600" : "text-emerald-700"
                    }`}
                  >
                    {state.message}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-gray-50 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900">Frequently Asked Questions</h2>
            <p className="text-lg text-gray-600">
              Find answers to common questions about our shipping and courier services
            </p>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={faq.q}
                className="overflow-hidden rounded-lg border border-gray-200 bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="flex w-full items-center justify-between px-6 py-4 text-left font-medium text-gray-900 transition-colors hover:bg-gray-50"
                >
                  <span>{faq.q}</span>
                  <i className={`fas ${openFaq === index ? "fa-chevron-up" : "fa-chevron-down"}`} />
                </button>
                {openFaq === index && (
                  <div className="px-6 py-4 text-gray-600">
                    <p>{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="mb-6 text-3xl font-bold md:text-4xl">Ready to Ship with Us?</h2>
          <p className="mx-auto mb-10 max-w-2xl text-xl text-primary-100">
            Experience premium shipping and logistics services with our global network.
          </p>
          <div className="flex flex-col justify-center space-y-4 sm:flex-row sm:space-x-6 sm:space-y-0">
            <Link
              to="/track-order"
              className="inline-flex items-center justify-center rounded-lg bg-white px-8 py-4 font-medium text-primary-700 transition-colors hover:bg-gray-100"
            >
              <i className="fas fa-search mr-2" />
              Track Shipment
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center rounded-lg border-2 border-white bg-transparent px-8 py-4 font-medium text-white transition-colors hover:bg-white hover:text-primary-700"
            >
              <i className="fas fa-tag mr-2" />
              Get a Quote
            </Link>
          </div>
        </div>
      </section>
    </ShippyLayout>
  );
}
