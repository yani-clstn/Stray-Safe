"use client";

import { useState } from "react";
import { GitCommit, Calendar as CalendarIcon, ChevronDown, CheckCircle2, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const MOCK_CONTRIBUTION_LOGS = [
  {
    id: "log-1",
    date: "Sep 2, 2026",
    title: "restock: added 3.5 kg Whiskas Dry Kibble from Maria Santos",
    author: "Maria Santos",
    timeAgo: "15 minutes ago",
    kg: 3.5,
    status: "Verified",
    hash: "e7bc5ae",
  },
  {
    id: "log-2",
    date: "Sep 2, 2026",
    title: "restock: added 2 cans wet food and 1kg dry kibble (Anonymous donor)",
    author: "Anonymous",
    timeAgo: "2 hours ago",
    kg: 2.0,
    status: "Verified",
    hash: "53ec37d",
  },
  {
    id: "log-3",
    date: "Sep 1, 2026",
    title: "restock: bulk donation 7.0 kg Aozi Cat Food via Student Council",
    author: "CvSU Student Council",
    timeAgo: "1 day ago",
    kg: 7.0,
    status: "Verified",
    hash: "4a60cb6",
  },
  {
    id: "log-4",
    date: "Aug 30, 2026",
    title: "restock: added 4.0 kg Pedigree / generic mix by Juan Dela Cruz",
    author: "Juan Dela Cruz",
    timeAgo: "3 days ago",
    kg: 4.0,
    status: "Verified",
    hash: "9b12fe2",
  },
];

export default function ContributionsPage() {
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>("All Time");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const dateOptions = ["All Time", "Sep 2, 2026", "Sep 1, 2026", "Aug 30, 2026"];

  const filteredLogs = selectedDateFilter === "All Time"
    ? MOCK_CONTRIBUTION_LOGS
    : MOCK_CONTRIBUTION_LOGS.filter((log) => log.date === selectedDateFilter);

  const groupedLogs = filteredLogs.reduce((acc, log) => {
    if (!acc[log.date]) {
      acc[log.date] = [];
    }
    acc[log.date].push(log);
    return acc;
  }, {} as Record<string, typeof MOCK_CONTRIBUTION_LOGS>);

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-5xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-stone-900 dark:text-slate-100">
            <GitCommit className="w-5 h-5 text-[#756BAA]" /> Restock Contributions Timeline
          </h2>
          <p className="text-xs text-stone-500 dark:text-slate-400 font-medium">
            Auditable history of verified food logs and station replenishment activities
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
                    {selectedDateFilter === option && <CheckCircle2 className="w-3.5 h-3.5 text-[#756BAA]" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {Object.keys(groupedLogs).length === 0 ? (
          <div className="p-8 text-center rounded-3xl border border-stone-300 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <p className="text-xs text-stone-500 dark:text-slate-400 font-medium">
              No contribution logs found for {selectedDateFilter}.
            </p>
          </div>
        ) : (
          Object.entries(groupedLogs).map(([dateGroup, logs]) => (
            <div key={dateGroup} className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 px-1 text-stone-700 dark:text-slate-300">
                <Calendar className="w-3.5 h-3.5 text-[#756BAA]" /> Restocks on {dateGroup}
              </h3>

              <Card className="rounded-3xl border border-stone-300/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
                <CardContent className="p-0 divide-y divide-stone-200 dark:divide-slate-800">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className="p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 transition-colors hover:bg-stone-50 dark:hover:bg-slate-800/50"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-semibold tracking-tight text-stone-900 dark:text-slate-100">
                          {log.title}
                        </p>
                        <div className="flex items-center gap-2 text-xs font-medium text-stone-500 dark:text-slate-400">
                          <span className="text-stone-900 dark:text-slate-200 font-semibold">{log.author}</span>
                          <span>•</span>
                          <span>contributed {log.timeAgo}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end md:self-center">
                        <Badge className="px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shadow-none">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> {log.status}
                        </Badge>

                        <span className="text-xs font-bold px-2.5 py-1 rounded-xl border border-[#756BAA]/30 bg-[#C0AAEA]/15 text-[#756BAA] dark:text-[#C0AAEA]">
                          +{log.kg} kg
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
