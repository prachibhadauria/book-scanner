import { useState } from "react";
import { FaBookOpen } from "react-icons/fa";

type RatingSource = "googleBooks" | "openLibrary";

type Book = {
  title: string;
  authors: string[];
  thumbnail: string | null;
  publishedDate: string | null;
  description: string | null;
  averageRating: number | null;
  ratingsCount: number | null;
  infoLink: string | null;
  categories: string[];
  ratingSource?: RatingSource;
};

function ratingSummary(book: Book): string | null {
  const avg = book.averageRating;
  const count = book.ratingsCount;
  if (avg == null || count == null) return null;

  let sentiment: string;
  if (avg >= 4.3 && count > 500) sentiment = "very positive";
  else if (avg >= 4.0) sentiment = "mostly positive";
  else if (avg >= 3.0) sentiment = "mixed";
  else sentiment = "mixed to negative";

  const sourceLabel =
    book.ratingSource === "openLibrary" ? "Open Library" : "Google Books";

  return `This book has a ${sentiment} reception: ${avg.toFixed(
    1
  )}/5 from ${count.toLocaleString()} ratings on ${sourceLabel}.`;
}

function storeSearchUrl(
  store: "amazon" | "goodreads" | "bookshop",
  title: string,
  author?: string
): string {
  const q = encodeURIComponent(`${title} ${author ?? ""}`.trim());
  switch (store) {
    case "amazon":
      return `https://www.amazon.com/s?k=${q}`;
    case "goodreads":
      return `https://www.goodreads.com/search?q=${q}`;
    case "bookshop":
      return `https://bookshop.org/search?keywords=${q}`;
  }
}

/**
 * Try to get rating from Open Library for a given ISBN.
 * If anything fails, it just returns nulls.
 */
