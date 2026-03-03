import { useState } from "react";
import axios from "axios";
import { z } from "zod";
import {
  Users,
  UserCheck,
  BookOpen,
  MapPin,
  Link2,
  Calendar,
  Github,
  Search,
  Loader2,
  AlertCircle,
} from "lucide-react";

// ─── Zod Schema ───────────────────────────────────────────────
const usernameSchema = z.object({
  username: z
    .string()
    .min(1, "Username is required.")
    .max(39, "GitHub usernames cannot exceed 39 characters.")
    .regex(
      /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/,
      "Invalid GitHub username format.",
    ),
});

// ─── Stat Card ────────────────────────────────────────────────
function StatBadge({ icon, label, value }) {
  const Ic = icon;
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl bg-muted px-5 py-3 transition-all hover:bg-accent hover:shadow-sm">
      <Ic className="h-4 w-4 text-muted-foreground" />
      <span className="text-lg font-bold text-foreground">
        {value?.toLocaleString() ?? "—"}
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

// ─── Info Row ─────────────────────────────────────────────────
function InfoRow({ icon, value, isLink = false }) {
  const Ic = icon;
  if (!value) return null;
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <Ic className="h-4 w-4 shrink-0 text-primary" />
      {isLink ? (
        <a
          href={value.startsWith("http") ? value : `https://${value}`}
          target="_blank"
          rel="noopener noreferrer"
          className="truncate text-primary underline-offset-4 hover:underline">
          {value}
        </a>
      ) : (
        <span className="truncate">{value}</span>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────
export default function GitHubProfileViewer() {
  const [inputValue, setInputValue] = useState("");
  const [validationError, setValidationError] = useState("");
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(null);

  const handleSearch = async () => {
    setValidationError("");
    setApiError("");
    setProfile(null);

    // Zod validation
    const result = usernameSchema.safeParse({ username: inputValue.trim() });
    if (!result.success) {
      setValidationError(result.error.errors[0].message);
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/github/${result.data.username}`,
      );
      setProfile(data);
    } catch (err) {
      const msg =
        err.response?.data?.error || "Something went wrong. Please try again.";
      setApiError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  return (
    <div className="min-h-screen bg-linear-to-br from-background via-muted/30 to-background flex flex-col items-center justify-start px-4 py-16">
      {/* ── Header ── */}
      <div className="mb-10 flex flex-col items-center gap-2 text-center">
        <div className="flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary ring-1 ring-primary/20">
          <Github className="h-4 w-4" />
          GitHub Profile Viewer
        </div>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
          Discover any GitHub user
        </h1>
        <p className="text-muted-foreground max-w-sm">
          Enter a GitHub username to fetch their public profile instantly.
        </p>
      </div>

      {/* ── Search Bar ── */}
      <div className="w-full max-w-lg">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Github className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="github-username-input"
              type="text"
              placeholder="e.g. torvalds"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              className="
                w-full rounded-lg border border-input bg-background pl-9 pr-4 py-2.5
                text-sm text-foreground shadow-sm ring-offset-background
                placeholder:text-muted-foreground
                focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent
                transition-all
              "
            />
          </div>
          <button
            id="search-button"
            onClick={handleSearch}
            disabled={loading}
            className="
              inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5
              text-sm font-semibold text-primary-foreground shadow-sm
              hover:bg-primary/90 active:scale-95
              disabled:opacity-60 disabled:cursor-not-allowed
              transition-all
            ">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            {loading ? "Searching…" : "Search"}
          </button>
        </div>

        {/* Validation Error */}
        {validationError && (
          <div className="mt-2 flex items-center gap-1.5 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {validationError}
          </div>
        )}

        {/* API Error */}
        {apiError && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{apiError}</span>
          </div>
        )}
      </div>

      {/* ── Loading Spinner ── */}
      {loading && (
        <div className="mt-16 flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm">Fetching profile…</p>
        </div>
      )}

      {/* ── Profile Card ── */}
      {profile && !loading && (
        <div
          className="
            mt-10 w-full max-w-lg rounded-2xl border border-border
            bg-card shadow-xl shadow-black/5
            transition-all duration-300 hover:shadow-2xl hover:shadow-black/10
            overflow-hidden
          ">
          {/* Card Header Banner */}
          <div className="h-20 bg-linear-to-r from-primary/30 via-primary/10 to-accent" />

          <div className="px-6 pb-6">
            {/* Avatar */}
            <div className="-mt-12 mb-4">
              <img
                src={profile.avatar_url}
                alt={`${profile.login}'s avatar`}
                className="
                  h-24 w-24 rounded-full border-4 border-card
                  shadow-md object-cover
                  transition-transform duration-300 hover:scale-105
                "
              />
            </div>

            {/* Name & Login */}
            <div className="mb-3">
              <h2 className="text-xl font-bold text-card-foreground leading-tight">
                {profile.name || profile.login}
              </h2>
              <a
                href={`https://github.com/${profile.login}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline">
                @{profile.login}
              </a>
            </div>

            {/* Bio */}
            {profile.bio && (
              <p className="mb-5 text-sm text-muted-foreground leading-relaxed">
                {profile.bio}
              </p>
            )}

            {/* Stats */}
            <div className="mb-5 grid grid-cols-3 gap-3">
              <StatBadge
                icon={Users}
                label="Followers"
                value={profile.followers}
              />
              <StatBadge
                icon={UserCheck}
                label="Following"
                value={profile.following}
              />
              <StatBadge
                icon={BookOpen}
                label="Repos"
                value={profile.public_repos}
              />
            </div>

            {/* Info Rows */}
            <div className="flex flex-col gap-2.5 text-sm">
              <InfoRow icon={MapPin} value={profile.location} />
              <InfoRow icon={Link2} value={profile.blog} isLink />
              <InfoRow
                icon={Calendar}
                value={
                  profile.created_at
                    ? `Joined ${formatDate(profile.created_at)}`
                    : null
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
