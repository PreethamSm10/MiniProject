import * as React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { Input } from "@/components/ui/Input";
import {
  ChevronLeft,
  Plus,
  MessageSquare,
  AlertTriangle,
  Check,
  RotateCcw,
  Send,
} from "lucide-react";

type LocalMilestone = {
  title: string;
  description: string;
  amount: number;
  dueDays: number;
  autoApproveDays: number;
  revisionRounds: number;
  deliverables: string[];
  status?: "pending" | "in_review" | "revision_requested" | "completed";
  submittedDate?: string;
};

type LocalProject = {
  id: string;
  name: string;
  clientEmail: string;
  description: string;
  category: string;
  amount: number;
  paid: number;
  progress: number;
  status: string;
  milestones: LocalMilestone[];
};

type LocalProjectLookup = { project: LocalProject | null; error: string | null };

function readLocalProject(id: string | undefined): LocalProjectLookup {
  if (!id) return { project: null, error: null };
  try {
    const stored: unknown = JSON.parse(localStorage.getItem("paypact.demo.projects") ?? "[]");
    if (!Array.isArray(stored)) return { project: null, error: "Stored project data is invalid. Clear the saved project data and try again." };
    const found = stored.find((item) =>
      typeof item === "object" && item !== null && "id" in item && item.id === id,
    );
    if (found === undefined) return { project: null, error: null };
    if (
      typeof found !== "object" || found === null ||
      !("id" in found) || !("name" in found) || !("clientEmail" in found) ||
      !("description" in found) || !("category" in found) || !("amount" in found) ||
      !("milestones" in found) || !Array.isArray(found.milestones)
    ) return { project: null, error: "This saved project is incomplete and cannot be opened." };
    if (
      typeof found.id !== "string" || typeof found.name !== "string" ||
      typeof found.clientEmail !== "string" || typeof found.description !== "string" ||
      typeof found.category !== "string" || typeof found.amount !== "number"
    ) return { project: null, error: "This saved project has invalid details." };
    const milestones: LocalMilestone[] = [];
    for (const item of found.milestones) {
      if (
        typeof item !== "object" || item === null ||
        !("title" in item) || typeof item.title !== "string" ||
        !("amount" in item) || typeof item.amount !== "number" ||
        !("description" in item) || typeof item.description !== "string" ||
        !("deliverables" in item) || !Array.isArray(item.deliverables)
      ) return { project: null, error: "A milestone in this project has invalid details." };
      milestones.push({
        title: item.title,
        amount: item.amount,
        description: item.description,
        dueDays: "dueDays" in item && typeof item.dueDays === "number" ? item.dueDays : 14,
        autoApproveDays: "autoApproveDays" in item && typeof item.autoApproveDays === "number" ? item.autoApproveDays : 7,
        revisionRounds: "revisionRounds" in item && typeof item.revisionRounds === "number" ? item.revisionRounds : 2,
        deliverables: item.deliverables.filter((deliverable: unknown): deliverable is string => typeof deliverable === "string"),
        status: "status" in item && ["pending", "in_review", "revision_requested", "completed"].includes(String(item.status))
          ? item.status as LocalMilestone["status"]
          : "pending",
        submittedDate: "submittedDate" in item && typeof item.submittedDate === "string" ? item.submittedDate : undefined,
      });
    }
    return { project: {
      id: found.id,
      name: found.name,
      clientEmail: found.clientEmail,
      description: found.description,
      category: found.category,
      amount: found.amount,
      paid: "paid" in found && typeof found.paid === "number" ? found.paid : 0,
      progress: "progress" in found && typeof found.progress === "number" ? found.progress : 0,
      status: "status" in found && typeof found.status === "string" ? found.status : "in_progress",
      milestones,
    }, error: null };
  } catch (error) {
    console.error("Unable to read the saved project.", error);
    return { project: null, error: "Could not read the project from browser storage." };
  }
}

