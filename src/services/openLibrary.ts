export async function fetchOpenLibraryRating(isbn: string): Promise<{
  averageRating: number | null;
  ratingsCount: number | null;
}> {
  try {
    const editionRes = await fetch(
      `https://openlibrary.org/isbn/${encodeURIComponent(isbn)}.json`
    );

    if (!editionRes.ok) {
      return { averageRating: null, ratingsCount: null };
    }

    const edition = await editionRes.json();
    const workKey = edition.works?.[0]?.key;
    if (!workKey) {
      return { averageRating: null, ratingsCount: null };
    }

    const ratingsRes = await fetch(
      `https://openlibrary.org${workKey}/ratings.json`
    );
    if (!ratingsRes.ok) {
      return { averageRating: null, ratingsCount: null };
    }

    const ratings = await ratingsRes.json();
    const avg =
      typeof ratings?.summary?.average === "number"
        ? ratings.summary.average
        : null;
    const count =
      typeof ratings?.summary?.count === "number"
        ? ratings.summary.count
        : null;

    return { averageRating: avg, ratingsCount: count };
  } catch (err) {
    console.error("Open Library rating fetch failed", err);
    return { averageRating: null, ratingsCount: null };
  }
}
