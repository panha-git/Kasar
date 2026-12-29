import type { Metadata } from "next";
import { WinterEssentialsView } from "@/components/WinterEssentialsView";

export const metadata: Metadata = {
  title: "Winter Essentials — Kesar",
  description:
    "Explore Kesar Winter Essentials: puffers, wool coats, shearling boots, knit accessories, and cashmere layers.",
};

export default function WinterEssentialsPage() {
  return <WinterEssentialsView />;
}
