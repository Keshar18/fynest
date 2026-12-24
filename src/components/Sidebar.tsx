
"use client";

import Link from "next/link";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { createClient } from "@/lib/supabase";
import { useEffect, useState } from "react";

type Workspace = {
  id: string;
  name: string;
  role: string;
};

const navigation = [
  { label: "Overview", href: "/" },
  { label: "Workspace Home", href: "/workspace" },
  { label: "Documents", href: "/documents" },
  { label: "Meetings & Contacts", href: "/meetings" },
  { label: "Team & Departments", href: "/team" },
  { label: "Tasks & Projects", href: "/projects" },
  { label: "Calendar", href: "/calendar" },
  { label: "AI Assistant", href: "/assistant" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const organizationId = searchParams.get("organization");

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [organizationName, setOrganizationName] = useState("Personal Home");
  const [userName, setUserName] = useState("My Account");
  const [initials, setInitials] = useState("ME");
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active || !user) {
        if (active) setLoading(false);
        return;
      }

      const [{ data: profile }, { data: memberships }] =
        await Promise.all([
          supabase
            .from("profiles")
            .select("full_name")
            .eq("id", user.id)
            .maybeSingle(),

          supabase
            .from("organization_members")
            .select("organization_id, role, organizations(id, name)")
            .eq("user_id", user.id),
        ]);

      if (!active) return;

      const name =
        profile?.full_name?.trim() ||
        user.email?.split("@")[0] ||
        "My Account";

      setUserName(name);

      const parts = name.split(/\s+/);
      setInitials(
        parts.length > 1
          ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
          : name.slice(0, 2).toUpperCase()
      );

      const available: Workspace[] = (memberships ?? []).flatMap((item) => {
        const relation = item.organizations;
        const org = Array.isArray(relation) ? relation[0] : relation;

        return org
          ? [{ id: org.id, name: org.name, role: item.role }]
          : [];
      });

      setWorkspaces(available);

      const selected = available.find(
        (item) => item.id === organizationId
      );

      setOrganizationName(
        organizationId
          ? selected?.name ?? "Workspace unavailable"
          : "Personal Home"
      );

      setLoading(false);
    }

    loadData();

    return () => {
      active = false;
    };
  }, [organizationId]);

  function switchWorkspace(id: string | null) {
    setMenuOpen(false);

    if (id) {
      router.push(`/workspace?organization=${encodeURIComponent(id)}`);
    } else {
      router.push("/");
    }
  }

  function getNavigationHref(href: string) {
    if (href === "/" || !organizationId) return href;

    return `${href}?organization=${encodeURIComponent(organizationId)}`;
  }

  async function handleLogout() {
    setLoggingOut(true);
    setError("");

    try {
      const supabase = createClient();
      const { error: logoutError } = await supabase.auth.signOut();

      if (logoutError) throw logoutError;

      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to log out."
      );
      setLoggingOut(false);
    }
  }

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-[#252B27] bg-[#171717] px-5 py-6 md:min-h-screen md:w-[240px] md:border-b-0 md:border-r">
      <Link href="/" className="mb-10 flex items-center gap-3 px-2">
        <div className="flex h-8 w-8 items-center justify-center bg-[#A31C1B] text-sm font-semibold text-white">
          F
        </div>
        <span className="text-[17px] font-semibold tracking-[0.16em]">
          FYNEST
        </span>
      </Link>

      {/* Workspace switcher */}
      <div className="relative mb-8">
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          className="w-full rounded-md border border-[#303030] px-3 py-3 text-left transition hover:bg-[#222522]"
        >
          <p className="text-[10px] uppercase tracking-wider text-[#777D78]">
            Switch workspace
          </p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="truncate text-sm font-medium">
              {loading ? "Loading..." : organizationName}
            </span>
            <span className="text-xs text-[#777D78]">
              {menuOpen ? "⌃" : "⌄"}
            </span>
          </div>
        </button>

        {menuOpen && (
          <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-lg border border-[#303630] bg-[#202520] py-2 shadow-xl">
            <p className="px-3 py-2 text-[10px] font-medium uppercase tracking-wider text-[#777D78]">
              Your spaces
            </p>

            <button
              type="button"
              onClick={() => switchWorkspace(null)}
              className={`w-full px-3 py-3 text-left text-sm hover:bg-[#303830] ${
                !organizationId ? "text-white" : "text-[#B7C2B9]"
              }`}
            >
              <span className="flex items-center justify-between">
                Personal Home
                {!organizationId && <span className="text-[#A31C1B]">✓</span>}
              </span>
              <span className="mt-1 block text-[10px] text-[#777D78]">
                Your individual account
              </span>
            </button>

            <div className="my-1 border-t border-[#303630]" />

            {workspaces.length === 0 ? (
              <p className="px-3 py-3 text-xs text-[#8B938D]">
                No organization workspaces yet.
              </p>
            ) : (
              workspaces.map((workspace) => (
                <button
                  key={workspace.id}
                  type="button"
                  onClick={() => switchWorkspace(workspace.id)}
                  className="w-full px-3 py-3 text-left text-sm text-[#B7C2B9] hover:bg-[#303830]"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate">{workspace.name}</span>
                    {organizationId === workspace.id && (
                      <span className="text-[#A31C1B]">✓</span>
                    )}
                  </span>
                  <span className="mt-1 block text-[10px] text-[#777D78]">
                    {workspace.role}
                  </span>
                </button>
              ))
            )}

            <div className="my-1 border-t border-[#303630]" />

            <Link
              href="/create-workspace"
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-3 text-sm text-white hover:bg-[#303830]"
            >
              + Create another workspace
            </Link>
          </div>
        )}
      </div>

      <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#777D78]">
        Workspace
      </p>

      <nav className="space-y-1">
        {navigation.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href;

          return (
            <Link
              key={item.href}
              href={getNavigationHref(item.href)}
              className={`flex items-center gap-3 border-l-2 px-3 py-[10px] text-[13px] transition-colors ${
                isActive
                  ? "border-[#A31C1B] bg-[#252B27] text-white"
                  : "border-transparent text-[#A3AAA5] hover:bg-[#222522] hover:text-white"
              }`}
            >
              <span
                className={`h-[6px] w-[6px] rounded-full ${
                  isActive ? "bg-[#A31C1B]" : "bg-[#59615B]"
                }`}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 border-t border-[#303030] pt-5 md:mt-auto">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#303030] text-xs font-medium">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium">{userName}</p>
            <p className="mt-1 text-[10px] text-[#777D78]">
              Personal account
            </p>
          </div>
        </div>

        <Link
          href={organizationId
            ? `/settings?organization=${encodeURIComponent(organizationId)}`
            : "/settings"}
          className={`mt-5 block px-2 text-xs transition-colors ${
            pathname === "/settings"
              ? "text-white"
              : "text-[#777D78] hover:text-white"
          }`}
        >
          Settings & Permissions
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-4 w-full px-2 py-2 text-left text-xs text-[#A3AAA5] transition-colors hover:text-white disabled:opacity-50"
        >
          {loggingOut ? "Logging out..." : "Log out"}
        </button>

        {error && (
          <p role="alert" className="mt-2 px-2 text-xs text-red-400">
            {error}
          </p>
        )}
      </div>
    </aside>
  );
}
