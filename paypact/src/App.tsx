import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { Benefits } from "@/components/sections/Benefits";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { FAQ } from "@/components/sections/FAQ";
import { FinalCTA } from "@/components/sections/FinalCTA";
import { Dashboard } from "@/pages/Dashboard";
import { ProjectCreation } from "@/pages/ProjectCreation";
import { ProjectDetail } from "@/pages/ProjectDetail";
import { Login, Signup } from "@/pages/Auth";
import { InfoPage } from "@/pages/InfoPage";

function LandingPage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <Hero />
        <Benefits />
        <HowItWorks />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </>
  );
}

function App() {
  const infoPaths = [
    "/demo",
    "/pricing",
    "/docs",
    "/docs/api",
    "/blog",
    "/escrow",
    "/disputes",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/forgot-password",
    "/integrations",
    "/changelog",
    "/roadmap",
    "/careers",
    "/press",
    "/guides",
    "/community",
    "/status",
    "/security",
    "/cookies",
  ];

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/projects/new" element={<ProjectCreation />} />
        <Route path="/projects/:id" element={<ProjectDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        {infoPaths.map((path) => <Route key={path} path={path} element={<InfoPage />} />)}
        <Route path="*" element={<InfoPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;