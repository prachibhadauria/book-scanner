import { useEffect, useState } from "react";
import { FaBookOpen } from "react-icons/fa";
import { AuthPage } from "./components/AuthPage";
import { BookResultCard } from "./components/BookResultCard";
import { LibraryPanel } from "./components/LibraryPanel";
import { UserMenu } from "./components/UserMenu";
import { NAV_TEXT_PILL, navControlState } from "./components/headerNav";
import { useAuth } from "./hooks/useAuth";
import { useLibrary } from "./hooks/useLibrary";
import { lookupBookByIsbn } from "./services/bookLookup";
import type { Book } from "./types/book";

type View = "scan" | "library" | "signin" | "signup";
type RedirectTarget = "scan" | "library";

const App = () => {
  const [view, setView] = useState<View>("scan");
  const [redirectTo, setRedirectTo] = useState<RedirectTarget>("scan");
  const [isbn, setIsbn] = useState("");
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedIsbn, setSavedIsbn] = useState<string | null>(null);

  const { user, loading: authLoading, signIn, signUp, signOut } = useAuth();
  const {
    books: libraryBooks,
    loading: libraryLoading,
    error: libraryError,
    save: saveToLibrary,
    update: updateLibrary,
    remove: removeFromLibrary,
    checkSaved,
  } = useLibrary(user?.id);

  useEffect(() => {
    if (!book || !user) {
      setSavedIsbn(null);
      return;
    }
    void checkSaved(book.isbn).then((saved) =>
      setSavedIsbn(saved ? book.isbn : null)
    );
  }, [book?.isbn, user?.id, checkSaved]);

  // If the user is already signed in, never leave them stranded on an auth screen.
  useEffect(() => {
    if (user && (view === "signin" || view === "signup")) {
      setView(redirectTo);
    }
  }, [user, view, redirectTo]);

  function goToAuth(mode: "signin" | "signup", target: RedirectTarget) {
    setRedirectTo(target);
    setView(mode);
  }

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
      setBook(await lookupBookByIsbn(trimmed));
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to fetch book info.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveBook(personalRating: number | null, notes: string) {
    if (!book) return;
    await saveToLibrary(book, personalRating, notes);
    setSavedIsbn(book.isbn);
  }

  async function handleSignIn(email: string, password: string) {
    await signIn(email, password);
    setView(redirectTo);
    setRedirectTo("scan");
  }

  async function handleSignUp(email: string, password: string) {
    await signUp(email, password);
    setView(redirectTo);
    setRedirectTo("scan");
  }

  if (view === "signin" || view === "signup") {
    return (
      <AuthPage
        mode={view}
        onModeChange={(mode) => setView(mode)}
        onSignIn={handleSignIn}
        onSignUp={handleSignUp}
        onCancel={() => setView(redirectTo)}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#FEFFF2] text-slate-900">
      <header className="relative z-40 overflow-visible border-b border-black/5 bg-[#FEFFF2] backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <FaBookOpen className="h-6 w-6 text-slate-900" />
            <span className="text-2xl font-semibold tracking-tight text-slate-900">
              BookScanner
            </span>
          </div>
          <nav className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setView("scan")}
              className={`${NAV_TEXT_PILL} ${navControlState(view === "scan")}`}
            >
              Scan
            </button>
            <button
              type="button"
              onClick={() => {
                if (!user) {
                  goToAuth("signin", "library");
                  return;
                }
                setView("library");
              }}
              className={`${NAV_TEXT_PILL} ${navControlState(view === "library")}`}
            >
              Library
              {libraryBooks.length > 0 && (
                <span className="rounded-full bg-white/20 px-1 text-[9px] leading-[14px] text-white">
                  {libraryBooks.length}
                </span>
              )}
            </button>
            {authLoading ? (
              <span
                className={`${NAV_TEXT_PILL} bg-slate-700 text-white/70`}
                aria-hidden
              >
                …
              </span>
            ) : user ? (
              <UserMenu
                email={user.email ?? "Signed in"}
                libraryCount={libraryBooks.length}
                currentView={view}
                onGoToScan={() => setView("scan")}
                onGoToLibrary={() => setView("library")}
                onSignOut={signOut}
              />
            ) : (
              <button
                type="button"
                onClick={() => goToAuth("signin", "scan")}
                className={`${NAV_TEXT_PILL} ${navControlState(false)}`}
              >
                Sign in
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 space-y-10">
        {view === "scan" ? (
          <>
            <section className="grid gap-10 md:grid-cols-2 md:items-center">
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
                    Look up any ISBN, then save it to your personal library with notes
                    and ratings—stored in Supabase so it survives refresh.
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
                    className="mt-1 inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-1.5 text-xs font-semibold text-[#fdfaf5] shadow-sm shadow-slate-400/40 transition hover:bg-black disabled:cursor-not-allowed disabled:bg-slate-500 sm:mt-0"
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

              <div className="relative flex items-center justify-center md:justify-end">
                <img
                  src="/Bookstack.png"
                  alt="Stack of books illustration"
                  className="w-full max-w-md h-auto"
                />
              </div>
            </section>

            <section className="mt-4 pb-4">
              {book ? (
                <BookResultCard
                  book={book}
                  savedInLibrary={savedIsbn === book.isbn}
                  userSignedIn={Boolean(user)}
                  onSave={handleSaveBook}
                  onOpenAuth={() => goToAuth("signin", "scan")}
                />
              ) : (
                !loading &&
                !error && (
                  <p className="text-center text-xs text-slate-500">
                    Paste an ISBN above to see details here.
                  </p>
                )
              )}
            </section>
          </>
        ) : (
          <section className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">My library</h1>
              <p className="mt-1 text-sm text-slate-600">
                Your scan history, personal ratings, and notes—persisted in Supabase.
              </p>
            </div>
            <LibraryPanel
              books={libraryBooks}
              loading={libraryLoading}
              error={libraryError}
              onUpdate={updateLibrary}
              onRemove={removeFromLibrary}
            />
          </section>
        )}
      </main>
    </div>
  );
};

export default App;