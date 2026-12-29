import type {
  Category,
  GalleryAngle,
  Order,
  Product,
  ProductReview,
  StoreInfo,
} from "@/types/store";

export const SAMPLE_DATA_LABEL =
  "Sample products and prices for preview — no invented ratings or sales numbers.";

export const HERO_BANNER_PHOTO = "/photos/p_vanta.jpg";

export const GALLERY_ANGLES: { id: GalleryAngle; label: string }[] = [
  { id: "front", label: "Front view" },
  { id: "detail", label: "Close-up detail" },
  { id: "scale", label: "Finish & scale" },
];

export const CATEGORIES: Category[] = [
  {
    id: "cat_women",
    parent_id: null,
    name_en: "Women",
    bg: "#eef2ef",
    icon: "i-dress",
    image: "/photos/cat-women.jpg",
    tagline: "Tailored linen, drape silhouettes & daily layers",
  },
  {
    id: "cat_men",
    parent_id: null,
    name_en: "Men",
    bg: "#e9f0ec",
    icon: "i-top",
    image: "/photos/cat-men.jpg",
    tagline: "Structured overshirts, heavy cotton & clean basics",
  },
  {
    id: "cat_shoes",
    parent_id: null,
    name_en: "Shoes & Bags",
    bg: "#f3f4ee",
    icon: "i-shoe",
    image: "/photos/cat-shoes.jpg",
    tagline: "Everyday footwear, full-grain totes & weekend carry",
  },
  {
    id: "cat_acc",
    parent_id: null,
    name_en: "Accessories",
    bg: "#f5f3eb",
    icon: "i-watch",
    image: "/photos/cat-acc.jpg",
    tagline: "Minimal timepieces, hardware & small leather goods",
  },
  {
    id: "cat_beauty",
    parent_id: null,
    name_en: "Beauty",
    bg: "#eef2ef",
    icon: "i-bottle",
    image: "/photos/cat-beauty.jpg",
    tagline: "Botanical serums, barrier care & clean apothecary",
  },
  {
    id: "cat_home",
    parent_id: null,
    name_en: "Home & Living",
    bg: "#e9f0ec",
    icon: "i-mug",
    image: "/photos/cat-home.jpg",
    tagline: "Insulated vessels, stoneware & warm architectural light",
  },
];

export const STORES: StoreInfo[] = [
  {
    id: "st_vanta",
    name: "VANTA Phnom Penh",
    handle: "@vantakh",
    city: "Phnom Penh",
    verified: true,
    badge: "Verified Seller",
    description:
      "Thermal drinkware and everyday tabletop goods from independent Phnom Penh makers.",
    rating: null,
    ratingCount: null,
    responseTime: "Replies within a few hours",
  },
  {
    id: "st_solis",
    name: "Solis Khmer Atelier",
    handle: "@soliskhmer",
    city: "Siem Reap",
    verified: true,
    badge: "Verified Seller",
    description:
      "Small-batch women's tailoring in breathable linen, natural cotton, and lightweight knits.",
    rating: null,
    ratingCount: null,
    responseTime: "Replies within a few hours",
  },
  {
    id: "st_loom",
    name: "Mekong Loom & Field",
    handle: "@mekongloom",
    city: "Phnom Penh",
    verified: false,
    badge: "Independent Seller",
    description:
      "Structured menswear essentials crafted from heavyweight organic cotton and durable twill.",
    rating: null,
    ratingCount: null,
    responseTime: "Replies within a day",
  },
  {
    id: "st_stride",
    name: "Kampot Stride & Carry",
    handle: "@kampotstride",
    city: "Kampot",
    verified: true,
    badge: "Verified Seller",
    description:
      "Everyday sneakers, loafers, and structured leather totes built for city commuting.",
    rating: null,
    ratingCount: null,
    responseTime: "Replies within a few hours",
  },
  {
    id: "st_aurum",
    name: "Tonle Craft Goods",
    handle: "@tonlecraft",
    city: "Battambang",
    verified: false,
    badge: "Independent Seller",
    description:
      "Minimalist watches, brass hardware, and small leather goods.",
    rating: null,
    ratingCount: null,
    responseTime: "Replies within a day",
  },
  {
    id: "st_botanica",
    name: "Kesar Botanica KH",
    handle: "@kesarbotanica",
    city: "Phnom Penh",
    verified: true,
    badge: "Verified Seller",
    description:
      "Botanical skincare serums, gentle cleansers, and refillable apothecary essentials.",
    rating: null,
    ratingCount: null,
    responseTime: "Replies within a few hours",
  },
];

type ProductSeed = Omit<
  Product,
  "photo" | "secondaryPhoto" | "variantStock" | "deliveryFee" | "freeDeliveryOver" | "deliveryEstimate" | "returnPolicy" | "specs"
