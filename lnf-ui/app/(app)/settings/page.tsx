"use client";
import { useState } from "react";
import { Moon, Sun, Globe, Bell } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  const [dark, setDark] = useState(false);
  const [lang, setLang] = useState<"en" | "sw">("en");
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifActivity, setNotifActivity] = useState(true);

  const toggleDark = () => {
    document.documentElement.classList.toggle("dark");
    setDark((d) => !d);
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Card>
        <CardHeader><CardTitle>Appearance</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {dark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            <div>
              <p className="font-medium text-sm">Dark Mode</p>
              <p className="text-xs text-[#71717a]">Switch between light and dark theme</p>
            </div>
          </div>
          <button
            onClick={toggleDark}
            role="switch"
            aria-checked={dark}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a] ${dark ? "bg-[#16a34a]" : "bg-[#e4e4e7] dark:bg-[#27272a]"}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${dark ? "translate-x-6" : "translate-x-1"}`} />
          </button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-4">
          {[
            { id: "notifEmail", label: "Email Notifications", desc: "Receive updates about your documents via email", value: notifEmail, set: setNotifEmail },
            { id: "notifActivity", label: "Activity Alerts", desc: "Get notified when a document status changes", value: notifActivity, set: setNotifActivity },
          ].map(({ id, label, desc, value, set }) => (
            <div key={id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5" />
                <div>
                  <p className="font-medium text-sm">{label}</p>
                  <p className="text-xs text-[#71717a]">{desc}</p>
                </div>
              </div>
              <button
                onClick={() => set((v) => !v)}
                role="switch"
                aria-checked={value}
                aria-label={label}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a] ${value ? "bg-[#16a34a]" : "bg-[#e4e4e7] dark:bg-[#27272a]"}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${value ? "translate-x-6" : "translate-x-1"}`} />
              </button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Globe className="h-5 w-5" />
            <div>
              <p className="font-medium text-sm">Language</p>
              <p className="text-xs text-[#71717a]">Choose your preferred language</p>
            </div>
          </div>
          <div className="flex rounded-lg border border-[#e4e4e7] dark:border-[#27272a] overflow-hidden">
            {(["en", "sw"] as const).map((l) => (
              <button key={l} onClick={() => setLang(l)}
                className={`px-4 py-1.5 text-sm font-medium transition-colors ${lang === l ? "bg-[#16a34a] text-white" : "hover:bg-[#f4f4f5] dark:hover:bg-[#27272a]"}`}>
                {l === "en" ? "English" : "Swahili"}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
