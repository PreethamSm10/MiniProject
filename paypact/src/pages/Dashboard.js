import * as React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { Plus, FolderOpen, Clock, DollarSign, CheckCircle2, AlertTriangle, Shield, } from "lucide-react";
const PROJECTS = [
    {
        id: "proj-1",
        name: "ZenoPay Dashboard Redesign",
        client: "ZenoPay",
        status: "in_progress",
        progress: 60,
        nextMilestone: "Design System v1",
        nextDue: "2024-12-05",
        amount: 125000,
        paid: 75000,
        autoApproveIn: 3,
    },
    {
        id: "proj-2",
        name: "Velox Labs API Integration",
        client: "Velox Labs",
        status: "review",
        progress: 100,
        nextMilestone: "API v2 Deployment",
        nextDue: "2024-11-30",
        amount: 85000,
        paid: 85000,
        autoApproveIn: 1,
    },
    {
        id: "proj-3",
        name: "Aether Finance Mobile App",
        client: "Aether Finance",
        status: "active",
        progress: 25,
        nextMilestone: "Auth Flow",
        nextDue: "2024-12-12",
        amount: 200000,
        paid: 50000,
        autoApproveIn: 7,
    },
    {
        id: "proj-4",
        name: "Nimbus Tech E-commerce",
        client: "Nimbus Tech",
        status: "completed",
        progress: 100,
        nextMilestone: "—",
        nextDue: "—",
        amount: 180000,
        paid: 180000,
        autoApproveIn: 0,
    },
];
const STATS = [
    { icon: DollarSign, label: "Active escrow", value: "₹4.9L", trend: "+12%" },
    { icon: CheckCircle2, label: "Completed", value: "₹3.2L", trend: "+8%" },
    { icon: Clock, label: "Pending release", value: "₹1.1L", trend: "—" },
    { icon: Shield, label: "Disputes won", value: "4/4", trend: "100%" },
];
export function Dashboard() {
    return (<div className="min-h-screen bg-paypact-bg-base">
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-sticky bg-paypact-bg-base/80 backdrop-blur-md border-b border-paypact-bg-border">
        <div className="container h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className="text-heading-4 text-paypact-text-primary">Dashboard</h1>
            <nav className="hidden md:flex items-center gap-1 bg-paypact-bg-elevated rounded-md p-1" aria-label="Dashboard views">
              <button className="px-3 py-1.5 rounded-sm text-body-3 font-medium text-paypact-accent-primary bg-paypact-accent-muted">Projects</button>
              <button className="px-3 py-1.5 rounded-sm text-body-3 font-medium text-paypact-text-secondary hover:text-paypact-text-primary hover:bg-paypact-bg-base">Activity</button>
              <button className="px-3 py-1.5 rounded-sm text-body-3 font-medium text-paypact-text-secondary hover:text-paypact-text-primary hover:bg-paypact-bg-base">Analytics</button>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="hidden sm:flex items-center gap-2">
              <Plus className="h-4 w-4"/>
              New Project
            </Button>
            <Button variant="primary" size="sm" className="items-center gap-2">
              <Plus className="h-4 w-4"/>
              Create Milestone
            </Button>
          </div>
        </div>
      </div>

      <main className="container pt-24 pb-16">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8" role="list" aria-label="Dashboard statistics">
          {STATS.map((stat, index) => (<article key={stat.label} className="card p-5 scroll-reveal" style={{ animationDelay: `${index * 100}ms` }} role="listitem">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-paypact-accent-muted text-paypact-accent-primary flex items-center justify-center">
                  <stat.icon className="h-5 w-5" aria-hidden="true"/>
                </div>
                <div>
                  <p className="text-caption-1 text-paypact-text-muted">{stat.label}</p>
                  <p className="text-heading-5 font-mono text-paypact-text-primary">{stat.value}</p>
                </div>
              </div>
              <span className="text-caption-2 text-paypact-accent-primary">{stat.trend}</span>
            </article>))}
        </div>

        {/* Projects Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Active Projects */}
          <section className="lg:col-span-2" aria-labelledby="active-projects-heading">
            <div className="flex items-center justify-between mb-6">
              <h2 id="active-projects-heading" className="text-heading-4 text-paypact-text-primary">Active Projects</h2>
              <Link to="/projects/new" className="text-body-3 text-paypact-accent-primary hover:underline font-medium">View all</Link>
            </div>

            <div className="space-y-4" role="list" aria-label="Active projects">
              {PROJECTS.map((project, index) => (<article key={project.id} className="card interactive p-5 scroll-reveal group" style={{ animationDelay: `${200 + index * 100}ms` }} role="listitem">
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
                      <ProgressRing progress={project.progress} size={56} strokeWidth={3} showLabel/>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4 pt-4 border-t border-paypact-bg-border">
                    <div>
                      <p className="text-caption-1 text-paypact-text-muted">Escrow Total</p>
                      <p className="text-heading-6 font-mono text-paypact-text-primary">₹{project.amount.toLocaleString("en-IN")}</p>
                    </div>
                    <div>
                      <p className="text-caption-1 text-paypact-text-muted">Released</p>
                      <p className="text-heading-6 font-mono text-paypact-accent-primary">₹{project.paid.toLocaleString("en-IN")}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-body-3 text-paypact-text-secondary">
                      <FolderOpen className="h-4 w-4 text-paypact-text-muted" aria-hidden="true"/>
                      <span>Next: {project.nextMilestone}</span>
                    </div>
                    {project.autoApproveIn > 0 && (<div className="flex items-center gap-1.5 text-body-3 text-paypact-accent-primary">
                        <Clock className="h-4 w-4" aria-hidden="true"/>
                        <span>Auto-approve in {project.autoApproveIn}d</span>
                      </div>)}
                  </div>
                </article>))}
            </div>
          </section>

          {/* Sidebar */}
          <aside className="space-y-6" aria-labelledby="sidebar-heading">
            {/* Quick Actions */}
            <section className="card p-5" aria-labelledby="quick-actions-heading">
              <h3 id="quick-actions-heading" className="text-heading-6 text-paypact-text-primary mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link to="/projects/new" className="block">
                  <Button variant="secondary" className="w-full justify-start gap-3">
                    <Plus className="h-5 w-5"/>
                    <span>Create New Project</span>
                  </Button>
                </Link>
                <Link to="/milestones/new" className="block">
                  <Button variant="secondary" className="w-full justify-start gap-3">
                    <FolderOpen className="h-5 w-5"/>
                    <span>Add Milestone</span>
                  </Button>
                </Link>
                <Link to="/disputes" className="block">
                  <Button variant="ghost" className="w-full justify-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-paypact-status-warning"/>
                    <span className="text-paypact-status-warning">Raise Dispute</span>
                  </Button>
                </Link>
              </div>
            </section>

            {/* Upcoming Deadlines */}
            <section className="card p-5" aria-labelledby="deadlines-heading">
              <h3 id="deadlines-heading" className="text-heading-6 text-paypact-text-primary mb-4">Upcoming Deadlines</h3>
              <div className="space-y-3">
                {PROJECTS.filter(p => p.autoApproveIn > 0).slice(0, 3).map((project) => (<div key={project.id} className="flex items-center justify-between gap-3 p-3 bg-paypact-bg-base rounded-sm">
                    <div className="flex-1 min-w-0">
                      <p className="text-body-4 font-medium text-paypact-text-primary truncate">{project.name}</p>
                      <p className="text-caption-1 text-paypact-text-muted">{project.nextMilestone}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-caption-1 font-mono text-paypact-accent-primary">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true"/>
                      <span>{project.autoApproveIn}d</span>
                    </div>
                  </div>))}
              </div>
            </section>

            {/* Recent Activity */}
            <section className="card p-5" aria-labelledby="activity-heading">
              <h3 id="activity-heading" className="text-heading-6 text-paypact-text-primary mb-4">Recent Activity</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3 text-body-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-paypact-accent-muted text-paypact-accent-primary flex items-center justify-center">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true"/>
                  </div>
                  <div>
                    <p className="text-paypact-text-secondary"><span className="font-medium">Milestone approved</span> — ZenoPay Dashboard</p>
                    <p className="text-caption-1 text-paypact-text-muted">₹75,000 released • 2h ago</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-body-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-paypact-bg-overlay text-paypact-text-muted flex items-center justify-center">
                    <Clock className="h-4 w-4" aria-hidden="true"/>
                  </div>
                  <div>
                    <p className="text-paypact-text-secondary"><span className="font-medium">Work submitted</span> — Velox Labs API</p>
                    <p className="text-caption-1 text-paypact-text-muted">Auto-approve in 1 day • 5h ago</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-body-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-paypact-accent-muted text-paypact-accent-primary flex items-center justify-center">
                    <DollarSign className="h-4 w-4" aria-hidden="true"/>
                  </div>
                  <div>
                    <p className="text-paypact-text-secondary"><span className="font-medium">Withdrawal completed</span> — Aether Finance</p>
                    <p className="text-caption-1 text-paypact-text-muted">₹50,000 to bank • Yesterday</p>
                  </div>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>);
}
