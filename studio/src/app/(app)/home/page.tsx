import Link from "next/link";
import { AudioLines, Clapperboard, Coins, Crop, HardDrive, LayoutTemplate, Scissors, Shapes, Type, VolumeX } from "lucide-react";
import { db } from "@/server/db";
import { requireUser } from "@/server/auth/session";
import { PLAN_LIMITS } from "@/server/services/credits";
import { formatBytes } from "@/lib/api";
import { TEMPLATES } from "@/lib/templates";
import { Page } from "@/components/shell/Page";
import { ActivityChart, Ring, type DayPoint } from "@/components/ui/charts";
import { HomeDrop } from "@/components/home/HomeDrop";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { NewProjectButton } from "@/components/projects/NewProjectDialog";
import { TemplateCard } from "@/components/projects/TemplateCard";
import type { ProjectDoc } from "@/lib/project/schema";

export const metadata = { title: "Home" };
export const dynamic = "force-dynamic";

const DAYS = 14;
const SHORTCUTS = [
  { href: "/tools?tool=silence", icon: VolumeX, label: "Cut silences", tone: "#8b7bff" },
  { href: "/tools?tool=resize", icon: Crop, label: "Resize", tone: "#5ee1ff" },
  { href: "/tools?tool=audio", icon: AudioLines, label: "Clean audio", tone: "#5effb1" },
  { href: "/tools?tool=trim", icon: Scissors, label: "Trim", tone: "#ffb65e" },
  { href: "/ai-studio", icon: Type, label: "Text to video", tone: "#ff6b9a" },
  { href: "/motion", icon: Shapes, label: "Motion", tone: "#8b7bff" },
  { href: "/templates", icon: LayoutTemplate, label: "Templates", tone: "#5ee1ff" },
];

export default async function HomePage() {
  const u = await requireUser();
  const since = new Date(Date.now() - (DAYS - 1) * 864e5);
  since.setUTCHours(0, 0, 0, 0);
  const [projects, jobs, renders, full] = await Promise.all([
    db.project.findMany({ where: { ownerId: u.id, archived: false }, orderBy: { updatedAt: "desc" }, take: 6 }),
    db.aiJob.findMany({ where: { ownerId: u.id, status: "SUCCEEDED", capability: { in: ["auto-edit", "tool"] }, createdAt: { gte: since } }, select: { createdAt: true } }),
    db.renderJob.findMany({ where: { ownerId: u.id, status: "SUCCEEDED", createdAt: { gte: since } }, select: { createdAt: true } }),
    db.user.findUniqueOrThrow({ where: { id: u.id }, select: { storageBytes: true } }),
  ]);
  const days: DayPoint[] = Array.from({ length: DAYS }, (_, i) => ({ day: new Date(since.getTime() + i * 864e5).toISOString().slice(0, 10), edits: 0, exports: 0 }));
  const at = new Map(days.map((d) => [d.day, d]));
  for (const j of jobs) at.get(j.createdAt.toISOString().slice(0, 10))!.edits++;
  for (const r of renders) at.get(r.createdAt.toISOString().slice(0, 10))!.exports++;

  const limits = PLAN_LIMITS[u.plan];
  const quota = limits.storageGb * 1024 ** 3;
  const used = Math.max(0, Number(full.storageBytes));
  const rings = [
    { label: "Credits left", icon: Coins, value: u.credits / Math.max(limits.monthlyCredits, u.credits), big: u.credits.toLocaleString("en-US"), small: "credits left", tone: u.credits < 30 ? "#ffb65e" : "#8b7bff" },
    { label: "Storage used", icon: HardDrive, value: used / quota, big: formatBytes(used), small: `of ${limits.storageGb} GB`, tone: used / quota > 0.85 ? "#ffb65e" : "#17a3c4" },
  ];

  return (
    <Page>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Hi {u.name?.split(" ")[0] ?? "there"}</h1>
        <NewProjectButton variant="outline"><Clapperboard className="h-4 w-4" /> Blank project</NewProjectButton>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
        <HomeDrop />
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            {rings.map((r) => (
              <div key={r.label} className="panel flex flex-col items-center gap-3 p-4">
                <Ring value={r.value} size={92} tone={r.tone} label={r.label}><r.icon className="h-6 w-6 text-ink-200" /></Ring>
                <div className="text-center"><div className="text-lg font-semibold">{r.big}</div><div className="text-xs text-ink-300">{r.small}</div></div>
              </div>
            ))}
          </div>
          <div className="panel p-4">
            <h2 className="sr-only">Last 14 days</h2>
            <ActivityChart data={days} />
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7 sm:gap-3">
        {SHORTCUTS.map((s) => (
          <Link key={s.href} href={s.href} className="group flex flex-col items-center gap-2 rounded-2xl border border-white/[0.06] bg-ink-900/80 px-1 py-4 text-center text-xs font-medium transition hover:-translate-y-0.5 hover:border-white/20">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: `${s.tone}20`, color: s.tone }}><s.icon className="h-5 w-5" /></span>
            {s.label}
          </Link>
        ))}
      </div>

      {projects.length ? (
        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between"><h2 className="text-base font-semibold">Projects</h2><Link href="/projects" className="text-xs text-ink-200 hover:text-white">See all</Link></div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {projects.map((p) => <ProjectCard key={p.id} p={{ ...p, updatedAt: p.updatedAt.toISOString(), document: p.document as unknown as ProjectDoc }} />)}
          </div>
        </section>
      ) : null}

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-base font-semibold">Templates</h2><Link href="/templates" className="text-xs text-ink-200 hover:text-white">See all</Link></div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{TEMPLATES.slice(0, 4).map((t) => <TemplateCard key={t.id} t={t} />)}</div>
      </section>
    </Page>
  );
}
