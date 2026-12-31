import Link from "next/link";
import { UiIcon } from "@/components/Icons";

export default function HelpPage() {
  return (
    <main className="wrap info-page-wrap">
      <div className="pdp-topbar">
        <Link href="/" className="pdp-back-link">
          <UiIcon name="arrow-left" size={16} />
          <span>Back to KASAR</span>
        </Link>
      </div>
      <article className="info-card">
        <h1 className="page-heading">Help Centre</h1>
        <p className="info-lead">Answers to common shopping questions on KASAR.</p>
        <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
          <details className="details-disclosure">
            <summary>How do I choose a colour or size?</summary>
            <div className="details-body">
              <p className="details-desc">
                Open any product page and select a colour and size. The displayed photo view, price, and available stock update immediately before you add to cart.
              </p>
            </div>
          </details>
          <details className="details-disclosure">
            <summary>Where are my Liked items saved?</summary>
            <div className="details-body">
              <p className="details-desc">
                Liked items are stored locally in your browser so they remain after refresh. Visit the Liked page anytime to view or clear your saved data.
              </p>
            </div>
          </details>
          <details className="details-disclosure">
            <summary>Are the listed products live for purchase?</summary>
            <div className="details-body">
              <p className="details-desc">
                This storefront preview uses clearly labeled sample products and prices so you can test browsing, variants, likes, and checkout flows.
              </p>
            </div>
          </details>
        </div>
      </article>
    </main>
  );
}
