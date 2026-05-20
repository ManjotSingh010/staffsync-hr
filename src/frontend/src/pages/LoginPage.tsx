import { Button } from "@/components/ui/button";
import { useActor } from "@caffeineai/core-infrastructure";
import { useNavigate } from "@tanstack/react-router";
import {
  Building2,
  CalendarCheck,
  IndianRupee,
  UserPlus,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { createActor } from "../backend";
import { useAuth } from "../hooks/use-auth";

const features = [
  {
    icon: Users,
    label: "Multi-tenant Organizations",
    desc: "Each org manages its own employees securely",
  },
  {
    icon: CalendarCheck,
    label: "Attendance Tracking",
    desc: "Admin records daily presence and absences",
  },
  {
    icon: Building2,
    label: "Leave Management",
    desc: "Track sick, casual, annual and unpaid leave",
  },
  {
    icon: IndianRupee,
    label: "Auto Payroll",
    desc: "Salary calculated from daily rate × days present",
  },
];

export default function LoginPage() {
  const { login } = useAuth();
  const { actor } = useActor(createActor);
  const navigate = useNavigate();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      await login();
      // After login, actor will be ready on next render cycle.
      // We check profile via a direct actor call to decide where to send the user.
      // Use a short delay so the actor identity refreshes.
      setTimeout(async () => {
        try {
          const actorInstance = actor;
          if (actorInstance) {
            const profile = await actorInstance.getMyProfile();
            if (profile) {
              const dest = profile.role === "admin" ? "/admin" : "/employee";
              navigate({ to: dest });
              return;
            }
          }
        } catch {
          // no profile yet
        }
        navigate({ to: "/setup" });
        setIsLoggingIn(false);
      }, 500);
    } catch {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <IndianRupee className="w-4 h-4 text-primary-foreground" />
        </div>
        <span className="text-xl font-display font-bold text-foreground tracking-tight">
          StaffSync HR
        </span>
      </header>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-4xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left: CTA */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  HR Management Platform
                </div>
                <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground leading-tight">
                  Manage your team,
                  <span className="text-primary block">effortlessly.</span>
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Attendance tracking, leave management, and automatic payroll —
                  all in one place for your organization.
                </p>
              </div>

              <Button
                size="lg"
                onClick={handleLogin}
                disabled={isLoggingIn}
                data-ocid="login.primary_button"
                className="w-full sm:w-auto text-base px-8 h-12 font-semibold"
              >
                {isLoggingIn ? "Connecting…" : "Login with Internet Identity"}
              </Button>

              {/* Registration section */}
              <div className="border border-border rounded-xl p-5 bg-card space-y-3">
                <p className="text-sm font-semibold text-foreground">
                  New here? Get started without logging in:
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate({ to: "/org-register" })}
                    data-ocid="login.register_org_button"
                    className="flex-1 gap-2"
                  >
                    <Building2 className="w-4 h-4" />
                    Register as Organization
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate({ to: "/employee-register" })}
                    data-ocid="login.register_employee_button"
                    className="flex-1 gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    Register as Employee
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  You will be prompted to authenticate with Internet Identity
                  during registration.
                </p>
              </div>
            </motion.div>

            {/* Right: Feature cards */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {features.map(({ icon: Icon, label, desc }, i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 + i * 0.1 }}
                  className="bg-card border border-border rounded-xl p-4 space-y-2"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <p className="font-semibold text-sm text-foreground">
                    {label}
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {desc}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-muted/40 border-t border-border px-6 py-4 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
