
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase";

export default function CreateWorkspacePage() {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function generateSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50);
  }

  function handleNameChange(value: string) {
    setName(value);

    if (!slugEdited) {
      setSlug(generateSlug(value));
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const cleanName = name.trim();
    const cleanSlug = generateSlug(slug);

    if (cleanName.length < 2) {
      setError("Workspace name must contain at least 2 characters.");
      return;
    }

    if (cleanSlug.length < 2) {
      setError("Please enter a valid workspace URL.");
      return;
    }

    setLoading(true);

    try {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { data: organizationId, error: createError } =
        await supabase.rpc("create_organization", {
          p_name: cleanName,
          p_slug: cleanSlug,
        });

      if (createError) {
        if (createError.message.toLowerCase().includes("duplicate")) {
          throw new Error(
            "This workspace URL is already taken. Please choose another."
          );
        }

        throw createError;
      }

      if (!organizationId) {
        throw new Error("Workspace creation failed. Please try again.");
      }

      router.replace(
        `/workspace?organization=${organizationId}`
      );
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f6f3] px-5 py-10 text-[#171717] md:px-10">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/"
          className="text-sm font-medium text-[#68736b] hover:text-[#06110c]"
        >
          ← Back to Personal Home
        </Link>

        <div className="mt-8">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#68736b]">
            NEW ORGANIZATION
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
            Create your workspace
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            Set up a dedicated space for your startup, team and
            operations. You can invite your team later.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-2xl border border-[#e2e6df] bg-white p-6 shadow-sm md:p-8"
        >
          <div>
            <label
              htmlFor="workspace-name"
              className="text-sm font-semibold"
            >
              Workspace name
            </label>

            <input
              id="workspace-name"
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Campus Eats"
              maxLength={80}
              required
              className="mt-2 w-full rounded-lg border border-[#dfe4dc] px-4 py-3 text-sm outline-none transition focus:border-[#526b57] focus:ring-2 focus:ring-[#526b57]/10"
            />

            <p className="mt-2 text-xs text-gray-400">
              Enter the name of your startup or organization.
            </p>
          </div>

          <div className="mt-6">
            <label
              htmlFor="workspace-slug"
              className="text-sm font-semibold"
            >
              Workspace URL
            </label>

            <div className="mt-2 flex items-center rounded-lg border border-[#dfe4dc] focus-within:border-[#526b57]">
              <span className="whitespace-nowrap border-r border-[#e5e7eb] px-3 py-3 text-xs text-gray-400">
                fynest.app/
              </span>

              <input
                id="workspace-slug"
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(generateSlug(e.target.value));
                }}
                placeholder="campus-eats"
                maxLength={50}
                required
                className="min-w-0 flex-1 rounded-r-lg px-3 py-3 text-sm outline-none"
              />
            </div>

            <p className="mt-2 text-xs text-gray-400">
              Lowercase letters, numbers and hyphens only.
              This URL identifier must be unique.
            </p>
          </div>

          {error && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-[#06110c] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#17271e] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating workspace..." : "Create workspace →"}
            </button>

            <Link
              href="/"
              className="rounded-lg border border-[#dfe4dc] px-6 py-3 text-sm font-medium hover:bg-gray-50"
            >
              Cancel
            </Link>
          </div>
        </form>

        <p className="mt-5 text-center text-xs text-gray-400">
          You will become the founder of this workspace.
        </p>
      </div>
    </main>
  );
}
