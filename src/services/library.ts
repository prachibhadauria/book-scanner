import { supabase } from "../lib/supabase";
import type { Book, LibraryBook, LibraryBookRow } from "../types/book";
import { bookToRow, rowToLibraryBook } from "../types/book";

export async function fetchLibrary(userId: string): Promise<LibraryBook[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("library_books")
    .select("*")
    .eq("user_id", userId)
    .order("saved_at", { ascending: false });

  if (error) throw error;
  return (data as LibraryBookRow[]).map(rowToLibraryBook);
}

export async function saveToLibrary(
  userId: string,
  book: Book,
  personalRating?: number | null,
  notes?: string | null
): Promise<LibraryBook> {
  if (!supabase) throw new Error("Supabase is not configured.");

  const payload = {
    ...bookToRow(book, userId),
    personal_rating: personalRating ?? null,
    notes: notes?.trim() || null,
  };

  const { data, error } = await supabase
    .from("library_books")
    .upsert(payload, { onConflict: "user_id,isbn" })
    .select("*")
    .single();

  if (error) throw error;
  return rowToLibraryBook(data as LibraryBookRow);
}

export async function updateLibraryEntry(
  id: string,
  updates: { personalRating?: number | null; notes?: string | null }
): Promise<LibraryBook> {
  if (!supabase) throw new Error("Supabase is not configured.");

  const patch: Record<string, unknown> = {};
  if ("personalRating" in updates) {
    patch.personal_rating = updates.personalRating;
  }
  if ("notes" in updates) {
    patch.notes = updates.notes?.trim() || null;
  }

  const { data, error } = await supabase
    .from("library_books")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return rowToLibraryBook(data as LibraryBookRow);
}

export async function removeFromLibrary(id: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");

  const { error } = await supabase.from("library_books").delete().eq("id", id);
  if (error) throw error;
}

export async function isIsbnInLibrary(
  userId: string,
  isbn: string
): Promise<boolean> {
  if (!supabase) return false;

  const { data, error } = await supabase
    .from("library_books")
    .select("id")
    .eq("user_id", userId)
    .eq("isbn", isbn)
    .maybeSingle();

  if (error) throw error;
  return data != null;
}
