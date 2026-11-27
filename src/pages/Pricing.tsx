import { useSeo } from "../hooks/useSeo";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";

const requisitionSchema = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Acme Dominance Tiers",
  offers: [
    {
      "@type": "Offer",
      name: "Petty Menace",
      price: "0",
      priceCurrency: "USD",
    },
    {
      "@type": "Offer",
      name: "Arch-Nemesis",
      price: "49000",
      priceCurrency: "USD",
    },
  ],
};

export function Pricing() {
  useSeo({
    title: "Operational Tiers & Ransom Scales",
    description:
      "Contract levels for global extortion, bunker installations, and sovereign state destabilization.",
    canonical: "https://acme.syndicate/pricing",
    schema: requisitionSchema,
  });

  return (
    <div className="p-4 md:p-8 space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-black text-black uppercase tracking-tight mb-1">
          Requisition Schedules
        </h1>
        <p className="text-xs text-neutral-600">
          All contracts billed in unmarked bullion, offshore cryptograms, or raw
          uranium.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card title="PETTY_MENACE">
          <div className="text-3xl font-bold text-black mb-4">
            $0 <span className="text-xs font-normal text-neutral-500">/mo</span>
          </div>
          <ul className="text-xs text-neutral-600 space-y-2.5 mb-6">
            <li>[+] 5x Heavy iron anvils</li>
            <li>[+] Standard smoke canisters</li>
            <li>[+] Basic collapsible trapdoor</li>
            <li>[-] No laser perimeter</li>
          </ul>
          <Button variant="secondary" className="w-full">
            INITIATE_VANDALISM
          </Button>
        </Card>

        <Card
          title="ARCH_NEMESIS"
          badge="POPULAR"
          className="border-red-600 ring-1 ring-red-600"
        >
          <div className="text-3xl font-bold text-black mb-4">
            $49,000{" "}
            <span className="text-xs font-normal text-neutral-500">/mo</span>
          </div>
          <ul className="text-xs text-neutral-700 space-y-2.5 mb-6 font-medium">
            <li className="text-black">[+] Private volcanic caldera lair</li>
            <li className="text-black">[+] 500x Standard uniformed henchmen</li>
            <li className="text-black">
              [+] 1x Orbital heat ray (single blast)
            </li>
            <li>[+] Escape submarine included</li>
          </ul>
          <Button variant="danger" className="w-full">
            SECURE_SYNDICATE
          </Button>
        </Card>

        <Card title="EXTINCTION_LEVEL">
          <div className="text-3xl font-bold text-black mb-4">RANSOM</div>
          <ul className="text-xs text-neutral-600 space-y-2.5 mb-6">
            <li>[+] Planetary tectonic disruption</li>
            <li>[+] Moon base operational platform</li>
            <li>[+] Sovereign debt cancellation</li>
            <li>[+] Complete diplomatic immunity</li>
          </ul>
          <Button variant="secondary" className="w-full">
            HOLD_WORLD_HOSTAGE
          </Button>
        </Card>
      </div>
    </div>
  );
}
