import Link from "next/link";
import { UiIcon } from "@/components/Icons";

export default function DeliveryPage() {
  return (
    <main className="wrap info-page-wrap">
      <div className="pdp-topbar">
        <Link href="/" className="pdp-back-link">
          <UiIcon name="arrow-left" size={16} />
          <span>Back to KASAR</span>
        </Link>
      </div>
      <article className="info-card">
        <h1 className="page-heading">Delivery</h1>
        <p className="info-lead">
          The figures below are sample values used by the local preview, not confirmed KASAR delivery terms.
        </p>
        <dl className="specs-list" style={{ marginTop: 16 }}>
          <div>
            <dt>Standard delivery</dt>
            <dd>$6 flat rate across Cambodia (2–4 business days)</dd>
          </div>
          <div>
            <dt>Free delivery</dt>
            <dd>Automatic on orders over $75</dd>
          </div>
          <div>
            <dt>Express courier</dt>
            <dd>$14 priority dispatch (1–2 business days in Phnom Penh &amp; Siem Reap)</dd>
          </div>
        </dl>
      </article>
    </main>
  );
}
