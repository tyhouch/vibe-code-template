"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";

type HealthStatus = {
  status: string;
};

export default function Home() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get<HealthStatus>("/api/health")
      .then((data) => {
        setHealth(data);
        setError(null);
      })
      .catch((err) => {
        setError(err.message);
        setHealth(null);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
          Welcome to Vibe Code Kit
        </h2>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Your full-stack starter template is ready. Use Claude Code to add
          features.
        </p>
      </div>

      <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        <h3 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Backend Connection
        </h3>
        <div className="mt-2 flex items-center gap-2">
          {loading ? (
            <>
              <div className="h-3 w-3 animate-pulse rounded-full bg-zinc-300" />
              <span className="text-zinc-600 dark:text-zinc-400">
                Checking...
              </span>
            </>
          ) : health?.status === "ok" ? (
            <>
              <div className="h-3 w-3 rounded-full bg-green-500" />
              <span className="text-green-600 dark:text-green-400">
                Connected
              </span>
            </>
          ) : (
            <>
              <div className="h-3 w-3 rounded-full bg-red-500" />
              <span className="text-red-600 dark:text-red-400">
                {error || "Disconnected"}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