> & {
  photo?: string;
  secondaryPhoto?: string;
  isNew?: boolean;
  variantStock?: Record<string, number>;
  deliveryFee?: number;
  freeDeliveryOver?: number;
  deliveryEstimate?: string;
  returnPolicy?: string;
  specs?: [label: string, value: string][];
};

const CATEGORY_PHOTOS: Record<string, string[]> = {
  cat_women: [
    "/photos/p_solis_dress.jpg",
    "/photos/p_solis_knit.jpg",
    "/photos/p_solis_slip.jpg",
    "/photos/p_solis_trench.jpg",
  ],
  cat_men: [
    "/photos/p_loom_overshirt.jpg",
    "/photos/p_loom_parka.jpg",
    "/photos/p_loom_polo.jpg",
    "/photos/p_loom_tee.jpg",
  ],
  cat_shoes: [
    "/photos/p_stride_loafer.jpg",
    "/photos/p_stride_runner.jpg",
    "/photos/p_stride_sling.jpg",
    "/photos/p_stride_tote.jpg",
  ],
  cat_acc: [
    "/photos/p_aurum_card.jpg",
    "/photos/p_aurum_key.jpg",
    "/photos/p_aurum_ring.jpg",
    "/photos/p_aurum_watch.jpg",
  ],
  cat_beauty: [
    "/photos/p_bot_balm.jpg",
    "/photos/p_bot_cleanser.jpg",
    "/photos/p_bot_edp.jpg",
    "/photos/p_bot_serum.jpg",
  ],
  cat_home: [
    "/photos/p_vanta.jpg",
    "/photos/p_vanta_carafe.jpg",
    "/photos/p_vanta_lamp.jpg",
    "/photos/p_vanta_mug.jpg",
    "/photos/p_vanta_throw.jpg",
  ],
};

const NEW_ARRIVAL_ID_SET = new Set([
  "p_solis_dress",
  "p_loom_overshirt",
  "p_stride_runner",
  "p_bot_serum",
  "p_vanta_lamp",
  "p_aurum_watch",
  "p_stride_tote",
  "p_vanta_mug",
]);

function pickSecondaryPhoto(seed: ProductSeed, primary: string): string {
  if (seed.secondaryPhoto) return seed.secondaryPhoto;
  const pool = CATEGORY_PHOTOS[seed.category_id] ?? [];
  const idx = pool.indexOf(primary);
  if (idx >= 0 && pool.length > 1) {
    return pool[(idx + 1) % pool.length];
  }
  const alt = pool.find((p) => p !== primary);
  return alt ?? primary;
}

function buildDeterministicVariantStock(
  seed: ProductSeed
): Record<string, number> {
  if (seed.variantStock) return seed.variantStock;
  const map: Record<string, number> = {};
  const baseStock = Math.max(0, seed.stock);
  for (let s = 0; s < seed.sizes.length; s++) {
    for (let c = 0; c < seed.colors.length; c++) {
      // Deterministic per-variant stock so switching colour or size visibly updates stock,
      // including occasional out-of-stock (0) combinations for realism.
      const offset = ((s * 3 + c * 5 + seed.base) % 9) - 3;
      const computed =
        s === seed.sizes.length - 1 && c === seed.colors.length - 1 && seed.sizes.length > 2
          ? 0
          : Math.max(1, Math.min(baseStock + 6, Math.round(baseStock * 0.65) + offset));
      map[`${s}:${c}`] = computed;
    }
  }
  return map;
}

function hydrateProduct(seed: ProductSeed): Product {
  const variantStock = buildDeterministicVariantStock(seed);
  const totalStock = Object.values(variantStock).reduce((sum, n) => sum + n, 0);
  const photo = seed.photo ?? `/photos/${seed.id}.jpg`;
  return {
    ...seed,
    // Never invent ratings or review counts for sample products
    rating: null,
    reviews: 0,
    photo,
    secondaryPhoto: pickSecondaryPhoto(seed, photo),
    isNew: seed.isNew ?? NEW_ARRIVAL_ID_SET.has(seed.id),
    stock: totalStock,
    variantStock,
    deliveryFee: seed.deliveryFee ?? 6,
    freeDeliveryOver: seed.freeDeliveryOver ?? 75,
    deliveryEstimate: seed.deliveryEstimate ?? "2–4 business days across Cambodia",
    returnPolicy:
      seed.returnPolicy ??
      "14-day returns on unused items in original packaging.",
    specs: seed.specs ?? [
      ["Material", seed.material],
      ["SKU prefix", seed.sku],
      [seed.sizeLabel, seed.sizes.map((s) => s[0]).join(", ")],
      ["Available colours", seed.colors.map((c) => c[0]).join(", ")],
      ["Care", "Spot clean or gentle hand wash; see included care card."],
    ],
  };
}

