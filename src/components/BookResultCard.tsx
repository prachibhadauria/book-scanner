import { useEffect, useState } from "react";
import type { Book } from "../types/book";
import { ratingSummary, storeSearchUrl } from "../services/bookLookup";
import { StarRating } from "./StarRating";

type BookResultCardProps = {
  book: Book;
  savedInLibrary: boolean;
  userSignedIn: boolean;
  onSave: (personalRating: number | null, notes: string) => Promise<void>;
  onOpenAuth: () => void;
};

export function BookResultCard({
  book,
  savedInLibrary,
  userSignedIn,
  onSave,
  onOpenAuth,
}: BookResultCardProps) {
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [personalRating, setPersonalRating] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    setShowFullDescription(false);
    setPersonalRating(null);
    setNotes("");
    setSaveMessage(null);
    setSaveError(null);
  }, [book.isbn]);

  const authorForSearch = book.authors[0];
  const ratingText = ratingSummary(book);

  async function handleSave() {
    if (!userSignedIn) {
      onOpenAuth();
      return;
    }
    setSaving(true);
    setSaveError(null);
    setSaveMessage(null);
    try {
      await onSave(personalRating, notes);
      setSaveMessage(savedInLibrary ? "Library entry updated." : "Saved to your library.");
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Could not save book.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-3xl bg-white/90 p-6 shadow-sm shadow-slate-200">
      <div className="flex flex-col gap-6 md:flex-row md:items-start">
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

        <div className="flex-1 space-y-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{book.title}</h2>
            {book.authors.length > 0 && (
              <p className="text-sm text-slate-600">by {book.authors.join(", ")}</p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5">
                ISBN {book.isbn}
              </span>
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

          {book.averageRating != null ? (
            <div className="flex flex-col gap-1 text-sm">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
                  <span>★</span>
                  <span>{book.averageRating.toFixed(1)} / 5</span>
                </span>
                    {book.ratingsCount != null && (
                      <span className="text-xs text-slate-500">
                        Based on {book.ratingsCount.toLocaleString()} ratings{" "}
                        {book.ratingSource === "openLibrary"
                          ? "on Open Library"
                          : "on Google Books"}
                      </span>
                    )}
              </div>
              {ratingText && <p className="text-xs text-slate-600">{ratingText}</p>}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              No rating available yet from our sources.
            </p>
          )}

          {book.description && (
            <div className="space-y-1">
              <p className="text-sm leading-relaxed text-slate-700">
                {(() => {
                  const full = book.description;
                  const LIMIT = 380;
                  if (showFullDescription || full.length <= LIMIT) return full;
                  const slice = full.slice(0, LIMIT);
                  const lastSpace = slice.lastIndexOf(" ");
                  const safe = lastSpace > 0 ? slice.slice(0, lastSpace) : slice;
                  return safe + "…";
                })()}
              </p>
              {book.description.length > 380 && (
                <button
                  type="button"
                  onClick={() => setShowFullDescription((prev) => !prev)}
                  className="text-sm text-slate-500"
                >
                  {showFullDescription ? "Show less" : "Show more"}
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
            {(["amazon", "goodreads", "bookshop"] as const).map((store) => (
              <a
                key={store}
                href={storeSearchUrl(store, book.title, authorForSearch)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1 font-semibold capitalize text-slate-800 hover:border-slate-400"
              >
                {store === "bookshop" ? "Bookshop" : store}
              </a>
            ))}
          </div>

          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
            <p className="text-sm font-semibold text-slate-900">Save to my library</p>
            <StarRating
              value={personalRating}
              onChange={setPersonalRating}
              size="xs"
              label="Your rating (optional)"
            />
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Notes (optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Why you want to read it, where you found it…"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
              />
            </div>
            {saveError && <p className="text-xs text-rose-500">{saveError}</p>}
            {saveMessage && <p className="text-xs text-emerald-600">{saveMessage}</p>}
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving}
              className="inline-flex rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
            >
              {saving
                ? "Saving…"
                : savedInLibrary
                  ? "Update library entry"
                  : userSignedIn
                    ? "Save to my library"
                    : "Sign in to save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
