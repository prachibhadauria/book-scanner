import { useEffect, useState } from "react";
import type { LibraryBook } from "../types/book";
import { StarRating } from "./StarRating";

type LibraryPanelProps = {
  books: LibraryBook[];
  loading: boolean;
  error: string | null;
  onUpdate: (
    id: string,
    updates: { personalRating?: number | null; notes?: string | null }
  ) => Promise<unknown>;
  onRemove: (id: string) => Promise<void>;
};

function LibraryBookCard({
  book,
  onUpdate,
  onRemove,
}: {
  book: LibraryBook;
  onUpdate: LibraryPanelProps["onUpdate"];
  onRemove: LibraryPanelProps["onRemove"];
}) {
  const [notes, setNotes] = useState(book.notes ?? "");
  const [rating, setRating] = useState<number | null>(book.personalRating);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    setNotes(book.notes ?? "");
    setRating(book.personalRating);
  }, [book.id, book.notes, book.personalRating]);

  async function handleSaveNotes() {
    setSaving(true);
    try {
      await onUpdate(book.id, { notes, personalRating: rating });
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove() {
    if (!confirm(`Remove "${book.title}" from your library?`)) return;
    setRemoving(true);
    try {
      await onRemove(book.id);
    } finally {
      setRemoving(false);
    }
  }

  const savedDate = new Date(book.savedAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex gap-4">
        {book.thumbnail ? (
          <img
            src={book.thumbnail}
            alt=""
            className="h-24 w-16 flex-shrink-0 rounded-lg object-cover"
          />
        ) : (
          <div className="flex h-24 w-16 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
            No cover
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <h3 className="font-semibold text-slate-900">{book.title}</h3>
            {book.authors.length > 0 && (
              <p className="text-sm text-slate-600">{book.authors.join(", ")}</p>
            )}
            <p className="text-[11px] text-slate-500">
              ISBN {book.isbn} · Saved {savedDate}
            </p>
          </div>
          {book.averageRating != null && (
            <p className="text-xs text-slate-600">
              Public avg {book.averageRating.toFixed(1)}/5
              {book.ratingsCount != null &&
                ` (${book.ratingsCount.toLocaleString()} ratings)`}
            </p>
          )}
          <StarRating value={rating} onChange={setRating} size="xs" />
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Your notes…"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleSaveNotes()}
              disabled={saving}
              className="rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-black disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
            <button
              type="button"
              onClick={() => void handleRemove()}
              disabled={removing}
              className="rounded-md border border-rose-200 px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-60"
            >
              {removing ? "Removing…" : "Remove"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function LibraryPanel({ books, loading, error, onUpdate, onRemove }: LibraryPanelProps) {
  if (loading) {
    return <p className="text-center text-sm text-slate-500">Loading your library…</p>;
  }
  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
        {error}
        <p className="mt-2 text-xs">
          If this is your first time, run{" "}
          <code className="text-[11px]">supabase/migrations/001_library_books.sql</code> in
          the Supabase SQL Editor.
        </p>
      </div>
    );
  }
  if (books.length === 0) {
    return (
      <p className="text-center text-sm text-slate-500">
        No saved books yet. Look up an ISBN and use &quot;Save to my library&quot;.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        {books.length} book{books.length === 1 ? "" : "s"} in your library
      </p>
      {books.map((book) => (
        <LibraryBookCard
          key={book.id}
          book={book}
          onUpdate={onUpdate}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}