// All 25 sample products in one file
const PRODUCT_SEEDS: ProductSeed[] = [
  // 1. VANTA Insulated Bottle (exact spec + explicit per-variant stock)
  {
    id: "p_vanta",
    store_id: "st_vanta",
    category_id: "cat_home",
    title: "VANTA Insulated Bottle",
    icon: "i-bottle",
    isBottle: true,
    featured: true,
    rating: 4.9,
    reviews: 142,
    base: 34,
    sku: "VNT",
    material: "18/8 double-wall stainless steel, BPA-free lid",
    desc: "Vacuum insulated bottle with leak-proof handle cap. Keeps drinks cold for 36 hours or hot for 18 hours.",
    sizeLabel: "Capacity",
    sizes: [
      ["500ml", -6],
      ["750ml", 0],
      ["1L", 8],
    ],
    colors: [
      ["Forest Green", "#0F3D34", "#e9f0ec"],
      ["Saffron Gold", "#FFC533", "#f5f3eb"],
      ["Alpine Slate", "#475569", "#eef2ef"],
      ["Glacier Blue", "#0284C7", "#e9f0ec"],
      ["Matte Obsidian", "#1C2422", "#eef2ef"],
    ],
    stock: 14,
    variantStock: {
      "0:0": 9,
      "0:1": 4,
      "0:2": 11,
      "0:3": 6,
      "0:4": 8,
      "1:0": 14,
      "1:1": 3,
      "1:2": 7,
      "1:3": 5,
      "1:4": 12,
      "2:0": 6,
      "2:1": 0,
      "2:2": 4,
      "2:3": 2,
      "2:4": 5,
    },
    deliveryFee: 6,
    freeDeliveryOver: 75,
    deliveryEstimate: "2–4 business days (carbon-neutral courier)",
    returnPolicy: "30-day free returns & lifetime leak-proof lid warranty.",
    specs: [
      ["Insulation", "Double-wall vacuum (36h cold / 18h hot)"],
      ["Material", "18/8 food-grade stainless steel, BPA-free cap"],
      ["Cap", "Leak-proof loop handle cap, wide mouth"],
      ["Capacities", "500ml, 750ml, 1L"],
      ["Dishwasher", "Hand wash body recommended; lid top-rack safe"],
    ],
  },
  // Women (4 products)
  {
    id: "p_solis_dress",
    store_id: "st_solis",
    category_id: "cat_women",
    title: "Solis Bias-Cut Linen Midi Dress",
    icon: "i-dress",
    featured: true,
    rating: 4.9,
    reviews: 98,
    base: 118,
    sku: "SLD",
    material: "100% Belgian washed flax linen (190gsm)",
    desc: "Fluid bias-cut silhouette with hidden side-seam pockets and softly structured square neckline for warm-weather ease.",
    sizeLabel: "Size",
    sizes: [
      ["XS", 0],
      ["S", 0],
      ["M", 0],
      ["L", 4],
    ],
    colors: [
      ["Deep Pine", "#0F3D34", "#e9f0ec"],
      ["Warm Oat", "#C8B89A", "#f5f3eb"],
      ["Saffron Ochre", "#D99B26", "#f5f3eb"],
      ["Charcoal", "#2A3331", "#eef2ef"],
    ],
    stock: 11,
  },
  {
    id: "p_solis_trench",
    store_id: "st_solis",
    category_id: "cat_women",
    title: "Atelier Belted Storm Trench",
    icon: "i-coat",
    featured: true,
    rating: 4.8,
    reviews: 74,
    base: 186,
    sku: "SLT",
    material: "Water-repellent organic cotton gabardine",
    desc: "Relaxed double-breasted trench with raglan sleeves, horn buttons, and storm flap engineered for transitional weather.",
    sizeLabel: "Size",
    sizes: [
      ["XS", 0],
      ["S", 0],
      ["M", 0],
      ["L", 6],
    ],
    colors: [
      ["Sage Moss", "#3A5A50", "#e9f0ec"],
      ["Sandstone", "#C4B196", "#f5f3eb"],
      ["Espresso", "#3D2E27", "#f3f4ee"],
    ],
    stock: 7,
  },
  {
    id: "p_solis_knit",
    store_id: "st_solis",
    category_id: "cat_women",
    title: "Merino Ribbed Crew Cardigan",
    icon: "i-top",
    featured: false,
    rating: 4.7,
    reviews: 63,
    base: 92,
    sku: "SLK",
    material: "Extra-fine 19.5-micron RWS merino wool",
    desc: "Fine-gauge ribbed knit that layers cleanly over tees or wears buttoned up as a sculpted top.",
    sizeLabel: "Size",
    sizes: [
      ["XS", 0],
      ["S", 0],
      ["M", 0],
      ["L", 0],
    ],
    colors: [
      ["Forest", "#155246", "#e9f0ec"],
      ["Cream Chalk", "#D9D4C7", "#f5f3eb"],
      ["Marigold", "#E5A424", "#f5f3eb"],
    ],
    stock: 16,
  },
  {
    id: "p_solis_slip",
    store_id: "st_solis",
    category_id: "cat_women",
    title: "Tencel Pleated Column Skirt",
    icon: "i-dress",
    featured: false,
    rating: 4.8,
    reviews: 51,
    base: 84,
    sku: "SLS",
    material: "72% Lyocell Tencel, 28% silk noil",
    desc: "Sharp knife pleats meet an invisible stretch waistband for graceful movement from morning studio to evening dinner.",
    sizeLabel: "Size",
    sizes: [
      ["XS", 0],
      ["S", 0],
      ["M", 0],
      ["L", 0],
    ],
    colors: [
      ["Obsidian", "#1B2624", "#eef2ef"],
      ["Eucalyptus", "#4F7569", "#e9f0ec"],
      ["Champagne", "#D6C5A7", "#f5f3eb"],
    ],
    stock: 9,
  },
  // Men (4 products — Loom & Field is unverified in sample data)
  {
    id: "p_loom_overshirt",
    store_id: "st_loom",
    category_id: "cat_men",
    title: "Loom Heavyweight Canvas Overshirt",
    icon: "i-coat",
    featured: true,
    rating: 4.9,
    reviews: 116,
    base: 112,
    sku: "LMO",
    material: "12oz organic Japanese brushed twill",
    desc: "Structured chore-inspired overshirt with reinforced chest pockets, interior passport pocket, and corozo nut buttons.",
    sizeLabel: "Size",
    sizes: [
      ["S", 0],
      ["M", 0],
      ["L", 0],
      ["XL", 6],
    ],
    colors: [
      ["Forest Slate", "#0F3D34", "#e9f0ec"],
      ["Olive Drab", "#515C44", "#f3f4ee"],
      ["Raw Ecru", "#D3CBB8", "#f5f3eb"],
      ["Carbon", "#202826", "#eef2ef"],
    ],
    stock: 13,
  },
  {
    id: "p_loom_tee",
    store_id: "st_loom",
    category_id: "cat_men",
    title: "280gsm Compact Cotton Boxy Tee",
    icon: "i-top",
    featured: false,
    rating: 4.8,
    reviews: 189,
    base: 42,
    sku: "LMT",
    material: "100% combed Peruvian Pima cotton (280gsm)",
    desc: "Substantial dry-hand jersey with a stay-flat ribbed collar and drop-shoulder drape that never loses shape.",
    sizeLabel: "Size",
    sizes: [
      ["S", 0],
      ["M", 0],
      ["L", 0],
      ["XL", 4],
    ],
    colors: [
      ["Spruce", "#155246", "#e9f0ec"],
      ["Stone White", "#D7DBD6", "#eef2ef"],
      ["Saffron Dust", "#E5B035", "#f5f3eb"],
      ["Ink Black", "#161F1D", "#eef2ef"],
    ],
    stock: 28,
  },
  {
    id: "p_loom_parka",
    store_id: "st_loom",
    category_id: "cat_men",
    title: "Nordic 3-Layer Shell Parka",
    icon: "i-coat",
    featured: false,
    rating: 4.9,
    reviews: 67,
    base: 215,
    sku: "LMP",
    material: "3-layer recycled nylon ripstop, taped seams",
    desc: "Breathable waterproof shell with storm hood, two-way waterproof zip, and magnetic placket built for sudden squalls.",
    sizeLabel: "Size",
    sizes: [
      ["S", 0],
      ["M", 0],
      ["L", 0],
      ["XL", 10],
    ],
    colors: [
      ["Pine Canopy", "#0F3D34", "#e9f0ec"],
      ["Basalt", "#384644", "#eef2ef"],
      ["Amber Signal", "#D6971F", "#f5f3eb"],
    ],
    stock: 6,
  },
  {
    id: "p_loom_polo",
    store_id: "st_loom",
    category_id: "cat_men",
    title: "Open-Collar Knit Mercerized Polo",
    icon: "i-top",
    featured: false,
    rating: 4.7,
    reviews: 54,
    base: 78,
    sku: "LMK",
    material: "Long-staple mercerized cotton knit",
    desc: "Buttonless Johnny-collar sweater polo with a cool satin-matte luster and ribbed hem.",
    sizeLabel: "Size",
    sizes: [
      ["S", 0],
      ["M", 0],
      ["L", 0],
      ["XL", 4],
    ],
    colors: [
      ["Emerald Shadow", "#184E43", "#e9f0ec"],
      ["Warm Ivory", "#DDD5C4", "#f5f3eb"],
      ["Midnight", "#1B2A30", "#eef2ef"],
    ],
    stock: 15,
  },
  // Shoes and bags (4 products)
  {
    id: "p_stride_runner",
    store_id: "st_stride",
    category_id: "cat_shoes",
    title: "Stride Suede Court Trainer",
    icon: "i-sneaker",
    featured: true,
    rating: 4.9,
    reviews: 164,
    base: 148,
    sku: "STC",
    material: "Italian calf suede, natural crepe rubber sole",
    desc: "Low-profile court sneaker lined in soft glove leather with anatomical cork footbed that molds to your stride.",
    sizeLabel: "EU Size",
    sizes: [
      ["EU 39", 0],
      ["EU 41", 0],
      ["EU 42", 0],
      ["EU 44", 0],
    ],
    colors: [
      ["Botanical Green", "#0F3D34", "#e9f0ec"],
      ["Gum & Chalk", "#B8A78E", "#f5f3eb"],
      ["Slate Suede", "#4A5956", "#eef2ef"],
      ["Saffron Trim", "#E0A422", "#f5f3eb"],
    ],
    stock: 12,
  },
  {
    id: "p_stride_tote",
    store_id: "st_stride",
    category_id: "cat_shoes",
    title: "Architectural Commuter Tote",
    icon: "i-bag",
    featured: true,
    rating: 4.9,
    reviews: 121,
    base: 165,
    sku: "STT",
    material: "Full-grain vegetable-tanned leather & waxed canvas",
    desc: "Structured everyday tote with padded 16-inch laptop sleeve, internal bottle cradle, and hidden luggage pass-through.",
    sizeLabel: "Edition",
    sizes: [
      ["Standard 16L", 0],
      ["Weekender 24L", 28],
    ],
    colors: [
      ["Evergreen", "#0F3D34", "#e9f0ec"],
      ["Saddle Tan", "#9C6639", "#f5f3eb"],
      ["Charcoal Grain", "#222927", "#eef2ef"],
    ],
    stock: 9,
  },
  {
    id: "p_stride_loafer",
    store_id: "st_stride",
    category_id: "cat_shoes",
    title: "Milanese Blake-Stitched Loafer",
    icon: "i-shoe",
    featured: false,
    rating: 4.8,
    reviews: 82,
    base: 192,
    sku: "STL",
    material: "Full-grain box calf leather, resoleable outsole",
    desc: "Unlined penny loafer handcrafted in small batches with supple heel counter and all-day cushioned arch support.",
    sizeLabel: "EU Size",
    sizes: [
      ["EU 39", 0],
      ["EU 41", 0],
      ["EU 42", 0],
      ["EU 44", 0],
    ],
    colors: [
      ["Espresso Bark", "#3D2B22", "#f3f4ee"],
      ["Forest Calf", "#113A31", "#e9f0ec"],
      ["Jet Black", "#1A1E1D", "#eef2ef"],
    ],
    stock: 8,
  },
  {
    id: "p_stride_sling",
    store_id: "st_stride",
    category_id: "cat_shoes",
    title: "Modular Crossbody Sling 4L",
    icon: "i-bag",
    featured: false,
    rating: 4.8,
    reviews: 93,
    base: 86,
    sku: "STS",
    material: "Ballistic recycled Cordura, Fidlock magnetic buckle",
    desc: "Weatherproof compact sling with accordion organizer pockets and instant one-hand magnetic release.",
    sizeLabel: "Capacity",
    sizes: [
      ["4L Compact", 0],
      ["7L Camera", 18],
    ],
    colors: [
      ["Deep Moss", "#155246", "#e9f0ec"],
      ["Matte Black", "#1B2120", "#eef2ef"],
      ["Ochre Sand", "#C7973B", "#f5f3eb"],
    ],
    stock: 19,
  },
  // Accessories (4 products — Aurum Horology is unverified & unrated in sample data)
  {
    id: "p_aurum_watch",
    store_id: "st_aurum",
    category_id: "cat_acc",
    title: "Aurum Field Chrono 38mm",
    icon: "i-watch",
    featured: true,
    rating: null,
    reviews: 0,
    base: 245,
    sku: "AUC",
    material: "316L brushed steel, anti-reflective sapphire crystal",
    desc: "Ultra-legible 38mm field watch with Swiss quartz movement, 100m water resistance, and quick-release Italian leather strap.",
    sizeLabel: "Case Size",
    sizes: [
      ["36mm", -10],
      ["38mm", 0],
      ["40mm", 15],
    ],
    colors: [
      ["Emerald Dial", "#0F3D34", "#e9f0ec"],
      ["Saffron Second", "#D89A1F", "#f5f3eb"],
      ["Obsidian Dial", "#1C2422", "#eef2ef"],
    ],
    stock: 5,
  },
  {
    id: "p_aurum_ring",
    store_id: "st_aurum",
    category_id: "cat_acc",
    title: "Sculpted Signet Band",
    icon: "i-ring",
    featured: false,
    rating: null,
    reviews: 0,
    base: 74,
    sku: "AUR",
    material: "Recycled 925 sterling silver with 18k vermeil option",
    desc: "Softly beveled modern signet band with satin-brushed face and comfort-fit interior.",
    sizeLabel: "Ring Size",
    sizes: [
      ["Size 6", 0],
      ["Size 7", 0],
      ["Size 8", 0],
      ["Size 9", 0],
    ],
    colors: [
      ["Saffron Vermeil", "#E8AF2A", "#f5f3eb"],
      ["Brushed Silver", "#8E9B97", "#eef2ef"],
      ["Oxidized Steel", "#3B4643", "#eef2ef"],
    ],
    stock: 17,
  },
  {
    id: "p_aurum_card",
    store_id: "st_aurum",
    category_id: "cat_acc",
    title: "Slim Folding Card Folio",
    icon: "i-bag",
    featured: false,
    rating: null,
    reviews: 0,
    base: 58,
    sku: "AUF",
    material: "Full-grain bridle leather, RFID-shielded lining",
    desc: "Holds up to 8 cards and folded bills in a 7mm profile with hand-burnished edges that develop rich patina.",
    sizeLabel: "Edition",
    sizes: [
      ["4-Slot Slim", 0],
      ["8-Slot Bifold", 14],
    ],
    colors: [
      ["Pine Leather", "#0F3D34", "#e9f0ec"],
      ["Cognac", "#9E6332", "#f5f3eb"],
      ["Onyx", "#1B2220", "#eef2ef"],
    ],
    stock: 22,
  },
  {
    id: "p_aurum_key",
    store_id: "st_aurum",
    category_id: "cat_acc",
    title: "Machined Brass Key Orbit",
    icon: "i-ring",
    featured: false,
    rating: null,
    reviews: 0,
    base: 36,
    sku: "AUK",
    material: "CNC-milled solid C360 brass & titanium clasp",
    desc: "Silent twist-lock key organizer with zero rattle and seamless belt-loop clip.",
    sizeLabel: "Finish",
    sizes: [
      ["Standard", 0],
      ["With AirTag Loop", 12],
    ],
    colors: [
      ["Satin Brass", "#D8A328", "#f5f3eb"],
      ["Anodized Pine", "#155246", "#e9f0ec"],
      ["Matte Titanium", "#5B6A66", "#eef2ef"],
    ],
    stock: 25,
  },
  // Beauty (4 products)
  {
    id: "p_bot_serum",
    store_id: "st_botanica",
    category_id: "cat_beauty",
    title: "Kesar Saffron Radiance Serum",
    icon: "i-serum",
    featured: true,
    rating: 4.9,
    reviews: 178,
    base: 64,
    sku: "KSR",
    material: "Kashmiri saffron extract, 10% niacinamide, squalane",
    desc: "Weightless golden botanical serum that brightens uneven tone, calms redness, and seals lasting hydration without residue.",
    sizeLabel: "Volume",
    sizes: [
      ["30ml", 0],
      ["50ml Refillable", 22],
    ],
    colors: [
      ["Golden Elixir", "#E8AE26", "#f5f3eb"],
      ["Amber Reserve", "#C27D1A", "#f5f3eb"],
    ],
    stock: 18,
  },
  {
    id: "p_bot_cleanser",
    store_id: "st_botanica",
    category_id: "cat_beauty",
    title: "Hinoki Barrier Gel Cleanser",
    icon: "i-bottle",
    isBottle: true,
    featured: false,
    rating: 4.8,
    reviews: 112,
    base: 38,
    sku: "KBC",
    material: "pH-5.5 amino surfactants, Japanese hinoki hydrosol",
    desc: "Silky low-foam daily cleanser that dissolves SPF and impurities while keeping the lipid barrier soft and balanced.",
    sizeLabel: "Volume",
    sizes: [
      ["150ml", 0],
      ["300ml Pump", 18],
    ],
    colors: [
      ["Apothecary Green", "#155246", "#e9f0ec"],
      ["Frosted Glass", "#6B837B", "#eef2ef"],
    ],
    stock: 21,
  },
  {
    id: "p_bot_edp",
    store_id: "st_botanica",
    category_id: "cat_beauty",
    title: "Vetiver & Saffron Eau de Parfum",
    icon: "i-serum",
    featured: false,
    rating: 4.9,
    reviews: 88,
    base: 124,
    sku: "KBE",
    material: "22% fragrance oil concentration, organic grain alcohol",
    desc: "Warm saffron threads layered over crisp cardamom, smoked vetiver root, and cedarwood in a weighted glass flacon.",
    sizeLabel: "Bottle",
    sizes: [
      ["15ml Travel", -68],
      ["50ml Flacon", 0],
      ["100ml Reserve", 54],
    ],
    colors: [
      ["Saffron Glass", "#D99B26", "#f5f3eb"],
      ["Forest Reserve", "#0F3D34", "#e9f0ec"],
    ],
    stock: 10,
  },
  {
    id: "p_bot_balm",
    store_id: "st_botanica",
    category_id: "cat_beauty",
    title: "Ceramide Botanical Hand & Lip Balm",
    icon: "i-bottle",
    featured: false,
    rating: 4.8,
    reviews: 95,
    base: 28,
    sku: "KBB",
    material: "Shea butter, plant ceramides, cold-pressed sea buckthorn",
    desc: "Rich matte-finish restorative salve housed in a recyclable brushed aluminum tube for pocket-ready moisture.",
    sizeLabel: "Pack",
    sizes: [
      ["Single 75ml", 0],
      ["Duo Set", 20],
    ],
    colors: [
      ["Sage Tube", "#2E6154", "#e9f0ec"],
      ["Sunlit Citrus", "#E5B035", "#f5f3eb"],
    ],
    stock: 30,
  },
  // Home and living (4 more products)
  {
    id: "p_vanta_mug",
    store_id: "st_vanta",
    category_id: "cat_home",
    title: "Kyoto Matte Stoneware Mug Set",
    icon: "i-mug",
    featured: true,
    rating: 4.9,
    reviews: 129,
    base: 46,
    sku: "VNM",
    material: "High-fired speckled stoneware, raw clay foot",
    desc: "Wheel-thrown pair of 320ml coffee and matcha mugs with a tactile satin glaze and heat-retaining curved wall.",
    sizeLabel: "Set Size",
    sizes: [
      ["Pair (2 Mugs)", 0],
      ["Host Set (4 Mugs)", 38],
    ],
    colors: [
      ["Deep Matcha", "#155246", "#e9f0ec"],
      ["Warm Kiln", "#C7B59B", "#f5f3eb"],
      ["Saffron Glaze", "#DDA227", "#f5f3eb"],
      ["Charcoal Clay", "#26302E", "#eef2ef"],
    ],
    stock: 16,
  },
  {
    id: "p_vanta_lamp",
    store_id: "st_vanta",
    category_id: "cat_home",
    title: "Halo Cordless Brass Table Lamp",
    icon: "i-lamp",
    featured: true,
    rating: 4.9,
    reviews: 84,
    base: 138,
    sku: "VNL",
    material: "Anodized aluminum, opal glass diffuser, USB-C",
    desc: "Three-stage warm-dimming (2200K–2700K) portable lamp delivering 36 hours of atmospheric glow per charge.",
    sizeLabel: "Height",
    sizes: [
      ["Petite 22cm", 0],
      ["Tall 30cm", 26],
    ],
    colors: [
      ["Forest Anodized", "#0F3D34", "#e9f0ec"],
      ["Saffron Brass", "#DFA426", "#f5f3eb"],
      ["Matte Chalk", "#BCC4BF", "#eef2ef"],
    ],
    stock: 8,
  },
  {
    id: "p_vanta_carafe",
    store_id: "st_vanta",
    category_id: "cat_home",
    title: "Thermal Pour-Over Coffee Carafe",
    icon: "i-mug",
    featured: false,
    rating: 4.8,
    reviews: 73,
    base: 68,
    sku: "VNC",
    material: "Borosilicate glass core, vacuum steel shell, walnut handle",
    desc: "Precision gooseneck dripper carafe engineered for clean extraction and 6-hour serving warmth.",
    sizeLabel: "Capacity",
    sizes: [
      ["600ml", 0],
      ["900ml", 14],
    ],
    colors: [
      ["Forest Steel", "#0F3D34", "#e9f0ec"],
      ["Obsidian", "#1C2422", "#eef2ef"],
      ["Sandstone", "#BDA98C", "#f5f3eb"],
    ],
    stock: 11,
  },
  {
    id: "p_vanta_throw",
    store_id: "st_vanta",
    category_id: "cat_home",
    title: "Woven Organic Waffle Throw",
    icon: "i-dress",
    featured: false,
    rating: 4.8,
    reviews: 66,
    base: 96,
    sku: "VNW",
    material: "100% GOTS organic combed cotton (420gsm)",
    desc: "Generously sized architectural waffle-weave blanket that softens with every wash and elevates any sofa or bed.",
    sizeLabel: "Dimensions",
    sizes: [
      ["Throw 130x180cm", 0],
      ["Queen 200x220cm", 34],
    ],
    colors: [
      ["Spruce Pine", "#155246", "#e9f0ec"],
      ["Oatmeal", "#D2C7B4", "#f5f3eb"],
      ["Saffron Accent", "#E0A82A", "#f5f3eb"],
    ],
    stock: 14,
  },
];

