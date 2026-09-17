import { useCallback, useEffect, useState } from "react";
import type { Book, LibraryBook } from "../types/book";
import {
  fetchLibrary,
  isIsbnInLibrary,
  removeFromLibrary,
  saveToLibrary,
  updateLibraryEntry,
} from "../services/library";

export function useLibrary(userId: string | undefined) {
  const [books, setBooks] = useState<LibraryBook[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) {
      setBooks([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setBooks(await fetchLibrary(userId));
    } catch (err) {
      console.error(err);
      setError("Could not load your library.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const save = useCallback(
    async (
      book: Book,
      personalRating?: number | null,
      notes?: string | null
    ) => {
      if (!userId) throw new Error("Sign in to save books.");
      const saved = await saveToLibrary(userId, book, personalRating, notes);
      setBooks((prev) => {
        const without = prev.filter((b) => b.isbn !== saved.isbn);
        return [saved, ...without];
      });
      return saved;
    },
    [userId]
  );

  const update = useCallback(
    async (
      id: string,
      updates: { personalRating?: number | null; notes?: string | null }
    ) => {
      const updated = await updateLibraryEntry(id, updates);
      setBooks((prev) => prev.map((b) => (b.id === id ? updated : b)));
      return updated;
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    await removeFromLibrary(id);
    setBooks((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const checkSaved = useCallback(
    async (isbn: string) => {
      if (!userId) return false;
      return isIsbnInLibrary(userId, isbn);
    },
    [userId]
  );

  return {
    books,
    loading,
    error,
    refresh,
    save,
    update,
    remove,
    checkSaved,
  };
}
