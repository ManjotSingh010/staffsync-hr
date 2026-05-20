import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "@tanstack/react-router";
import { Building2, IndianRupee, LogIn, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../hooks/use-auth";
import { useBackend } from "../hooks/use-backend";

export default function EmployeeRegisterPage() {
  const navigate = useNavigate();
  const backend = useBackend();
  const { isAuthenticated, login } = useAuth();

  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [form, setForm] = useState({ orgId: "", name: "", email: "" });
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
    if (!form.orgId || !form.name || !form.email) {
      toast.error("All fields are required");
      return;
    }
    let orgIdBig: bigint;
    try {
      orgIdBig = BigInt(form.orgId);
    } catch {
      toast.error("Invalid Organization ID");
      return;
    }
    setLoading(true);
    try {
      await backend.selfRegisterEmployee({
        orgId: orgIdBig,
        name: form.name,
        email: form.email,
      });
      toast.success("Registered! Redirecting to your dashboard.");
      navigate({ to: "/employee" });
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
            <div className="mx-auto w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
              <UserPlus className="w-6 h-6 text-accent" />
            </div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              Join an Organization
            </h1>
            <p className="text-muted-foreground text-sm">
              Enter your organization ID (given by your admin) to register.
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
                data-ocid="emp-register.auth_button"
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
              <Label htmlFor="org-id">
                Organization ID <span className="text-destructive">*</span>
              </Label>
              <Input
                id="org-id"
                placeholder="e.g. 12345"
                value={form.orgId}
                onChange={(e) => set("orgId", e.target.value)}
                data-ocid="emp-register.org_id_input"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="emp-name">
                Your Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="emp-name"
                placeholder="Priya Sharma"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                data-ocid="emp-register.name_input"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="emp-email">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="emp-email"
                type="email"
                placeholder="priya@acme.com"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                data-ocid="emp-register.email_input"
                required
              />
            </div>
            <Button
              type="submit"
              className="w-full h-11 font-semibold"
              disabled={loading || !isAuthenticated}
              data-ocid="emp-register.submit_button"
            >
              {loading ? "Registering..." : "Join Organization"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
