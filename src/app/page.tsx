import Link from "next/link";
import { FileText, Shield, Zap, Users } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold">IntakeFlow AI</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="container mx-auto px-6 py-24 text-center">
          <h1 className="text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl">
            Automate Your
            <span className="text-primary"> Healthcare Intake</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
            AI-powered intake automation for ABA therapy and behavioral
            healthcare providers. Streamline document collection, insurance
            verification, and referral processing.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              href="/intake"
              className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 transition-colors"
            >
              Start Intake Form
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Coordinator Login
            </Link>
          </div>
        </section>

        <section className="container mx-auto px-6 py-16">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="rounded-xl border bg-white p-8 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">AI-Powered Extraction</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Automatically extract data from insurance cards, referral
                letters, and medical documents using advanced OCR and AI.
              </p>
            </div>
            <div className="rounded-xl border bg-white p-8 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
                <Shield className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold">HIPAA Compliant</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Built with security-first architecture. Encrypted data storage,
                audit logging, and role-based access controls.
              </p>
            </div>
            <div className="rounded-xl border bg-white p-8 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold">Workflow Automation</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Automated follow-ups, insurance verification, and referral
                processing. Reduce manual work by 80%.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t bg-white py-8">
        <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
          &copy; 2025 IntakeFlow AI. All rights reserved. HIPAA compliant
          healthcare intake automation.
        </div>
      </footer>
    </div>
  );
}
