"use client";

import { useState } from "react";
import { Search, UserPlus, MoreHorizontal, ShieldCheck, Mail } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { formatDateShort } from "@/lib/utils";

const MOCK_USERS = [
  { id: "u1", name: "Rajesh Kumar", email: "rajesh@example.com", role: "farmer", location: "Punjab", createdAt: new Date(Date.now() - 86400000 * 10).toISOString(), analyses: 24, status: "active" },
  { id: "u2", name: "Dr. Priya Sharma", email: "priya@agri.gov.in", role: "agronomist", location: "Delhi", createdAt: new Date(Date.now() - 86400000 * 30).toISOString(), analyses: 312, status: "active" },
  { id: "u3", name: "Amit Patel", email: "amit@ext.maharashtra.in", role: "extension_officer", location: "Maharashtra", createdAt: new Date(Date.now() - 86400000 * 60).toISOString(), analyses: 88, status: "active" },
  { id: "u4", name: "Sunita Devi", email: "sunita@icar.res.in", role: "researcher", location: "Bihar", createdAt: new Date(Date.now() - 86400000 * 5).toISOString(), analyses: 56, status: "inactive" },
  { id: "u5", name: "Mohan Singh", email: "mohan@example.com", role: "farmer", location: "Haryana", createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), analyses: 7, status: "active" },
];

const roleBadge: Record<string, "default" | "teal" | "info" | "purple"> = {
  farmer: "default",
  agronomist: "teal",
  extension_officer: "info",
  researcher: "purple",
  admin: "purple",
};

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const filtered = MOCK_USERS.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">User Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">{MOCK_USERS.length} registered users</p>
        </div>
        <Button size="sm" className="gap-1.5">
          <UserPlus className="h-4 w-4" />
          Invite User
        </Button>
      </div>

      <Card>
        <CardContent className="pt-4 pb-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search users…"
              className="w-full h-9 rounded-lg border border-gray-200 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-600"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="px-0 pb-2 pt-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Analyses</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(user => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center shrink-0">
                        <span className="text-xs font-bold text-primary-700">{user.name.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={roleBadge[user.role] ?? "secondary"} className="capitalize text-xs">
                      {user.role.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-600">{user.location}</TableCell>
                  <TableCell className="font-medium text-gray-800">{user.analyses}</TableCell>
                  <TableCell className="text-gray-500 text-xs">{formatDateShort(user.createdAt)}</TableCell>
                  <TableCell>
                    <Badge variant={user.status === "active" ? "success" : "secondary"} className="capitalize">
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon-sm" className="text-gray-400 hover:text-gray-700">
                        <Mail className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" className="text-gray-400 hover:text-gray-700">
                        <ShieldCheck className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" className="text-gray-400 hover:text-gray-700">
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
