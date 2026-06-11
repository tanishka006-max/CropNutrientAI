"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Search, Download, ArrowRight, Filter, RefreshCw, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { getDeficiencyLabel, formatDateShort, formatConfidence } from "@/lib/utils";
import { SEVERITY_LABELS } from "@/lib/constants";
import { exportToCSV } from "@/lib/export";
import { predictionService } from "@/services/prediction.service";
import type { AnalysisResult } from "@/types/analysis.types";
import toast from "react-hot-toast";

const statusConfig: Record<string, { variant: "success"|"warning"|"info"|"secondary"; icon: React.ElementType; label: string }> = {
  reviewed:  { variant: "success",   icon: CheckCircle,  label: "Reviewed"  },
  pending:   { variant: "warning",   icon: Clock,        label: "Pending"   },
  corrected: { variant: "info",      icon: AlertCircle,  label: "Corrected" },
  completed: { variant: "success",   icon: CheckCircle,  label: "Completed" },
  failed:    { variant: "secondary", icon: AlertCircle,  label: "Failed"    },
};

const cropEmoji: Record<string, string> = { rice: "🌾", wheat: "🌿", maize: "🌽", other: "🌱" };

export default function HistoryPage() {
  const [search, setSearch] = useState("");
  const [cropFilter, setCropFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isExporting, setIsExporting] = useState(false);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const res = await predictionService.getAnalysisHistory({ page: 1, limit: 50 });
      setHistory(res.data || []);
    } catch {
      setHistory([]);
      toast.error("Failed to load history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadHistory(); }, []);

  const filtered = history.filter(item => {
    const q = search.toLowerCase();
    const matchSearch = !q || item.id?.toLowerCase().includes(q) ||
      item.location?.toLowerCase().includes(q) ||
      item.primaryPrediction?.toLowerCase().includes(q);
    return matchSearch &&
      (cropFilter === "all" || item.cropType === cropFilter) &&
      (statusFilter === "all" || item.status === statusFilter);
  });

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const dataToExport = selectedRows.size > 0
        ? filtered.filter(item => selectedRows.has(item.id))
        : filtered;
      exportToCSV(dataToExport, "cropnutrient-diagnoses");
      toast.success(`✅ Exported ${dataToExport.length} records to CSV`);
    } catch {
      toast.error("Export failed.");
    } finally {
      setIsExporting(false);
    }
  };

  const toggleRow = (id: string) => {
    setSelectedRows(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedRows.size === filtered.length) setSelectedRows(new Set());
    else setSelectedRows(new Set(filtered.map(i => i.id)));
  };

  const summaryStats = [
    { label: "Total",     value: history.length,                                        color: "text-gray-800" },
    { label: "Reviewed",  value: history.filter(i => i.status === "reviewed" || i.status === "completed").length,  color: "text-green-600" },
    { label: "Pending",   value: history.filter(i => i.status === "pending").length,    color: "text-amber-600" },
    { label: "Corrected", value: history.filter(i => i.status === "corrected").length,  color: "text-blue-600" },
  ];

  return (
    <div className="space-y-6 pb-8">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analysis History</h1>
          <p className="text-sm text-gray-500 mt-0.5">All past crop diagnoses with full traceability</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleExportCSV} isLoading={isExporting}>
            <Download className="h-3.5 w-3.5" />
            Export {selectedRows.size > 0 ? `(${selectedRows.size})` : "All"} CSV
          </Button>
          <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => { void loadHistory(); toast.success("Refreshed"); }}>
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="flex gap-3 flex-wrap">
        {summaryStats.map(({ label, value, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.06 }}
            className="flex items-center gap-2 rounded-full bg-white border border-gray-200 px-4 py-2 shadow-sm">
            <span className={`text-lg font-bold ${color}`}>{value}</span>
            <span className="text-xs text-gray-500">{label}</span>
          </motion.div>
        ))}
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search case ID, location, deficiency…"
                  className="w-full h-9 rounded-lg border border-gray-200 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-600 bg-white" />
              </div>
              <div className="flex items-center gap-1.5 text-gray-400"><Filter className="h-4 w-4" /></div>
              <select value={cropFilter} onChange={e => setCropFilter(e.target.value)}
                className="h-9 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-600 bg-white">
                <option value="all">All Crops</option>
                <option value="rice">🌾 Rice</option>
                <option value="wheat">🌿 Wheat</option>
                <option value="maize">🌽 Maize</option>
              </select>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                className="h-9 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-600 bg-white">
                <option value="all">All Status</option>
                <option value="completed">✅ Completed</option>
                <option value="pending">⏳ Pending</option>
                <option value="corrected">✏️ Corrected</option>
              </select>
              <span className="text-xs text-gray-400 font-medium">{filtered.length} results</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <Card>
          <CardContent className="pt-0 pb-0 px-0">
            {loading ? (
              <div className="py-16 text-center">
                <div className="h-8 w-8 mx-auto border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-gray-500 mt-3">Loading history...</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">
                      <input type="checkbox"
                        checked={selectedRows.size === filtered.length && filtered.length > 0}
                        onChange={toggleAll}
                        className="rounded border-gray-300 text-primary-600" />
                    </TableHead>
                    <TableHead>Case ID</TableHead>
                    <TableHead>Crop</TableHead>
                    <TableHead>Diagnosis</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                    {filtered.map((item, i) => {
                      const sc = statusConfig[item.status] ?? statusConfig.pending;
                      const StatusIcon = sc.icon;
                      const isSelected = selectedRows.has(item.id);
                      return (
                        <motion.tr key={item.id}
                          initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 8 }} transition={{ delay: i * 0.04 }}
                          className={`border-b border-gray-50 transition-colors cursor-pointer ${isSelected ? "bg-primary-50/60" : "hover:bg-gray-50/80"}`}
                          onClick={() => toggleRow(item.id)}>
                          <TableCell onClick={e => e.stopPropagation()}>
                            <input type="checkbox" checked={isSelected}
                              onChange={() => toggleRow(item.id)}
                              className="rounded border-gray-300 text-primary-600" />
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-xs font-semibold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-md">
                              {item.id.slice(0, 8)}...
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="text-base">{cropEmoji[item.cropType] ?? "🌱"}</span>
                              <span className="capitalize text-sm font-medium text-gray-800">{item.cropType}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm text-gray-800">{getDeficiencyLabel(item.primaryPrediction)}</span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-16 rounded-full bg-gray-100 overflow-hidden">
                                <div className={`h-full rounded-full ${item.confidence >= 0.85 ? "bg-green-500" : item.confidence >= 0.7 ? "bg-teal-500" : "bg-amber-500"}`}
                                  style={{ width: `${(item.confidence ?? 0) * 100}%` }} />
                              </div>
                              <span className={`text-sm font-semibold ${item.confidence >= 0.7 ? "text-green-600" : "text-amber-600"}`}>
                                {formatConfidence(item.confidence)}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                              style={{ backgroundColor: SEVERITY_LABELS[item.severity]?.bg, color: SEVERITY_LABELS[item.severity]?.color }}>
                              {SEVERITY_LABELS[item.severity]?.label ?? item.severity}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5 text-gray-600">
                              <span className="text-xs">📍</span>
                              <span className="text-sm">{item.location ?? "—"}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-gray-500 text-xs">{formatDateShort(item.createdAt)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <StatusIcon className="h-3.5 w-3.5" />
                              <Badge variant={sc.variant} className="capitalize text-xs">{sc.label}</Badge>
                            </div>
                          </TableCell>
                          <TableCell onClick={e => e.stopPropagation()}>
                            <Link href={`/analysis/${item.id}`}
                              className="flex items-center justify-center h-7 w-7 rounded-lg hover:bg-primary-50 text-gray-400 hover:text-primary-600 transition-colors">
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </TableCell>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </TableBody>
              </Table>
            )}
            {!loading && filtered.length === 0 && (
              <div className="py-16 text-center">
                <p className="text-4xl mb-3">🌱</p>
                <p className="text-sm font-medium text-gray-600">No diagnoses yet</p>
                <p className="text-xs text-gray-400 mt-1">Upload your first crop image to get started</p>
                <Link href="/upload" className="mt-4 inline-block">
                  <Button size="sm">Upload & Diagnose</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}