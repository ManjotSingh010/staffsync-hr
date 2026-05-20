import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate } from "@tanstack/react-router";
import { Building2, IndianRupee, LogIn } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../hooks/use-auth";
import { useBackend } from "../hooks/use-backend";
import { makeIndustry } from "../types";

const INDUSTRIES = [
  { value: "technology", label: "Technology" },
  { value: "manufacturing", label: "Manufacturing" },
  { value: "retail", label: "Retail" },
  { value: "healthcare", label: "Healthcare" },
  { value: "education", label: "Education" },
  { value: "finance", label: "Finance" },
  { value: "other", label: "Other" },
];

export default function OrgRegisterPage() {
  const navigate = useNavigate();
  const backend = useBackend();
  const { isAuthenticated, login } = useAuth();

  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    industry: "",
    contactEmail: "",
    contactPhone: "",
  });

  const set = (key: keyof typeof form, val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleLogin = async () => {
    setAuthLoading(true);
    try {
      await login();
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error("Please authenticate with Internet Identity first");
      return;
    }
    if (!form.name || !form.industry || !form.contactEmail) {
      toast.error("Please fill all required fields");
      return;
    }
    setLoading(true);
    try {
      await backend.registerOrg({
        name: form.name,
        industry: makeIndustry(form.industry),
        contactEmail: form.contactEmail,
        contactPhone: form.contactPhone,
      });
      toast.success("Organization registered successfully!");
      navigate({ to: "/admin" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-card border-b border-border px-6 py-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <IndianRupee className="w-4 h-4 text-primary-foreground" />
        </div>
        <span className="text-xl font-display font-bold text-foreground tracking-tight">
          StaffSync HR
        </span>
        <div className="ml-auto">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate({ to: "/login" })}
          >
            Back to Login
          </Button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Building2 className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              Register Your Organization
            </h1>
            <p className="text-muted-foreground text-sm">
              Set up your organization to start managing employees.
            </p>
          </div>

          {/* Auth gate banner */}
          {!isAuthenticated && (
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-start gap-3">
              <LogIn className="w-5 h-5 text-primary mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">
                  Authentication required
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  You need to authenticate with Internet Identity before
                  registering.
                </p>
              </div>
              <Button
                size="sm"
                onClick={handleLogin}
                disabled={authLoading}
                data-ocid="org-register.auth_button"
              >
                {authLoading ? "Connecting..." : "Authenticate"}
              </Button>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="bg-card border border-border rounded-2xl p-6 space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="org-name">
                Organization Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="org-name"
                placeholder="Acme Corp"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                data-ocid="org-register.name_input"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="industry">
                Industry <span className="text-destructive">*</span>
              </Label>
              <Select
                value={form.industry}
                onValueChange={(v) => set("industry", v)}
              >
                <SelectTrigger
                  id="industry"
                  data-ocid="org-register.industry_select"
                >
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent>
                  {INDUSTRIES.map((ind) => (
                    <SelectItem key={ind.value} value={ind.value}>
                      {ind.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">
                Contact Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="hr@acme.com"
                value={form.contactEmail}
                onChange={(e) => set("contactEmail", e.target.value)}
                data-ocid="org-register.email_input"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Contact Phone</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+91 98765 43210"
                value={form.contactPhone}
                onChange={(e) => set("contactPhone", e.target.value)}
                data-ocid="org-register.phone_input"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 font-semibold"
              disabled={loading || !isAuthenticated}
              data-ocid="org-register.submit_button"
            >
              {loading ? "Registering..." : "Register Organization"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
