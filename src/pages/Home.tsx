import { useSeo } from "../hooks/useSeo";

import { Suspense, use } from "react";
import { loadIndex } from "../data/api";
import { Router, Switch, Route, Link } from "wouter";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { PortfolioPage } from "../pages/PortfolioPage";
import { ContractPage } from "../pages/ContractPage";

const base = import.meta.env.BASE_URL.replace(/\/$/, ""); // wouter wants no trailing slash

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

function Count() {
  const index = use(loadIndex());
  return (
    <p>
      {index.length} contracts, top: {index[0].title}
    </p>
  );
}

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
      <Router base={base}>
        <header className="app-header">
          <Link href="/">Clause Atlas</Link>

          <Suspense fallback={<p>Loading…</p>}>
            <Count />
          </Suspense>
        </header>
        <main id="main">
          <ErrorBoundary>
            <Suspense fallback={<p role="status">Loading…</p>}>
              <Switch>
                <Route path="/" component={PortfolioPage} />
                <Route path="/c/:id" component={ContractPage} />
                <Route>
                  <h1>Page not found</h1>
                  <Link href="/">Back to portfolio</Link>
                </Route>
              </Switch>
            </Suspense>
          </ErrorBoundary>
        </main>
      </Router>
    </div>
  );
}
