import type { Book } from "../types/book";
import { fetchOpenLibraryRating } from "./openLibrary";

const googleBooksApiKey = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY as
  | string
  | undefined;

function googleBooksVolumesUrl(isbn: string): string {
  const params = new URLSearchParams({ q: `isbn:${isbn}` });
  if (googleBooksApiKey?.trim()) {
    params.set("key", googleBooksApiKey.trim());
  }
  return `https://www.googleapis.com/books/v1/volumes?${params.toString()}`;
}

export async function lookupBookByIsbn(isbn: string): Promise<Book> {
  const res = await fetch(googleBooksVolumesUrl(isbn));

  if (res.status === 429) {
    const hint = googleBooksApiKey?.trim()
      ? " Wait a minute and try again, or check your API key quota in Google Cloud Console."
      : " Add a free Google Books API key: set VITE_GOOGLE_BOOKS_API_KEY in .env.local (Google Cloud → enable Books API → create API key), then restart the dev server.";
    throw new Error(`Google Books rate limit (429).${hint}`);
  }

  if (!res.ok) {
    throw new Error(`Google Books API error: ${res.status}`);
  }

  const data = await res.json();
  if (!data.items || data.items.length === 0) {
    throw new Error("No book found for this ISBN on Google Books.");
  }

  const volume = data.items[0];
  const info = volume.volumeInfo ?? {};
  const saleInfo = volume.saleInfo ?? {};

  const hasGoogleRating = typeof info.averageRating === "number";
  const hasGoogleCount = typeof info.ratingsCount === "number";

  const book: Book = {
    isbn,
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

  if (!hasGoogleRating) {
    const olRating = await fetchOpenLibraryRating(isbn);
    if (olRating.averageRating != null) {
      book.averageRating = olRating.averageRating;
      book.ratingsCount = olRating.ratingsCount;
      book.ratingSource = "openLibrary";
    }
  }

  return book;
}

export function ratingSummary(book: Book): string | null {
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

export function storeSearchUrl(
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
