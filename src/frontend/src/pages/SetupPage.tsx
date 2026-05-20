import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { Building2, IndianRupee, UserPlus } from "lucide-react";
import { motion } from "motion/react";

const OPTIONS = [
  {
    icon: Building2,
    title: "Register My Organization",
    desc: "I'm an admin creating a new organization on StaffSync HR.",
    to: "/org-register",
    dataOcid: "setup.register_org_button",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: UserPlus,
    title: "Join an Organization",
    desc: "I'm an employee joining an existing organization with my Organization ID.",
    to: "/employee-register",
    dataOcid: "setup.join_org_button",
    color: "text-accent",
    bg: "bg-accent/10",
  },
];

export default function SetupPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-card border-b border-border px-6 py-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <IndianRupee className="w-4 h-4 text-primary-foreground" />
        </div>
        <span className="text-xl font-display font-bold text-foreground tracking-tight">
          StaffSync HR
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-lg space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-display font-bold text-foreground">
              Welcome! Let&apos;s get you set up
            </h1>
            <p className="text-muted-foreground">
              Choose how you would like to get started:
            </p>
          </div>

          <div className="grid gap-4">
            {OPTIONS.map(
              ({ icon: Icon, title, desc, to, dataOcid, color, bg }, i) => (
                <motion.button
                  key={to}
                  type="button"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.12 }}
                  onClick={() => navigate({ to })}
                  data-ocid={dataOcid}
                  className="group w-full bg-card border border-border rounded-2xl p-6 flex items-start gap-4 text-left hover:border-primary/50 hover:shadow-md transition-smooth"
                >
                  <div
                    className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center shrink-0`}
                  >
                    <Icon className={`w-6 h-6 ${color}`} />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-base">
                      {title}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </motion.button>
              ),
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
