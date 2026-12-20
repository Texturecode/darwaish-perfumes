import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";

const principles = [
  {
    title: "Made with intention",
    description:
      "We focus on carefully composed fragrances, from the first note to the last trace left on the skin.",
  },
  {
    title: "Rooted in tradition",
    description:
      "Oud and attar carry generations of craft. Our collection brings that heritage into a considered, everyday ritual.",
  },
  {
    title: "Less, but lasting",
    description:
      "We believe a fragrance should have presence without excess — something personal that stays with you.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen flex flex-col bg-ink">
      <Header />

      <section className="max-w-7xl mx-auto px-6 lg:px-10 pt-16 pb-20 w-full">
        <span className="eyebrow">The House</span>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-ivory mt-4 max-w-3xl">
          Carried, not worn.
        </h1>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center mt-12">
          <div className="relative aspect-[4/5] bg-ink-soft">
            <Image
              src="/hero2.PNG"
              alt="A Darwaish fragrance"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col gap-6">
            <SectionHeading eyebrow="Our Story" title="A presence that stays" />
            <p className="text-smoke-light font-body text-base leading-relaxed">
              Darwaish takes its name from the wandering mystics who carried
              little, yet arrived with presence. We find that same quiet
              confidence in fragrance: a personal expression that does not need
              to announce itself.
            </p>
            <p className="text-smoke-light font-body text-base leading-relaxed">
              Our collection draws on the depth of oud and attar, and the
              enduring pleasure of a fragrance chosen with care. Each scent is
              an invitation to slow down, discover what speaks to you, and make
              it part of your own ritual.
            </p>
            <Link
              href="/shop"
              className="text-sm uppercase tracking-wide text-brass hover:text-brass-light transition-colors font-body w-fit border-b border-brass/40 pb-1"
            >
              Explore the collection
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-ink-soft py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <SectionHeading
            eyebrow="What Guides Us"
            title="The details matter"
            align="center"
          />
          <div className="grid md:grid-cols-3 gap-10 mt-14">
            {principles.map((principle) => (
              <article
                key={principle.title}
                className="border-t border-brass/30 pt-6"
              >
                <h2 className="font-display text-2xl text-ivory">
                  {principle.title}
                </h2>
                <p className="text-smoke-light font-body leading-relaxed mt-4">
                  {principle.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
