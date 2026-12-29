import Link from "next/link";
import { UiIcon } from "@/components/Icons";

export default function AboutPage() {
  return (
    <main className="wrap info-page-wrap">
      <div className="pdp-topbar">
        <Link href="/" className="pdp-back-link">
          <UiIcon name="arrow-left" size={16} />
          <span>Back to Kesar</span>
        </Link>
      </div>
      <article className="info-card">
        <h1 className="page-heading">About Kesar</h1>
        <p className="info-lead">
          Kesar is an online marketplace connecting shoppers with independent Cambodian sellers across fashion, beauty, accessories, and home goods.
        </p>
        <p className="info-body">
          Every listing shows clear pricing, variant availability, delivery fees, and return policies before you order. Products currently shown in this preview are clearly labeled sample listings.
        </p>
        <div className="info-links-row">
          <Link href="/delivery" className="btn btn-outline btn-sm" style={{ textDecoration: "none" }}>
            Delivery info
          </Link>
          <Link href="/returns" className="btn btn-outline btn-sm" style={{ textDecoration: "none" }}>
            Returns policy
          </Link>
          <Link href="/contact" className="btn btn-sun btn-sm" style={{ textDecoration: "none" }}>
            Contact us
          </Link>
        </div>
      </article>
    </main>
  );
}
