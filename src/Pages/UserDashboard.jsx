import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowDownToLine,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  Headphones,
  House,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Search,
  Sprout,
  UserRound,
  UsersRound,
  Wallet,
  X,
} from "lucide-react";

const DEFAULT_PAYMENT_METHODS = [];
const ACCOUNT_BALANCE_METHOD = "Account Balance";

function isAccountBalanceMethod(methodName) {
  const normalized = String(methodName || "").trim().toLowerCase();
  return (
    normalized === ACCOUNT_BALANCE_METHOD.toLowerCase() ||
    normalized === "account_balance" ||
    normalized === "balance" ||
    normalized.startsWith("account balance") ||
    normalized.includes("balance")
  );
}

function normalizePaymentMethod(method) {
  if (typeof method === "string") {
    return {
      id: method,
      name: method,
      status: "active",
      walletAddress: "",
      instructions: "",
    };
  }

  const name = String(
    method?.name ??
      method?.label ??
      method?.coin ??
      method?.coin_name ??
      method?.code ??
      method?.currency ??
      ""
  ).trim();

  const rawStatus = String(method?.status ?? "ON").trim().toLowerCase();
  const isDisabled = ["off", "disabled", "inactive", "false"].includes(rawStatus);

  return {
    ...method,
    id: method?.id ?? method?.gatewayId ?? method?.gateway_id ?? name,
    name,
    status: isDisabled ? "disabled" : "active",
    walletAddress:
      method?.walletAddress ??
      method?.wallet_address ??
      method?.address ??
      method?.depositAddress ??
      "",
    instructions: method?.instructions ?? method?.note ?? "",
  };
}

