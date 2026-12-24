
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

type WorkspacePageProps = {
  searchParams: Promise<{
    organization?: string;
  }>;
};

export default async function WorkspacePage({
  searchParams,
}: WorkspacePageProps) {
  await connection();

  const { organization: organizationId } = await searchParams;

  if (!organizationId) {
    redirect("/");
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Fetch only an organization where the current user is a member.
  const { data: membership, error: membershipError } = await supabase
    .from("organization_members")
    .select("role, organizations(id, name, slug)")
    .eq("organization_id", organizationId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (membershipError || !membership) {
    redirect("/");
  }

  const relation = membership.organizations;
  const organization = Array.isArray(relation)
    ? relation[0]
    : relation;

  if (!organization) {
    redirect("/");
  }

  return (
    <main className="mx-auto min-h-[calc(100vh-65px)] max-w-[1400px] px-6 py-9 text-[#F1F3F1] md:px-9 md:py-11">
      <div className="mb-9">
        <p className="mb-2 text-xs tracking-[0.16em] text-[#8B938D]">
          ORGANIZATION WORKSPACE
        </p>

        <h1 className="text-3xl font-semibold tracking-tight">
          {organization.name}
        </h1>

        <p className="mt-2 text-sm text-[#8B938D]">
          Your team's central space to organize work and collaborate.
        </p>

        <div className="mt-4 inline-flex rounded-full border border-[#303630] px-3 py-1.5 text-xs text-[#B7C2B9]">
          Your role: {membership.role}
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/team"
          className="rounded-xl border border-[#303630] bg-[#111A14] p-6 transition hover:border-[#647568]"
        >
          <h2 className="font-medium">Team & Departments</h2>
          <p className="mt-2 text-sm text-[#8B938D]">
            Manage your organization's people and structure.
          </p>
        </Link>

        <Link
          href="/projects"
          className="rounded-xl border border-[#303630] bg-[#111A14] p-6 transition hover:border-[#647568]"
        >
          <h2 className="font-medium">Projects & Tasks</h2>
          <p className="mt-2 text-sm text-[#8B938D]">
            Organize projects and track team progress.
          </p>
        </Link>

        <Link
          href="/documents"
          className="rounded-xl border border-[#303630] bg-[#111A14] p-6 transition hover:border-[#647568]"
        >
          <h2 className="font-medium">Documents</h2>
          <p className="mt-2 text-sm text-[#8B938D]">
            Keep important organization documents together.
          </p>
        </Link>
      </section>

      <div className="mt-9 border-t border-[#303630] pt-6">
        <Link
          href="/"
          className="text-sm text-[#B7C2B9] hover:text-white"
        >
          ← Back to Personal Home
        </Link>
      </div>
    </main>
  );
}
