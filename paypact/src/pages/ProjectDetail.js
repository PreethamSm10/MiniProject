import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { ChevronLeft, ChevronRight, CheckCircle2, Plus, DollarSign, Calendar, FileText, Shield, MessageSquare, Paperclip, Clock, AlertTriangle, Check, RotateCcw, Send, } from "lucide-react";
const MILESTONES = [
    {
        id: "ms-1",
        title: "Design System v1",
        description: "Complete design system with tokens, components, and documentation",
        amount: 125000,
        status: "completed",
        dueDate: "2024-11-15",
        submittedDate: "2024-11-10",
        approvedDate: "2024-11-12",
        autoApproveDays: 7,
        revisionRounds: 2,
        revisionsUsed: 1,
        deliverables: [
            "Figma design system file",
            "Storybook component library",
            "Design tokens JSON",
            "Documentation site",
        ],
        submissions: [
            {
                id: "sub-1",
                date: "2024-11-10",
                files: ["design-system.fig", "tokens.json"],
                message: "Initial submission with all core components",
                status: "approved",
            },
            {
                id: "sub-2",
                date: "2024-11-11",
                files: ["docs-site.zip"],
                message: "Added documentation site per feedback",
                status: "approved",
            },
        ],
    },
    {
        id: "ms-2",
        title: "Dashboard UI Implementation",
        description: "React implementation of dashboard with real-time data",
        amount: 150000,
        status: "in_review",
        dueDate: "2024-12-05",
        submittedDate: "2024-11-28",
        autoApproveDays: 7,
        revisionRounds: 2,
        revisionsUsed: 0,
        deliverables: [
            "React dashboard components",
            "API integration layer",
            "Unit tests (80%+ coverage)",
            "Storybook stories",
        ],
        submissions: [
            {
                id: "sub-3",
                date: "2024-11-28",
                files: ["dashboard.zip", "tests.zip"],
                message: "Dashboard v1.0 with all widgets and real-time updates",
                status: "pending",
            },
        ],
    },
    {
        id: "ms-3",
        title: "Mobile Responsive & Polish",
        description: "Mobile breakpoints, animations, and performance optimization",
        amount: 75000,
        status: "pending",
        dueDate: "2024-12-20",
        autoApproveDays: 7,
        revisionRounds: 2,
        revisionsUsed: 0,
        deliverables: [
            "Mobile breakpoints (320px, 768px, 1024px)",
            "Framer Motion animations",
            "Lighthouse 90+ scores",
            "Bundle size optimization",
        ],
        submissions: [],
    },
];
const PROJECT = {
    id: "proj-1",
    name: "ZenoPay Dashboard Redesign",
    client: "ZenoPay",
    clientEmail: "product@zenopay.in",
    description: "Complete redesign of ZenoPay merchant dashboard including design system, dashboard UI, and mobile responsiveness. 3 milestones over 6 weeks.",
    category: "Web Development",
    totalAmount: 350000,
    paidAmount: 125000,
    status: "in_progress",
    createdAt: "2024-10-15",
    milestones: MILESTONES,
};
export function ProjectDetail() {
    const [activeTab, setActiveTab] = React.useState("overview");
    const [expandedMilestone, setExpandedMilestone] = React.useState("ms-2");
    return (<div className="min-h-screen bg-paypact-bg-base">
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-sticky bg-paypact-bg-base/80 backdrop-blur-md border-b border-paypact-bg-border">
        <div className="container h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button className="p-2 rounded-sm text-paypact-text-secondary hover:text-paypact-text-primary hover:bg-paypact-bg-elevated transition-colors duration-300 ease-paypact md:hidden" aria-label="Go back">
              <ChevronLeft className="h-5 w-5"/>
            </button>
            <div>
              <h1 className="text-heading-4 text-paypact-text-primary">{PROJECT.name}</h1>
              <p className="text-body-3 text-paypact-text-muted">{PROJECT.client}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant={PROJECT.status === "completed" ? "success" : "warning"} size="md">
              {PROJECT.status.replace("_", " ")}
            </Badge>
            <Button variant="secondary" size="sm" className="gap-2">
              <MessageSquare className="h-4 w-4"/>
              Chat
            </Button>
            <Button variant="primary" size="sm" className="gap-2">
              <Plus className="h-4 w-4"/>
              Add Milestone
            </Button>
          </div>
        </div>
      </div>

      <main className="container pt-24 pb-16">
        {/* Project Header */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <p className="text-body-3 text-paypact-text-muted mb-1">Total Escrow</p>
                  <p className="text-heading-1 font-mono text-paypact-text-primary">
                    ₹{PROJECT.totalAmount.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-body-3 text-paypact-text-muted mb-1">Released</p>
                  <p className="text-heading-3 font-mono text-paypact-accent-primary">
                    ₹{PROJECT.paidAmount.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <div className="h-2 bg-paypact-bg-base rounded-full overflow-hidden">
                <div className="h-full bg-paypact-accent-primary rounded-full transition-all duration-500 ease-paypact" style={{ width: `${(PROJECT.paidAmount / PROJECT.totalAmount) * 100}%` }}/>
              </div>
              <p className="text-caption-1 text-paypact-text-muted mt-2">
                {(PROJECT.paidAmount / PROJECT.totalAmount * 100).toFixed(0)}% released • ₹{(PROJECT.totalAmount - PROJECT.paidAmount).toLocaleString("en-IN")} remaining
              </p>
            </Card>

            <Card className="p-6">
              <h3 className="text-heading-6 text-paypact-text-primary mb-4">Description</h3>
              <p className="text-body-3 text-paypact-text-secondary text-pretty">{PROJECT.description}</p>
            </Card>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <Card className="p-5">
              <h3 className="text-heading-6 text-paypact-text-primary mb-4">Project Info</h3>
              <dl className="space-y-4 text-body-3">
                <div className="flex justify-between">
                  <dt className="text-paypact-text-muted">Category</dt>
                  <dd className="text-paypact-text-primary font-medium">{PROJECT.category}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-paypact-text-muted">Client</dt>
                  <dd className="text-paypact-text-primary font-medium truncate max-w-[140px]">{PROJECT.client}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-paypact-text-muted">Client Email</dt>
                  <dd className="text-paypact-text-primary font-medium truncate max-w-[140px]">{PROJECT.clientEmail}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-paypact-text-muted">Created</dt>
                  <dd className="text-paypact-text-primary font-medium">{new Date(PROJECT.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-paypact-text-muted">Platform Fee</dt>
                  <dd className="text-paypact-text-primary font-medium">2% (₹{Math.round(PROJECT.totalAmount * 0.02).toLocaleString("en-IN")})</dd>
                </div>
              </dl>
            </Card>

            <Card className="p-5">
              <h3 className="text-heading-6 text-paypact-text-primary mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Button variant="secondary" className="w-full justify-start gap-3">
                  <Send className="h-4 w-4"/>
                  Submit Work
                </Button>
                <Button variant="secondary" className="w-full justify-start gap-3">
                  <Plus className="h-4 w-4"/>
                  Add Milestone
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-3 text-paypact-status-warning">
                  <AlertTriangle className="h-4 w-4"/>
                  Raise Dispute
                </Button>
              </div>
            </Card>
          </aside>
        </div>

        {/* Tabs */}
        <div className="border-b border-paypact-bg-border mb-6">
          <nav className="flex gap-1" aria-label="Project sections">
            {[
            { id: "overview", label: "Overview", icon: FileText },
            { id: "milestones", label: "Milestones", icon: DollarSign },
            { id: "activity", label: "Activity", icon: MessageSquare },
            { id: "settings", label: "Settings", icon: Shield },
        ].map((tab) => (<button key={tab.id} onClick={() => setActiveTab(tab.id)} className={cn("flex items-center gap-2 px-4 py-3 text-body-3 font-medium rounded-t-md transition-colors duration-300 ease-paypact border-b-2 -mb-px", activeTab === tab.id
                ? "text-paypact-accent-primary border-paypact-accent-primary"
                : "text-paypact-text-muted hover:text-paypact-text-primary border-transparent")} role="tab" aria-selected={activeTab === tab.id}>
                <tab.icon className="h-4 w-4" aria-hidden="true"/>
                {tab.label}
              </button>))}
          </nav>
        </div>

        {/* Tab Panels */}
        {activeTab === "overview" && <OverviewTab />}
        {activeTab === "milestones" && <MilestonesTab expandedMilestone={expandedMilestone} onExpand={setExpandedMilestone}/>}
        {activeTab === "activity" && <ActivityTab />}
        {activeTab === "settings" && <SettingsTab />}
      </main>
    </div>);
}
function OverviewTab() {
    return (<div className="space-y-6 scroll-reveal" role="tabpanel" aria-labelledby="overview-tab">
      {/* Milestones Summary */}
      <section aria-labelledby="milestones-summary-heading">
        <h2 id="milestones-summary-heading" className="text-heading-5 text-paypact-text-primary mb-4">Milestones</h2>
        <div className="space-y-3">
          {MILESTONES.map((ms, index) => (<Card key={ms.id} className="p-4 interactive group" variant="interactive">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-title-5 font-mono text-paypact-accent-primary bg-paypact-accent-muted px-2.5 py-1 rounded-sm">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-heading-6 text-paypact-text-primary">{ms.title}</h3>
                    <p className="text-caption-1 text-paypact-text-muted">
                      Due {new Date(ms.dueDate).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                      {ms.autoApproveDays && ms.status !== "completed" && (<>
                          <span> • </span>
                          <span className="text-paypact-accent-primary">
                            Auto-approve in {ms.status === "in_review" ? ms.autoApproveDays - (Date.now() - new Date(ms.submittedDate).getTime()) / (1000 * 60 * 60 * 24) : ms.autoApproveDays}d
                          </span>
                        </>)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-heading-6 font-mono text-paypact-accent-primary">
                    ₹{ms.amount.toLocaleString("en-IN")}
                  </span>
                  <Badge variant={ms.status === "completed" ? "success" :
                ms.status === "in_review" ? "info" :
                    ms.status === "pending" ? "default" : "warning"} size="sm">
                    {ms.status.replace("_", " ")}
                  </Badge>
                </div>
              </div>
            </Card>))}
        </div>
      </section>

      {/* Upcoming Deadlines */}
      <section aria-labelledby="deadlines-heading" className="pt-6 border-t border-paypact-bg-border">
        <h2 id="deadlines-heading" className="text-heading-5 text-paypact-text-primary mb-4">Upcoming Deadlines</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {MILESTONES.filter(m => m.status !== "completed").map((ms) => (<Card key={ms.id} className="p-4" variant="interactive">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-body-2 text-paypact-text-primary font-medium">{ms.title}</h3>
                <Badge variant={ms.status === "in_review" ? "info" : "default"} size="sm">
                  {ms.status.replace("_", " ")}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-body-3 text-paypact-text-secondary">
                  <Calendar className="h-4 w-4 text-paypact-text-muted" aria-hidden="true"/>
                  <time dateTime={ms.dueDate}>
                    {new Date(ms.dueDate).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                  </time>
                </div>
                {ms.status === "in_review" && (<div className="flex items-center gap-1.5 text-caption-1 font-mono text-paypact-accent-primary">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true"/>
                    <span>Auto-approve in {Math.max(0, Math.ceil(ms.autoApproveDays - (Date.now() - new Date(ms.submittedDate).getTime()) / (1000 * 60 * 60 * 24)))}d</span>
                  </div>)}
              </div>
            </Card>))}
        </div>
      </section>
    </div>);
}
function MilestonesTab({ expandedMilestone, onExpand, }) {
    return (<div className="space-y-6 scroll-reveal" role="tabpanel" aria-labelledby="milestones-tab">
      {MILESTONES.map((ms, index) => (<MilestoneDetailCard key={ms.id} milestone={ms} index={index} isExpanded={expandedMilestone === ms.id} onToggle={() => onExpand(expandedMilestone === ms.id ? null : ms.id)}/>))}
    </div>);
}
function MilestoneDetailCard({ milestone, index, isExpanded, onToggle, }) {
    const statusColors = {
        completed: "text-paypact-accent-primary",
        in_review: "text-paypact-status-info",
        pending: "text-paypact-text-muted",
        dispute: "text-paypact-status-warning",
    };
    return (<Card className="overflow-hidden" variant="interactive">
      {/* Header - always visible */}
      <button onClick={onToggle} className="w-full p-5 flex items-center justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paypact-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-paypact-bg-base" aria-expanded={isExpanded}>
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <span className="text-title-5 font-mono text-paypact-accent-primary bg-paypact-accent-muted px-3 py-1 rounded-sm flex-shrink-0">
            {index + 1}
          </span>
          <div className="min-w-0">
            <h3 className="text-heading-6 text-paypact-text-primary truncate">{milestone.title}</h3>
            <p className="text-caption-1 text-paypact-text-muted truncate">
              Due {new Date(milestone.dueDate).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
              {milestone.autoApproveDays && milestone.status !== "completed" && (<>
                  <span> • </span>
                  <span className="text-paypact-accent-primary">
                    Auto-approve in {milestone.status === "in_review" ? Math.max(0, Math.ceil(milestone.autoApproveDays - (Date.now() - new Date(milestone.submittedDate).getTime()) / (1000 * 60 * 60 * 24))) : milestone.autoApproveDays}d
                  </span>
                </>)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 flex-shrink-0">
          <span className="text-heading-5 font-mono text-paypact-accent-primary">
            ₹{milestone.amount.toLocaleString("en-IN")}
          </span>
          <Badge variant={milestone.status === "completed" ? "success" :
            milestone.status === "in_review" ? "info" :
                milestone.status === "pending" ? "default" : "warning"} size="sm" className={statusColors[milestone.status]}>
            {milestone.status.replace("_", " ")}
          </Badge>
          <ChevronRight className={cn("h-5 w-5 text-paypact-text-muted transition-transform duration-300 ease-paypact", isExpanded && "rotate-90")} aria-hidden="true"/>
        </div>
      </button>

      {/* Expanded content */}
      {isExpanded && (<div className="px-5 pb-5 border-t border-paypact-bg-border animate-transform-opacity">
          <div className="grid lg:grid-cols-3 gap-6 pt-4">
            {/* Details */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h4 className="text-title-1 text-paypact-text-primary mb-3">Description</h4>
                <p className="text-body-3 text-paypact-text-secondary text-pretty">{milestone.description}</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 bg-paypact-bg-base rounded-sm">
                  <p className="text-caption-1 text-paypact-text-muted">Revision Rounds</p>
                  <p className="text-body-2 text-paypact-text-primary font-medium">
                    {milestone.revisionsUsed} / {milestone.revisionRounds} used
                  </p>
                </div>
                <div className="p-4 bg-paypact-bg-base rounded-sm">
                  <p className="text-caption-1 text-paypact-text-muted">Auto-approve</p>
                  <p className="text-body-2 text-paypact-text-primary font-medium">
                    {milestone.autoApproveDays} days
                  </p>
                </div>
              </div>

              {/* Deliverables */}
              <div>
                <h4 className="text-title-1 text-paypact-text-primary mb-3">Deliverables</h4>
                <ul className="space-y-2" role="list">
                  {milestone.deliverables.map((deliverable, i) => (<li key={i} className="flex items-center gap-3 p-3 bg-paypact-bg-base rounded-sm">
                      <CheckCircle2 className="h-5 w-5 text-paypact-accent-primary flex-shrink-0" aria-hidden="true"/>
                      <span className="text-body-3 text-paypact-text-secondary">{deliverable}</span>
                    </li>))}
                </ul>
              </div>

              {/* Submissions */}
              <div>
                <h4 className="text-title-1 text-paypact-text-primary mb-3">Submissions</h4>
                {milestone.submissions.length > 0 ? (<div className="space-y-3">
                    {milestone.submissions.map((sub) => (<Card key={sub.id} className="p-4" variant="default">
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-paypact-bg-base flex items-center justify-center">
                              <FileText className="h-5 w-5 text-paypact-text-muted" aria-hidden="true"/>
                            </div>
                            <div>
                              <p className="text-body-3 text-paypact-text-primary font-medium">{sub.message}</p>
                              <p className="text-caption-1 text-paypact-text-muted">
                                {new Date(sub.date).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                              </p>
                            </div>
                          </div>
                          <Badge variant={sub.status === "approved" ? "success" :
                        sub.status === "pending" ? "info" : "warning"} size="sm">
                            {sub.status}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {sub.files.map((file) => (<span key={file} className="badge bg-paypact-bg-base border-paypact-bg-border-hover text-paypact-text-secondary flex items-center gap-1.5">
                              <Paperclip className="h-3.5 w-3.5" aria-hidden="true"/>
                              {file}
                            </span>))}
                        </div>
                      </Card>))}
                  </div>) : (<div className="p-6 text-center bg-paypact-bg-base rounded-sm">
                    <Send className="h-12 w-12 text-paypact-bg-border mx-auto mb-3" aria-hidden="true"/>
                    <p className="text-body-3 text-paypact-text-muted">No submissions yet</p>
                    <Button variant="primary" size="sm" className="mt-3 gap-2">
                      <Send className="h-4 w-4"/>
                      Submit Work
                    </Button>
                  </div>)}
              </div>
            </div>

            {/* Actions sidebar */}
            <div className="space-y-4">
              <Card className="p-4">
                <h4 className="text-title-1 text-paypact-text-primary mb-3">Actions</h4>
                <div className="space-y-2">
                  {milestone.status === "pending" && (<Button variant="primary" className="w-full justify-start gap-2" size="sm">
                      <Send className="h-4 w-4"/>
                      Submit Work
                    </Button>)}
                  {milestone.status === "in_review" && (<>
                      <Button variant="success" className="w-full justify-start gap-2" size="sm">
                        <Check className="h-4 w-4"/>
                        Approve & Release
                      </Button>
                      <Button variant="secondary" className="w-full justify-start gap-2" size="sm">
                        <RotateCcw className="h-4 w-4"/>
                        Request Revision
                      </Button>
                    </>)}
                  {milestone.status !== "completed" && (<Button variant="ghost" className="w-full justify-start gap-2 text-paypact-status-warning" size="sm">
                      <AlertTriangle className="h-4 w-4"/>
                      Raise Dispute
                    </Button>)}
                  <Button variant="ghost" className="w-full justify-start gap-2" size="sm">
                    <MessageSquare className="h-4 w-4"/>
                    Message Client
                  </Button>
                </div>
              </Card>

              {/* Timeline */}
              <Card className="p-4">
                <h4 className="text-title-1 text-paypact-text-primary mb-3">Timeline</h4>
                <div className="space-y-3 text-body-3">
                  <div className="flex items-center gap-2 text-paypact-text-secondary">
                    <div className="w-2 h-2 rounded-full bg-paypact-accent-primary flex-shrink-0"/>
                    <span>Created</span>
                  </div>
                  {milestone.submittedDate && (<div className="flex items-center gap-2 text-paypact-text-secondary">
                      <div className="w-2 h-2 rounded-full bg-paypact-status-info flex-shrink-0"/>
                      <span>Submitted {new Date(milestone.submittedDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}</span>
                    </div>)}
                  {milestone.approvedDate && (<div className="flex items-center gap-2 text-paypact-accent-primary">
                      <div className="w-2 h-2 rounded-full bg-paypact-accent-primary flex-shrink-0"/>
                      <span>Approved {new Date(milestone.approvedDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}</span>
                    </div>)}
                  {milestone.status === "pending" && (<div className="flex items-center gap-2 text-paypact-text-muted">
                      <div className="w-2 h-2 rounded-full bg-paypact-bg-border flex-shrink-0"/>
                      <span>Waiting for submission</span>
                    </div>)}
                </div>
              </Card>
            </div>
          </div>
        </div>)}
    </Card>);
}
function ActivityTab() {
    const activities = [
        { type: "submission", message: "Submitted work for Dashboard UI Implementation", time: "2h ago", milestone: "Milestone 2" },
        { type: "comment", message: "Client commented on Design System v1", time: "5h ago", milestone: "Milestone 1" },
        { type: "approval", message: "Milestone 1 approved — ₹1,25,000 released", time: "2 days ago", milestone: "Milestone 1" },
        { type: "submission", message: "Submitted revision for Design System v1", time: "3 days ago", milestone: "Milestone 1" },
        { type: "revision", message: "Client requested revision on Design System v1", time: "4 days ago", milestone: "Milestone 1" },
        { type: "submission", message: "Submitted work for Design System v1", time: "5 days ago", milestone: "Milestone 1" },
        { type: "creation", message: "Project created", time: "Nov 15, 2024", milestone: "—" },
    ];
    return (<div className="space-y-4 scroll-reveal" role="tabpanel" aria-labelledby="activity-tab">
      {activities.map((activity, index) => (<Card key={index} className="p-4" variant="default">
          <div className="flex items-start gap-4">
            <div className={cn("flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center", activity.type === "approval" && "bg-paypact-accent-muted text-paypact-accent-primary", activity.type === "submission" && "bg-paypact-status-info/20 text-paypact-status-info", activity.type === "revision" && "bg-paypact-status-warning/20 text-paypact-status-warning", activity.type === "comment" && "bg-paypact-bg-overlay text-paypact-text-muted", activity.type === "creation" && "bg-paypact-accent-muted text-paypact-accent-primary")}>
              {activity.type === "approval" && <CheckCircle2 className="h-5 w-5"/>}
              {activity.type === "submission" && <Send className="h-5 w-5"/>}
              {activity.type === "revision" && <RotateCcw className="h-5 w-5"/>}
              {activity.type === "comment" && <MessageSquare className="h-5 w-5"/>}
              {activity.type === "creation" && <FileText className="h-5 w-5"/>}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-body-3 text-paypact-text-secondary">{activity.message}</p>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-caption-1 text-paypact-text-muted">{activity.time}</span>
                <span className="text-caption-1 text-paypact-text-muted text-paypact-accent-primary">{activity.milestone}</span>
              </div>
            </div>
          </div>
        </Card>))}
    </div>);
}
function SettingsTab() {
    return (<div className="max-w-2xl space-y-6 scroll-reveal" role="tabpanel" aria-labelledby="settings-tab">
      <Card className="p-6">
        <h3 className="text-heading-5 text-paypact-text-primary mb-6">Project Settings</h3>
        <div className="space-y-6">
          <div>
            <label className="label" htmlFor="project-name">Project Name</label>
            <Input id="project-name" defaultValue={PROJECT.name} disabled/>
            <p className="text-caption-2 text-paypact-text-muted mt-1">Project name cannot be changed after creation</p>
          </div>

          <div>
            <label className="label" htmlFor="project-description">Description</label>
            <textarea id="project-description" className="input min-h-[100px] resize-y font-sans" defaultValue={PROJECT.description} disabled/>
          </div>

          <div className="pt-6 border-t border-paypact-bg-border">
            <h4 className="text-title-1 text-paypact-text-primary mb-4">Danger Zone</h4>
            <div className="flex items-center justify-between p-4 bg-paypact-status-error/10 border border-paypact-status-error/30 rounded-sm">
              <div>
                <p className="text-body-3 text-paypact-status-error font-medium">Archive Project</p>
                <p className="text-caption-1 text-paypact-text-muted">This will hide the project from your dashboard. Active milestones will continue.</p>
              </div>
              <Button variant="destructive" size="sm">Archive</Button>
            </div>
          </div>
        </div>
      </Card>
    </div>);
}
