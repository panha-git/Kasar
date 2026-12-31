import Link from "next/link";
import styles from "./MarketplacePromotion.module.css";

export interface MarketplacePromotionContent {
  eyebrow: string;
  title: string;
  description: string;
  actionLabel: string;
  href: string;
}

export function MarketplacePromotion({ content }: { content: MarketplacePromotionContent }) {
  return (
    <section className={`wrap ${styles.outer}`} aria-labelledby="marketplace-promotion-title">
      <div className={styles.panel}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>{content.eyebrow}</p>
          <h2 id="marketplace-promotion-title" className={styles.title}>{content.title}</h2>
          <p className={styles.description}>{content.description}</p>
        </div>
        <Link className={styles.link} href={content.href}>{content.actionLabel}</Link>
      </div>
    </section>
  );
}
