"use client";

import { useState } from "react";
import { Cpu, RefreshCw, AlertTriangle, CheckCircle, Database, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LineChart } from "@/components/charts/line-chart";
import { RadarChart } from "@/components/charts/radar-chart";

const accuracyHistory = [
  { version: "v1.0", accuracy: 84.2 }, { version: "v1.1", accuracy: 86.5 },
  { version: "v1.2", accuracy: 87.1 }, { version: "v2.0", accuracy: 90.3 },
  { version: "v2.1", accuracy: 92.4 },
];

const radarData = [
  { subject: "Rice", value: 94 }, { subject: "Wheat", value: 91 },
  { subject: "Maize", value: 89 }, { subject: "N-Def", value: 96 },
  { subject: "Fe-Def", value: 88 }, { subject: "Zn-Def", value: 92 },
  { subject: "K-Def", value: 90 }, { subject: "P-Def", value: 87 },
];

const retrainingQueue = [
  { id: "RT-001", reason: "Flagged by agronomist", samples: 47, priority: "high", addedAt: "2024-12-10" },
  { id: "RT-002", reason: "Low-confidence predictions", samples: 112, priority: "medium", addedAt: "2024-12-08" },
  { id: "RT-003", reason: "New Zn deficiency images", samples: 230, priority: "low", addedAt: "2024-12-05" },
];

const datasetStats = [
  { label: "Total Images", value: "48,320", Icon: Database },
  { label: "Labelled", value: "44,210 (91.5%)", Icon: CheckCircle },
  { label: "In Queue", value: "389", Icon: Clock },
  { label: "Last Retrain", value: "3 days ago", Icon: RefreshCw },
];

export default function AdminModelsPage() {
  const [isRetraining, setIsRetraining] = useState(false);

  const triggerRetrain = () => {
    setIsRetraining(true);
    setTimeout(() => setIsRetraining(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50">
            <Cpu className="h-4 w-4 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Model Monitoring</h1>
            <p className="text-sm text-gray-500 mt-0.5">ResNet50 performance and retraining pipeline</p>
          </div>
        </div>
        <Button onClick={triggerRetrain} isLoading={isRetraining} variant="outline" size="sm" className="gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" />
          Trigger Retraining
        </Button>
      </div>

      {/* Model Info Banner */}
      <div className="rounded-xl border border-indigo-100 bg-indigo-50 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-indigo-900">ResNet50-v2.1.0</p>
          <p className="text-xs text-indigo-600 mt-0.5">Deployed 3 days ago · TensorFlow/Keras · AWS SageMaker</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="success">Active</Badge>
          <span className="text-xs text-indigo-700 font-semibold">92.4% Overall Accuracy</span>
        </div>
      </div>

      {/* Dataset Stats — inline icons, no prop passing */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {datasetStats.map(({ label, value, Icon }) => (
          <Card key={label}>
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100">
                  <Icon className="h-4 w-4 text-gray-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="text-sm font-bold text-gray-900">{value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Accuracy Across Versions</CardTitle>
            <p className="text-xs text-gray-500">Model improvement over training iterations</p>
          </CardHeader>
          <CardContent>
            <LineChart data={accuracyHistory} lines={[{ key: "accuracy", color: "#2D7A4F", label: "Accuracy (%)" }]} xKey="version" height={200} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Per-Class Accuracy</CardTitle>
            <p className="text-xs text-gray-500">Radar view of model performance by class</p>
          </CardHeader>
          <CardContent>
            <RadarChart data={radarData} height={220} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Retraining Queue</CardTitle>
            <Badge variant="warning">{retrainingQueue.length} items</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {retrainingQueue.map(item => (
              <div key={item.id} className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
                <div className="flex items-center gap-3">
                  <AlertTriangle className={`h-4 w-4 ${item.priority === "high" ? "text-red-400" : item.priority === "medium" ? "text-amber-400" : "text-gray-400"}`} />
                  <div>
                    <p className="text-sm font-medium text-gray-800">{item.reason}</p>
                    <p className="text-xs text-gray-500">{item.samples} samples · Added {item.addedAt}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={item.priority === "high" ? "destructive" : item.priority === "medium" ? "warning" : "secondary"} className="capitalize">
                    {item.priority}
                  </Badge>
                  <Button variant="ghost" size="sm" className="text-xs text-red-500 hover:text-red-700">Remove</Button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100">
            <Button className="w-full" size="sm" isLoading={isRetraining} onClick={triggerRetrain}>
              <RefreshCw className="h-4 w-4" />
              Start Retraining with Queued Data
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
