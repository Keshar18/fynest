
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default function SignupPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;

      if (data.session) {
        router.push("/workspace");
        router.refresh();
      } else {
        setMessage(
          "Account created! Please check your email to verify your account."
        );
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#06110C] px-4 py-10 text-white">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-wide">FYNEST</h1>
          <p className="mt-2 text-sm text-gray-400">
            Where Your Venture Belongs.
          </p>
        </div>

        <div className="rounded-xl border border-[#303030] bg-[#171717] p-7">
          <h2 className="text-2xl font-semibold">Create your account</h2>
          <p className="mt-2 text-sm text-gray-400">
            Start building your workspace with FYNEST.
          </p>

          <form onSubmit={handleSignup} className="mt-7 space-y-5">
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Full name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-[#303030] bg-[#222222] px-4 py-3 text-white outline-none focus:border-[#A31C1B]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[#303030] bg-[#222222] px-4 py-3 text-white outline-none focus:border-[#A31C1B]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-lg border border-[#303030] bg-[#222222] px-4 py-3 text-white outline-none focus:border-[#A31C1B]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#A31C1B] px-4 py-3 font-medium transition hover:bg-[#851716] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          {message && (
            <p className="mt-5 rounded-lg border border-[#303030] p-3 text-sm text-gray-300">
              {message}
            </p>
          )}

          <p className="mt-6 text-center text-sm text-gray-400">
            Already have an account?{" "}
            <a href="/login" className="font-medium text-white underline">
              Log in
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
