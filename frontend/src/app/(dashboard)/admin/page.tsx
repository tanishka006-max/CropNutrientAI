"use client";

import { Shield, Users, Activity, Cpu, AlertTriangle, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { BarChart } from "@/components/charts/bar-chart";
import { LineChart } from "@/components/charts/line-chart";
import { Badge } from "@/components/ui/badge";

const stats = [
  { title: "Total Users", value: "4,821", change: 18.2, icon: Users, iconColor: "text-indigo-600", iconBg: "bg-indigo-50" },
  { title: "API Requests Today", value: "98,321", change: 5.4, icon: Activity, iconColor: "text-teal-600", iconBg: "bg-teal-50" },
  { title: "Avg Latency", value: "1.24s", description: "Inference pipeline", icon: Cpu, iconColor: "text-primary-600", iconBg: "bg-primary-50" },
  { title: "Error Rate", value: "0.31%", description: "Last 24 hours", icon: AlertTriangle, iconColor: "text-amber-600", iconBg: "bg-amber-50" },
];

const latencyData = [
  { time: "00:00", latency: 1.1 }, { time: "04:00", latency: 0.9 }, { time: "08:00", latency: 1.4 },
  { time: "12:00", latency: 1.8 }, { time: "16:00", latency: 1.5 }, { time: "20:00", latency: 1.2 }, { time: "Now", latency: 1.24 },
];

const cropAccuracy = [
  { name: "Rice", value: 94, color: "#2D7A4F" },
  { name: "Wheat", value: 91, color: "#3A9E8F" },
  { name: "Maize", value: 89, color: "#6366F1" },
];

const systemHealth = [
  { service: "API Server", status: "healthy", uptime: "99.98%" },
  { service: "ML Model (SageMaker)", status: "healthy", uptime: "99.95%" },
  { service: "PostgreSQL DB", status: "healthy", uptime: "100%" },
  { service: "AWS S3 Storage", status: "healthy", uptime: "100%" },
  { service: "Redis Cache", status: "degraded", uptime: "97.2%" },
];

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50">
          <Shield className="h-4 w-4 text-indigo-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Admin Overview</h1>
          <p className="text-sm text-gray-500 mt-0.5">Platform health, user activity, and model monitoring</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s, i) => <StatCard key={s.title} {...s} index={i} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Inference Latency (24h)</CardTitle>
            <p className="text-xs text-gray-500">Average response time in seconds</p>
          </CardHeader>
          <CardContent>
            <LineChart
              data={latencyData}
              lines={[{ key: "latency", color: "#6366F1", label: "Latency (s)" }]}
              xKey="time"
              height={200}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Per-Crop Accuracy</CardTitle>
            <p className="text-xs text-gray-500">Model accuracy breakdown by crop type</p>
          </CardHeader>
          <CardContent>
            <BarChart data={cropAccuracy} height={200} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Health</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {systemHealth.map(({ service, status, uptime }) => (
              <div key={service} className="flex items-center justify-between rounded-lg px-4 py-3 bg-gray-50">
                <div className="flex items-center gap-3">
                  {status === "healthy"
                    ? <CheckCircle className="h-4 w-4 text-green-500" />
                    : <AlertTriangle className="h-4 w-4 text-amber-500" />}
                  <span className="text-sm font-medium text-gray-800">{service}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500">Uptime: {uptime}</span>
                  <Badge variant={status === "healthy" ? "success" : "warning"} className="capitalize">{status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
