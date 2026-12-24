
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";



export default async function HomePage() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const [{ data: profile }, { data: memberships, error: membershipError }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle(),

      supabase
        .from("organization_members")
        .select("organization_id, role, organizations(id, name, slug)")
        .eq("user_id", user.id),
    ]);

  const workspaces = (memberships ?? []).flatMap((membership) => {
    const organization = membership.organizations;

    if (!organization) return [];

    const org = Array.isArray(organization)
      ? organization[0]
      : organization;

    if (!org) return [];

    return [
      {
        id: org.id,
        name: org.name,
        slug: org.slug,
        role: membership.role,
      },
    ];
  });

  const displayName =
    profile?.full_name?.trim() ||
    user.email?.split("@")[0] ||
    "there";

  return (
    <main className="min-h-screen bg-[#f5f6f3] px-5 py-8 text-[#171717] md:px-10 md:py-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-[#68736b]">
              YOUR PERSONAL SPACE
            </p>

            <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
              Welcome, {displayName}
              <span className="text-[#a31c1b]">.</span>
            </h1>

            <p className="mt-2 text-sm text-gray-500 md:text-base">
              One place to build, organize and grow your ventures.
            </p>
          </div>

          <span className="rounded-full border border-[#dfe4dc] bg-white px-4 py-2 text-xs font-medium text-[#536057]">
            PERSONAL ACCOUNT
          </span>
        </header>

        <section className="relative overflow-hidden rounded-2xl bg-[#06110c] p-7 text-white md:p-11">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />

          <div className="relative max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#a7b9aa]">
              BUILD WITH CLARITY
            </p>

            <h2 className="mt-5 text-3xl font-semibold leading-tight md:text-5xl">
              Your ideas deserve
              <br />
              a better workspace.
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-6 text-[#b7c2b9] md:text-base">
              Bring your people, projects, documents and decisions together.
              Start your venture journey with FYNEST.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/create-workspace"
                className="rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#06110c] hover:bg-[#e8eee9]"
              >
                Create a workspace →
              </Link>

              <Link
                href="/join-workspace"
                className="rounded-lg border border-white/25 px-5 py-3 text-sm font-medium text-white hover:bg-white/10"
              >
                Join a workspace
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">
                Your workspaces
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Startup organizations you create or join.
              </p>
            </div>

            <span className="text-xs font-medium text-gray-400">
              {workspaces.length}{" "}
              {workspaces.length === 1 ? "WORKSPACE" : "WORKSPACES"}
            </span>
          </div>

          {membershipError ? (
            <div className="mt-5 rounded-xl border border-red-200 bg-white p-6 text-sm text-red-700">
              We couldn't load your workspaces. Please refresh and try again.
            </div>
          ) : workspaces.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-[#e2e6df] bg-white p-8 text-center md:p-12">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2ed] text-2xl text-[#294b35]">
                +
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                Your journey starts here
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                You haven't created or joined a startup workspace yet.
                Create your own organization or accept an invitation from
                an existing team.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/create-workspace"
                  className="rounded-lg bg-[#06110c] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#17271e]"
                >
                  Create workspace
                </Link>

                <Link
                  href="/join-workspace"
                  className="rounded-lg border border-[#dfe4dc] px-5 py-2.5 text-sm font-medium hover:bg-gray-50"
                >
                  Join with invitation
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {workspaces.map((workspace) => (
                <Link
                  key={workspace.id}
                  href={`/workspace?organization=${workspace.id}`}
                  className="rounded-xl border border-[#e2e6df] bg-white p-5 transition hover:border-[#9eaa9e] hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{workspace.name}</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Role: {workspace.role}
                      </p>
                    </div>

                    <span className="text-lg text-[#a31c1b]">↗</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-8 text-center text-xs text-gray-400">
          FYNEST · Your venture, organized.
        </footer>
      </div>
    </main>
  );
}