async function fetchOpenLibraryRating(isbn: string): Promise<{
  averageRating: number | null;
  ratingsCount: number | null;
}> {
  try {
    // 1) ISBN ➜ edition JSON
    const editionRes = await fetch(
      `https://openlibrary.org/isbn/${encodeURIComponent(isbn)}.json`
    );

    if (!editionRes.ok) {
      return { averageRating: null, ratingsCount: null };
    }

    const edition = await editionRes.json();

    // edition.works is usually [{ key: "/works/OL12345W", ... }]
    const workKey = edition.works?.[0]?.key;
    if (!workKey) {
      return { averageRating: null, ratingsCount: null };
    }

    // 2) Work ➜ ratings JSON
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

const App = () => {
  const [isbn, setIsbn] = useState("");
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showFullDescription, setShowFullDescription] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = isbn.trim();
    if (!trimmed) {
      setError("Please enter an ISBN.");
      return;
    }

    setLoading(true);
    setError(null);
    setBook(null);

    try {
      const res = await fetch(
        `https://www.googleapis.com/books/v1/volumes?q=isbn:${encodeURIComponent(
          trimmed
        )}`
      );
      if (!res.ok) throw new Error(`API error: ${res.status}`);

      const data = await res.json();
      if (!data.items || data.items.length === 0) {
        setError("No book found for this ISBN.");
        return;
      }

      const volume = data.items[0];
      const info = volume.volumeInfo ?? {};
      const saleInfo = volume.saleInfo ?? {};
      console.log("Google Books volumeInfo:", info);

      const hasGoogleRating = typeof info.averageRating === "number";
      const hasGoogleCount = typeof info.ratingsCount === "number";

      const bookData: Book = {
        title: info.title ?? "Unknown title",
        authors: info.authors ?? [],
        thumbnail: info.imageLinks?.thumbnail ?? null,
        publishedDate: info.publishedDate ?? null,
        description: info.description ?? null,
        averageRating: hasGoogleRating ? info.averageRating : null,
        ratingsCount: hasGoogleCount ? info.ratingsCount : null,
        infoLink: info.infoLink ?? saleInfo.buyLink ?? null,
        categories: info.categories ?? [],
        ratingSource: hasGoogleRating ? "googleBooks" : undefined,
      };

      // Try to enrich with Open Library rating if Google doesn't have one
      const olRating = await fetchOpenLibraryRating(trimmed);
      if (!hasGoogleRating && olRating.averageRating != null) {
        bookData.averageRating = olRating.averageRating;
        bookData.ratingsCount = olRating.ratingsCount;
        bookData.ratingSource = "openLibrary";
      }

      setBook(bookData);
      setShowFullDescription(false); // reset when a new book loads
    } catch (err) {
      console.error(err);
      setError("Failed to fetch book info.");
    } finally {
      setLoading(false);
    }
  }

  const authorForSearch = book?.authors?.[0];
  const ratingText = book ? ratingSummary(book) : null;

  return (
    <div className="min-h-screen w-full bg-[#FEFFF2] text-slate-900">
      {/* Top nav */}
      <header className="border-b border-black/5 bg-[#FEFFF2] backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center px-6 py-4">
          <div className="flex items-center gap-3">
            <FaBookOpen className="h-6 w-6 text-slate-900" />
            <span className="text-2xl font-semibold tracking-tight text-slate-900">
              BookScanner
            </span>
          </div>
        </div>
      </header>

      {/* Hero + results */}
      <main className="mx-auto max-w-6xl px-6 py-10 space-y-10">
        {/* Hero row */}
        <section className="grid gap-10 md:grid-cols-2 md:items-center">
          {/* Left: text + ISBN form */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-1.5 text-xs md:text-sm font-semibold text-amber-700">
              <span className="text-base md:text-lg">⭐</span>
              <span>Start your reading journey today</span>
            </div>

            <div>
              <h1 className="hero-title text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-tight text-slate-900">
                WHERE EVERY BARCODE IS A NEW ADVENTURE.
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                From classics to contemporary, quickly check any book&apos;s
                reputation before you buy. Paste the ISBN from the back cover
                and we&apos;ll show you ratings, a short summary, and buying
                links in one clean view.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-3 rounded-2xl bg-white/90 p-2 shadow-sm shadow-slate-300 sm:flex-row sm:items-center"
            >
              <div className="flex-1 px-3">
                <label className="block text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  ISBN
                </label>
                <input
                  type="text"
                  value={isbn}
                  onChange={(e) => setIsbn(e.target.value)}
                  className="mt-0.5 w-full border-none bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  placeholder="e.g. 9780132350884"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="mt-1 inline-flex items-center justify-center rounded-2xl bg-slate-900 px-6 py-2 text-sm font-semibold text-[#fdfaf5] shadow-sm shadow-slate-400/40 transition hover:bg-black disabled:cursor-not-allowed disabled:bg-slate-500 sm:mt-0"
              >
                {loading ? "Looking up…" : "Lookup"}
              </button>
            </form>

            {error && <p className="text-xs text-rose-500">{error}</p>}

            {!book && !loading && !error && (
              <p className="text-xs text-slate-500">
                Tip: the ISBN is printed near the barcode on the back cover.
              </p>
            )}
          </div>

          {/* Right: illustration */}
          <div className="relative flex items-center justify-center md:justify-end">
            <img
              src="/Bookstack.png"
              alt="Stack of books illustration"
              className="w-full max-w-md h-auto"
            />
          </div>
        </section>

        {/* Results section */}
        <section className="mt-4 pb-4">
          {book ? (
            <div className="rounded-3xl bg-white/90 p-6 shadow-sm shadow-slate-200">
              <div className="flex flex-col gap-6 md:flex-row md:items-start">
                {/* Cover on the left */}
                {book.thumbnail && (
                  <div className="flex-shrink-0">
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                      <img
                        src={book.thumbnail}
                        alt={book.title}
                        className="h-56 w-40 object-cover md:h-60 md:w-44"
                      />
                    </div>
                  </div>
                )}

                {/* Text on the right */}
                <div className="flex-1 space-y-3">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      {book.title}
                    </h2>
                    {book.authors.length > 0 && (
                      <p className="text-sm text-slate-600">
                        by {book.authors.join(", ")}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      {book.publishedDate && (
                        <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5">
                          Published {book.publishedDate}
                        </span>
                      )}
                      {book.categories.length > 0 && (
                        <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5">
                          {book.categories.join(" • ")}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Rating block */}
                  {book.averageRating != null ? (
                    <div className="flex flex-col gap-1 text-sm">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
                          <span>★</span>
                          <span>{book.averageRating.toFixed(1)} / 5</span>
                        </span>
                        {book.ratingsCount != null && (
                          <span className="text-xs text-slate-500">
                            Based on {book.ratingsCount.toLocaleString()}{" "}
                            ratings{" "}
                            {book.ratingSource === "openLibrary"
                              ? "on Open Library"
                              : book.ratingSource === "googleBooks"
                              ? "on Google Books"
                              : null}
                          </span>
                        )}
                      </div>

                      {ratingText && (
                        <p className="text-xs text-slate-600">{ratingText}</p>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      No rating available yet from our sources.
                    </p>
                  )}

                  {/* Description with Show more / Show less */}
                  {book.description && (
                    <div className="space-y-1">
                      <p className="text-sm leading-relaxed text-slate-700">
                        {(() => {
                          const full = book.description!;
                          const LIMIT = 380;

                          if (showFullDescription || full.length <= LIMIT) {
                            return full;
                          }

                          const slice = full.slice(0, LIMIT);
                          const lastSpace = slice.lastIndexOf(" ");
                          const safe =
                            lastSpace > 0 ? slice.slice(0, lastSpace) : slice;

                          return safe + "…";
                        })()}
                      </p>

                      {book.description.length > 380 && (
                        <button
                          type="button"
                          onClick={() =>
                            setShowFullDescription((prev) => !prev)
                          }
                          className="inline-flex items-center gap-1 text-sm text-slate-500"
                          style={{
                            background: "transparent",
                            padding: 0,
                          }}
                        >
                          <span className="text-sm">
                            {showFullDescription ? "Show less" : "Show more"}
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    {book.infoLink && (
                      <a
                        href={book.infoLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1 font-semibold text-slate-800 hover:border-slate-400"
                      >
                        View on Google Books
                      </a>
                    )}
                    <a
                      href={storeSearchUrl(
                        "amazon",
                        book.title,
                        authorForSearch
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1 font-semibold text-slate-800 hover:border-slate-400"
                    >
                      Amazon
                    </a>
                    <a
                      href={storeSearchUrl(
                        "goodreads",
                        book.title,
                        authorForSearch
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1 font-semibold text-slate-800 hover:border-slate-400"
                    >
                      Goodreads
                    </a>
                    <a
                      href={storeSearchUrl(
                        "bookshop",
                        book.title,
                        authorForSearch
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1 font-semibold text-slate-800 hover:border-slate-400"
                    >
                      Bookshop
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            !loading &&
            !error && (
              <p className="text-center text-xs text-slate-500">
                Paste an ISBN above to see details here.
              </p>
            )
          )}
        </section>
      </main>
    </div>
  );
};

export default App;
