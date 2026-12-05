import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { Benefits } from "@/components/sections/Benefits";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { TaglineReveal } from "@/components/sections/TaglineReveal";
import { SocialProof } from "@/components/sections/SocialProof";
import { FAQ } from "@/components/sections/FAQ";
import { FinalCTA } from "@/components/sections/FinalCTA";
import { Dashboard } from "@/pages/Dashboard";
import { ProjectCreation } from "@/pages/ProjectCreation";
import { ProjectDetail } from "@/pages/ProjectDetail";
import { Login, Signup } from "@/pages/Auth";
function LandingPage() {
    return (<>
      <Navbar />
      <main id="main-content">
        <Hero />
        <Benefits />
        <HowItWorks />
        <TaglineReveal />
        <SocialProof />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </>);
}
function App() {
    return (<BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />}/>
        <Route path="/dashboard" element={<Dashboard />}/>
        <Route path="/projects/new" element={<ProjectCreation />}/>
        <Route path="/projects/:id" element={<ProjectDetail />}/>
        <Route path="/login" element={<Login />}/>
        <Route path="/signup" element={<Signup />}/>
        <Route path="/demo" element={<div className="min-h-screen flex items-center justify-center bg-paypact-bg-base"><div className="text-center"><h1 className="text-heading-1">Demo</h1><p className="text-body-2 text-paypact-text-secondary mt-4">Coming soon</p></div></div>}/>
        <Route path="/pricing" element={<div className="min-h-screen flex items-center justify-center bg-paypact-bg-base"><div className="text-center"><h1 className="text-heading-1">Pricing</h1><p className="text-body-2 text-paypact-text-secondary mt-4">Coming soon</p></div></div>}/>
        <Route path="/docs" element={<div className="min-h-screen flex items-center justify-center bg-paypact-bg-base"><div className="text-center"><h1 className="text-heading-1">Documentation</h1><p className="text-body-2 text-paypact-text-secondary mt-4">Coming soon</p></div></div>}/>
        <Route path="/blog" element={<div className="min-h-screen flex items-center justify-center bg-paypact-bg-base"><div className="text-center"><h1 className="text-heading-1">Blog</h1><p className="text-body-2 text-paypact-text-secondary mt-4">Coming soon</p></div></div>}/>
        <Route path="/escrow" element={<div className="min-h-screen flex items-center justify-center bg-paypact-bg-base"><div className="text-center"><h1 className="text-heading-1">Escrow</h1><p className="text-body-2 text-paypact-text-secondary mt-4">Coming soon</p></div></div>}/>
        <Route path="/disputes" element={<div className="min-h-screen flex items-center justify-center bg-paypact-bg-base"><div className="text-center"><h1 className="text-heading-1">Disputes</h1><p className="text-body-2 text-paypact-text-secondary mt-4">Coming soon</p></div></div>}/>
        <Route path="/about" element={<div className="min-h-screen flex items-center justify-center bg-paypact-bg-base"><div className="text-center"><h1 className="text-heading-1">About</h1><p className="text-body-2 text-paypact-text-secondary mt-4">Coming soon</p></div></div>}/>
        <Route path="/contact" element={<div className="min-h-screen flex items-center justify-center bg-paypact-bg-base"><div className="text-center"><h1 className="text-heading-1">Contact</h1><p className="text-body-2 text-paypact-text-secondary mt-4">Coming soon</p></div></div>}/>
        <Route path="/privacy" element={<div className="min-h-screen flex items-center justify-center bg-paypact-bg-base"><div className="text-center"><h1 className="text-heading-1">Privacy Policy</h1><p className="text-body-2 text-paypact-text-secondary mt-4">Coming soon</p></div></div>}/>
        <Route path="/terms" element={<div className="min-h-screen flex items-center justify-center bg-paypact-bg-base"><div className="text-center"><h1 className="text-heading-1">Terms of Service</h1><p className="text-body-2 text-paypact-text-secondary mt-4">Coming soon</p></div></div>}/>
      </Routes>
    </BrowserRouter>);
}
export default App;
