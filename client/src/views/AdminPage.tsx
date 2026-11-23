"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Droplets, LockKeyhole, RefreshCw, ShieldCheck, Utensils } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, type AdminStation, type Alert, type AuditEntry, type Command, type FeedingEvent, type ScheduleEntry } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

const fmt = (value: string | null | undefined) => value ? new Date(value).toLocaleString() : "Never";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const submit = async () => {
    try { await api.auth.devLogin(email); window.location.reload(); }
    catch (e) { setError(e instanceof Error ? e.message : "Sign-in failed"); }
  };
  return <div className="mx-auto max-w-md py-12"><Card><CardHeader><CardTitle className="flex items-center gap-2"><LockKeyhole className="h-5 w-5 text-[#756BAA]" /> Admin sign in</CardTitle></CardHeader><CardContent className="space-y-4"><p className="text-sm text-muted-foreground">Use your verified CvSU Google account. Only allowlisted administrators can continue.</p><input className="h-10 w-full rounded-md border bg-background px-3 text-sm" type="email" placeholder="name@cvsu.edu.ph" value={email} onChange={(e) => setEmail(e.target.value)} /><Button onClick={submit} className="w-full bg-[#756BAA] text-white hover:bg-[#6058a0]">Continue with Google</Button>{error && <p className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</p>}</CardContent></Card></div>;
}

function Metric({ label, value, suffix, icon: Icon }: { label: string; value: number | null | undefined; suffix: string; icon: typeof Utensils }) {
  return <Card><CardContent className="flex items-center gap-3 p-4"><Icon className="h-5 w-5 text-[#756BAA]" /><div><p className="text-xs text-muted-foreground">{label}</p><p className="text-2xl font-black text-[#243024] dark:text-white">{value ?? "--"}{value == null ? "" : suffix}</p></div></CardContent></Card>;
}

