import fs from "node:fs";
import path from "node:path";
import { KesarApp } from "@/components/KesarApp";

const SHOP_CATEGORY_FILES = [
  "furniture.jpg",
  "travel.jpg",
  "tech.jpg",
  "sneakers.jpg",
  "handbag.jpg",
  "books.jpg",
] as const;

export default function HomePage() {
  const imagesDir = path.join(process.cwd(), "public", "images");
  const availableCategoryImages = SHOP_CATEGORY_FILES.filter((file) =>
    fs.existsSync(path.join(imagesDir, file))
  );

  return <KesarApp availableCategoryImages={availableCategoryImages} />;
}
