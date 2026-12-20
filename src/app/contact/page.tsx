import Link from "next/link";
import { ArrowRight, PackageCheck, Sparkles } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";

const helpTopics = [
  {
    icon: PackageCheck,
    title: "An order you’ve placed",
    description:
      "For help with an order, reply to its confirmation email and include your order details so we can assist you.",
  },
  {
    icon: Sparkles,
    title: "Finding your fragrance",
    description:
      "Explore the collection and product descriptions to discover the notes and character of each scent.",
  },
];

export default function ContactPage() {
  return (
    <main className="min-h-screen flex flex-col bg-ink">
      <Header />

      <section className="max-w-7xl mx-auto px-6 lg:px-10 pt-16 pb-20 w-full flex-1">
        <div className="max-w-3xl">
          <span className="eyebrow">We&apos;re Here to Help</span>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-ivory mt-4">
            Get in touch.
          </h1>
          <p className="text-smoke-light font-body text-base leading-relaxed mt-6">
            Whether you need help with an order or are choosing a fragrance,
            here are the best ways to get started.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-14">
          {helpTopics.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="bg-ink-soft border border-brass/20 p-8 sm:p-10"
            >
              <Icon size={24} className="text-brass" aria-hidden="true" />
              <h2 className="font-display text-2xl text-ivory mt-6">{title}</h2>
              <p className="text-smoke-light font-body leading-relaxed mt-4">
                {description}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-16 border-t border-brass/20 pt-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <SectionHeading
            eyebrow="Discover Darwaish"
            title="Find a scent that feels like yours."
          />
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm uppercase tracking-wide text-brass hover:text-brass-light transition-colors font-body w-fit"
          >
            Browse the collection
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
