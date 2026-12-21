
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

export default function TestDatabasePage() {
  const [status, setStatus] = useState("Checking connection...");

  useEffect(() => {
    async function checkConnection() {
      try {
        const supabase = createClient();

        const { error } = await supabase.auth.getSession();

        if (error) {
          setStatus("Connection failed: " + error.message);
        } else {
          setStatus("Supabase connected successfully!");
        }
      } catch {
        setStatus("Unable to connect to Supabase.");
      }
    }

    checkConnection();
  }, []);

  return (
    <main className="min-h-screen bg-[#06110C] p-10 text-white">
      <h1 className="mb-4 text-2xl font-semibold">
        FYNEST Database Test
      </h1>

      <p className="text-sm text-[#A3A3A3]">{status}</p>
    </main>
  );
}
