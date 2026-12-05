import * as React from "react";
import { useForm, useFieldArray, FormProvider, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { ChevronLeft, ChevronRight, CheckCircle2, XCircle, Plus, Trash2, DollarSign, FileText, Shield, ArrowRight, } from "lucide-react";
const milestoneSchema = z.object({
    title: z.string().min(3, "Title must be at least 3 characters"),
    description: z.string().min(20, "Description must be at least 20 characters"),
    amount: z.number().min(100, "Minimum 100"),
    dueDays: z.number().min(1, "At least 1 day").max(90, "Max 90 days"),
    autoApproveDays: z.number().min(7, "Minimum 7 days").max(30, "Max 30 days"),
    revisionRounds: z.number().min(1, "At least 1 round").max(5, "Max 5 rounds"),
    deliverables: z.array(z.string().min(3)).min(1, "At least 1 deliverable"),
});
const projectSchema = z.object({
    name: z.string().min(3, "Project name must be at least 3 characters"),
    clientEmail: z.string().email("Valid email required"),
    description: z.string().min(50, "Description must be at least 50 characters"),
    category: z.string().min(1, "Select a category"),
    milestones: z.array(milestoneSchema).min(1, "At least 1 milestone required"),
});
const STEPS = [
    { id: "project", label: "Project Details", icon: FileText },
    { id: "milestones", label: "Milestones", icon: DollarSign },
    { id: "review", label: "Review & Send", icon: Shield },
];
const CATEGORIES = [
    "Web Development",
    "Mobile Development",
    "UI/UX Design",
    "Backend & API",
    "DevOps & Cloud",
    "Data & AI",
    "Blockchain",
    "QA & Testing",
    "Technical Writing",
    "Other",
];
const AUTO_APPROVE_OPTIONS = [
    { value: 7, label: "7 days (recommended)" },
    { value: 14, label: "14 days" },
    { value: 30, label: "30 days" },
];
const REVISION_OPTIONS = [
    { value: 2, label: "2 rounds (recommended)" },
    { value: 1, label: "1 round" },
    { value: 3, label: "3 rounds" },
];
const DUE_DAYS_OPTIONS = [7, 14, 21, 30, 45, 60, 90];
export function ProjectCreation() {
    const [currentStep, setCurrentStep] = React.useState(0);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const methods = useForm({
        resolver: zodResolver(projectSchema),
        defaultValues: {
            name: "",
            clientEmail: "",
            description: "",
            category: "",
            milestones: [
                {
                    title: "",
                    description: "",
                    amount: 0,
                    dueDays: 14,
                    autoApproveDays: 7,
                    revisionRounds: 2,
                    deliverables: [""],
                },
            ],
        },
    });
    const { control, handleSubmit, watch, formState: { errors } } = methods;
    const totalAmount = watch("milestones", { nest: true })?.reduce((sum, m) => sum + (m.amount || 0), 0) || 0;
    const canProceed = () => {
        if (currentStep === 0) {
            return !!watch("name") && !!watch("clientEmail") && !!watch("category");
        }
        if (currentStep === 1) {
            const ms = watch("milestones", { nest: true }) || [];
            return ms.length > 0 && ms.every((m) => m.title && m.amount > 0);
        }
        return true;
    };
    const onSubmit = async (data) => {
        setIsSubmitting(true);
        await new Promise((r) => setTimeout(r, 1500));
        console.log("Project created:", data);
        setIsSubmitting(false);
    };
    return (<FormProvider {...methods}>
      <div className="min-h-screen bg-paypact-bg-base">
        <div className="fixed top-0 left-0 right-0 z-sticky bg-paypact-bg-base/80 backdrop-blur-md border-b border-paypact-bg-border">
          <div className="container">
            <div className="h-16 flex items-center justify-between">
              <h1 className="text-heading-4 text-paypact-text-primary">Create Project</h1>
              <div className="hidden md:flex items-center gap-4 mx-auto">
                {STEPS.map((step, index) => (<React.Fragment key={step.id}>
                    <div className="flex items-center gap-2">
                      <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-caption-1 font-semibold transition-all duration-300 ease-paypact", index < currentStep
                ? "bg-paypact-accent-primary text-paypact-text-inverse"
                : index === currentStep
                    ? "bg-paypact-accent-muted text-paypact-accent-primary border border-paypact-accent-primary"
                    : "bg-paypact-bg-elevated text-paypact-text-muted border border-paypact-bg-border")}>
                        {index < currentStep ? (<CheckCircle2 className="h-5 w-5"/>) : (index + 1)}
                      </div>
                      <span className={cn("text-body-4 font-medium hidden sm:block", index <= currentStep
                ? "text-paypact-text-primary"
                : "text-paypact-text-muted")}>
                        {step.label}
                      </span>
                    </div>
                    {index < STEPS.length - 1 && (<div className={cn("w-16 h-0.5 rounded-full", index < currentStep
                    ? "bg-paypact-accent-primary"
                    : "bg-paypact-bg-border")}/>)}
                  </React.Fragment>))}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-body-3 text-paypact-text-muted font-mono">
                  {currentStep + 1} / {STEPS.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        <main className="container pt-24 pb-16">
          <form onSubmit={handleSubmit(onSubmit)} className="max-w-3xl mx-auto">
            <div className="md:hidden mb-8">
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {STEPS.map((step, index) => (<div key={step.id} className={cn("flex flex-col items-center gap-1.5 flex-shrink-0 px-4", index <= currentStep
                ? "text-paypact-accent-primary"
                : "text-paypact-text-muted")}>
                    <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-caption-1 font-semibold border-2 transition-all duration-300 ease-paypact", index < currentStep
                ? "bg-paypact-accent-primary border-paypact-accent-primary text-paypact-text-inverse"
                : index === currentStep
                    ? "bg-paypact-accent-muted border-paypact-accent-primary text-paypact-accent-primary"
                    : "bg-paypact-bg-elevated border-paypact-bg-border text-paypact-text-muted")}>
                      {index < currentStep ? <CheckCircle2 className="h-5 w-5"/> : index + 1}
                    </div>
                    <span className="text-caption-2 font-medium whitespace-nowrap">{step.label}</span>
                  </div>))}
              </div>
            </div>

            <div className="scroll-reveal" style={{ animationDelay: '100ms' }}>
              {currentStep === 0 && <ProjectDetailsStep />}
              {currentStep === 1 && <MilestonesStep />}
              {currentStep === 2 && <ReviewStep totalAmount={totalAmount}/>}
            </div>

            <div className="mt-8 flex items-center justify-between pt-6 border-t border-paypact-bg-border scroll-reveal" style={{ animationDelay: '200ms' }}>
              <Button type="button" variant="secondary" onClick={() => setCurrentStep((p) => Math.max(0, p - 1))} disabled={currentStep === 0} className="gap-2">
                <ChevronLeft className="h-4 w-4"/>
                Back
              </Button>

              <div className="flex items-center gap-3">
                {currentStep < STEPS.length - 1 ? (<Button type="button" variant="primary" onClick={() => canProceed() && setCurrentStep((p) => p + 1)} disabled={!canProceed()} className="gap-2">
                    Next
                    <ChevronRight className="h-4 w-4"/>
                  </Button>) : (<Button type="submit" variant="primary" loading={isSubmitting} className="gap-2">
                    Create Project
                    <ArrowRight className="h-4 w-4"/>
                  </Button>)}
              </div>
            </div>
          </form>
        </main>
      </div>
    </FormProvider>);
}
function ProjectDetailsStep() {
    const { register, errors } = useForm();
    return (<div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-paypact-accent-muted text-paypact-accent-primary flex items-center justify-center">
            <FileText className="h-5 w-5" aria-hidden="true"/>
          </div>
          <div>
            <h2 className="text-heading-5 text-paypact-text-primary">Project Details</h2>
            <p className="text-body-3 text-paypact-text-muted">Basic information about the project</p>
          </div>
        </div>

        <div className="space-y-5">
          <Input label="Project Name" placeholder="e.g., ZenoPay Dashboard Redesign" error={errors.name?.message} {...register("name")}/>

          <Input label="Client Email" type="email" placeholder="client@company.com" error={errors.clientEmail?.message} {...register("clientEmail")}/>

          <div>
            <label className="label" htmlFor="category">
              Category
            </label>
            <select id="category" className="input" {...register("category")}>
              <option value="">Select category</option>
              {CATEGORIES.map((cat) => (<option key={cat} value={cat}>{cat}</option>))}
            </select>
            {errors.category && (<p className="error-message">{errors.category.message}</p>)}
          </div>

          <div>
            <label className="label" htmlFor="description">
              Project Description
            </label>
            <textarea id="description" className="input min-h-[120px] resize-y font-sans" placeholder="Describe the project scope, tech stack, expectations, and any important details..." {...register("description")}/>
            {errors.description && (<p className="error-message">{errors.description.message}</p>)}
            <p className="text-caption-2 text-paypact-text-muted mt-1">
              Minimum 50 characters. Be specific this becomes the contract scope.
            </p>
          </div>
        </div>
      </Card>

      <Card variant="elevated" className="p-5 bg-paypact-accent-muted/20 border-paypact-accent-primary/30">
        <div className="flex items-start gap-3">
          <Shield className="h-5 w-5 text-paypact-accent-primary flex-shrink-0 mt-0.5" aria-hidden="true"/>
          <div>
            <h3 className="text-title-1 text-paypact-text-primary mb-1">How PayPact Protects You</h3>
            <ul className="space-y-1 text-body-3 text-paypact-text-secondary">
              <li>100% upfront escrow before work starts</li>
              <li>7-day auto-approve timer (customizable)</li>
              <li>2 revision rounds per milestone (capped)</li>
              <li>Immutable audit log for disputes</li>
              <li>2% platform fee on release only</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>);
}
function MilestonesStep() {
    const { control, watch } = useForm();
    const { fields: milestones, append, remove } = useFieldArray({
        control,
        name: "milestones",
    });
    return (<div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-heading-5 text-paypact-text-primary">Milestones</h2>
          <p className="text-body-3 text-paypact-text-muted">Define deliverables, amounts, and timelines</p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={() => append({
            title: "",
            description: "",
            amount: 0,
            dueDays: 14,
            autoApproveDays: 7,
            revisionRounds: 2,
            deliverables: [""],
        })} className="gap-2">
          <Plus className="h-4 w-4"/>
          Add Milestone
        </Button>
      </div>

      {milestones.map((_, index) => (<MilestoneCard key={index} index={index} control={control} remove={() => remove(index)} isLast={index === milestones.length - 1}/>))}

      {milestones.length === 0 && (<Card className="p-8 text-center">
          <Plus className="h-12 w-12 text-paypact-bg-border mx-auto mb-4" aria-hidden="true"/>
          <h3 className="text-heading-6 text-paypact-text-secondary mb-2">No milestones yet</h3>
          <p className="text-body-3 text-paypact-text-muted">Add your first milestone to get started</p>
        </Card>)}
    </div>);
}
function MilestoneCard({ index, control, remove, isLast, }) {
    const { fields: deliverables, append: appendDeliverable, remove: removeDeliverable } = useFieldArray({
        control,
        name: `milestones.${index}.deliverables`,
    });
    return (<Card className="p-5 relative" style={{ borderLeft: '3px solid var(--color-paypact-accent-primary)' }}>
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <span className="text-title-5 font-mono text-paypact-accent-primary bg-paypact-accent-muted px-3 py-1 rounded-sm">
            {index + 1}
          </span>
          <div>
            <h3 className="text-heading-6 text-paypact-text-primary">Milestone {index + 1}</h3>
            <p className="text-caption-1 text-paypact-text-muted">Define what gets delivered and when</p>
          </div>
        </div>
        {milestones.length > 1 && (<button type="button" onClick={remove} className="p-1.5 rounded-sm text-paypact-text-muted hover:text-paypact-status-error hover:bg-paypact-status-error/10 transition-colors duration-300 ease-paypact" aria-label={`Remove milestone ${index + 1}`}>
            <Trash2 className="h-4 w-4" aria-hidden="true"/>
          </button>)}
      </div>

      <div className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Controller name={`milestones.${index}.title`} control={control} rules={{ required: "Title is required", minLength: { value: 3, message: "At least 3 characters" } }} render={({ field }) => (<Input label="Title" placeholder="e.g., Design System v1" error={field.error?.message} {...field}/>)}/>

          <Controller name={`milestones.${index}.amount`} control={control} rules={{ required: "Amount is required", min: { value: 100, message: "Minimum 100" } }} render={({ field }) => (<Input label="Amount (INR)" type="number" min="100" step="100" placeholder="50000" error={field.error?.message} value={field.value || ""} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : 0)}/>)}/>
        </div>

        <Controller name={`milestones.${index}.description`} control={control} rules={{ required: "Description is required", minLength: { value: 20, message: "At least 20 characters" } }} render={({ field }) => (<Input label="Description" placeholder="Detailed description of what this milestone covers..." error={field.error?.message} {...field}/>)}/>

        <div className="grid sm:grid-cols-3 gap-4">
          <Controller name={`milestones.${index}.dueDays`} control={control} rules={{ required: "Required", min: { value: 1, message: "At least 1 day" } }} render={({ field }) => (<div>
                <label className="label">Due in (days)</label>
                <select className="input" value={field.value} onChange={(e) => field.onChange(Number(e.target.value))}>
                  {DUE_DAYS_OPTIONS.map((d) => (<option key={d} value={d}>{d} days</option>))}
                </select>
                {field.error && <p className="error-message">{field.error.message}</p>}
              </div>)}/>

          <Controller name={`milestones.${index}.autoApproveDays`} control={control} rules={{ required: "Required", min: { value: 7, message: "Minimum 7 days" } }} render={({ field }) => (<div>
                <label className="label">Auto-approve</label>
                <select className="input" value={field.value} onChange={(e) => field.onChange(Number(e.target.value))}>
                  {AUTO_APPROVE_OPTIONS.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                </select>
              </div>)}/>

          <Controller name={`milestones.${index}.revisionRounds`} control={control} rules={{ required: "Required", min: { value: 1, message: "At least 1 round" } }} render={({ field }) => (<div>
                <label className="label">Revision Rounds</label>
                <select className="input" value={field.value} onChange={(e) => field.onChange(Number(e.target.value))}>
                  {REVISION_OPTIONS.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                </select>
              </div>)}/>
        </div>

        <div>
          <label className="label">Deliverables</label>
          <div className="space-y-2">
            {deliverables.map((deliverable, dIndex) => (<div key={deliverable.id} className="flex items-center gap-2">
                <Controller name={`milestones.${index}.deliverables.${dIndex}`} control={control} rules={{ required: "Required", minLength: { value: 3, message: "At least 3 characters" } }} render={({ field }) => (<Input placeholder={`Deliverable ${dIndex + 1}`} className="flex-1" error={field.error?.message} {...field}/>)}/>
                {deliverables.length > 1 && (<button type="button" onClick={() => removeDeliverable(dIndex)} className="p-1.5 rounded-sm text-paypact-text-muted hover:text-paypact-status-error hover:bg-paypact-status-error/10 transition-colors duration-300 ease-paypact" aria-label={`Remove deliverable ${dIndex + 1}`}>
                    <XCircle className="h-4 w-4" aria-hidden="true"/>
                  </button>)}
              </div>))}
            <button type="button" onClick={() => appendDeliverable("")} className="btn-secondary text-button-sm gap-2">
              <Plus className="h-4 w-4"/>
              Add Deliverable
            </button>
          </div>
        </div>
      </div>
    </Card>);
}
function ReviewStep({ totalAmount, }) {
    const { watch } = useForm();
    const formData = watch();
    const milestones = formData.milestones || [];
    return (<div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-paypact-accent-muted text-paypact-accent-primary flex items-center justify-center">
            <Shield className="h-5 w-5" aria-hidden="true"/>
          </div>
          <div>
            <h2 className="text-heading-5 text-paypact-text-primary">Review & Send</h2>
            <p className="text-body-3 text-paypact-text-muted">Verify everything before creating the project</p>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 bg-paypact-bg-base rounded-sm">
              <p className="text-caption-1 text-paypact-text-muted">Project Name</p>
              <p className="text-body-2 text-paypact-text-primary font-medium">{formData.name || "—"}</p>
            </div>
            <div className="p-4 bg-paypact-bg-base rounded-sm">
              <p className="text-caption-1 text-paypact-text-muted">Client</p>
              <p className="text-body-2 text-paypact-text-primary font-medium">{formData.clientEmail || "—"}</p>
            </div>
          </div>

          <div className="p-4 bg-paypact-bg-base rounded-sm">
            <p className="text-caption-1 text-paypact-text-muted">Category</p>
            <p className="text-body-2 text-paypact-text-primary font-medium">{formData.category || "—"}</p>
          </div>

          <div className="p-4 bg-paypact-bg-base rounded-sm">
            <p className="text-caption-1 text-paypact-text-muted">Description</p>
            <p className="text-body-3 text-paypact-text-secondary line-clamp-3">{formData.description || "—"}</p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-heading-6 text-paypact-text-primary mb-4">Milestones ({milestones.length})</h3>
        <div className="space-y-3 mb-4">
          {milestones.map((m, i) => (<div key={i} className="flex items-center justify-between p-3 bg-paypact-bg-base rounded-sm">
              <div className="flex items-center gap-3">
                <span className="text-title-5 font-mono text-paypact-accent-primary bg-paypact-accent-muted px-2.5 py-1 rounded-sm">
                  {i + 1}
                </span>
                <div>
                  <p className="text-body-3 text-paypact-text-primary font-medium">{m.title}</p>
                  <p className="text-caption-1 text-paypact-text-muted">
                    Due in {m.dueDays}d Auto-approve {m.autoApproveDays}d {m.revisionRounds} revisions
                  </p>
                </div>
              </div>
              <span className="text-heading-6 font-mono text-paypact-accent-primary">
                {m.amount.toLocaleString("en-IN")}
              </span>
            </div>))}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-paypact-bg-border">
          <span className="text-heading-5 text-paypact-text-secondary">Total Escrow</span>
          <span className="text-heading-2 font-mono text-paypact-accent-primary">
            {totalAmount.toLocaleString("en-IN")}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2 text-caption-1 text-paypact-text-muted flex-wrap">
          <span className="text-paypact-accent-primary">2% fee</span>
          <span>•</span>
          <span>Est. platform fee: {Math.round(totalAmount * 0.02).toLocaleString("en-IN")}</span>
          <span>•</span>
          <span>You receive: {(totalAmount * 0.98).toLocaleString("en-IN")}</span>
        </div>
      </Card>

      <Card variant="elevated" className="p-5 bg-paypact-accent-muted/20 border-paypact-accent-primary/30">
        <div className="flex items-start gap-3">
          <Shield className="h-5 w-5 text-paypact-accent-primary flex-shrink-0 mt-0.5" aria-hidden="true"/>
          <div>
            <h3 className="text-title-1 text-paypact-text-primary mb-2">What happens next?</h3>
            <ul className="space-y-1 text-body-3 text-paypact-text-secondary">
              <li>Client receives email invitation to fund escrow</li>
              <li>Funds held securely until you submit work</li>
              <li>7-day auto-approve protects against ghosting</li>
              <li>2% fee only on released funds</li>
              <li>Dispute resolution in 48 hours if needed</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>);
}