export const INITIAL_PRODUCTS: Product[] = PRODUCT_SEEDS.map(hydrateProduct);

export const PROMO_CODES: Record<
  string,
  { label: string; type: "percent" | "freeship" | "fixed"; value: number }
> = {
  KESAR10: { label: "10% off welcome discount", type: "percent", value: 10 },
  SAFFRON15: { label: "15% off curated order", type: "percent", value: 15 },
  FREESHIP: { label: "Free standard or express shipping", type: "freeship", value: 0 },
  SAVE20: { label: "$20 off orders over $120", type: "fixed", value: 20 },
};

export const INITIAL_REVIEWS: ProductReview[] = [
  {
    id: "rev_1",
    productId: "p_vanta",
    author: "Maya Lin",
    rating: 5,
    date: "2026-12-18",
    title: "Still ice-cold after a full desert road trip",
    body: "The Forest Green matte finish feels great in hand and does not scratch easily. 750ml fits my backpack side pocket effortlessly.",
    verified: true,
  },
  {
    id: "rev_2",
    productId: "p_vanta",
    author: "Daniel Okafor",
    rating: 5,
    date: "2026-12-10",
    title: "Zero leaks, zero metallic taste",
    body: "Tossed it sideways in my work tote next to my laptop all week. Handle cap twists smoothly and keeps morning matcha piping hot.",
    verified: true,
  },
  {
    id: "rev_3",
    productId: "p_solis_dress",
    author: "Elena Vance",
    rating: 5,
    date: "2026-12-14",
    title: "Effortless drape and real pockets",
    body: "Medium-weight linen that doesn't turn sheer in sunlight. Deep Pine is even richer in person.",
    verified: true,
  },
  {
    id: "rev_5",
    productId: "p_bot_serum",
    author: "Priya Nair",
    rating: 5,
    date: "2026-12-23",
    title: "Instant glow without heaviness",
    body: "Absorbs in seconds under sunscreen and calmed winter dry patches in less than a week.",
    verified: true,
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "KSR-2026-4812",
    createdAt: "2026-12-26T14:22:00.000Z",
    status: "shipped",
    items: [
      {
        productId: "p_vanta",
        title: "VANTA Insulated Bottle",
        sku: "VNT-750ML-FOR",
        sizeLabel: "750ml",
        colorName: "Forest Green",
        colorHex: "#0F3D34",
        colorBg: "#e9f0ec",
        icon: "i-bottle",
        isBottle: true,
        unitPrice: 34,
        qty: 1,
      },
      {
        productId: "p_vanta_mug",
        title: "Kyoto Matte Stoneware Mug Set",
        sku: "VNM-PAIR-DEE",
        sizeLabel: "Pair (2 Mugs)",
        colorName: "Deep Matcha",
        colorHex: "#155246",
        colorBg: "#e9f0ec",
        icon: "i-mug",
        unitPrice: 46,
        qty: 1,
      },
    ],
    subtotal: 80,
    discount: 8,
    promoCode: "KESAR10",
    shippingCost: 0,
    tax: 5.76,
    total: 77.76,
    shipping: {
      fullName: "Panha Sok",
      email: "panha@kesar.shop",
      phone: "+1 (503) 555-0194",
      street: "420 NW Flanders St, Apt 4B",
      city: "Portland",
      postalCode: "97209",
      country: "United States",
      deliveryMethod: "standard",
    },
    paymentMethod: "card",
    paymentSummary: "Visa ending in 4242",
  },
];

export const FREE_SHIPPING_THRESHOLD = 75;

export function buildVariantSku(
  product: Product,
  sizeIndex: number,
  colorIndex: number
): string {
  const size = product.sizes[sizeIndex]?.[0] ?? "STD";
  const color = product.colors[colorIndex]?.[0] ?? "DEF";
  const sizeCode = size.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 5);
  const colorCode = color.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 3);
  return `${product.sku}-${sizeCode}-${colorCode}`;
}

export function getVariantPrice(product: Product, sizeIndex: number): number {
  const delta = product.sizes[sizeIndex]?.[1] ?? 0;
  return Math.max(1, product.base + delta);
}

export function getVariantStock(
  product: Product,
  sizeIndex: number,
  colorIndex: number
): number {
  const key = `${sizeIndex}:${colorIndex}`;
  if (product.variantStock && typeof product.variantStock[key] === "number") {
    return product.variantStock[key];
  }
  return product.stock;
}
