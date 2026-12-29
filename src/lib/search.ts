import type { Category, Product } from "@/types/store";

/**
 * Lightweight Levenshtein edit distance for typo-tolerant marketplace search.
 */
function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (Math.abs(m - n) > 3) return 4;

  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

function maxTyposFor(token: string): number {
  if (token.length <= 2) return 0;
  if (token.length <= 5) return 1;
  return 2;
}

/**
 * Returns a positive match score if query matches text (exact, prefix, substring, or typo-tolerant).
 * Higher score = stronger match. 0 = no match.
 */
export function fuzzyScore(queryRaw: string, textRaw: string): { score: number; fuzzy: boolean } {
  const q = queryRaw.trim().toLowerCase();
  const text = textRaw.trim().toLowerCase();
  if (!q || !text) return { score: 0, fuzzy: false };

  if (text === q) return { score: 120, fuzzy: false };
  if (text.startsWith(q)) return { score: 100, fuzzy: false };
  if (text.includes(q)) return { score: 85, fuzzy: false };

  const qTokens = q.split(/\s+/).filter(Boolean);
  const tTokens = text.split(/[^a-z0-9]+/).filter(Boolean);

  let totalScore = 0;
  let usedFuzzy = false;

  for (const qt of qTokens) {
    let bestToken = 0;
    let tokenFuzzy = false;

    for (const tt of tTokens) {
      if (tt === qt) {
        bestToken = Math.max(bestToken, 70);
        tokenFuzzy = false;
        break;
      }
      if (tt.startsWith(qt)) {
        bestToken = Math.max(bestToken, 60);
        tokenFuzzy = false;
        continue;
      }
      if (tt.includes(qt)) {
        bestToken = Math.max(bestToken, 50);
        tokenFuzzy = false;
        continue;
      }
      const allowed = maxTyposFor(qt);
      if (allowed > 0) {
        const dist = levenshtein(qt, tt);
        if (dist <= allowed) {
          const s = 42 - dist * 10;
          if (s > bestToken) {
            bestToken = s;
            tokenFuzzy = true;
          }
        } else if (qt.length >= 4 && tt.length >= 4) {
          // Prefix fuzzy match for partial typos like "serm" -> "serum" or "snak" -> "sneaker"
          const prefixDist = levenshtein(qt, tt.slice(0, qt.length));
          if (prefixDist <= 1) {
            const s = 32;
            if (s > bestToken) {
              bestToken = s;
              tokenFuzzy = true;
            }
          }
        }
      }
    }

    if (bestToken === 0) return { score: 0, fuzzy: false };
    totalScore += bestToken;
    if (tokenFuzzy) usedFuzzy = true;
  }

  return { score: totalScore / qTokens.length, fuzzy: usedFuzzy };
}

export interface SearchSuggestions {
  categories: (Category & { fuzzy: boolean })[];
  products: (Product & { fuzzy: boolean; categoryName: string })[];
  usedFuzzy: boolean;
}

const CATEGORY_ALIASES: Record<string, string[]> = {
  cat_furniture: ["furniture", "chair", "armchair", "sofa", "table", "desk", "lamp", "home", "living"],
  cat_travel: ["travel", "suitcase", "luggage", "backpack", "duffle", "carryon", "passport", "bottle"],
  cat_tech: ["tech", "technology", "headphones", "keyboard", "speaker", "ipad", "tablet", "watch", "laptop", "charger"],
  cat_sneakers: ["sneakers", "sneaker", "shoes", "shoe", "trainer", "runner", "footwear", "lowtop"],
  cat_handbag: ["handbag", "hand bag", "bag", "tote", "purse", "crossbody", "shoulder", "clutch", "leather"],
  cat_books: ["books", "book", "journal", "notebook", "monograph", "reading", "hardcover", "edition"],
};

export function getSearchSuggestions(
  query: string,
  categories: Category[],
  products: Product[],
  maxCategories = 4,
  maxProducts = 6
): SearchSuggestions {
  const q = query.trim();
  if (!q) return { categories: [], products: [], usedFuzzy: false };

  const catMap = new Map(categories.map((c) => [c.id, c.name_en]));

  const matchedCategories = categories
    .map((cat) => {
      const nameMatch = fuzzyScore(q, cat.name_en);
      const aliasText = (CATEGORY_ALIASES[cat.id] ?? []).join(" ");
      const aliasMatch = aliasText ? fuzzyScore(q, aliasText) : { score: 0, fuzzy: false };
      const score = Math.max(nameMatch.score, aliasMatch.score * 0.85);
      const fuzzy = nameMatch.score >= aliasMatch.score * 0.85 ? nameMatch.fuzzy : aliasMatch.fuzzy;
      return score > 0 ? { cat, score, fuzzy } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x))
    .sort((a, b) => b.score - a.score)
    .slice(0, maxCategories)
    .map(({ cat, fuzzy }) => ({ ...cat, fuzzy }));

  const matchedCategoryIds = new Set(matchedCategories.map((c) => c.id));

  const matchedProducts = products
    .map((p) => {
      const titleMatch = fuzzyScore(q, p.title);
      const descMatch = fuzzyScore(q, p.desc);
      const catName = catMap.get(p.category_id) ?? "";
      const catMatch = fuzzyScore(q, catName);
      const bestScore = Math.max(
        titleMatch.score,
        descMatch.score * 0.82,
        catMatch.score * 0.72,
        matchedCategoryIds.has(p.category_id) ? 35 : 0
      );
      if (bestScore <= 0) return null;
      const isFuzzy =
        titleMatch.score >= Math.max(descMatch.score * 0.82, catMatch.score * 0.72)
          ? titleMatch.fuzzy
          : descMatch.score * 0.82 >= catMatch.score * 0.72
            ? descMatch.fuzzy
            : catMatch.fuzzy;
      return { p, score: bestScore, fuzzy: isFuzzy, categoryName: catName };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x))
    .sort((a, b) => b.score - a.score)
    .slice(0, maxProducts)
    .map(({ p, fuzzy, categoryName }) => ({ ...p, fuzzy, categoryName }));

  const usedFuzzy =
    matchedCategories.some((c) => c.fuzzy) ||
    matchedProducts.some((p) => p.fuzzy);

  return {
    categories: matchedCategories,
    products: matchedProducts,
    usedFuzzy,
  };
}
