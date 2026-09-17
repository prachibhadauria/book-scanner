export type RatingSource = "googleBooks" | "openLibrary";

export type Book = {
  isbn: string;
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

export type LibraryBook = Book & {
  id: string;
  personalRating: number | null;
  notes: string | null;
  savedAt: string;
  updatedAt: string;
};

export type LibraryBookRow = {
  id: string;
  user_id: string;
  isbn: string;
  title: string;
  authors: string[];
  thumbnail: string | null;
  published_date: string | null;
  description: string | null;
  average_rating: number | null;
  ratings_count: number | null;
  info_link: string | null;
  categories: string[];
  rating_source: string | null;
  personal_rating: number | null;
  notes: string | null;
  saved_at: string;
  updated_at: string;
};

export function rowToLibraryBook(row: LibraryBookRow): LibraryBook {
  return {
    id: row.id,
    isbn: row.isbn,
    title: row.title,
    authors: row.authors ?? [],
    thumbnail: row.thumbnail,
    publishedDate: row.published_date,
    description: row.description,
    averageRating: row.average_rating,
    ratingsCount: row.ratings_count,
    infoLink: row.info_link,
    categories: row.categories ?? [],
    ratingSource: (row.rating_source as RatingSource) ?? undefined,
    personalRating: row.personal_rating,
    notes: row.notes,
    savedAt: row.saved_at,
    updatedAt: row.updated_at,
  };
}

export function bookToRow(book: Book, userId: string) {
  return {
    user_id: userId,
    isbn: book.isbn,
    title: book.title,
    authors: book.authors,
    thumbnail: book.thumbnail,
    published_date: book.publishedDate,
    description: book.description,
    average_rating: book.averageRating,
    ratings_count: book.ratingsCount,
    info_link: book.infoLink,
    categories: book.categories,
    rating_source: book.ratingSource ?? null,
  };
}