export function ProjectDetail() {
  const { id } = useParams();
  const { project, error } = readLocalProject(id);
  if (error) return <main className="container min-h-screen pt-28"><p className="error-message" role="alert">{error}</p></main>;
  if (project) return <LocalProjectDetail initialProject={project} />;
  return <main className="container min-h-screen space-y-4 pt-28"><h1 className="text-heading-3 text-paypact-text-primary">Project not found</h1><Link to="/dashboard" className="text-paypact-accent-primary">Return to dashboard</Link></main>;
}

function LocalProjectDetail({ initialProject }: { initialProject: LocalProject }) {
  const navigate = useNavigate();
  const [project, setProject] = React.useState(initialProject);
  const [activeTab, setActiveTab] = React.useState("milestones");
  const [newTitle, setNewTitle] = React.useState("");
  const [newAmount, setNewAmount] = React.useState("");
  const [showAddMilestone, setShowAddMilestone] = React.useState(false);
  const [disputeReason, setDisputeReason] = React.useState("");
  const [showDispute, setShowDispute] = React.useState(false);
  const [notice, setNotice] = React.useState("");
  const [error, setError] = React.useState("");
  const [confirmArchive, setConfirmArchive] = React.useState(false);

  function persistProject(nextProject: LocalProject) {
    try {
      const current: unknown = JSON.parse(localStorage.getItem("paypact.demo.projects") ?? "[]");
      if (!Array.isArray(current)) throw new Error("Stored project data is invalid.");
      const next = current.map((item) =>
        typeof item === "object" && item !== null && "id" in item && item.id === nextProject.id
          ? nextProject
          : item,
      );
      localStorage.setItem("paypact.demo.projects", JSON.stringify(next));
      setProject(nextProject);
      setError("");
      return true;
    } catch (saveError) {
      console.error("Unable to save the project.", saveError);
      setError("This change could not be saved in browser storage.");
      return false;
    }
  }

  function updateMilestone(index: number, status: LocalMilestone["status"]) {
    const milestones = project.milestones.map((milestone, itemIndex) =>
      itemIndex === index
        ? { ...milestone, status, submittedDate: status === "in_review" ? new Date().toISOString() : milestone.submittedDate }
        : milestone,
    );
    const paid = milestones.reduce((sum, milestone) => sum + (milestone.status === "completed" ? milestone.amount : 0), 0);
    const completed = milestones.filter((milestone) => milestone.status === "completed").length;
    const saved = persistProject({
      ...project,
      milestones,
      paid,
      progress: milestones.length ? Math.round((completed / milestones.length) * 100) : 0,
      status: completed === milestones.length ? "completed" : milestones.some((milestone) => milestone.status === "in_review") ? "review" : "in_progress",
    });
    setNotice(saved
      ? status === "completed" ? "Milestone approval recorded in this browser." : `Milestone updated: ${status?.replace("_", " ")}.`
      : "");
  }

  function addMilestone(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(newAmount);
    if (!newTitle.trim() || !Number.isFinite(amount) || amount <= 0) return;
    const milestone: LocalMilestone = {
      title: newTitle.trim(),
      description: "New milestone added.",
      amount,
      dueDays: 14,
      autoApproveDays: 7,
      revisionRounds: 2,
      deliverables: ["Add a deliverable in the project agreement"],
      status: "pending",
    };
    const nextProject = {
      ...project,
      milestones: [...project.milestones, milestone],
      amount: project.amount + amount,
      status: "in_progress",
    };
    if (persistProject(nextProject)) {
      setNewTitle("");
      setNewAmount("");
      setShowAddMilestone(false);
      setNotice("Milestone added to this project.");
    }
  }

  function recordDispute(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const existing: unknown = JSON.parse(localStorage.getItem("paypact.demo.disputes") ?? "[]");
      if (!Array.isArray(existing)) throw new Error("Stored dispute data is invalid.");
      existing.unshift({ project: project.name, issue: disputeReason.trim(), createdAt: new Date().toISOString() });
      localStorage.setItem("paypact.demo.disputes", JSON.stringify(existing));
      setShowDispute(false);
      setDisputeReason("");
      setNotice("Dispute note saved. Payment status is unchanged.");
      setError("");
    } catch (saveError) {
      console.error("Unable to record the dispute.", saveError);
      setError("The dispute could not be saved in browser storage.");
    }
  }

  function archiveProject() {
    try {
      const current: unknown = JSON.parse(localStorage.getItem("paypact.demo.projects") ?? "[]");
      if (!Array.isArray(current)) throw new Error("Stored project data is invalid.");
      localStorage.setItem(
        "paypact.demo.projects",
        JSON.stringify(current.filter((item) => typeof item !== "object" || item === null || !("id" in item) || item.id !== project.id)),
      );
      navigate("/dashboard");
    } catch (archiveError) {
      console.error("Unable to archive the project.", archiveError);
      setError("The project could not be archived in browser storage.");
    }
  }

  return (
    <div className="min-h-screen bg-paypact-bg-base">
      <header className="fixed left-0 right-0 top-0 z-[200] border-b border-paypact-bg-border bg-paypact-bg-base/90 backdrop-blur-md">
        <div className="container flex min-h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Button asChild variant="ghost" size="sm"><Link to="/dashboard"><ChevronLeft size={16} />Dashboard</Link></Button>
            <div className="min-w-0">
              <h1 className="truncate text-heading-5 text-paypact-text-primary">{project.name}</h1>
              <p className="text-caption-1 text-paypact-text-muted">{project.clientEmail}</p>
            </div>
          </div>
          <Badge variant={project.status === "completed" ? "success" : project.status === "review" ? "info" : "warning"}>{project.status.replace("_", " ")}</Badge>
        </div>
      </header>
      <main className="container space-y-6 pb-16 pt-24">
        <section className="grid gap-4 md:grid-cols-3">
          <Card className="p-5">
            <p className="text-caption-1 text-paypact-text-muted">Total project value</p>
            <p className="mt-2 text-heading-4 font-mono text-paypact-text-primary">₹{project.amount.toLocaleString("en-IN")}</p>
          </Card>
          <Card className="p-5">
            <p className="text-caption-1 text-paypact-text-muted">Approved</p>
            <p className="mt-2 text-heading-4 font-mono text-paypact-accent-primary">₹{project.paid.toLocaleString("en-IN")}</p>
          </Card>
          <Card className="p-5">
            <p className="text-caption-1 text-paypact-text-muted">Milestone progress</p>
            <div className="mt-2 flex items-center gap-3"><ProgressRing progress={project.progress} size={44} strokeWidth={3} /><span className="text-heading-5 font-mono text-paypact-text-primary">{project.progress}%</span></div>
          </Card>
        </section>

        <nav className="flex gap-2 border-b border-paypact-bg-border" aria-label="Project views">
          {(["overview", "milestones", "activity", "settings"] as const).map((tab) => (
            <button key={tab} type="button" onClick={() => setActiveTab(tab)} aria-pressed={activeTab === tab} className={`min-h-11 border-b-2 px-4 text-body-3 capitalize ${activeTab === tab ? "border-paypact-accent-primary text-paypact-accent-primary" : "border-transparent text-paypact-text-muted"}`}>{tab}</button>
          ))}
        </nav>

        {notice && <p className="border border-paypact-accent-primary/30 bg-paypact-accent-muted p-3 text-body-3 text-paypact-text-primary" role="status">{notice}</p>}
        {error && <p className="error-message" role="alert">{error}</p>}

        {activeTab === "overview" && (
          <Card className="space-y-4 p-6">
            <h2 className="text-heading-5 text-paypact-text-primary">Project overview</h2>
            <p className="text-body-3 text-paypact-text-secondary">{project.description}</p>
            <p className="text-caption-1 text-paypact-text-muted">Category: {project.category} · {project.milestones.length} milestones</p>
            <a className="inline-flex min-h-11 items-center gap-2 text-paypact-accent-primary" href={`mailto:${project.clientEmail}?subject=${encodeURIComponent(project.name)}`}>Message client <MessageSquare size={16} /></a>
          </Card>
        )}

        {activeTab === "milestones" && (
          <section className="space-y-4" aria-label="Project milestones">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-heading-5 text-paypact-text-primary">Milestones</h2>
              <Button variant="secondary" onClick={() => setShowAddMilestone((show) => !show)}><Plus size={16} />Add milestone</Button>
            </div>
            {showAddMilestone && (
              <form className="grid gap-3 border border-paypact-bg-border bg-paypact-bg-elevated p-4 sm:grid-cols-[1fr_180px_auto]" onSubmit={addMilestone}>
                <Input aria-label="Milestone title" placeholder="Milestone title" value={newTitle} onChange={(event) => setNewTitle(event.target.value)} required />
                <Input aria-label="Milestone amount in rupees" type="number" min="1" step="1" placeholder="Amount (₹)" value={newAmount} onChange={(event) => setNewAmount(event.target.value)} required />
                <Button type="submit">Save milestone</Button>
              </form>
            )}
            {project.milestones.map((milestone, index) => {
              const status = milestone.status ?? "pending";
              return (
                <Card key={`${milestone.title}-${index}`} className="space-y-4 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div><h3 className="text-heading-6 text-paypact-text-primary">{index + 1}. {milestone.title}</h3><p className="mt-1 text-body-3 text-paypact-text-secondary">{milestone.description}</p></div>
                    <Badge variant={status === "completed" ? "success" : status === "in_review" ? "info" : "warning"}>{status.replace("_", " ")}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-paypact-bg-border pt-3">
                    <span className="font-mono text-paypact-accent-primary">₹{milestone.amount.toLocaleString("en-IN")}</span>
                    <div className="flex flex-wrap gap-2">
                      {(status === "pending" || status === "revision_requested") && <Button size="sm" onClick={() => updateMilestone(index, "in_review")}><Send size={14} />Submit work</Button>}
                      {status === "in_review" && <>
                        <Button size="sm" onClick={() => updateMilestone(index, "completed")}><Check size={14} />Approve milestone</Button>
                        <Button size="sm" variant="secondary" onClick={() => updateMilestone(index, "revision_requested")}><RotateCcw size={14} />Request revision</Button>
                      </>}
                      {status !== "completed" && <Button size="sm" variant="ghost" onClick={() => setShowDispute((show) => !show)}><AlertTriangle size={14} />Raise dispute</Button>}
                    </div>
                  </div>
                </Card>
              );
            })}
            {showDispute && (
              <form className="space-y-3 border border-paypact-bg-border bg-paypact-bg-elevated p-4" onSubmit={recordDispute}>
                <label className="label" htmlFor="project-dispute-reason">Describe the issue</label>
                <textarea id="project-dispute-reason" className="input min-h-24 resize-y" value={disputeReason} onChange={(event) => setDisputeReason(event.target.value)} minLength={10} required />
                <Button type="submit">Record dispute note</Button>
              </form>
            )}
          </section>
        )}

        {activeTab === "activity" && (
          <Card className="space-y-4 p-5">
            <h2 className="text-heading-5 text-paypact-text-primary">Project activity</h2>
            <p className="text-body-3 text-paypact-text-secondary">Project record saved in this browser</p>
            {project.milestones.map((milestone) => (
              <p key={milestone.title} className="text-body-3 text-paypact-text-secondary">{milestone.title}: {milestone.status ?? "pending"}</p>
            ))}
          </Card>
        )}

        {activeTab === "settings" && (
          <Card className="space-y-4 border-paypact-status-error/40 p-5">
            <h2 className="text-heading-5 text-paypact-text-primary">Project settings</h2>
            <p className="text-body-3 text-paypact-text-muted">Archive this project record?</p>
            {confirmArchive ? (
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-body-3 text-paypact-status-error">Remove this project?</span>
                <Button variant="destructive" onClick={archiveProject}>Confirm archive</Button>
                <Button variant="secondary" onClick={() => setConfirmArchive(false)}>Cancel</Button>
              </div>
            ) : <Button variant="destructive" onClick={() => setConfirmArchive(true)}>Archive project</Button>}
          </Card>
        )}
      </main>
    </div>
  );
}