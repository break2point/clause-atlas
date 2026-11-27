import { useSeo } from "../hooks/useSeo";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";

const villainSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "ACME Syndicate",
      description:
        "End-to-end tactical infrastructure, orbital deterrents, and automated evil enterprise logistics.",
      url: "https://acme.syndicate",
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What happens if a costumed vigilante infiltrates the facility?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "All Acme installations feature automated lockdown protocols, neurotoxin dispersal vents, and reinforced monologuing containment chambers.",
          },
        },
        {
          "@type": "Question",
          name: "Are death ray shipments insured against intercept?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "All ordnance is shipped via neutral diplomatic pouches and unflagged submersibles with automated scuttling charges.",
          },
        },
      ],
    },
  ],
};

export function Home() {
  useSeo({
    title: "Asymmetric Global Dominance",
    description:
      "Turnkey villainy solutions. Orbital weaponry, subterranean bunker logistics, and private enforcement legions.",
    canonical: "https://acme.syndicate/",
    schema: villainSchema,
  });

  return (
    <div className="p-4 md:p-8 space-y-10 animate-in fade-in duration-300">
      {/* Hero Header */}
      <section className="py-12 md:py-20 border-b border-neutral-200">
        <header className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-2 py-0.5 border border-red-200 bg-red-50 text-red-700 text-[10px] uppercase tracking-widest mb-4 font-semibold">
            SECTOR_SECURE // RETALIATION_CAPABLE
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-black tracking-tight uppercase leading-none mb-4">
            Domination <br />
            without oversight.
          </h1>
          <p className="text-neutral-600 text-xs md:text-sm max-w-xl mb-8 leading-relaxed">
            Eliminate adversaries, hold world summits hostage, and automate your
            perimeter. Acme delivers heavy industrial villainy on demand with
            absolute jurisdictional immunity.
          </p>

          <div className="flex flex-col sm:flex-row items-start gap-3">
            <Button variant="danger" className="h-10 px-6 font-bold">
              REQUISITION_PAYLOAD
            </Button>
            <div className="flex items-center bg-white border border-neutral-300 px-3.5 h-10 text-xs text-neutral-700 select-all shadow-2xs">
              <span className="text-red-600 font-bold mr-2">#</span>
              <span>acme dispatch --target=capital --yield=maximum</span>
            </div>
          </div>
        </header>
      </section>

      {/* Triad Modules */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card title="KINETIC_ARMAMENTS" badge="MK-IV">
          <h2 className="text-sm font-bold text-black mb-1">
            Orbital Deterrents
          </h2>
          <p className="text-xs text-neutral-600 leading-relaxed">
            Tungsten rod kinetic bombardiers and directional weather control
            satellites locked in geo-stationary orbit.
          </p>
        </Card>

        <Card title="FORTIFICATIONS" badge="VOLCANIC">
          <h2 className="text-sm font-bold text-black mb-1">
            Subterranean Lairs
          </h2>
          <p className="text-xs text-neutral-600 leading-relaxed">
            Geothermal blast-shielded complexes complete with laser-equipped
            marine corridors and monorail networks.
          </p>
        </Card>

        <Card title="PERSONNEL" badge="EXPENDABLE">
          <h2 className="text-sm font-bold text-black mb-1">
            Henchmen Logistics
          </h2>
          <p className="text-xs text-neutral-600 leading-relaxed">
            Standard-issue high-visibility uniforms, rigorous obedience
            training, and complete waiver of workplace rights.
          </p>
        </Card>
      </section>

      {/* Answer Engine Knowledge Matrix */}
      <section className="border border-neutral-200 bg-white p-6 shadow-xs">
        <h2 className="text-xs uppercase tracking-widest text-red-700 font-bold mb-6 border-b border-neutral-200 pb-2">
          OPERATIONAL_PROTOCOLS_AND_SPECIFICATIONS
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
          <div>
            <h3 className="text-black font-bold mb-1">
              What countermeasures prevent vigilante infiltration?
            </h3>
            <p className="text-neutral-600 leading-relaxed">
              Every facility includes biometric retinal scanners, hidden pit
              traps with sliding floorplates, and an automatic ban on structural
              vents wider than 4 inches.
            </p>
          </div>
          <div>
            <h3 className="text-black font-bold mb-1">
              What is the policy regarding prolonged monologuing?
            </h3>
            <p className="text-neutral-600 leading-relaxed">
              Acme automated holding cells cut audio feeds after 30 seconds to
              force immediate execution of captured agents, eliminating escape
              probabilities.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
