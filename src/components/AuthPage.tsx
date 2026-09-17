import { useState } from "react";
import { FaBookOpen } from "react-icons/fa";

type Mode = "signin" | "signup";

type AuthPageProps = {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<void>;
  onCancel: () => void;
};

function validate(mode: Mode, email: string, password: string): string | null {
  if (!email.trim()) return "Enter your email.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "That email doesn't look right.";
  if (mode === "signup" && password.length < 8) {
    return "Password needs at least 8 characters.";
  }
  if (!password) return "Enter your password.";
  return null;
}

export function AuthPage({ mode, onModeChange, onSignIn, onSignUp, onCancel }: AuthPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSignIn = mode === "signin";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationError = validate(mode, email, password);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      if (isSignIn) {
        await onSignIn(email, password);
      } else {
        await onSignUp(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setError(null);
    setPassword("");
    onModeChange(isSignIn ? "signup" : "signin");
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#FEFFF2] px-6 py-12 text-slate-900">
      <div className="w-full max-w-sm">
        <button
          type="button"
          onClick={onCancel}
          className="mb-8 flex items-center gap-2 text-sm text-slate-500 transition hover:text-slate-900"
        >
          <FaBookOpen className="h-5 w-5" />
          <span className="font-semibold tracking-tight text-slate-900">BookScanner</span>
        </button>

        <div className="rounded-2xl bg-white/90 p-8 shadow-sm shadow-slate-300">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-1.5 text-xs font-semibold text-amber-700">
            <span className="text-base">⭐</span>
            <span>{isSignIn ? "Welcome back" : "Start your library"}</span>
          </div>

          <h1 className="mt-4 text-2xl font-semibold text-slate-900">
            {isSignIn ? "Sign in to your account" : "Create your account"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isSignIn
              ? "Pick up your saved books and ratings right where you left off."
              : "Save books, add ratings and notes, and keep them synced everywhere."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="auth-email"
                className="block text-[11px] font-medium uppercase tracking-wide text-slate-400"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="auth-password"
                  className="block text-[11px] font-medium uppercase tracking-wide text-slate-400"
                >
                  Password
                </label>
                {isSignIn && (
                  <button
                    type="button"
                    className="text-[11px] font-medium text-slate-500 transition hover:text-slate-900"
                    onClick={() => setError("Password reset isn't set up yet — check back soon.")}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                id="auth-password"
                type="password"
                autoComplete={isSignIn ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                placeholder={isSignIn ? "Your password" : "At least 8 characters"}
              />
            </div>

            {error && <p className="text-xs text-rose-500">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-[#fdfaf5] shadow-sm shadow-slate-400/40 transition hover:bg-black disabled:cursor-not-allowed disabled:bg-slate-500"
            >
              {loading ? (isSignIn ? "Signing in…" : "Creating account…") : isSignIn ? "Sign in" : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            {isSignIn ? "New here?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={switchMode}
              className="font-semibold text-slate-900 underline underline-offset-2"
            >
              {isSignIn ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}