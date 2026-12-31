"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { StoreProvider } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { CartDrawer } from "@/components/CartDrawer";
import { CheckoutModal } from "@/components/CheckoutModal";
import { RoleWelcomeModal } from "@/components/RoleWelcomeModal";
import { QuickViewModal } from "@/components/QuickViewModal";
import { CompareBar } from "@/components/CompareBar";
import { CompareModal } from "@/components/CompareModal";
import { ToastStack } from "@/components/ToastStack";
import { KesarLogo } from "@/components/KesarLogo";
import { SAMPLE_DATA_LABEL } from "@/data/catalog";

const FOOTER_LINKS = [
  { href: "/about", label: "About" },
  { href: "/help", label: "Help" },
  { href: "/delivery", label: "Delivery" },
  { href: "/returns", label: "Returns" },
  { href: "/contact", label: "Contact" },
  { href: "/orders", label: "Orders" },
  { href: "/signin", label: "Sign in" },
  { href: "/seller", label: "Seller Studio" },
];

function AppFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/signin" || pathname === "/sell";

  if (pathname.startsWith("/admin")) {
    return <>{children}<ToastStack /></>;
  }

  if (isAuthPage) {
    return (
      <div className="auth-shell">
        {children}
        <ToastStack />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100svh", display: "flex", flexDirection: "column" }}>
      <Suspense fallback={null}>
        <Header />
      </Suspense>

      <div style={{ flex: 1, width: "100%" }}>{children}</div>

      <footer className="site-footer">
        <div className="wrap footer-clean">
          <div className="footer-brand-col">
            <Link href="/" className="brand-btn" aria-label="KASAR home">
              <KesarLogo size="sm" />
            </Link>
            <p className="footer-sample-note">{SAMPLE_DATA_LABEL}</p>
          </div>

          <nav className="footer-links-row" aria-label="Footer">
            {FOOTER_LINKS.map((item) => (
              <Link key={item.href} href={item.href} className="footer-nav-link">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>

      <CartDrawer />
      <CheckoutModal />
      <QuickViewModal />
      <CompareBar />
      <CompareModal />
      <RoleWelcomeModal />
      <ToastStack />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <Suspense fallback={<div style={{ minHeight: "100svh" }} />}>
        <AppFrame>{children}</AppFrame>
      </Suspense>
    </StoreProvider>
  );
}
