import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Eye, EyeOff, CheckCircle2, Shield, ArrowRight, Plus, } from "lucide-react";
const loginSchema = z.object({
    email: z.string().email("Valid email required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    remember: z.boolean().optional(),
});
const signupSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Valid email required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
    role: z.enum(["freelancer", "client"]),
    terms: z.boolean().refine((v) => v === true, "You must accept the terms"),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});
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
const FEATURES = [
    { icon: Shield, title: "100% Upfront Escrow", desc: "Client deposits full amount before work starts" },
    { icon: CheckCircle2, title: "7-Day Auto-Approve", desc: "Auto-releases funds if client goes silent" },
    { icon: Plus, title: "2 Revision Rounds", desc: "Capped revisions per milestone no scope creep" },
    { icon: ArrowRight, title: "2% Flat Fee", desc: "No subscriptions no hidden charges" },
];
export function Login() {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = React.useState(false);
    const [isLoading, setIsLoading] = React.useState(false);
    const { register, handleSubmit, formState: { errors }, } = useForm({
        resolver: zodResolver(loginSchema),
    });
    const onSubmit = async (data) => {
        setIsLoading(true);
        await new Promise((r) => setTimeout(r, 1500));
        setIsLoading(false);
        navigate("/dashboard");
    };
    return (<AuthLayout title="Welcome back" subtitle="Sign in to your PayPact account" action={<>
          <p className="text-body-3 text-paypact-text-muted">
            Don't have an account?{" "}
            <Link to="/signup" className="text-paypact-accent-primary hover:underline font-medium">
              Sign up
            </Link>
          </p>
        </>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <Input label="Email" type="email" placeholder="you@company.com" error={errors.email?.message} {...register("email")}/>

        <div className="relative">
          <Input label="Password" type={showPassword ? "text" : "password"} placeholder="••••••••" error={errors.password?.message} {...register("password")}/>
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-9 text-paypact-text-muted hover:text-paypact-text-primary" aria-label={showPassword ? "Hide password" : "Show password"}>
            {showPassword ? <EyeOff className="h-5 w-5"/> : <Eye className="h-5 w-5"/>}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 rounded-sm border-paypact-bg-border bg-paypact-bg-base text-paypact-accent-primary focus:ring-paypact-accent-primary" {...register("remember")}/>
            <span className="text-body-3 text-paypact-text-secondary">Remember me</span>
          </label>
          <Link to="/forgot-password" className="text-body-3 text-paypact-accent-primary hover:underline font-medium">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" variant="primary" className="w-full" loading={isLoading}>
          Sign in
        </Button>
      </form>
    </AuthLayout>);
}
export function Signup() {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = React.useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
    const [isLoading, setIsLoading] = React.useState(false);
    const { register, handleSubmit, watch, formState: { errors }, } = useForm({
        resolver: zodResolver(signupSchema),
    });
    const password = watch("password");
    const onSubmit = async (data) => {
        setIsLoading(true);
        await new Promise((r) => setTimeout(r, 1500));
        setIsLoading(false);
        navigate("/dashboard");
    };
    return (<AuthLayout title="Create your account" subtitle="Start protecting your payments today" action={<>
          <p className="text-body-3 text-paypact-text-muted">
            Already have an account?{" "}
            <Link to="/login" className="text-paypact-accent-primary hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <Input label="Full Name" placeholder="Priya Sharma" error={errors.name?.message} {...register("name")}/>

        <Input label="Email" type="email" placeholder="you@company.com" error={errors.email?.message} {...register("email")}/>

        <div className="relative">
          <Input label="Password" type={showPassword ? "text" : "password"} placeholder="••••••••" error={errors.password?.message} {...register("password")}/>
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-9 text-paypact-text-muted hover:text-paypact-text-primary" aria-label={showPassword ? "Hide password" : "Show password"}>
            {showPassword ? <EyeOff className="h-5 w-5"/> : <Eye className="h-5 w-5"/>}
          </button>
        </div>

        <div className="relative">
          <Input label="Confirm Password" type={showConfirmPassword ? "text" : "password"} placeholder="••••••••" error={errors.confirmPassword?.message} {...register("confirmPassword")}/>
          <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-9 text-paypact-text-muted hover:text-paypact-text-primary" aria-label={showConfirmPassword ? "Hide password" : "Show password"}>
            {showConfirmPassword ? <EyeOff className="h-5 w-5"/> : <Eye className="h-5 w-5"/>}
          </button>
        </div>

        {password && (<div className="p-4 bg-paypact-bg-base rounded-sm border border-paypact-bg-border">
            <p className="text-caption-1 text-paypact-text-muted mb-2">Password strength</p>
            <div className="h-1.5 bg-paypact-bg-border rounded-full overflow-hidden">
              <div className="h-full bg-paypact-accent-primary transition-all duration-300 ease-paypact" style={{ width: `${Math.min(password.length / 16, 1) * 100}%` }}/>
            </div>
            <p className="text-caption-2 text-paypact-text-muted mt-1">
              {password.length < 8 ? "Too short" : password.length < 12 ? "Medium" : "Strong"}
            </p>
          </div>)}

        <div>
          <label className="label">I'm a</label>
          <div className="grid grid-cols-2 gap-3">
            {["freelancer", "client"].map((role) => (<label key={role} className={cn("flex flex-col items-center p-4 border-2 rounded-md cursor-pointer", watch("role") === role
                ? "border-paypact-accent-primary bg-paypact-accent-muted"
                : "border-paypact-bg-border hover:border-paypact-accent-primary")}>
                <input type="radio" value={role} className="sr-only" {...register("role")}/>
                <span className={cn("text-body-3 font-medium", watch("role") === role ? "text-paypact-accent-primary" : "text-paypact-text-secondary")}>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </span>
              </label>))}
          </div>
          {errors.role && <p className="error-message mt-1">{errors.role.message}</p>}
        </div>

        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" className="w-4 h-4 mt-0.5 rounded-sm border-paypact-bg-border bg-paypact-bg-base text-paypact-accent-primary focus:ring-paypact-accent-primary" {...register("terms")}/>
          <div className="text-body-3 text-paypact-text-secondary">
            I agree to the{" "}
            <Link to="/terms" className="text-paypact-accent-primary hover:underline">Terms of Service</Link>
            {" and "}
            <Link to="/privacy" className="text-paypact-accent-primary hover:underline">Privacy Policy</Link>
          </div>
        </label>
        {errors.terms && <p className="error-message mt-1">{errors.terms.message}</p>}

        <Button type="submit" variant="primary" className="w-full" loading={isLoading}>
          Create account
          <ArrowRight className="h-4 w-4"/>
        </Button>
      </form>
    </AuthLayout>);
}
function AuthLayout({ title, subtitle, action, children, }) {
    return (<div className="min-h-screen bg-paypact-bg-base">
      <div className="fixed top-0 left-0 right-0 z-sticky bg-paypact-bg-base/80 backdrop-blur-md border-b border-paypact-bg-border">
        <div className="container h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-heading-4 text-paypact-text-primary" aria-label="PayPact Home">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true" className="text-paypact-accent-primary">
              <rect width="32" height="32" rx="8" fill="currentColor"/>
              <path d="M10 16L14 20L22 12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="text-heading-4 text-paypact-text-primary font-bold tracking-tight">PayPact</span>
          </Link>
          <span className="text-body-3 text-paypact-text-muted font-mono">
            {children ? "Sign In" : "Sign Up"}
          </span>
        </div>
      </div>

      <main className="container pt-32 pb-16">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-heading-2 text-paypact-text-primary mb-2">{title}</h1>
            <p className="text-body-2 text-paypact-text-muted">{subtitle}</p>
          </div>

          <Card className="p-8">{children}</Card>

          <div className="mt-8 pt-6 border-t border-paypact-bg-border">
            {action}
          </div>

          <div className="mt-6 text-center text-caption-1 text-paypact-text-muted">
            <div className="flex items-center justify-center gap-6">
              {FEATURES.map((feature) => (<div key={feature.title} className="flex items-center gap-1.5">
                  <feature.icon className="h-3.5 w-3.5 text-paypact-accent-primary" aria-hidden="true"/>
                  <span className="text-caption-1 text-paypact-text-muted">{feature.title.split(" ")[0]}</span>
                </div>))}
            </div>
          </div>
        </div>
      </main>
    </div>);
}
