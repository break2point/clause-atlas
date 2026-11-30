import { useSeo } from "../hooks/useSeo";

import { Suspense, use } from "react";
import { loadIndex } from "../data/api";
import { Router, Switch, Route, Link } from "wouter";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { PortfolioPage } from "../pages/PortfolioPage";
import { ContractPage } from "../pages/ContractPage";

const base = import.meta.env.BASE_URL.replace(/\/$/, ""); // wouter wants no trailing slash

const defaultSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "ACME Syndicate",
      description: "",
      url: "",
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "",
          acceptedAnswer: {
            "@type": "Answer",
            text: "",
          },
        },
        {
          "@type": "Question",
          name: "",
          acceptedAnswer: {
            "@type": "Answer",
            text: "",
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
    schema: defaultSchema,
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
