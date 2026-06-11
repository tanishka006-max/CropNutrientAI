"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { User, Bell, Globe, Shield, Camera, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useAuthStore } from "@/store/auth-store";
import { useThemeStore } from "@/store/theme-store";
import { LANGUAGES } from "@/lib/constants";
import toast from "react-hot-toast";

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const { language, setLanguage } = useThemeStore();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [location, setLocation] = useState(user?.location ?? "");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateUser({ name, phone, location });
    setSaved(true);
    toast.success("✅ Profile updated successfully!");
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl space-y-6 pb-8">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage your account, preferences, and security</p>
      </motion.div>

      <Tabs defaultValue="profile">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="profile"       className="gap-1.5 text-xs"><User className="h-3.5 w-3.5" />Profile</TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1.5 text-xs"><Bell className="h-3.5 w-3.5" />Alerts</TabsTrigger>
          <TabsTrigger value="language"      className="gap-1.5 text-xs"><Globe className="h-3.5 w-3.5" />Language</TabsTrigger>
          <TabsTrigger value="security"      className="gap-1.5 text-xs"><Shield className="h-3.5 w-3.5" />Security</TabsTrigger>
        </TabsList>

        {/* Profile */}
        <TabsContent value="profile">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardHeader><CardTitle>Profile Information</CardTitle></CardHeader>
              <CardContent className="space-y-5">
                {/* Avatar */}
                <div className="flex items-center gap-5 pb-5 border-b border-gray-100">
                  <div className="relative">
                    <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary-400 to-teal-400 flex items-center justify-center shadow-lg">
                      <span className="text-3xl font-bold text-white">{user?.name?.charAt(0) ?? "?"}</span>
                    </div>
                    <button className="absolute -bottom-2 -right-2 h-7 w-7 rounded-full bg-white border-2 border-gray-100 flex items-center justify-center shadow-sm hover:bg-gray-50">
                      <Camera className="h-3.5 w-3.5 text-gray-600" />
                    </button>
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-base">{user?.name}</p>
                    <p className="text-sm text-gray-500 capitalize">{user?.role?.replace("_", " ")}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{user?.email}</p>
                  </div>
                </div>

                <Input label="Full Name" value={name} onChange={e => setName(e.target.value)} />
                <Input label="Email Address" type="email" value={user?.email ?? ""} disabled hint="Email cannot be changed" />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Phone Number" value={phone} onChange={e => setPhone(e.target.value)} hint="10-digit Indian mobile" />
                  <Input label="Location" value={location} onChange={e => setLocation(e.target.value)} placeholder="City / State" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">Role</label>
                  <div className="h-10 rounded-lg border border-gray-200 bg-gray-50 px-3 flex items-center">
                    <span className="text-sm text-gray-500 capitalize">{user?.role?.replace("_", " ")} (contact admin to change)</span>
                  </div>
                </div>
                <Button onClick={handleSave} className="w-full gap-2" isLoading={false}>
                  {saved ? <><Check className="h-4 w-4" />Saved!</> : "Save Changes"}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardHeader><CardTitle>Notification Preferences</CardTitle></CardHeader>
              <CardContent className="space-y-1">
                {[
                  { label: "Analysis Complete",    desc: "Notify when AI analysis finishes",          default: true  },
                  { label: "Expert Review Needed", desc: "Alert when expert review is pending",        default: true  },
                  { label: "Model Updates",        desc: "Notify when model is retrained/updated",     default: false },
                  { label: "Weekly Digest",        desc: "Weekly summary email of your diagnoses",     default: true  },
                  { label: "Regional Alerts",      desc: "Alerts for deficiency trends in your area",  default: true  },
                  { label: "App Updates",          desc: "New features and platform announcements",    default: false },
                ].map(({ label, desc, default: def }) => {
                  const [on, setOn] = useState(def);
                  return (
                    <div key={label} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-gray-800">{label}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                      </div>
                      <button
                        onClick={() => { setOn(!on); toast.success(`${label} ${!on ? "enabled" : "disabled"}`); }}
                        className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${on ? "bg-primary-600" : "bg-gray-200"}`}
                      >
                        <div className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${on ? "translate-x-5" : "translate-x-0.5"}`} />
                      </button>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Language */}
        <TabsContent value="language">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardHeader>
                <CardTitle>Language & Region</CardTitle>
                <p className="text-xs text-gray-500">Select your preferred language for the interface</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-2">
                  {LANGUAGES.map(lang => (
                    <motion.button
                      key={lang.code}
                      whileHover={{ x: 3 }}
                      onClick={() => { setLanguage(lang.code as typeof language); toast.success(`Language set to ${lang.label}`); }}
                      className={`flex items-center gap-4 rounded-xl border-2 px-4 py-3.5 text-left transition-all ${
                        language === lang.code
                          ? "border-primary-500 bg-primary-50"
                          : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                    >
                      <span className="text-2xl">
                        {lang.code === "en" ? "🇬🇧" : lang.code === "hi" ? "🇮🇳" : lang.code === "mr" ? "🟠" : lang.code === "ta" ? "🔴" : "🟡"}
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-gray-900">{lang.nativeLabel}</p>
                        <p className="text-xs text-gray-500">{lang.label}</p>
                      </div>
                      {language === lang.code && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                          <Check className="h-5 w-5 text-primary-600" />
                        </motion.div>
                      )}
                    </motion.button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardHeader><CardTitle>Security Settings</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <Input label="Current Password" type="password" placeholder="••••••••" />
                <Input label="New Password" type="password" placeholder="Min. 8 characters" />
                <Input label="Confirm New Password" type="password" placeholder="Repeat new password" />
                <Button className="w-full" onClick={() => toast.success("Password updated successfully!")}>
                  Update Password
                </Button>
                <div className="pt-3 border-t border-gray-100 space-y-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Session Management</p>
                  <div className="rounded-xl bg-gray-50 px-4 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-800">Current Session</p>
                      <p className="text-xs text-gray-500">Windows · Chrome · {new Date().toLocaleDateString("en-IN")}</p>
                    </div>
                    <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Active</span>
                  </div>
                  <Button variant="destructive" className="w-full" size="sm"
                    onClick={() => toast.error("Account deletion requires email confirmation")}>
                    Delete Account
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