const money = (value, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

function GrowthAssetsMark() {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-emerald-300/20 bg-emerald-400/10">
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className="h-6 w-6">
        <path
          d="M8 39H40"
          stroke="#A7F3D0"
          strokeOpacity=".55"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <rect x="10" y="28" width="6" height="10" rx="1.5" fill="#34D399" fillOpacity=".6" />
        <rect x="21" y="22" width="6" height="16" rx="1.5" fill="#34D399" fillOpacity=".8" />
        <rect x="32" y="15" width="6" height="23" rx="1.5" fill="#34D399" />
        <path
          d="M9 25L19 18L27 21L39 9M31 9H39V17"
          stroke="#D1FAE5"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function SectionTitle({ children }) {
  return (
    <div className="rounded-sm bg-emerald-600 px-5 py-3 text-sm font-bold uppercase tracking-wide text-slate-950">
      {children}
    </div>
  );
}

function InvestmentPanel({ investments }) {
  const list = Array.isArray(investments) ? investments : [];
  return (
    <section className="rounded-md border border-slate-700/50 bg-[#151f32] p-5 sm:p-7">
      <h2 className="text-sm font-bold uppercase tracking-wide text-white">
        Investment plans &amp; expiration
      </h2>
      {list.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">
          No active or completed investments yet.
        </p>
      ) : (
        <div className="mt-4 divide-y divide-slate-700/50">
          {list.map((investment, idx) => {
            const planLabel =
              investment.planName || investment.plan_name || investment.plan || "Investment Plan";
            const expiresLabel =
              investment.expiresAt ||
              investment.expires_at_display ||
              investment.end_date ||
              investment.expires_at;
            return (
              <div
                key={investment.id ?? idx}
                className="grid gap-2 py-3 text-sm sm:grid-cols-3 sm:items-center"
              >
                <span className="font-medium text-white">{planLabel}</span>
                <span className="text-slate-400">{investment.status || "In progress"}</span>
                <span className="text-slate-400 sm:text-right">
                  {expiresLabel ? "Expires " + expiresLabel : "Expiration date unavailable"}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function Metric({ icon: Icon, label, value, tone }) {
  const tones = {
    orange: "bg-orange-500/10 text-orange-400",
    green: "bg-emerald-500/10 text-emerald-400",
    pink: "bg-pink-500/10 text-pink-400",
    cyan: "bg-cyan-500/10 text-cyan-400",
    blue: "bg-blue-500/10 text-blue-400",
  };

  return (
    <div className="flex min-h-[76px] items-center gap-4 border-b border-slate-700/40 pb-4 last:border-b-0 sm:border-b-0 sm:pb-0 xl:border-r xl:border-slate-700/40 xl:pr-5">
      <span className={"grid h-11 w-11 shrink-0 place-items-center rounded-md " + tones[tone]}>
        <Icon size={21} strokeWidth={2} />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{label}</p>
        <p className="mt-1 truncate font-mono text-lg font-bold text-white">{value}</p>
      </div>
    </div>
  );
}

function Feedback({ message }) {
  if (!message) return null;
  return (
    <p
      role="status"
      className={
        "rounded-md border px-3 py-2 text-sm " +
        (message.type === "success"
          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
          : "border-rose-500/20 bg-rose-500/10 text-rose-300")
      }
    >
      {message.text}
    </p>
  );
}

function DepositSuccessModal({
  open,
  onClose,
  onOk,
  reference,
  amountLabel,
  paymentMethodName,
  status,
  isFromBalance = false,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="deposit-success-title"
        className="w-full max-w-md rounded-xl border border-emerald-500/30 bg-[#151f32] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30">
              <CheckCircle2 size={24} />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                {isFromBalance ? "Plan activated" : "Deposit saved"}
              </p>
              <h3 id="deposit-success-title" className="mt-0.5 text-lg font-bold text-white">
                Submission successful
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close confirmation modal"
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <p className="mt-4 text-sm leading-6 text-slate-300">
          {isFromBalance
            ? "Your investment plan has been activated from your Account Balance. No transaction hash is required."
            : "Your deposit details have been saved successfully. An administrator will review and approve your deposit shortly."}
        </p>

        <dl className="mt-4 space-y-2 rounded-lg border border-slate-700/60 bg-[#101827] p-3.5 text-xs">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-400">{isFromBalance ? "Reference" : "Reference / Hash"}</dt>
            <dd className="max-w-[220px] truncate font-mono text-slate-100">{reference || "—"}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-400">Method</dt>
            <dd className="font-semibold text-white">{paymentMethodName || "—"}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-400">Amount</dt>
            <dd className="font-mono font-semibold text-emerald-300">{amountLabel}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-400">Status</dt>
            <dd
              className={
                "font-semibold uppercase " +
                (isFromBalance ? "text-emerald-300" : "text-amber-300")
              }
            >
              {status || (isFromBalance ? "Active" : "Pending review")}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
          <Link
            to="/transactions"
            onClick={onClose}
            className="inline-flex min-h-10 items-center justify-center rounded-md border border-slate-600 px-4 text-xs font-bold uppercase text-slate-200 transition hover:bg-slate-800"
          >
            View transactions
          </Link>
          <button
            type="button"
            onClick={onOk}
            className="inline-flex min-h-10 items-center justify-center rounded-md bg-emerald-600 px-6 text-xs font-bold uppercase text-slate-950 transition hover:bg-emerald-500"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}

function DashboardHome({ user, summary, investments, currency }) {
  const deposited = summary.deposited ?? summary.total_deposit ?? 0;
  const earned = summary.earned ?? summary.total_earned ?? 0;
  const withdrawn = summary.withdrawn ?? summary.withdrew_total ?? 0;
  const referralBonus =
    summary.referralBonus ??
    summary.ref_bonus ??
    summary.referral_bonus_earned ??
    0;
  const balance = summary.balance ?? user.balance ?? 0;
  const totalDeposits = summary.totalDeposits ?? summary.total_deposit ?? deposited;
  const activeInvestment = summary.activeInvestment ?? summary.active_investment ?? 0;

  const stats = [
    { label: "Deposited", value: money(deposited, currency), icon: ArrowDownToLine, tone: "orange" },
    { label: "Earned", value: money(earned, currency), icon: CircleDollarSign, tone: "green" },
    { label: "Withdrew total", value: money(withdrawn, currency), icon: Sprout, tone: "pink" },
    { label: "Ref. bonus", value: money(referralBonus, currency), icon: ArrowLeftRight, tone: "cyan" },
    { label: "Balance", value: money(balance, currency), icon: CreditCard, tone: "green" },
    { label: "Total deposit", value: money(totalDeposits, currency), icon: Wallet, tone: "blue" },
    { label: "Active investment", value: money(activeInvestment, currency), icon: Wallet, tone: "blue" },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-md bg-emerald-600 px-5 py-4 text-sm font-bold text-slate-950 shadow-lg shadow-orange-950/10 sm:px-6">
        Welcome, {user.username || summary.username || "to your account"}!
      </section>
      <section
        aria-label="Account summary"
        className="rounded-md border border-slate-700/50 bg-[#151f32] p-5 sm:p-7"
      >
        <div className="grid grid-cols-1 gap-x-7 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <Metric key={stat.label} {...stat} />
          ))}
        </div>
      </section>
      <InvestmentPanel investments={investments} />
    </div>
  );
}

function EditAccountPage({ user, investments, paymentMethods, onUpdate }) {
  const firstPaymentMethod = paymentMethods[0]?.name || "";
  const [fullName, setFullName] = useState(user.fullName || user.full_name || "");
  const [newPassword, setNewPassword] = useState("");
  const [gateway, setGateway] = useState(
    user.paymentGateway || user.payment_gateway || firstPaymentMethod
  );
  const [walletAddress, setWalletAddress] = useState(
    user.walletAddress || user.wallet_address || user.usdt_trc20 || ""
  );
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setFullName(user.fullName || user.full_name || "");
    setGateway(user.paymentGateway || user.payment_gateway || firstPaymentMethod);
    setWalletAddress(user.walletAddress || user.wallet_address || user.usdt_trc20 || "");
  }, [user, firstPaymentMethod]);

  const addressLabel = gateway.toUpperCase().includes("TRC20")
    ? "Your USDT TRC20 Address"
    : "Your " + (gateway || "Wallet") + " Address";

  async function submit(event) {
    event.preventDefault();
    setFeedback(null);
    if (!onUpdate) {
      setFeedback({
        type: "error",
        text: "Connect this form to your account update handler to save changes.",
      });
      return;
    }

    const data = {
      fullName: fullName.trim(),
      full_name: fullName.trim(),
      paymentGateway: gateway,
      walletAddress: walletAddress.trim(),
      wallet_address: walletAddress.trim(),
    };
    if (newPassword) data.newPassword = newPassword;

    try {
      setSaving(true);
      await onUpdate(data);
      setNewPassword("");
      setFeedback({ type: "success", text: "Your account details were updated." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "We couldn't update your account. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-7">
      <InvestmentPanel investments={investments} />
      <SectionTitle>Your Account</SectionTitle>
      <section className="rounded-md border border-slate-700/50 bg-[#151f32] p-5 sm:p-[26px]">
        <div className="flex items-center justify-between gap-4 border-b border-slate-700/50 pb-3 text-sm">
          <span className="text-slate-400">Account Name:</span>
          <span className="font-bold text-white">{user.username || "Guest"}</span>
        </div>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <label className="block text-sm text-slate-400">
            Your Full Name:
            <input
              type="text"
              name="fullName"
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Enter your full name"
              required
              className="mt-2 h-11 w-full rounded-md border border-slate-600 bg-[#101827] px-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
            />
          </label>
          <label className="block text-sm text-slate-400">
            New Password:
            <span className="relative block">
              <input
                type={showPassword ? "text" : "password"}
                name="newPassword"
                autoComplete="new-password"
                minLength={8}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Leave blank to keep your current password"
                className="mt-2 h-11 w-full rounded-md border border-slate-600 bg-[#101827] px-3 pr-12 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide new password" : "Show new password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-300"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
            <span className="mt-1 block text-xs text-slate-500">
              Leave blank to keep your current password.
            </span>
          </label>
          <label className="block text-sm text-slate-400">
            Select Payment Gateway:
            <select
              name="paymentGateway"
              value={gateway}
              onChange={(event) => setGateway(event.target.value)}
              className="mt-2 h-11 w-full appearance-none rounded-md border border-slate-600 bg-[#101827] px-3 text-sm text-white outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
            >
              {paymentMethods.map((method) => (
                <option key={method.id || method.name} value={method.name}>
                  {method.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-slate-400">
            {addressLabel}:
            <input
              type="text"
              name="walletAddress"
              autoComplete="off"
              value={walletAddress}
              onChange={(event) => setWalletAddress(event.target.value)}
              placeholder={(gateway || "Wallet") + " wallet address"}
              className="mt-2 h-11 w-full rounded-md border border-slate-600 bg-[#101827] px-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
            />
          </label>
          <Feedback message={feedback} />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-emerald-600 px-5 text-sm font-bold uppercase text-slate-950 transition hover:bg-orange-400 disabled:cursor-wait disabled:opacity-60"
          >
            {saving ? "Saving…" : "Change Account Data"}
          </button>
        </form>
      </section>
    </div>
  );
}

function DepositPage({
  summary,
  investments,
  plans,
  paymentMethods,
  currency,
  onDeposit,
  onInvestFromBalance,
  navigate,
}) {
  const [planId, setPlanId] = useState("");
  const [method, setMethod] = useState(
    paymentMethods[0]?.name || ACCOUNT_BALANCE_METHOD
  );
  const [amount, setAmount] = useState("");
  const [transactionHash, setTransactionHash] = useState("");
  const [copiedMethodKey, setCopiedMethodKey] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [balanceSuccess, setBalanceSuccess] = useState(null);

  const selectedMethod = paymentMethods.find((item) => item.name === method);
  const isFromBalance = isAccountBalanceMethod(method);

  const walletAddress = isFromBalance
    ? ""
    : String(
        selectedMethod?.walletAddress ??
          selectedMethod?.wallet_address ??
          selectedMethod?.address ??
          selectedMethod?.depositAddress ??
          ""
      ).trim();
  const network = isFromBalance
    ? ""
    : String(selectedMethod?.network ?? selectedMethod?.chain ?? "").trim();
  const methodKey = String(selectedMethod?.id ?? method ?? "");
  const hasWalletAddress = Boolean(walletAddress);
  const hasCopiedAddress = !isFromBalance && hasWalletAddress && copiedMethodKey === methodKey;

  useEffect(() => {
    if (
      !isAccountBalanceMethod(method) &&
      !paymentMethods.some((item) => item.name === method)
    ) {
      setMethod(paymentMethods[0]?.name || ACCOUNT_BALANCE_METHOD);
    }
  }, [paymentMethods, method]);

  async function handleCopyWalletAddress() {
    if (!walletAddress) return;
    setFeedback(null);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(walletAddress);
      }
      setCopiedMethodKey(methodKey);
      setFeedback({
        type: "success",
        text: "Wallet address copied. You can now enter your transaction ID below.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Could not copy automatically. Copy the address manually, then confirm.",
      });
    }
  }

  async function submit(event) {
    event.preventDefault();
    setFeedback(null);
    const numericAmount = Number(amount);

    if (!numericAmount || numericAmount <= 0) {
      setFeedback({ type: "error", text: "Enter a valid deposit amount." });
      return;
    }

    if (isFromBalance && numericAmount > (Number(summary.balance) || 0)) {
      setFeedback({
        type: "error",
        text: "Insufficient account balance for this deposit amount.",
      });
      return;
    }

    if (!isFromBalance) {
      if (!hasWalletAddress) {
        setFeedback({
          type: "error",
          text: "No wallet address is configured for this payment method yet. Choose another method or contact support.",
        });
        return;
      }
      if (!hasCopiedAddress) {
        setFeedback({
          type: "error",
          text: "Copy the wallet address before entering your transaction ID.",
        });
        return;
      }
      const cleanHash = transactionHash.trim();
      if (cleanHash.length < 6) {
        setFeedback({
          type: "error",
          text: "Enter your transaction ID / hash after copying the wallet address.",
        });
        return;
      }
    }

    const handler = isFromBalance ? onInvestFromBalance || onDeposit : onDeposit;
    if (!handler) {
      setFeedback({
        type: "error",
        text: "Connect this form to your deposit service before accepting requests.",
      });
      return;
    }

    try {
      setSubmitting(true);
      const selectedPlan = plans.find((plan) => String(plan.id) === String(planId));

      if (isFromBalance) {
        const balancePayload = {
          planId,
          plan_id: planId,
          paymentMethod: ACCOUNT_BALANCE_METHOD,
          gateway: ACCOUNT_BALANCE_METHOD,
          paymentGatewayId: null,
          amount: numericAmount,
          skipTransactionHash: true,
        };

        const result = await handler(balancePayload);
        const ref =
          result?.reference ||
          (result?.active_investment_id
            ? `BALANCE-${result.active_investment_id}`
            : result?.id
              ? `BALANCE-${result.id}`
              : "BALANCE-INVEST");
        setAmount("");
        setTransactionHash("");
        setBalanceSuccess({
          reference: ref,
          amountLabel: money(result?.amount ?? numericAmount, result?.currency || currency),
          status: String(result?.status || "Active"),
        });
        return;
      }

      const cleanHash = transactionHash.trim();
      const payload = {
        planId,
        plan_id: planId,
        paymentMethod: method,
        gateway: method,
        paymentGatewayId: selectedMethod?.id,
        amount: numericAmount,
        transactionId: cleanHash,
        transaction_id: cleanHash,
        skipTransactionHash: false,
      };

      const result = await handler(payload);

      const deposit =
        result?.deposit ||
        result?.transaction ||
        result?.data?.deposit ||
        result?.data?.transaction ||
        result?.data ||
        result;
      const depositId =
        deposit?.id ??
        deposit?.depositId ??
        deposit?.deposit_id ??
        deposit?.reference ??
        deposit?.transaction_id;
      if (!depositId) {
        throw new Error(
          "Your deposit service must return a deposit ID or reference before the details page can open."
        );
      }
      const depositDetails = {
        ...deposit,
        paymentMethod: deposit.paymentMethod || deposit.gateway || method,
        paymentGatewayId: deposit.paymentGatewayId || selectedMethod?.id,
        paymentAddress: walletAddress,
        walletAddress,
        network,
        paymentInstructions:
          deposit.paymentInstructions || selectedMethod?.instructions || "",
        planName: deposit.planName || deposit.plan_name || selectedPlan?.name,
        daily_profit: deposit.daily_profit ?? selectedPlan?.daily_profit,
        duration_days: deposit.duration_days ?? selectedPlan?.duration_days,
        amount: deposit.amount ?? numericAmount,
        currency: deposit.currency || currency,
        transaction_id: deposit.transaction_id || cleanHash,
        transactionHash: cleanHash,
        hashSubmitted: true,
      };
      navigate(`/deposit/confirm/${encodeURIComponent(depositId)}`, {
        state: { deposit: depositDetails },
      });
    } catch (requestError) {
      setFeedback({
        type: "error",
        text: requestError?.message || "We couldn't start your deposit. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-7">
      <InvestmentPanel investments={investments} />
      <SectionTitle>Make a Deposit</SectionTitle>
      <section className="rounded-md border border-slate-700/50 bg-[#151f32] p-5 sm:p-[26px]">
        <form onSubmit={submit} className="space-y-4">
          {plans.length === 0 ? (
            <p className="rounded-md border border-slate-700/50 bg-[#101827] px-4 py-3 text-sm text-slate-400">
              No investment plans are currently available.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {plans.map((plan) => {
                const selected = String(plan.id) === String(planId);
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setPlanId(String(plan.id))}
                    className={
                      "rounded-md border p-4 text-left transition " +
                      (selected
                        ? "border-emerald-500 bg-[#101827] ring-1 ring-emerald-500"
                        : "border-slate-700/60 bg-[#101827]/70 hover:border-slate-500")
                    }
                  >
                    <p className="text-xs font-bold uppercase text-white">{plan.name}</p>
                    {plan.daily_profit != null && plan.duration_days != null && (
                      <p className="mt-1 text-xs font-bold text-emerald-400">
                        {plan.daily_profit}% Daily for {plan.duration_days} days
                      </p>
                    )}
                    <div className="mt-2 space-y-0.5 text-[11px] text-slate-400">
                      {plan.min_deposit != null && (
                        <p>
                          Minimum:{" "}
                          <span className="text-slate-200">
                            {money(plan.min_deposit, currency)}
                          </span>
                        </p>
                      )}
                      {plan.max_deposit != null && (
                        <p>
                          Maximum:{" "}
                          <span className="text-slate-200">
                            {money(plan.max_deposit, currency)}
                          </span>
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
          <label className="block text-sm text-slate-400">
            Your Account Balance:
            <input
              readOnly
              value={money(summary.balance, currency)}
              className="mt-2 h-11 w-full rounded-md border border-slate-600 bg-[#101827] px-3 text-sm font-semibold text-emerald-400 outline-none"
            />
          </label>
          <label className="block text-sm text-slate-400">
            Select Package:
            <select
              name="planId"
              value={planId}
              onChange={(event) => setPlanId(event.target.value)}
              required
              disabled={plans.length === 0}
              className="mt-2 h-11 w-full appearance-none rounded-md border border-slate-600 bg-[#101827] px-3 text-sm text-white outline-none focus:border-emerald-500 disabled:opacity-50"
            >
              <option value="" disabled>
                Choose an available plan
              </option>
              {plans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-slate-400">
            Select Payment Method:
            <select
              name="paymentMethod"
              value={method}
              onChange={(event) => {
                const nextMethod = event.target.value;
                setMethod(nextMethod);
                setTransactionHash("");
                setCopiedMethodKey("");
                setFeedback(null);
              }}
              required
              className="mt-2 h-11 w-full appearance-none rounded-md border border-slate-600 bg-[#101827] px-3 text-sm text-white outline-none focus:border-emerald-500"
            >
              <option value={ACCOUNT_BALANCE_METHOD}>
                Account Balance ({money(summary.balance, currency)})
              </option>
              {paymentMethods.map((item) => (
                <option key={item.id || item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-slate-400">
            Enter Amount ({currency}):
            <input
              type="number"
              name="amount"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Enter an amount"
              required
              className="mt-2 h-11 w-full rounded-md border border-slate-600 bg-[#101827] px-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-500"
            />
          </label>
          {!isFromBalance && (
            <div className="space-y-4 rounded-lg border border-emerald-500/25 bg-[#101827] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Step 1 · Copy Wallet Address First
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {network ? `Network: ${network}` : `Payment method: ${method}`}
                  </p>
                </div>
                {hasCopiedAddress && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                    <Check size={13} /> Copied
                  </span>
                )}
              </div>

              {hasWalletAddress ? (
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    readOnly
                    value={walletAddress}
                    aria-label="Selected wallet address"
                    className="h-11 min-w-0 flex-1 rounded-md border border-slate-600 bg-[#0b1220] px-3 font-mono text-xs text-white outline-none sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleCopyWalletAddress}
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md border border-emerald-500/50 bg-emerald-500/10 px-4 text-xs font-bold uppercase text-emerald-300 transition hover:bg-emerald-500/20"
                  >
                    <Copy size={15} />
                    {hasCopiedAddress ? "Copied" : "Copy address"}
                  </button>
                </div>
              ) : (
                <p className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-200">
                  No wallet address is configured for {method}. Transaction ID entry is disabled until an address is available.
                </p>
              )}

              {selectedMethod?.instructions && (
                <p className="whitespace-pre-line text-xs leading-5 text-slate-400">
                  {selectedMethod.instructions}
                </p>
              )}

              <label className="block text-sm text-slate-300">
                Step 2 · Transaction ID / Hash:
                <input
                  type="text"
                  name="transactionHash"
                  value={transactionHash}
                  onChange={(event) => setTransactionHash(event.target.value)}
                  disabled={!hasCopiedAddress}
                  required
                  placeholder={
                    !hasWalletAddress
                      ? "Unavailable without a wallet address"
                      : hasCopiedAddress
                        ? "Paste your transaction ID / hash after sending payment"
                        : "Copy the wallet address above to unlock"
                  }
                  className="mt-2 h-11 w-full rounded-md border border-slate-600 bg-[#0b1220] px-3 font-mono text-sm text-white outline-none placeholder:font-sans placeholder:text-slate-500 focus:border-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </label>
            </div>
          )}
          <Feedback message={feedback} />
          <button
            type="submit"
            disabled={
              submitting ||
              plans.length === 0 ||
              (!isFromBalance && (!hasWalletAddress || !hasCopiedAddress))
            }
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-emerald-600 px-5 text-sm font-bold uppercase text-slate-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? "Submitting…"
              : isFromBalance
                ? "Invest from Balance"
                : "Submit & View Deposit Details"}
          </button>
        </form>
      </section>

      <DepositSuccessModal
        open={Boolean(balanceSuccess)}
        onClose={() => setBalanceSuccess(null)}
        onOk={() => {
          setBalanceSuccess(null);
          navigate("/dashboard");
        }}
        reference={balanceSuccess?.reference}
        amountLabel={balanceSuccess?.amountLabel}
        paymentMethodName={ACCOUNT_BALANCE_METHOD}
        status={balanceSuccess?.status}
        isFromBalance
      />
    </div>
  );
}

function DepositConfirmationPage({
  depositId,
  initialDeposit,
  paymentMethods,
  currency,
  onGetDeposit,
  onSubmitDepositHash,
  navigate,
}) {
  const [deposit, setDeposit] = useState(initialDeposit || null);
  const [transactionHash, setTransactionHash] = useState("");
  const [loading, setLoading] = useState(!initialDeposit);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [successModalOpen, setSuccessModalOpen] = useState(false);

  useEffect(() => {
    setDeposit(initialDeposit || null);
    const initialMethod =
      initialDeposit?.paymentMethod ||
      initialDeposit?.method ||
      initialDeposit?.gatewayName ||
      initialDeposit?.gateway ||
      "";
    setTransactionHash(
      isAccountBalanceMethod(initialMethod)
        ? ""
        : initialDeposit?.transactionHash ||
            initialDeposit?.txHash ||
            initialDeposit?.transaction_id ||
            ""
    );
  }, [initialDeposit, depositId]);

  useEffect(() => {
    if (initialDeposit || !onGetDeposit || !depositId) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    onGetDeposit(depositId)
      .then((result) => {
        if (!active) return;
        const loaded =
          result?.deposit ||
          result?.transaction ||
          result?.data?.deposit ||
          result?.data?.transaction ||
          result?.data ||
          result;
        setDeposit(loaded || null);
        const loadedMethod =
          loaded?.paymentMethod ||
          loaded?.method ||
          loaded?.gatewayName ||
          loaded?.gateway ||
          "";
        setTransactionHash(
          isAccountBalanceMethod(loadedMethod)
            ? ""
            : loaded?.transactionHash || loaded?.txHash || loaded?.transaction_id || ""
        );
      })
      .catch((error) => {
        if (active) {
          setFeedback({
            type: "error",
            text: error?.message || "We couldn't load this deposit.",
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [depositId, initialDeposit, onGetDeposit]);

  const paymentMethodName =
    deposit?.paymentMethod || deposit?.method || deposit?.gatewayName || deposit?.gateway || "—";
  const isFromBalance = isAccountBalanceMethod(paymentMethodName);
  const gateway = paymentMethods.find(
    (item) =>
      item.name === paymentMethodName ||
      String(item.id) === String(deposit?.paymentGatewayId || deposit?.gatewayId)
  );
  const address = isFromBalance
    ? ""
    : deposit?.paymentAddress ||
      deposit?.walletAddress ||
      deposit?.wallet_address ||
      deposit?.destinationAddress ||
      gateway?.walletAddress ||
      gateway?.wallet_address ||
      gateway?.address ||
      gateway?.depositAddress ||
      "";
  const network = isFromBalance ? "" : deposit?.network || gateway?.network || gateway?.chain || "";
  const status = String(deposit?.status || "Pending review");
  const recordedHash = isFromBalance
    ? deposit?.reference || deposit?.id || depositId || ""
    : deposit?.transactionHash ||
      deposit?.txHash ||
      deposit?.transaction_id ||
      deposit?.reference ||
      "";
  const hasSavedHash = Boolean(
    deposit?.hashSubmitted ||
      deposit?.hash_submitted ||
      deposit?.transaction_id ||
      deposit?.transactionHash
  );
  const hashAlreadySubmitted = isFromBalance || hasSavedHash || !onSubmitDepositHash;
  const amountLabel = deposit
    ? money(deposit.amount, deposit.currency || currency)
    : money(0, currency);

  async function copyAddress() {
    if (!address || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(address);
      setFeedback({ type: "success", text: "Payment address copied." });
    } catch {
      setFeedback({
        type: "error",
        text: "Could not copy the address. You can select and copy it manually.",
      });
    }
  }

  async function submitHash(event) {
    event.preventDefault();
    setFeedback(null);
    if (isFromBalance) {
      navigate("/dashboard");
      return;
    }
    const cleanHash = transactionHash.trim();
    if (cleanHash.length < 6) {
      setFeedback({ type: "error", text: "Enter the transaction hash from your wallet." });
      return;
    }
    if (!onSubmitDepositHash) {
      setFeedback({
        type: "success",
        text: "Deposit saved. Admin will review and approve it.",
      });
      setSuccessModalOpen(true);
      return;
    }

    try {
      setSaving(true);
      const result = await onSubmitDepositHash({ depositId, transactionHash: cleanHash });
      const updated =
        result?.deposit ||
        result?.transaction ||
        result?.data?.deposit ||
        result?.data?.transaction ||
        (result && typeof result === "object" ? result?.data || result : null);
      setDeposit((current) => ({
        ...current,
        ...(updated || {}),
        hashSubmitted: true,
        transactionHash: updated?.transactionHash || updated?.txHash || cleanHash,
        status: updated?.status || "Pending review",
      }));
      setFeedback({
        type: "success",
        text: "Deposit saved. Admin will review and approve it.",
      });
      setSuccessModalOpen(true);
    } catch (error) {
      setFeedback({
        type: "error",
        text: error?.message || "We couldn't save the transaction hash. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-7">
      <SectionTitle>Deposit transaction details</SectionTitle>
      <section className="rounded-md border border-slate-700/50 bg-[#151f32] p-5 sm:p-7">
        {loading ? (
          <p className="text-sm text-slate-400">Loading deposit details…</p>
        ) : !deposit ? (
          <div className="space-y-4">
            <Feedback
              message={
                feedback || {
                  type: "error",
                  text: "This deposit could not be loaded. Return to Make Deposit or connect the deposit lookup service.",
                }
              }
            />
            <div className="flex flex-wrap gap-3">
              <Link
                to="/deposit"
                className="inline-flex min-h-10 items-center rounded-md bg-emerald-600 px-4 text-sm font-bold text-slate-950 transition hover:bg-emerald-500"
              >
                Back to deposit
              </Link>
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="inline-flex min-h-10 items-center rounded-md border border-slate-600 px-4 text-sm font-bold uppercase text-slate-200 transition hover:bg-slate-800"
              >
                OK
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-3 border-b border-slate-700/60 pb-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-300">
                  Request created
                </p>
                <h2 className="mt-2 text-xl font-bold text-white">
                  {isFromBalance ? "Account balance deposit" : "Deposit summary & receipt"}
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-400">
                  {isFromBalance
                    ? "Your internal account balance deposit has been recorded. No transaction hash or ID is required."
                    : "Your deposit details and transaction ID have been recorded. Your deposit will remain pending until an administrator reviews it."}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex w-fit rounded-full bg-amber-500/10 px-3 py-1.5 text-xs font-semibold uppercase text-amber-300">
                  {status}
                </span>
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="inline-flex h-9 items-center justify-center rounded-md bg-emerald-600 px-4 text-xs font-bold uppercase text-slate-950 transition hover:bg-emerald-500"
                >
                  OK
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                [isFromBalance ? "Reference" : "Reference / Hash", recordedHash || deposit.id || depositId],
                ["Investment plan", deposit.planName || deposit.plan_name || deposit.plan?.name || "—"],
                ["Payment method", paymentMethodName],
                ["Amount", amountLabel],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-md border border-slate-700/60 bg-[#101827] p-4"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    {label}
                  </p>
                  <p className="mt-2 break-words text-sm font-semibold text-white">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4 sm:p-5">
              <h3 className="text-sm font-bold text-white">
                {isFromBalance ? "Payment source" : "Payment destination"}{" "}
                {network && <span className="font-normal text-slate-400">· {network}</span>}
              </h3>
              {isFromBalance ? (
                <p className="mt-2 text-sm leading-6 text-emerald-200">
                  This deposit uses your internal account balance. No external wallet transfer or transaction hash is needed.
                </p>
              ) : address ? (
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <input
                    readOnly
                    value={address}
                    aria-label="Payment destination address"
                    className="h-11 min-w-0 flex-1 rounded-md border border-slate-600 bg-[#0b1220] px-3 font-mono text-xs text-white outline-none sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={copyAddress}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-emerald-500/40 px-4 text-xs font-bold uppercase text-emerald-300 transition hover:bg-emerald-500/10"
                  >
                    <Copy size={15} /> Copy address
                  </button>
                </div>
              ) : (
                <p className="mt-2 text-sm leading-6 text-amber-200">
                  A payment address has not been configured for this method. Contact support before sending funds.
                </p>
              )}
              {(deposit.paymentInstructions || gateway?.instructions) && (
                <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-300">
                  {deposit.paymentInstructions || gateway.instructions}
                </p>
              )}
            </div>

            <Feedback message={feedback} />

            {isFromBalance ? (
              <div className="mt-5 flex flex-col gap-3 rounded-md border border-emerald-500/30 bg-emerald-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">
                    Paid from Account Balance
                  </p>
                  <p className="mt-1 text-sm text-slate-300">
                    No transaction hash or ID is required for internal balance deposits.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSuccessModalOpen(true)}
                    className="inline-flex h-10 shrink-0 items-center justify-center rounded-md border border-emerald-500/40 px-4 text-xs font-bold uppercase text-emerald-300 transition hover:bg-emerald-500/10"
                  >
                    View status modal
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/dashboard")}
                    className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-emerald-600 px-5 text-xs font-bold uppercase text-slate-950 transition hover:bg-emerald-500"
                  >
                    OK
                  </button>
                </div>
              </div>
            ) : hashAlreadySubmitted ? (
              <div className="mt-5 flex flex-col gap-3 rounded-md border border-slate-700/60 bg-[#101827] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Transaction hash submitted
                  </p>
                  <p className="mt-2 break-all font-mono text-sm text-white">
                    {recordedHash || "Hash received"}
                  </p>
                  <p className="mt-2 text-sm text-amber-300">
                    Awaiting administrator review and approval.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSuccessModalOpen(true)}
                    className="inline-flex h-10 shrink-0 items-center justify-center rounded-md border border-emerald-500/40 px-4 text-xs font-bold uppercase text-emerald-300 transition hover:bg-emerald-500/10"
                  >
                    View status modal
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/dashboard")}
                    className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-emerald-600 px-5 text-xs font-bold uppercase text-slate-950 transition hover:bg-emerald-500"
                  >
                    OK
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submitHash} className="mt-6 space-y-4">
                <label className="block text-sm font-medium text-slate-300">
                  Transaction hash
                  <input
                    type="text"
                    name="transactionHash"
                    value={transactionHash}
                    onChange={(event) => setTransactionHash(event.target.value)}
                    autoComplete="off"
                    minLength={6}
                    maxLength={200}
                    required
                    placeholder="Paste the transaction hash from your wallet"
                    className="mt-2 h-12 w-full rounded-md border border-slate-600 bg-[#101827] px-3 font-mono text-sm text-white outline-none placeholder:font-sans placeholder:text-slate-500 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                  />
                </label>
                <p className="text-xs leading-5 text-slate-500">
                  Only submit a hash after the payment is broadcast. Do not send your wallet password or recovery phrase.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-emerald-600 px-6 text-sm font-bold uppercase text-slate-950 transition hover:bg-emerald-500 disabled:cursor-wait disabled:opacity-60"
                  >
                    <Check size={16} />
                    {saving ? "Saving…" : "Save"}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/dashboard")}
                    className="inline-flex min-h-11 items-center justify-center rounded-md border border-slate-600 px-5 text-sm font-bold uppercase text-slate-200 transition hover:bg-slate-800"
                  >
                    OK
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </section>

      <DepositSuccessModal
        open={successModalOpen}
        onClose={() => setSuccessModalOpen(false)}
        onOk={() => {
          setSuccessModalOpen(false);
          navigate("/dashboard");
        }}
        reference={recordedHash || deposit?.id || depositId}
        amountLabel={amountLabel}
        paymentMethodName={paymentMethodName}
        status={status}
        isFromBalance={isFromBalance}
      />
    </div>
  );
}

function WithdrawalPage({
  summary,
  investments,
  withdrawalBalances,
  paymentMethods,
  currency,
  user,
  onWithdraw,
}) {
  const rows = withdrawalBalances.length
    ? withdrawalBalances
    : [
        {
          method: ACCOUNT_BALANCE_METHOD,
          available: summary.balance || 0,
          pending: summary.pendingWithdrawals || summary.pending_withdrawals || 0,
        },
      ];
  const [method, setMethod] = useState(paymentMethods[0]?.name || "");
  const [amount, setAmount] = useState("");
  const [address, setAddress] = useState(
    user.walletAddress || user.wallet_address || user.usdt_trc20 || ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!paymentMethods.some((item) => item.name === method)) {
      setMethod(paymentMethods[0]?.name || "");
    }
  }, [paymentMethods, method]);

  const selectedBalance = withdrawalBalances.find((item) => item.method === method);
  const available = selectedBalance
    ? Number(selectedBalance.available) || 0
    : Number(summary.balance) || 0;

  async function submit(event) {
    event.preventDefault();
    setFeedback(null);
    const requestedAmount = Number(amount);

    if (!requestedAmount || requestedAmount <= 0) {
      setFeedback({ type: "error", text: "Enter a withdrawal amount greater than zero." });
      return;
    }
    if (requestedAmount > available) {
      setFeedback({
        type: "error",
        text: "The amount exceeds the available balance for this method.",
      });
      return;
    }
    if (!onWithdraw) {
      setFeedback({
        type: "error",
        text: "Connect this form to your withdrawal service before accepting requests.",
      });
      return;
    }

    try {
      setSubmitting(true);
      await onWithdraw({
        amount: requestedAmount,
        paymentMethod: method,
        walletAddress: address.trim(),
      });
      setFeedback({
        type: "success",
        text: "Your withdrawal request was submitted for processing.",
      });
      setAmount("");
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.message || "We couldn't submit your withdrawal request. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-7">
      <InvestmentPanel investments={investments} />
      <SectionTitle>Ask for a Withdrawal</SectionTitle>
      <section className="rounded-md border border-slate-700/50 bg-[#151f32] p-5 sm:p-[26px]">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-bold uppercase text-white">Account Balance</h2>
          <span className="font-mono text-sm font-bold text-emerald-400">
            {money(summary.balance, currency)}
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-600 text-[10px] uppercase tracking-wide text-slate-400">
                <th className="px-3 py-3 font-semibold">Payment method</th>
                <th className="px-3 py-3 font-semibold">Available</th>
                <th className="px-3 py-3 font-semibold">Pending</th>
                <th className="px-3 py-3 text-right font-semibold">Account</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const selectable = paymentMethods.some((item) => item.name === row.method);
                return (
                  <tr
                    key={row.method}
                    className="border-b border-slate-700/60 text-slate-300 last:border-b-0"
                  >
                    <td className="px-3 py-3">{row.method}</td>
                    <td className="px-3 py-3 font-semibold text-emerald-400">
                      {money(row.available, currency)}
                    </td>
                    <td className="px-3 py-3 font-semibold text-emerald-400">
                      {money(row.pending, currency)}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => selectable && setMethod(row.method)}
                        className="text-[10px] font-bold uppercase text-emerald-400 hover:text-emerald-300"
                      >
                        {selectable ? "Select" : "Balance"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <form onSubmit={submit} className="mt-6 grid gap-4 lg:grid-cols-2">
          <label className="block text-sm text-slate-400">
            Withdrawal Amount ({currency}):
            <input
              type="number"
              name="amount"
              min="0.01"
              max={available}
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
              required
              className="mt-2 h-11 w-full rounded-md border border-slate-600 bg-[#101827] px-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-500"
            />
            <span className="mt-1 block text-xs text-slate-500">
              Available: {money(available, currency)}
            </span>
          </label>
          <label className="block text-sm text-slate-400">
            Payment Method:
            <select
              name="paymentMethod"
              value={method}
              onChange={(event) => setMethod(event.target.value)}
              required
              disabled={paymentMethods.length === 0}
              className="mt-2 h-11 w-full appearance-none rounded-md border border-slate-600 bg-[#101827] px-3 text-sm text-white outline-none focus:border-emerald-500 disabled:opacity-50"
            >
              {paymentMethods.length === 0 && (
                <option value="">No active payment methods</option>
              )}
              {paymentMethods.map((item) => (
                <option key={item.id || item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-slate-400 lg:col-span-2">
            Destination wallet address:
            <input
              type="text"
              name="walletAddress"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Enter the wallet address for this payment method"
              required
              className="mt-2 h-11 w-full rounded-md border border-slate-600 bg-[#101827] px-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-500"
            />
          </label>
          <div className="space-y-3 lg:col-span-2">
            <Feedback message={feedback} />
            <button
              type="submit"
              disabled={submitting || paymentMethods.length === 0}
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-emerald-600 px-5 text-sm font-bold uppercase text-slate-950 transition hover:bg-orange-400 disabled:cursor-wait disabled:opacity-60"
            >
              {submitting ? "Submitting…" : "Request Withdrawal"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function ReferralsPage({
  investments,
  referralLink,
  referralCode,
  referralStats,
  referrals,
  currency,
}) {
  const [copyState, setCopyState] = useState("idle");
  const generatedLink =
    typeof window !== "undefined" && referralCode
      ? window.location.origin + "/register?ref=" + encodeURIComponent(referralCode)
      : "";
  const link = referralLink || generatedLink;
  const totalReferrals =
    referralStats.totalReferrals ??
    referralStats.total_referrals ??
    referrals.length ??
    0;
  const totalCommission =
    referralStats.totalCommission ??
    referralStats.total_commission ??
    referralStats.referral_bonus_earned ??
    referralStats.earnings ??
    0;

  async function copyLink() {
    if (!link || !navigator.clipboard) {
      setCopyState("error");
      return;
    }
    try {
      await navigator.clipboard.writeText(link);
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 1800);
    } catch {
      setCopyState("error");
      window.setTimeout(() => setCopyState("idle"), 2200);
    }
  }

  return (
    <div className="space-y-7">
      <InvestmentPanel investments={investments} />
      <SectionTitle>Your Referrals</SectionTitle>
      <section className="rounded-md border border-slate-700/50 bg-[#151f32] p-5 sm:p-7">
        <label htmlFor="unique-referral-link" className="block text-sm font-semibold text-slate-300">
          Your Unique Referral Link
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <input
            id="unique-referral-link"
            readOnly
            value={link}
            placeholder="Your referral link will appear here"
            className="h-11 min-w-0 flex-1 rounded-md border border-slate-600 bg-[#101827] px-3 font-mono text-xs text-white outline-none placeholder:font-sans placeholder:text-slate-500 sm:text-sm"
          />
          <button
            type="button"
            onClick={copyLink}
            disabled={!link}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-emerald-600 px-5 text-xs font-bold uppercase text-slate-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copyState === "copied" ? <Check size={15} /> : <Copy size={15} />}
            {copyState === "copied"
              ? "Copied"
              : copyState === "error"
                ? "Copy unavailable"
                : "Copy"}
          </button>
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-400">
          Share your link to invite people. Referral rewards are displayed after they are confirmed under your programme terms.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-md border border-slate-700/60 bg-[#101827] p-4">
            <p className="text-xs uppercase tracking-wide text-slate-400">Referrals</p>
            <p className="mt-2 font-mono text-2xl font-bold text-white">
              {Number(totalReferrals) || 0}
            </p>
          </div>
          <div className="rounded-md border border-slate-700/60 bg-[#101827] p-4">
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Total referral commission
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-emerald-400">
              {money(totalCommission, currency)}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-md border border-slate-700/50 bg-[#151f32] p-5 sm:p-7">
        <h2 className="text-sm font-bold uppercase tracking-wide text-white">Referral history</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-600 text-xs uppercase text-slate-400">
                <th className="px-3 py-3 font-semibold">Referral</th>
                <th className="px-3 py-3 font-semibold">Date</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-3 py-3 text-right font-semibold">Reward</th>
              </tr>
            </thead>
            <tbody>
              {referrals.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-3 py-5 text-center text-slate-400">
                    No referrals yet.
                  </td>
                </tr>
              ) : (
                referrals.map((referral, idx) => (
                  <tr
                    key={referral.id ?? idx}
                    className="border-b border-slate-700/60 text-slate-300 last:border-b-0"
                  >
                    <td className="px-3 py-3">
                      {referral.displayName || referral.username || "Member"}
                    </td>
                    <td className="px-3 py-3">{referral.date || "—"}</td>
                    <td className="px-3 py-3">{referral.status || "Pending"}</td>
                    <td className="px-3 py-3 text-right font-semibold text-emerald-400">
                      {money(referral.reward, currency)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function TransactionsPage({ investments, transactions, currency }) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();
  const visibleTransactions = (Array.isArray(transactions) ? transactions : []).filter(
    (transaction) => {
      const type = String(transaction.type || transaction.transaction_type || "").toLowerCase();
      const matchesFilter = filter === "all" || type.includes(filter);
      const searchable = [
        transaction.reference || transaction.transaction_id,
        transaction.method || transaction.payment_method,
        type,
        transaction.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesFilter && searchable.includes(normalizedQuery);
    }
  );

  return (
    <div className="space-y-7">
      <InvestmentPanel investments={investments} />
      <SectionTitle>Transactions History</SectionTitle>

      <section className="rounded-md border border-slate-700/50 bg-[#151f32] p-5 sm:p-7">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide text-white">
              All Transactions
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Review deposits, withdrawals, and other account activity.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative block">
              <span className="sr-only">Search transactions</span>
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search reference or method"
                className="h-10 w-full rounded-md border border-slate-600 bg-[#101827] pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-500 sm:w-64"
              />
            </label>
            <label>
              <span className="sr-only">Filter transaction type</span>
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="h-10 w-full rounded-md border border-slate-600 bg-[#101827] px-3 text-sm text-white outline-none focus:border-emerald-500 sm:w-44"
              >
                <option value="all">All activity</option>
                <option value="deposit">Deposits</option>
                <option value="withdrawal">Withdrawals</option>
                <option value="referral">Referrals</option>
                <option value="investment">Investments</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-600 text-[10px] uppercase tracking-wide text-slate-400">
                <th className="px-3 py-3 font-semibold">Date</th>
                <th className="px-3 py-3 font-semibold">Reference</th>
                <th className="px-3 py-3 font-semibold">Type</th>
                <th className="px-3 py-3 font-semibold">Method</th>
                <th className="px-3 py-3 text-right font-semibold">Amount</th>
                <th className="px-3 py-3 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {visibleTransactions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-3 py-10 text-center text-sm text-slate-400">
                    {transactions.length === 0
                      ? "No transactions to show yet."
                      : "No transactions match your search."}
                  </td>
                </tr>
              ) : (
                visibleTransactions.map((transaction, idx) => {
                  const type = String(
                    transaction.type || transaction.transaction_type || "transaction"
                  );
                  const isDebit = type.toLowerCase() === "withdrawal";
                  const status = String(transaction.status || "Pending");
                  const statusTone =
                    status.toLowerCase() === "completed" ||
                    status.toLowerCase() === "approved"
                      ? "bg-emerald-500/10 text-emerald-300"
                      : status.toLowerCase() === "rejected" ||
                          status.toLowerCase() === "failed"
                        ? "bg-rose-500/10 text-rose-300"
                        : "bg-amber-500/10 text-amber-300";

                  return (
                    <tr
                      key={transaction.id ?? idx}
                      className="border-b border-slate-700/60 text-slate-300 last:border-b-0"
                    >
                      <td className="whitespace-nowrap px-3 py-4">
                        {transaction.date || transaction.created_at || "—"}
                      </td>
                      <td className="px-3 py-4 font-mono text-xs text-slate-400">
                        {transaction.reference || transaction.transaction_id || "—"}
                      </td>
                      <td className="px-3 py-4 capitalize text-white">{type}</td>
                      <td className="px-3 py-4">
                        {transaction.method || transaction.payment_method || "—"}
                      </td>
                      <td
                        className={
                          "whitespace-nowrap px-3 py-4 text-right font-mono font-semibold " +
                          (isDebit ? "text-rose-300" : "text-emerald-300")
                        }
                      >
                        {isDebit ? "−" : "+"}
                        {money(Math.abs(Number(transaction.amount) || 0), currency)}
                      </td>
                      <td className="px-3 py-4 text-right">
                        <span
                          className={
                            "inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase " +
                            statusTone
                          }
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Showing {visibleTransactions.length} of {transactions.length} transactions
        </p>
      </section>
    </div>
  );
}

function GrowthAssetsDashboard({
  user = {},
  summary = {},
  investments = [],
  plans = [],
  paymentMethods = DEFAULT_PAYMENT_METHODS,
  withdrawalBalances = [],
  referralLink = "",
  referralCode = "",
  referralStats = {},
  referrals = [],
  transactions = [],
  currency = "USD",
  onUpdate,
  onDeposit,
  onInvestFromBalance,
  onGetDeposit,
  onSubmitDepositHash,
  onWithdraw,
  onLogout,
  whatsAppUrl = "",
}) {
  const location = useLocation();
  const { pathname } = location;
  const navigate = useNavigate();
  const { depositId } = useParams();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(true);
  const [fundsOpen, setFundsOpen] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const page = pathname.replace(/\/+$/, "") || "/dashboard";

  const availablePaymentMethods = (Array.isArray(paymentMethods) ? paymentMethods : [])
    .map(normalizePaymentMethod)
    .filter((method) => method.name && method.status === "active");

  const isEdit = page === "/account/edit";
  const isDepositConfirmation = page.startsWith("/deposit/confirm/");
  const isDeposit = page === "/deposit" || isDepositConfirmation;
  const isWithdrawal = page === "/withdrawal";
  const isReferrals = page === "/referrals";
  const isTransactions = page === "/transactions";
  const displayName = user.username || summary.username || "Guest";
  const navLinkClass =
    "flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white";

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  let content;
  if (isEdit) {
    content = (
      <EditAccountPage
        user={user}
        investments={investments}
        paymentMethods={availablePaymentMethods}
        onUpdate={onUpdate}
      />
    );
  } else if (isDepositConfirmation) {
    content = (
      <DepositConfirmationPage
        depositId={depositId}
        initialDeposit={location.state?.deposit || null}
        paymentMethods={availablePaymentMethods}
        currency={currency}
        onGetDeposit={onGetDeposit}
        onSubmitDepositHash={onSubmitDepositHash}
        navigate={navigate}
      />
    );
  } else if (isDeposit) {
    content = (
      <DepositPage
        summary={summary}
        investments={investments}
        plans={plans}
        paymentMethods={availablePaymentMethods}
        currency={currency}
        onDeposit={onDeposit}
        onInvestFromBalance={onInvestFromBalance}
        navigate={navigate}
      />
    );
  } else if (isWithdrawal) {
    content = (
      <WithdrawalPage
        summary={summary}
        investments={investments}
        withdrawalBalances={withdrawalBalances}
        paymentMethods={availablePaymentMethods}
        currency={currency}
        user={user}
        onWithdraw={onWithdraw}
      />
    );
  } else if (isReferrals) {
    content = (
      <ReferralsPage
        investments={investments}
        referralLink={referralLink}
        referralCode={referralCode}
        referralStats={referralStats}
        referrals={referrals}
        currency={currency}
      />
    );
  } else if (isTransactions) {
    content = (
      <TransactionsPage
        investments={investments}
        transactions={transactions}
        currency={currency}
      />
    );
  } else {
    content = (
      <DashboardHome
        user={user}
        summary={summary}
        investments={investments}
        currency={currency}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0b1220] text-slate-100">
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-slate-700/50 bg-[#111827] px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileMenuOpen}
            className="rounded-md p-2 text-slate-300 hover:bg-slate-800 md:hidden"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex">
              <GrowthAssetsMark />
            </span>
            <h1 className="text-sm font-bold tracking-wide text-white sm:text-base">
              DASHBOARD
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-3 sm:gap-5">
          <Link to="/dashboard" aria-label="Home" className="text-slate-400 transition hover:text-white">
            <House size={19} />
          </Link>
          <Link
            to="/account/edit"
            aria-label="Your account"
            className="text-slate-400 transition hover:text-white"
          >
            <UserRound size={19} />
          </Link>
          {onLogout ? (
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-2 text-sm font-semibold text-rose-400 transition hover:text-rose-300"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-2 text-sm font-semibold text-rose-400 transition hover:text-rose-300"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">Logout</span>
            </Link>
          )}
        </div>
      </header>

      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={closeMobileMenu}
          className="fixed inset-x-0 bottom-0 top-16 z-30 bg-black/60 md:hidden"
        />
      )}

      <div className="flex min-h-[calc(100vh-4rem)]">
        <aside
          className={
            "fixed bottom-0 left-0 top-16 z-40 w-[280px] overflow-y-auto border-r border-slate-700/50 bg-[#111a2b] px-4 py-5 transition-transform duration-300 md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:shrink-0 md:translate-x-0 " +
            (mobileMenuOpen ? "translate-x-0" : "-translate-x-full")
          }
        >
          <div className="mb-4 px-2 text-xs font-medium text-slate-400">{displayName}</div>
          <nav aria-label="Dashboard navigation" className="space-y-1">
            <Link
              to="/dashboard"
              onClick={closeMobileMenu}
              className={
                "flex items-center gap-3 rounded-md px-3 py-3 text-sm font-semibold " +
                (!isEdit && !isDeposit && !isWithdrawal && !isReferrals && !isTransactions
                  ? "bg-white text-slate-900"
                  : "text-slate-300 transition hover:bg-slate-800 hover:text-white")
              }
            >
              <LayoutDashboard size={18} />
              Dashboard
            </Link>

            <button
              type="button"
              onClick={() => setAccountOpen((open) => !open)}
              aria-expanded={accountOpen}
              className={navLinkClass}
            >
              <UserRound size={18} />
              <span className="flex-1">Account</span>
              {accountOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            {accountOpen && (
              <Link
                to="/account/edit"
                onClick={closeMobileMenu}
                className={
                  "block rounded-md py-2 pl-8 text-sm transition " +
                  (isEdit
                    ? "bg-orange-500/10 font-semibold text-orange-400"
                    : "text-slate-400 hover:text-emerald-300")
                }
              >
                ↳ Edit Account
              </Link>
            )}

            <Link to="/contact" onClick={closeMobileMenu} className={navLinkClass}>
              <Headphones size={18} />
              Support
            </Link>
            <Link
              to="/transactions"
              onClick={closeMobileMenu}
              className={navLinkClass + (isTransactions ? " bg-slate-800 text-white" : "")}
            >
              <Clock3 size={18} />
              Transactions history
            </Link>

            <button
              type="button"
              onClick={() => setFundsOpen((open) => !open)}
              aria-expanded={fundsOpen}
              className={navLinkClass}
            >
              <Wallet size={18} />
              <span className="flex-1">Deposit/Withdrawal</span>
              {fundsOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            {fundsOpen && (
              <div className="space-y-1">
                <Link
                  to="/deposit"
                  onClick={closeMobileMenu}
                  className={
                    "block rounded-md py-2 pl-8 text-sm transition " +
                    (isDeposit
                      ? "bg-orange-500/10 font-semibold text-orange-400"
                      : "text-slate-400 hover:text-emerald-300")
                  }
                >
                  ↳ Make Deposit
                </Link>
                <Link
                  to="/withdrawal"
                  onClick={closeMobileMenu}
                  className={
                    "block rounded-md py-2 pl-8 text-sm transition " +
                    (isWithdrawal
                      ? "bg-orange-500/10 font-semibold text-orange-400"
                      : "text-slate-400 hover:text-emerald-300")
                  }
                >
                  ↳ Withdrawal
                </Link>
              </div>
            )}

            <Link to="/plans" onClick={closeMobileMenu} className={navLinkClass}>
              <Package size={18} />
              <span className="flex-1">Packages</span>
              <ChevronRight size={16} />
            </Link>
            <Link
              to="/referrals"
              onClick={closeMobileMenu}
              className={navLinkClass + (isReferrals ? " bg-slate-800 text-white" : "")}
            >
              <UsersRound size={18} />
              Refer Users
            </Link>
          </nav>
          <div className="mt-8 border-t border-slate-700/50 pt-5">
            <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Growth Assets Limited
            </p>
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1600px]">{content}</div>
        </main>
      </div>

      {whatsAppUrl && (
        <a
          href={whatsAppUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Contact support on WhatsApp"
          className="fixed bottom-5 left-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-emerald-500 text-white shadow-xl transition hover:scale-105 hover:bg-emerald-400"
        >
          <MessageCircle size={26} />
        </a>
      )}

      <div className="fixed bottom-5 right-5 z-50">
        {chatOpen && (
          <div className="absolute bottom-[76px] right-0 w-[calc(100vw-2.5rem)] max-w-80 overflow-hidden rounded-2xl border border-slate-700 bg-[#151f32] shadow-2xl">
            <div className="flex items-center justify-between bg-[#111827] p-4">
              <div>
                <p className="font-semibold text-white">Growth Assets Support</p>
                <p className="mt-1 text-xs text-slate-400">How can we help?</p>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close support panel"
                className="rounded p-1 text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-4">
              <p className="text-sm leading-6 text-slate-300">
                Visit the support page to contact our team.
              </p>
              <Link
                to="/contact"
                onClick={() => setChatOpen(false)}
                className="mt-4 block rounded-md bg-blue-600 py-3 text-center text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                Contact support
              </Link>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setChatOpen((open) => !open)}
          aria-label={chatOpen ? "Close support chat" : "Open support chat"}
          aria-expanded={chatOpen}
          className="flex h-16 items-center gap-3 rounded-full bg-blue-600 px-5 font-semibold text-white shadow-xl transition hover:bg-blue-500"
        >
          <span>Chat</span>
          {chatOpen ? <X size={22} /> : <MessageCircle size={23} />}
        </button>
      </div>
    </div>
  );
}

export default GrowthAssetsDashboard;