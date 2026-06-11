"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart } from "@/components/charts/line-chart";
import { BarChart } from "@/components/charts/bar-chart";
import { PieChart } from "@/components/charts/pie-chart";

const monthlyData = [
  { month: "Jan", diagnoses: 420, users: 180, reviewed: 310 },
  { month: "Feb", diagnoses: 580, users: 230, reviewed: 440 },
  { month: "Mar", diagnoses: 750, users: 290, reviewed: 580 },
  { month: "Apr", diagnoses: 920, users: 340, reviewed: 710 },
  { month: "May", diagnoses: 1100, users: 410, reviewed: 870 },
  { month: "Jun", diagnoses: 980, users: 390, reviewed: 780 },
];

const deficiencyData = [
  { name: "Nitrogen", value: 31, color: "#3B82F6" },
  { name: "Zinc", value: 22, color: "#06B6D4" },
  { name: "Potassium", value: 18, color: "#F59E0B" },
  { name: "Iron", value: 15, color: "#EF4444" },
  { name: "Phosphorus", value: 9, color: "#A855F7" },
  { name: "Healthy", value: 5, color: "#22C55E" },
];

const regionData = [
  { name: "Punjab", value: 2840, color: "#2D7A4F" },
  { name: "Haryana", value: 1920, color: "#3A9E8F" },
  { name: "UP", value: 1650, color: "#6366F1" },
  { name: "Maharashtra", value: 1340, color: "#F59E0B" },
  { name: "Bihar", value: 980, color: "#EF4444" },
  { name: "Others", value: 4117, color: "#9CA3AF" },
];

const misclassData = [
  { name: "N→K", value: 8 },
  { name: "Fe→Zn", value: 6 },
  { name: "K→N", value: 5 },
  { name: "Zn→Fe", value: 4 },
  { name: "P→N", value: 3 },
];

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Platform Analytics</h1>
        <p className="text-sm text-gray-500 mt-0.5">Usage trends, regional data, and model diagnostics</p>
      </div>

      {/* Monthly Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Activity Trends</CardTitle>
          <p className="text-xs text-gray-500">Diagnoses, new users, and reviewed cases</p>
        </CardHeader>
        <CardContent>
          <LineChart
            data={monthlyData}
            lines={[
              { key: "diagnoses", color: "#2D7A4F", label: "Diagnoses" },
              { key: "reviewed", color: "#3A9E8F", label: "Reviewed" },
              { key: "users", color: "#6366F1", label: "New Users" },
            ]}
            xKey="month"
            height={260}
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Deficiency Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Deficiency Distribution</CardTitle>
            <p className="text-xs text-gray-500">All diagnoses to date</p>
          </CardHeader>
          <CardContent>
            <PieChart data={deficiencyData} height={200} />
            <div className="mt-4 space-y-1.5">
              {deficiencyData.map(d => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="text-gray-600">{d.name}</span>
                  </div>
                  <span className="font-semibold text-gray-800">{d.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Regional Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Top Regions</CardTitle>
            <p className="text-xs text-gray-500">By total diagnoses</p>
          </CardHeader>
          <CardContent>
            <BarChart data={regionData} height={220} />
          </CardContent>
        </Card>

        {/* Misclassification */}
        <Card>
          <CardHeader>
            <CardTitle>Misclassification</CardTitle>
            <p className="text-xs text-gray-500">Most common prediction errors</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 mt-2">
              {misclassData.map(({ name, value }, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-gray-700">{name}</span>
                    <span className="text-gray-500">{value} cases</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-red-400"
                      style={{ width: `${(value / 8) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-4">Based on agronomist-corrected cases</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