export default function AdminPage() {
  const [authState, setAuthState] = useState<"checking" | "signed-out" | "unauthorized" | "authorized">("checking");
  const [stations, setStations] = useState<AdminStation[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [history, setHistory] = useState<(FeedingEvent & { source: string })[]>([]);
  const [commands, setCommands] = useState<Command[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);
  const [selected, setSelected] = useState("");
  const [portion, setPortion] = useState(100);
  const [error, setError] = useState("");
  const station = useMemo(() => stations.find((item) => item.id === selected) ?? stations[0], [stations, selected]);
  const load = useCallback(async () => {
    try {
      const session = await api.auth.session();
      if (!session.user) { setAuthState("signed-out"); return; }
      if (!session.isAdmin) { setAuthState("unauthorized"); return; }
      setAuthState("authorized");
      const overview = await api.admin.overview();
      setStations(overview);
      const current = overview.find((item) => item.id === selected) ?? overview[0];
      if (current) { setSelected(current.id); const [events, pending, entries] = await Promise.all([api.admin.history(current.id), api.admin.commands(current.id), api.schedule.list(current.id)]); setHistory(events.items); setCommands(pending); setSchedule(entries); }
      setAlerts(await api.admin.alerts(false));
      const [auditEntries, storedSettings] = await Promise.all([api.admin.audit(), api.admin.settings()]);
      setAudit(auditEntries);
      setSettings(storedSettings);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to load admin data"); }
  }, [selected]);
  useEffect(() => {
    // This effect synchronizes the admin view with its asynchronous API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    const timer = window.setInterval(() => void load(), 10000);
    return () => window.clearInterval(timer);
  }, [load]);
  if (authState === "checking") return <p className="py-12 text-center text-sm text-muted-foreground">Checking admin access…</p>;
  if (authState === "unauthorized") return <Card><CardContent className="mx-auto max-w-xl space-y-3 p-8 text-center"><LockKeyhole className="mx-auto h-8 w-8 text-red-600" /><h2 className="text-xl font-bold">Admin access denied</h2><p className="text-sm text-muted-foreground">Your account is signed in, but its exact lowercased email is not in the server&apos;s <code>ADMIN_EMAILS</code> allowlist.</p></CardContent></Card>;
  if (authState === "signed-out") return <LoginPage />;
  if (!station) return <Card><CardContent className="p-8 text-center">No stations are available.</CardContent></Card>;
  const trigger = async () => { try { await api.admin.command(station.id, "food", portion); await load(); } catch (e) { setError(e instanceof Error ? e.message : "Command failed"); } };
  const triggerWater = async () => { try { await api.admin.command(station.id, "water", portion); await load(); } catch (e) { setError(e instanceof Error ? e.message : "Command failed"); } };
  const resolveAlert = async (alert: Alert) => { try { await api.admin.resolveAlert(alert.stationId, alert.id); await load(); } catch (e) { setError(e instanceof Error ? e.message : "Unable to resolve alert"); } };
  const saveSettings = async () => { try { await api.admin.updateSettings(settings); await load(); } catch (e) { setError(e instanceof Error ? e.message : "Unable to save settings"); } };
  const saveSchedule = async () => { try { await api.schedule.update(station.id, schedule.map(({ timeOfDay, portionGrams, active }) => ({ timeOfDay, portionGrams, active }))); await load(); } catch (e) { setError(e instanceof Error ? e.message : "Unable to save schedule"); } };
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-[#756BAA]">Caretaker console</p><h2 className="text-3xl font-black text-[#243024] dark:text-white">Admin dashboard</h2></div><div className="flex gap-2"><select className="h-10 rounded-md border bg-background px-3 text-sm" value={station.id} onChange={(e) => setSelected(e.target.value)}>{stations.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><Button variant="outline" size="icon" onClick={() => void load()}><RefreshCw className="h-4 w-4" /></Button></div></div>
    {error && <p className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Metric label="Food level" value={station.foodLevel} suffix="%" icon={Utensils} /><Metric label="Water level" value={station.waterLevel} suffix="%" icon={Droplets} /><Metric label="Battery" value={station.batteryPercentage} suffix="%" icon={ShieldCheck} /><Metric label="Station" value={station.online ? 1 : 0} suffix={station.online ? " online" : " offline"} icon={station.online ? CheckCircle2 : AlertTriangle} /></div>
    <Card><CardHeader><CardTitle className="text-base">Food consumption trend</CardTitle></CardHeader><CardContent><Trend stationId={station.id} /></CardContent></Card>
    <div className="grid gap-6 lg:grid-cols-2"><Card><CardHeader><CardTitle className="flex items-center justify-between text-base">Manual dispense <span className="text-xs font-normal text-muted-foreground">max 300g</span></CardTitle></CardHeader><CardContent className="space-y-4"><input className="w-full accent-[#756BAA]" type="range" min="25" max="300" step="25" value={portion} onChange={(e) => setPortion(Number(e.target.value))} /><div className="flex flex-wrap items-center justify-between gap-2 text-sm"><b>{portion}g portion</b><div className="flex gap-2"><AlertDialog><AlertDialogTrigger asChild><Button disabled={!station.online || station.foodLevel === 0} className="bg-[#756BAA] text-white hover:bg-[#6058a0]">Food</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Dispense {portion}g food?</AlertDialogTitle><AlertDialogDescription>This creates a two-minute command for {station.name}. The station will execute it on its next poll.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => void trigger()} className="bg-[#756BAA] text-white hover:bg-[#6058a0]">Confirm dispense</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog><Button variant="outline" disabled={!station.online} onClick={() => void triggerWater()}>Water</Button></div></div>{commands[0] && <p className="text-xs text-muted-foreground">Latest command: <b>{commands[0].status}</b> {commands[0].error ?? ""}</p>}</CardContent></Card>
    <Card><CardHeader><CardTitle className="text-base">Active alerts</CardTitle></CardHeader><CardContent className="space-y-3">{alerts.length ? alerts.map((alert) => <div key={alert.id} className="rounded-md border p-3 text-sm"><div className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4 text-[#756BAA]" />{alert.type}</span><Button variant="outline" size="sm" onClick={() => void resolveAlert(alert)}>Resolve</Button></div><p className="text-muted-foreground">{alert.message}</p><p className="mt-1 text-xs text-muted-foreground">{fmt(alert.createdAt)}</p></div>) : <p className="text-sm text-muted-foreground">No active alerts.</p>}</CardContent></Card></div>
    <Card><CardHeader><CardTitle className="text-base">Dispense history</CardTitle></CardHeader><CardContent><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b text-xs text-muted-foreground"><th className="p-2">Time</th><th className="p-2">Grams</th><th className="p-2">Source</th><th className="p-2">Requested by</th></tr></thead><tbody>{history.map((event) => <tr key={event.id} className="border-b last:border-0"><td className="p-2">{fmt(event.occurredAt)}</td><td className="p-2">{event.grams ?? "--"}</td><td className="p-2 capitalize">{event.source}</td><td className="p-2">{event.requestedBy ?? "--"}</td></tr>)}</tbody></table>{!history.length && <p className="p-4 text-sm text-muted-foreground">No dispense events yet.</p>}</div></CardContent></Card>
    <div className="grid gap-6 lg:grid-cols-2"><Card><CardHeader><CardTitle className="text-base">Feeding schedule</CardTitle></CardHeader><CardContent className="space-y-3">{schedule.map((entry, index) => <div key={entry.id} className="flex items-center gap-2"><input className="h-9 rounded-md border bg-background px-2 text-sm" type="time" value={entry.timeOfDay} onChange={(e) => setSchedule(schedule.map((item, i) => i === index ? { ...item, timeOfDay: e.target.value } : item))} /><input className="h-9 w-24 rounded-md border bg-background px-2 text-sm" type="number" min="1" value={entry.portionGrams} onChange={(e) => setSchedule(schedule.map((item, i) => i === index ? { ...item, portionGrams: Number(e.target.value) } : item))} /><label className="text-sm"><input type="checkbox" checked={entry.active} onChange={(e) => setSchedule(schedule.map((item, i) => i === index ? { ...item, active: e.target.checked } : item))} /> active</label></div>)}<Button onClick={() => void saveSchedule()} className="bg-[#756BAA] text-white hover:bg-[#6058a0]">Save schedule</Button></CardContent></Card><Card><CardHeader><CardTitle className="text-base">Settings</CardTitle></CardHeader><CardContent className="space-y-3">{["hopperCapacityGrams", "pawGuardCooldownSeconds", "lowFoodThreshold", "lowWaterThreshold", "lowBatteryThreshold"].map((key) => <label key={key} className="flex items-center justify-between gap-3 text-sm"><span>{key}</span><input className="h-9 w-28 rounded-md border bg-background px-2" value={settings[key] ?? ""} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })} /></label>)}<Button onClick={() => void saveSettings()} className="bg-[#756BAA] text-white hover:bg-[#6058a0]">Save settings</Button></CardContent></Card><Card><CardHeader><CardTitle className="text-base">Audit log</CardTitle></CardHeader><CardContent className="max-h-72 space-y-2 overflow-auto">{audit.map((entry) => <div key={entry.id} className="border-b pb-2 text-xs"><b>{entry.action}</b> · {entry.adminEmail}<p className="text-muted-foreground">{fmt(entry.createdAt)}</p></div>)}</CardContent></Card></div>
  </div>;
}

function Trend({ stationId }: { stationId: string }) {
  const [data, setData] = useState<{ recordedAt: string; foodLevel: number }[]>([]);
  useEffect(() => { api.analytics.get(stationId).then((result) => setData(result.trend)).catch(() => setData([])); }, [stationId]);
  return <div className="h-56">{data.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={data}><XAxis dataKey="recordedAt" hide /><YAxis domain={[0, 100]} /><Tooltip /><Area type="monotone" dataKey="foodLevel" stroke="#756BAA" fill="#C0AAEA" fillOpacity={0.35} /></AreaChart></ResponsiveContainer> : <p className="py-16 text-center text-sm text-muted-foreground">No recent trend data.</p>}</div>;
}
