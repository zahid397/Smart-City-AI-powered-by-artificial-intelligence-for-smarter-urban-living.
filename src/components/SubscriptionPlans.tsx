import { useState } from "react";
import { Check, Sparkles, Crown, Rocket, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import PaymentModal from "./PaymentModal";

type PlanId = "free" | "pro" | "enterprise";

interface Plan {
  id: PlanId;
  name: string;
  price: string;
  period: string;
  tagline: string;
  icon: typeof Sparkles;
  accent: string;
  ring: string;
  highlight?: boolean;
  features: string[];
  cta: string;
}

const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "/forever",
    tagline: "Get started with smart planning basics.",
    icon: Sparkles,
    accent: "from-slate-400 to-slate-600",
    ring: "border-slate-200",
    features: [
      "3 area analyses per month",
      "Basic placement scoring",
      "Community support",
      "Read-only dashboards",
    ],
    cta: "Current Plan",
  },
  {
    id: "pro",
    name: "Pro",
    price: "$9",
    period: "/month",
    tagline: "For planners who need real-time intelligence.",
    icon: Rocket,
    accent: "from-indigo-500 via-violet-500 to-fuchsia-500",
    ring: "border-indigo-300",
    highlight: true,
    features: [
      "Unlimited area analyses",
      "AI-weighted recommendations",
      "Export reports (PDF / CSV)",
      "Priority email support",
      "History & comparisons",
    ],
    cta: "Subscribe to Pro",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    period: "",
    tagline: "City-scale deployments with dedicated SLAs.",
    icon: Crown,
    accent: "from-amber-500 via-orange-500 to-rose-500",
    ring: "border-amber-300",
    features: [
      "Everything in Pro",
      "Multi-city dashboards",
      "Custom data integrations",
      "Dedicated success manager",
      "On-prem / private cloud",
      "99.9% uptime SLA",
    ],
    cta: "Contact Sales",
  },
];

export default function SubscriptionPlans() {
  const [loading, setLoading] = useState<PlanId | null>(null);
  const [activePlan, setActivePlan] = useState<PlanId>("free");
  const [payOpen, setPayOpen] = useState(false);
  const [payPlan, setPayPlan] = useState<Plan | null>(null);

  const handleSubscribe = (plan: Plan) => {
    if (plan.id === "free") {
      setActivePlan("free");
      toast.success("You're on the Free plan");
      return;
    }
    if (plan.id === "enterprise") {
      toast.success("Thanks! Our team will reach out within 24 hours.");
      return;
    }
    setPayPlan(plan);
    setPayOpen(true);
  };

  return (
    <section className="relative">
      <div className="text-center mb-8">
        <p className="text-[11px] uppercase tracking-[0.25em] text-indigo-600 font-semibold mb-2">
          Subscription Plans
        </p>
        <h2 className="text-2xl md:text-3xl font-bold gradient-heading">
          Unlock the full Hospital Planner
        </h2>
        <p className="text-sm text-slate-600 mt-2 max-w-xl mx-auto">
          Choose a plan that scales with your city. Upgrade or cancel anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {PLANS.map((plan, i) => {
          const Icon = plan.icon;
          const isActive = activePlan === plan.id;
          const isLoading = loading === plan.id;
          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className={`relative rounded-2xl p-6 flex flex-col transition-all duration-300 hover:-translate-y-1 ${
                plan.highlight
                  ? "border-2 dark:border-[#6366F1] bg-white dark:bg-[linear-gradient(135deg,#1E1B4B,#312E81)] text-slate-900 dark:!text-white shadow-[0_18px_50px_rgba(79,70,229,0.18)] md:scale-[1.03]"
                  : `border ${plan.ring} dark:border-[rgba(99,102,241,0.3)] bg-white dark:bg-[rgba(15,23,42,0.9)] text-slate-900 dark:text-slate-100 shadow-[0_8px_24px_rgba(15,23,42,0.06)] hover:shadow-[0_14px_36px_rgba(15,23,42,0.10)]`
              }`}
            >
              {plan.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-widest bg-gradient-to-r from-indigo-500 to-violet-600 px-3 py-1 rounded-full shadow-md shadow-indigo-500/30" style={{ color: "#FFFFFF", fontWeight: 700 }}>
                  Most Popular
                </span>
              )}

              <div
                className={`h-11 w-11 rounded-xl bg-gradient-to-br ${plan.accent} flex items-center justify-center shadow-md mb-4`}
              >
                <Icon className="h-5 w-5 text-white" />
              </div>

              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {plan.name}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 min-h-[32px]">
                {plan.tagline}
              </p>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-black gradient-heading">
                  {plan.price}
                </span>
                <span className="text-xs text-slate-500">{plan.period}</span>
              </div>

              <ul className="mt-5 space-y-2.5 flex-1">
                {plan.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                  >
                    <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSubscribe(plan)}
                disabled={isLoading || isActive}
                className={`mt-6 inline-flex items-center justify-center gap-2 h-11 rounded-xl font-semibold text-sm transition-all ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default"
                    : plan.highlight
                    ? "bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:shadow-lg hover:shadow-indigo-500/40"
                    : "bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:shadow-lg hover:shadow-amber-500/40"
                } disabled:opacity-70`}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Processing…
                  </>
                ) : isActive ? (
                  <>
                    <Check className="h-4 w-4" /> Active Plan
                  </>
                ) : (
                  plan.cta
                )}
              </button>
            </motion.div>
          );
        })}
      </div>

      <p className="text-center text-[11px] text-slate-500 mt-6">
        Pay securely with bKash, Nagad, or Card · Demo checkout
      </p>

      <PaymentModal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        planName={payPlan?.name ?? "Plan"}
        amount={payPlan ? `${payPlan.price}${payPlan.period}` : ""}
      />
    </section>
  );
}
