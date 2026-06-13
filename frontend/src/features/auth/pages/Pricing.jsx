import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight, CheckCircle2, CreditCard, Crown, Sparkles, ShieldCheck } from "lucide-react";
import WorkspaceShell from "../../../components/layout/WorkspaceShell.jsx";
import { useAuth } from "../hooks/useAuth";
import { createOrder, getUsage, verifyPayment } from "../services/subscription.api";
import "../style/Pricing.scss";

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "₹0",
    period: "forever",
    description: "A lightweight starting point for early exploration.",
    features: [
      "3 resume analyses per month",
      "3 mock interviews per month",
      "3 resume-based mock interviews",
      "Basic skill gap analysis",
      "AI interview questions",
    ],
    cta: "Current plan",
    disabled: true,
    tone: "neutral",
  },
  {
    id: "pro",
    name: "Pro Monthly",
    price: "₹99",
    period: "/month",
    description: "The best fit for active interview prep and repeated practice.",
    features: [
      "Unlimited resume analyses",
      "Unlimited mock interviews",
      "Advanced skill gap analysis",
      "Personalized 30-day roadmap",
      "Company-specific mock interviews",
      "Priority AI responses",
      "Resume generation",
    ],
    cta: "Upgrade to Pro",
    highlighted: true,
    tone: "brand",
  },
  {
    id: "lifetime",
    name: "Lifetime Access",
    price: "₹999",
    period: "one-time",
    badge: "Best value",
    description: "A one-time unlock for anyone planning to keep practicing.",
    features: [
      "Everything in Pro, forever",
      "All future features",
      "Early access to new tools",
      "Founder badge",
    ],
    cta: "Get Lifetime Access",
    tone: "accent",
  },
];

const planIconMap = {
  free: ShieldCheck,
  pro: Crown,
  lifetime: Sparkles,
};

function PlanCard({ plan, onSelect, currentPlan, loading }) {
  const Icon = planIconMap[plan.id] || CreditCard;

  return (
    <article
      className={`pricing-page__card${plan.highlighted ? " pricing-page__card--highlighted" : ""}${currentPlan === plan.id ? " pricing-page__card--current" : ""}`}
    >
      <div className="pricing-page__card-head">
        <span className={`pricing-page__plan-icon pricing-page__plan-icon--${plan.tone || "neutral"}`}>
          <Icon size={16} />
        </span>
        <div>
          <h2>{plan.name}</h2>
          <p>{plan.description}</p>
        </div>
      </div>

      {plan.badge && <span className="pricing-page__badge">{plan.badge}</span>}

      <div className="pricing-page__price">
        <span className="pricing-page__amount">{plan.price}</span>
        <span className="pricing-page__period">{plan.period}</span>
      </div>

      <ul className="pricing-page__features">
        {plan.features.map((feature) => (
          <li key={feature}>
            <CheckCircle2 size={16} />
            {feature}
          </li>
        ))}
      </ul>

      <button
        className={`pricing-page__btn${plan.highlighted ? " pricing-page__btn--primary" : " pricing-page__btn--secondary"}${plan.disabled || loading ? " pricing-page__btn--disabled" : ""}`}
        disabled={plan.disabled || loading}
        onClick={() => onSelect(plan.id)}
      >
        {plan.highlighted && <ArrowRight size={16} />}
        {currentPlan === plan.id ? "Current plan" : plan.cta}
      </button>
    </article>
  );
}

export default function Pricing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getUsage()
      .then((res) => setUsage(res.data))
      .catch(() => {});
  }, []);

  const selectedPlan = usage?.plan || "free";
  const usageSummary = useMemo(() => {
    if (!usage) return [];

    return [
      { label: "Resume analyses", value: usage.resume?.remaining ?? "--" },
      { label: "Mock interviews", value: usage.mock?.remaining ?? "--" },
      { label: "Practice tests", value: usage.practice?.remaining ?? "--" },
    ];
  }, [usage]);

  const handleUpgrade = async (planId) => {
    if (!user) {
      navigate("/login");
      return;
    }

    setLoading(true);
    try {
      const order = await createOrder({ plan: planId });
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.data.amount,
        currency: order.data.currency,
        name: "Interview Copilot",
        description: `${planId} subscription`,
        order_id: order.data.orderId,
        handler: async (response) => {
          try {
            await verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              plan: planId,
            });
            alert("Payment successful! Subscription activated.");
            navigate("/workspace");
          } catch (err) {
            console.error("Payment verification failed:", err);
            alert("Payment verification failed. Contact support.");
          }
        },
        prefill: {
          name: user.username || "",
          email: user.email || "",
          contact: "",
        },
        theme: {
          color: "#7bf3cf",
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (response) => {
        console.error("Payment failed:", response.error);
        alert(`Payment failed: ${response.error.description || "Unknown error"}`);
        setLoading(false);
      });
      rzp.open();
    } catch (err) {
      console.error("Payment initiation error:", err);
      alert(err?.message || "Failed to initiate payment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const rail = (
    <div className="pricing-page__rail-stack">
      <article className="pricing-page__rail-card">
        <span className="pricing-page__rail-label">Usage snapshot</span>
        <div className="pricing-page__usage-list">
          {usageSummary.map((item) => (
            <div key={item.label} className="pricing-page__usage-item">
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </article>

      <article className="pricing-page__rail-card">
        <span className="pricing-page__rail-label">Why upgrade</span>
        <ul className="pricing-page__rail-list">
          <li>
            <ShieldCheck size={14} />
            Unlimited iterations on the core practice flows.
          </li>
          <li>
            <Sparkles size={14} />
            Faster feedback when you need to iterate on a role.
          </li>
          <li>
            <CreditCard size={14} />
            One plan unlocks the full prep loop.
          </li>
        </ul>
      </article>
    </div>
  );

  return (
    <WorkspaceShell
      userName={user?.username || "Member"}
      eyebrow="Billing"
      title="Invest in the prep loop when you need more volume."
      description="Start free, upgrade only when the limits become the bottleneck. The structure stays the same; the ceiling changes."
      actions={<Link to="/workspace" className="pricing-page__back-link">Back to workspace</Link>}
      sidebar={rail}
      onSignOut={null}
    >
      <div className="pricing-page">
        <div className="pricing-page__grid">
          {PLANS.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onSelect={handleUpgrade}
              currentPlan={selectedPlan}
              loading={loading}
            />
          ))}
        </div>
      </div>
    </WorkspaceShell>
  );
}
