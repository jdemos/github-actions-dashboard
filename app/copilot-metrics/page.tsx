"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface CopilotMetricsEntry {
  date: string;
  copilot_dotcom_pull_requests?: {
    total_engaged_users: number;
    repositories: {
      name: string;
      total_engaged_users: number;
      models: {
        name: string;
        is_custom_model: boolean;
        custom_model_training_date: string | null;
        total_pr_summaries_created: number;
        total_engaged_users: number;
      }[];
    }[];
  };
}

interface ChartDataPoint {
  date: string;
  pullRequests: number;
}

function transformMetrics(entries: CopilotMetricsEntry[]): ChartDataPoint[] {
  return entries.map((entry) => {
    let totalPRs = 0;
    if (entry.copilot_dotcom_pull_requests?.repositories) {
      for (const repo of entry.copilot_dotcom_pull_requests.repositories) {
        for (const model of repo.models) {
          totalPRs += model.total_pr_summaries_created;
        }
      }
    }
    return { date: entry.date, pullRequests: totalPRs };
  });
}

export default function CopilotMetricsPage() {
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMetrics() {
      try {
        const res = await fetch("/api/copilot-metrics");
        if (!res.ok) {
          const body = await res.json();
          setError(body.error ?? `Request failed with status ${res.status}`);
          return;
        }
        const data: CopilotMetricsEntry[] = await res.json();
        setChartData(transformMetrics(data));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchMetrics();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 p-8 font-sans dark:bg-black">
      <h1 className="mb-6 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        Copilot Enterprise Usage &mdash; Pull Requests per Day
      </h1>

      {loading && (
        <p className="text-zinc-600 dark:text-zinc-400">Loading metrics…</p>
      )}

      {error && (
        <p className="text-red-600 dark:text-red-400">Error: {error}</p>
      )}

      {!loading && !error && chartData.length === 0 && (
        <p className="text-zinc-600 dark:text-zinc-400">
          No pull request data available.
        </p>
      )}

      {!loading && !error && chartData.length > 0 && (
        <ResponsiveContainer width="100%" height={480}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis
              allowDecimals={false}
              label={{
                value: "Pull Requests",
                angle: -90,
                position: "insideLeft",
              }}
            />
            <Tooltip />
            <Bar dataKey="pullRequests" fill="#6366f1" name="Pull Requests" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
