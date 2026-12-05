import * as React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ProgressRing } from "@/components/ui/ProgressRing";
import {
  Plus,
  FolderOpen,
  Clock,
  AlertTriangle,
} from "lucide-react";

type DashboardProject = {
  id: string;
  name: string;
  client: string;
  status: string;
  progress: number;
  nextMilestone: string;
  nextDue: string;
  amount: number;
  paid: number;
  autoApproveIn: number;
};

export function Dashboard() {
  const [projects, setProjects] = React.useState<DashboardProject[]>([]);
  const [activeView, setActiveView] = React.useState<"projects" | "activity" | "analytics">("projects");
  const [userProfile, setUserProfile] = React.useState<{ name: string; email: string; role: string } | null>(null);
  const [storageError, setStorageError] = React.useState("");

  React.useEffect(() => {
    try {
      const session = sessionStorage.getItem("paypact.demo.session") ?? localStorage.getItem("paypact.demo.session");
      if (session) {
        const parsed: unknown = JSON.parse(session);
        if (typeof parsed === "object" && parsed !== null && "email" in parsed && typeof parsed.email === "string") {
          setUserProfile({
            name: "name" in parsed && typeof parsed.name === "string" ? parsed.name : parsed.email,
            email: parsed.email,
            role: "role" in parsed && typeof parsed.role === "string" ? parsed.role : "freelancer",
          });
        }
      }
      const saved: unknown = JSON.parse(localStorage.getItem("paypact.demo.projects") ?? "[]");
      if (!Array.isArray(saved)) throw new Error("Stored project data is invalid.");
      const localProjects: DashboardProject[] = saved.flatMap((item): DashboardProject[] => {
        if (typeof item !== "object" || item === null || !("id" in item) || !("name" in item) || !("amount" in item)) return [];
        if (typeof item.id !== "string" || typeof item.name !== "string" || typeof item.amount !== "number") return [];
        return [{
          id: item.id,
          name: item.name,
          client: "clientEmail" in item && typeof item.clientEmail === "string" ? item.clientEmail : "Client",
          status: "status" in item && typeof item.status === "string" ? item.status : "in_progress",
          progress: "progress" in item && typeof item.progress === "number" ? item.progress : 0,
          nextMilestone: "nextMilestone" in item && typeof item.nextMilestone === "string" ? item.nextMilestone : "Not set",
          nextDue: "nextDue" in item && typeof item.nextDue === "string" ? item.nextDue : "Not set",
          amount: item.amount,
          paid: "paid" in item && typeof item.paid === "number" ? item.paid : 0,
          autoApproveIn: "autoApproveIn" in item && typeof item.autoApproveIn === "number" ? item.autoApproveIn : 0,
        }];
      });
      const archived: unknown = JSON.parse(localStorage.getItem("paypact.demo.archived") ?? "[]");
      if (!Array.isArray(archived)) throw new Error("Stored archive data is invalid.");
      const archivedIds = archived.filter((id): id is string => typeof id === "string");
      setProjects(localProjects.filter((project) => !archivedIds.includes(project.id)));
      setStorageError("");
    } catch (error) {
      console.error("Unable to load projects from browser storage.", error);
      setStorageError("Project data could not be loaded from this browser.");
    }
  }, []);

  return (
    <div className="min-h-screen bg-paypact-bg-base">
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-[200] bg-paypact-bg-base/80 backdrop-blur-md border-b border-paypact-bg-border">
        <div className="container h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className="text-heading-4 text-paypact-text-primary">Dashboard</h1>
            <nav className="hidden md:flex items-center gap-1 bg-paypact-bg-elevated rounded-md p-1" aria-label="Dashboard views">
              {(["projects", "activity", "analytics"] as const).map((view) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => setActiveView(view)}
                  aria-pressed={activeView === view}
                  className={`px-3 py-1.5 rounded-sm text-body-3 font-medium capitalize ${
                    activeView === view
                      ? "text-paypact-accent-primary bg-paypact-accent-muted"
                      : "text-paypact-text-secondary hover:text-paypact-text-primary hover:bg-paypact-bg-base"
                  }`}
                >
                  {view}
                </button>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="sm" className="hidden sm:flex items-center gap-2">
              <Link to="/projects/new"><Plus className="h-4 w-4" />New Project</Link>
            </Button>
            <Button asChild variant="primary" size="sm" className="items-center gap-2">
              <Link to={projects[0] ? `/projects/${projects[0].id}?tab=milestones` : "/projects/new"}>
                <Plus className="h-4 w-4" />{projects[0] ? "Open Milestones" : "Create Project"}
              </Link>
            </Button>
            <div className="hidden items-center gap-3 sm:flex">
              <span className="max-w-32 truncate text-caption-1 text-paypact-text-muted" title={userProfile?.email}>
                {userProfile ? userProfile.name : "My workspace"}
              </span>
              {userProfile ? (
                <button
                  type="button"
                  className="text-caption-1 text-paypact-accent-primary hover:underline"
                  onClick={() => {
                    localStorage.removeItem("paypact.demo.session");
                    sessionStorage.removeItem("paypact.demo.session");
                    setUserProfile(null);
                  }}
                >
                  Sign out
                </button>
              ) : <Link to="/login" className="text-caption-1 text-paypact-accent-primary hover:underline">Sign in</Link>}
            </div>
          </div>
        </div>
      </div>

      <main className="container pt-24 pb-16">
        {storageError && <p className="mb-6 error-message" role="alert">{storageError}</p>}

        {/* Projects Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Active Projects */}
          <section className="lg:col-span-2" aria-labelledby="active-projects-heading">
            <div className="flex items-center justify-between mb-6">
              <h2 id="active-projects-heading" className="text-heading-4 text-paypact-text-primary">
                {activeView === "projects" ? "Projects" : activeView === "activity" ? "Recent Activity" : "Project Analytics"}
              </h2>
              {activeView === "projects" && <Link to="/projects/new" className="text-body-3 text-paypact-accent-primary hover:underline font-medium">New project</Link>}
            </div>

            {activeView === "projects" && (projects.length === 0 ? (
              <div className="card p-8 text-center">
                <h3 className="text-heading-5 text-paypact-text-primary">No projects yet</h3>
                <p className="mt-2 text-body-3 text-paypact-text-muted">Create a project to define the work and milestones.</p>
                <Button asChild variant="primary" className="mt-5">
                  <Link to="/projects/new"><Plus className="h-4 w-4" />Create project</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4" role="list" aria-label="Projects">
                {projects.map((project) => (
                  <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className="card interactive block p-5 group"
                >
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-heading-6 text-paypact-text-primary truncate">{project.name}</h3>
                        <Badge variant={project.status === "completed" ? "success" : project.status === "review" ? "info" : "warning"} size="sm">
                          {project.status.replace("_", " ")}
                        </Badge>
                      </div>
                      <p className="text-body-3 text-paypact-text-muted truncate">{project.client}</p>
                    </div>
                    <div className="flex-shrink-0">
                      <ProgressRing progress={project.progress} size={56} strokeWidth={3} showLabel />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4 pt-4 border-t border-paypact-bg-border">
                    <div>
                      <p className="text-caption-1 text-paypact-text-muted">Project total</p>
                      <p className="text-heading-6 font-mono text-paypact-text-primary">₹{project.amount.toLocaleString("en-IN")}</p>
                    </div>
                    <div>
                      <p className="text-caption-1 text-paypact-text-muted">Approved</p>
                      <p className="text-heading-6 font-mono text-paypact-accent-primary">₹{project.paid.toLocaleString("en-IN")}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-body-3 text-paypact-text-secondary">
                      <FolderOpen className="h-4 w-4 text-paypact-text-muted" aria-hidden="true" />
                      <span>Next: {project.nextMilestone}</span>
                    </div>
                    {project.autoApproveIn > 0 && (
                      <div className="flex items-center gap-1.5 text-body-3 text-paypact-accent-primary">
                        <Clock className="h-4 w-4" aria-hidden="true" />
                        <span>Auto-approve in {project.autoApproveIn}d</span>
                      </div>
                    )}
                  </div>
                  </Link>
                ))}
              </div>
            ))}
            {activeView === "activity" && (
              <div className="card space-y-5 p-5" role="list" aria-label="Project activity">
                {projects.length === 0 ? (
                  <p className="text-body-3 text-paypact-text-muted">Activity will appear when you create a project.</p>
                ) : projects.map((project) => (
                  <p key={project.id} className="text-body-3 text-paypact-text-secondary">
                    Project created — {project.name}
                    <span className="block text-caption-1 text-paypact-text-muted">Saved in this browser</span>
                  </p>
                ))}
              </div>
            )}
            {activeView === "analytics" && (
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ["Total projects", String(projects.length)],
                  ["In progress", String(projects.filter((project) => project.status !== "completed").length)],
                  ["Project value", `₹${projects.reduce((total, project) => total + project.amount, 0).toLocaleString("en-IN")}`],
                  ["Approved milestones", `₹${projects.reduce((total, project) => total + project.paid, 0).toLocaleString("en-IN")}`],
                ].map(([label, value]) => (
                  <div key={label} className="card p-5">
                    <p className="text-caption-1 text-paypact-text-muted">{label}</p>
                    <p className="mt-2 text-heading-4 font-mono text-paypact-text-primary">{value}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Sidebar */}
          <aside className="space-y-6" aria-label="Workspace shortcuts">
            {/* Quick Actions */}
            <section className="card p-5" aria-labelledby="quick-actions-heading">
              <h3 id="quick-actions-heading" className="text-heading-6 text-paypact-text-primary mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Button asChild variant="secondary" className="w-full justify-start gap-3">
                  <Link to="/projects/new">
                    <Plus className="h-5 w-5" />
                    <span>Create New Project</span>
                  </Link>
                </Button>
                <Button asChild variant="secondary" className="w-full justify-start gap-3">
                  <Link to={projects[0] ? `/projects/${projects[0].id}?tab=milestones` : "/projects/new"}>
                    <FolderOpen className="h-5 w-5" />
                    <span>{projects[0] ? "Add Milestone" : "Create a project first"}</span>
                  </Link>
                </Button>
                <Button asChild variant="ghost" className="w-full justify-start gap-3">
                  <Link to="/disputes">
                    <AlertTriangle className="h-5 w-5 text-paypact-status-warning" />
                    <span className="text-paypact-status-warning">Raise Dispute</span>
                  </Link>
                </Button>
              </div>
            </section>

            {/* Upcoming Deadlines */}
            <section className="card p-5" aria-labelledby="deadlines-heading">
              <h3 id="deadlines-heading" className="text-heading-6 text-paypact-text-primary mb-4">Upcoming Deadlines</h3>
              <div className="space-y-3">
                {projects.filter((project) => project.autoApproveIn > 0).slice(0, 3).map((project) => (
                  <Link to={`/projects/${project.id}`} key={project.id} className="flex items-center justify-between gap-3 p-3 bg-paypact-bg-base rounded-sm">
                    <div className="flex-1 min-w-0">
                      <p className="text-body-4 font-medium text-paypact-text-primary truncate">{project.name}</p>
                      <p className="text-caption-1 text-paypact-text-muted">{project.nextMilestone}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-caption-1 font-mono text-paypact-accent-primary">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{project.autoApproveIn}d</span>
                    </div>
                  </Link>
                ))}
                {projects.every((project) => project.autoApproveIn <= 0) && (
                  <p className="text-body-3 text-paypact-text-muted">No upcoming deadlines.</p>
                )}
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}