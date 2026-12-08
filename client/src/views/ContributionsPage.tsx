"use client";

import { useEffect, useMemo, useState } from "react";
import {
  GitCommit,
  Calendar as CalendarIcon,
  ChevronDown,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

interface PublicContributionItem {
  id: number;
  contributorName: string;
  orgOrCourse: string;
  contributionType: string;
  itemType: string;
  quantityLabel: string;
  quantityKg: number | string | null;
  dropOffWindow: string;
  status: string;
  published: boolean;
  publishedAt: string | null;
  createdAt: string;
}

interface FormattedContributionLog {
  id: string;
  date: string;
  title: string;
  author: string;
  orgOrCourse: string;
  quantityLabel: string;
  kg: number | null;
  status: string;
  hash: string;
}

function formatDateLabel(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "Recent";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatHash(id: number): string {
  return id.toString(16).padStart(7, "0");
}

export default function ContributionsPage() {
  const [items, setItems] = useState<PublicContributionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>("All Time");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/contributions`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.error || "Failed to load public contributions.");
        }
        return data;
      })
      .then((data) => {
        if (!active) return;
        setItems(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMessage(
          err instanceof Error ? err.message : "Could not load contributions."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const logs = useMemo<FormattedContributionLog[]>(() => {
    return items.map((item) => {
      const numericKg =
        item.quantityKg === null || item.quantityKg === undefined
          ? null
          : Number(item.quantityKg);
      const validKg =
        numericKg !== null && Number.isFinite(numericKg) && numericKg > 0
          ? numericKg
          : null;
      const statusLabel =
        item.status === "restocked"
          ? "Restocked"
          : item.status === "verified"
            ? "Verified"
            : "Published";

      return {
        id: String(item.id),
        date: formatDateLabel(item.publishedAt ?? item.createdAt),
        title: `${item.itemType}: ${item.quantityLabel} from ${item.contributorName}`,
        author: item.contributorName,
        orgOrCourse: item.orgOrCourse,
        quantityLabel: item.quantityLabel,
        kg: validKg,
        status: statusLabel,
        hash: formatHash(item.id),
      };
    });
  }, [items]);

  const dateOptions = useMemo(() => {
    const uniqueDates = Array.from(new Set(logs.map((log) => log.date)));
    return ["All Time", ...uniqueDates];
  }, [logs]);

  const filteredLogs =
    selectedDateFilter === "All Time"
      ? logs
      : logs.filter((log) => log.date === selectedDateFilter);

  const groupedLogs = filteredLogs.reduce((acc, log) => {
    if (!acc[log.date]) {
      acc[log.date] = [];
    }
    acc[log.date].push(log);
    return acc;
  }, {} as Record<string, FormattedContributionLog[]>);

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-5xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-[var(--time-text)]">
            <GitCommit className="w-5 h-5 text-[#756BAA]" /> Restock Contributions Timeline
          </h2>
          <p className="text-xs text-stone-500 dark:text-slate-400 font-medium">
            Published history of verified pledges and station replenishment activities
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="rounded-xl px-3.5 h-9 text-xs font-semibold border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm gap-2 text-stone-800 dark:text-slate-200"
            >
              <CalendarIcon className="w-3.5 h-3.5 text-[#756BAA]" />
              <span>{selectedDateFilter}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
            </Button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl z-50 py-1.5">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-slate-400 border-b border-stone-200 dark:border-slate-800">
                  Filter by Date Window
                </div>
                {dateOptions.map((option) => (
                  <button
                    key={option}
                    onClick={() => {
                      setSelectedDateFilter(option);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs font-medium flex items-center justify-between transition-colors ${
                      selectedDateFilter === option
                        ? "bg-[#C0AAEA]/20 text-[#243024] dark:text-amber-300 font-bold"
                        : "hover:bg-stone-100 dark:hover:bg-slate-800 text-stone-700 dark:text-slate-300"
                    }`}
                  >
                    <span>{option}</span>
                    {selectedDateFilter === option && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#756BAA]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="space-y-6">
        {loading ? (
          <div className="ss-time-card p-8 text-center rounded-3xl border border-stone-300 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <p className="text-xs text-stone-500 dark:text-slate-400 font-medium">
              Loading published contributions...
            </p>
          </div>
        ) : Object.keys(groupedLogs).length === 0 ? (
          <div className="ss-time-card p-8 text-center rounded-3xl border border-stone-300 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <p className="text-xs text-stone-500 dark:text-slate-400 font-medium">
              No published contribution logs found for {selectedDateFilter}.
            </p>
          </div>
        ) : (
          Object.entries(groupedLogs).map(([dateGroup, groupItems]) => (
            <div key={dateGroup} className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 px-1 text-[var(--time-muted)]">
                <Calendar className="w-3.5 h-3.5 text-[#756BAA]" /> Restocks on {dateGroup}
              </h3>

              <Card className="ss-time-card rounded-3xl border border-stone-300/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
                <CardContent className="p-0 divide-y divide-stone-200 dark:divide-slate-800">
                  {groupItems.map((log) => (
                    <div
                      key={log.id}
                      className="p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 transition-colors hover:bg-stone-50 dark:hover:bg-slate-800/50"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-semibold tracking-tight text-stone-900 dark:text-slate-100">
                          {log.title}
                        </p>
                        <div className="flex items-center gap-2 text-xs font-medium text-stone-500 dark:text-slate-400">
                          <span className="text-stone-900 dark:text-slate-200 font-semibold">
                            {log.author}
                          </span>
                          <span>•</span>
                          <span>{log.orgOrCourse}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end md:self-center">
                        <Badge className="px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shadow-none">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> {log.status}
                        </Badge>

                        <span className="text-xs font-bold px-2.5 py-1 rounded-xl border border-[#756BAA]/30 bg-[#C0AAEA]/15 text-[#756BAA] dark:text-[#C0AAEA]">
                          {log.kg !== null ? `+${log.kg} kg` : log.quantityLabel}
                        </span>

                        <code className="text-[11px] font-mono px-2 py-1 rounded-lg border border-stone-300 dark:border-slate-700 bg-stone-100 dark:bg-slate-800 text-stone-800 dark:text-slate-300">
                          {log.hash}
                        </code>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          ))
        )}
      </div>
    </div>
  );
}