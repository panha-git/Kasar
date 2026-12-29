import Link from "next/link";
import { UiIcon } from "@/components/Icons";

export default function ReturnsPage() {
  return (
    <main className="wrap info-page-wrap">
      <div className="pdp-topbar">
        <Link href="/" className="pdp-back-link">
          <UiIcon name="arrow-left" size={16} />
          <span>Back to Kesar</span>
        </Link>
      </div>
      <article className="info-card">
        <h1 className="page-heading">Returns</h1>
        <p className="info-lead">
          Each seller lists their return terms clearly on the product page before checkout.
        </p>
        <dl className="specs-list" style={{ marginTop: 16 }}>
          <div>
            <dt>Standard window</dt>
            <dd>14 days from delivery for unused items in original packaging</dd>
          </div>
          <div>
            <dt>Beauty &amp; sealed goods</dt>
            <dd>Eligible when unopened with original tamper seal intact</dd>
          </div>
          <div>
            <dt>Need help?</dt>
            <dd>
              <Link href="/contact" style={{ color: "var(--plum)", fontWeight: 700 }}>
                Contact Kesar support
              </Link>
            </dd>
          </div>
        </dl>
      </article>
    </main>
  );
}
