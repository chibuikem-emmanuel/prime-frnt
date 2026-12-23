import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleDollarSign,
  Eye,
  FileText,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Search,
  Settings,
  Shield,
  Timer,
  TrendingUp,
  UserPlus,
  UserRound,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { normalizeDepositRecord, normalizeWithdrawalRecord } from "../api/api";

const sectionItems = [
  { id: "overview", label: "System Overview", icon: Activity },
  { id: "programs", label: "Investment Programs", icon: TrendingUp },
  { id: "expiring", label: "Expiring Deposits", icon: Timer },
  { id: "pending-deposits", label: "Pending Deposits", icon: ArrowDownToLine },
  { id: "users", label: "Registered Users", icon: Users },
  { id: "kyc", label: "User KYC", icon: FileText },
  { id: "blacklist", label: "Accounts Blacklist", icon: Shield },
  { id: "withdrawals", label: "Withdrawal Requests", icon: ArrowUpRight },
  { id: "processing", label: "Payment Gateways", icon: Wallet },
  { id: "settings", label: "System Settings", icon: Settings },
];

const money = (value, currency) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const EMPTY_GATEWAYS = [];

function resolveUserWalletByMethod(user, method) {
  if (!user) return "";
  const key = String(method || "").trim().toUpperCase();
  const map = {
    "USDT TRC20": ["usdt_trc20", "usdtTrc20"],
    TRC20: ["usdt_trc20", "usdtTrc20"],
    "USDT ERC20": ["usdt_erc20", "usdtErc20"],
    ERC20: ["usdt_erc20", "usdtErc20"],
    BTC: ["btc_address", "btcAddress"],
    BITCOIN: ["btc_address", "btcAddress"],
    ETH: ["eth_address", "ethAddress"],
    ETHEREUM: ["eth_address", "ethAddress"],
    BNB: ["bnb_address", "bnbAddress"],
  };
  const ordered = [
    ...(map[key] || []),
    "usdt_trc20",
    "usdt_erc20",
    "btc_address",
    "eth_address",
    "bnb_address",
  ];
  for (const field of ordered) {
    const val = user[field];
    if (val && String(val).trim()) return String(val).trim();
  }
  return "";
}

function enrichDeposit(row, users, gateways) {
  const base = normalizeDepositRecord(row);
  const matchedUser = users.find(
    (u) =>
      String(u.id) === String(row?.user_id ?? row?.user ?? "") ||
      (base.username && u.username === base.username)
  );
  const matchedGateway = gateways.find((g) => {
    const gName = String(g.name || g.code || "").trim().toLowerCase();
    return gName && gName === String(base.gateway || "").trim().toLowerCase();
  });

  const email = base.user_email || matchedUser?.email || "—";
  const destination = base.wallet_address || matchedGateway?.wallet_address || "—";
  const txProof = base.tx_hash || base.transaction_id || "—";

  return {
    ...base,
    _userName: base.username || "—",
    _email: email,
    _program: base.program_name || "Account Balance",
    _method: base.gateway || "—",
    _reference: base.transaction_id || String(row?.id ?? "—"),
    _destination: destination,
    _txProof: txProof,
    _note: base.note || "—",
    _submitted: base.created_at || "—",
  };
}

function enrichWithdrawal(row, users) {
  const base = normalizeWithdrawalRecord(row);
  const matchedUser = users.find(
    (u) =>
      String(u.id) === String(row?.user_id ?? row?.user ?? "") ||
      (base.username && u.username === base.username)
  );

  const email = base.user_email || matchedUser?.email || "—";
  const destination =
    base.wallet_address || resolveUserWalletByMethod(matchedUser, base.method) || "—";

  return {
    ...base,
    _userName: base.username || "—",
    _email: email,
    _method: base.method || "—",
    _reference: base.transaction_id || String(row?.id ?? "—"),
    _destination: destination,
    _note: base.note || "—",
    _submitted: base.created_at || "—",
  };
}

function StatusPill({ status }) {
  const value = String(status || "Pending");
  const lower = value.toLowerCase();
  const tone =
    lower === "approved" || lower === "completed" || lower === "active" || lower === "on"
      ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/20"
      : lower === "rejected" ||
          lower === "blocked" ||
          lower === "failed" ||
          lower === "suspended" ||
          lower === "off"
        ? "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/20"
        : lower === "disabled"
          ? "bg-slate-700 text-slate-200 ring-1 ring-slate-600/40"
          : "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/20";

  return (
    <span
      className={
        "inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase " + tone
      }
    >
      {value}
    </span>
  );
}

function AdminTable({ columns, rows, emptyMessage }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-slate-700 text-[10px] uppercase tracking-wide text-slate-400">
            {columns.map((column) => (
              <th key={column.key} className="px-3 py-3 font-semibold">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-3 py-10 text-center text-sm text-slate-400"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, index) => (
              <tr
                key={row.id || row.reference || row.transaction_id || index}
                className="border-b border-slate-700/60 text-slate-200 last:border-b-0 hover:bg-slate-800/60"
              >
                {columns.map((column) => (
                  <td key={column.key} className="px-3 py-3.5 align-middle">
                    {column.render ? column.render(row, index) : row[column.key] || "—"}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function SummaryCard({ label, value, tone = "slate" }) {
  const tones = {
    emerald: "text-emerald-300",
    blue: "text-blue-200",
    orange: "text-orange-300",
    rose: "text-rose-300",
  };
  return (
    <div className="rounded-md border border-slate-700/50 bg-[#151f32] p-4 shadow-sm">
      <p className="text-[11px] font-semibold uppercase text-slate-400">{label}</p>
      <p className={"mt-2 text-xl font-bold " + (tones[tone] || "text-slate-100")}>{value}</p>
    </div>
  );
}

function Notice({ notice }) {
  if (!notice) return null;
  return (
    <div
      role="status"
      className={
        "mb-4 rounded-md border px-4 py-3 text-sm " +
        (notice.type === "success"
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
          : "border-rose-500/30 bg-rose-500/10 text-rose-200")
      }
    >
      {notice.text}
    </div>
  );
}

const fieldClass =
  "mt-1.5 h-10 w-full rounded-md border border-slate-600 bg-[#0b1220] px-3 text-sm font-normal text-slate-100 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20";

function UserManagementDialog({ dialog, onClose, handlers, onSuccess }) {
  const [values, setValues] = useState(() => {
    const user = dialog.user || {};
    return {
      fullName: user.fullName || user.full_name || "",
      username: user.username || "",
      email: user.email || "",
      country: user.country || "",
      status: user.status || "active",
      password: "",
      usdtTrc20: user.usdt_trc20 ?? user.usdtTrc20 ?? "",
      usdtErc20: user.usdt_erc20 ?? user.usdtErc20 ?? "",
      btcAddress: user.btc_address ?? user.btcAddress ?? "",
      ethAddress: user.eth_address ?? user.ethAddress ?? "",
      bnbAddress: user.bnb_address ?? user.bnbAddress ?? "",
      amount: "",
      reason: "",
    };
  });
  const [showPassword, setShowPassword] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const titles = {
    create: "Create user account",
    edit: "Edit user account",
    funds: "Add funds to account",
    penalty: "Apply account penalty",
  };
  const handlerNames = {
    create: "onCreateUser",
    edit: "onUpdateUser",
    funds: "onAddUserFunds",
    penalty: "onApplyUserPenalty",
  };

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (["funds", "penalty"].includes(dialog.mode) && !confirming) {
      setConfirming(true);
      return;
    }

    const handler = handlers[handlerNames[dialog.mode]];
    if (!handler) {
      setError(`Connect ${handlerNames[dialog.mode]} to your admin API before saving.`);
      return;
    }

    let payload;
    let passwordChanged = false;
    if (dialog.mode === "create") {
      payload = {
        fullName: values.fullName.trim(),
        full_name: values.fullName.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
        country: values.country.trim(),
        status: values.status,
      };
    } else if (dialog.mode === "edit") {
      const trimmedPassword = values.password.trim();
      passwordChanged = Boolean(trimmedPassword);
      payload = {
        userId: dialog.user.id,
        id: dialog.user.id,
        fullName: values.fullName.trim(),
        full_name: values.fullName.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
        country: values.country.trim(),
        usdt_trc20: values.usdtTrc20.trim(),
        usdt_erc20: values.usdtErc20.trim(),
        btc_address: values.btcAddress.trim(),
        eth_address: values.ethAddress.trim(),
        bnb_address: values.bnbAddress.trim(),
      };
      if (trimmedPassword) {
        payload.password = trimmedPassword;
        payload.new_password = trimmedPassword;
        payload.force_password_reset = true;
      }
    } else {
      payload = {
        userId: dialog.user.id,
        id: dialog.user.id,
        amount: Number(values.amount),
        reason: values.reason.trim(),
        note: values.reason.trim(),
      };
    }

    try {
      setBusy(true);
      const result = await handler(payload);
      onSuccess(
        dialog.mode === "create"
          ? "User account created."
          : dialog.mode === "edit"
            ? passwordChanged
              ? "User account and login password updated."
              : "User account updated."
            : dialog.mode === "funds"
              ? "Funds adjustment submitted successfully."
              : "Penalty submitted successfully.",
        { mode: dialog.mode, payload, result, passwordChanged }
      );
    } catch (requestError) {
      setError(
        requestError?.message ||
          "The request could not be completed. Check the server response and try again."
      );
    } finally {
      setBusy(false);
    }
  }

  const isFinancialAction = dialog.mode === "funds" || dialog.mode === "penalty";
  const isEditMode = dialog.mode === "edit";

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/60 p-4"
      onMouseDown={(event) => event.target === event.currentTarget && !busy && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-dialog-title"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-700/50 bg-[#151f32] p-5 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-orange-500/30 bg-orange-500/10 text-orange-300">
              <UserRound size={18} />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-orange-300">
                User management
              </p>
              <h2 id="user-dialog-title" className="mt-1 text-xl font-bold text-white">
                {titles[dialog.mode]}
              </h2>
              {dialog.user && (
                <p className="mt-1 text-sm text-slate-400">
                  {dialog.user.username || dialog.user.email || `User ${dialog.user.id}`}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close dialog"
            className="rounded-md p-2 text-slate-400 hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          {(dialog.mode === "create" || isEditMode) && (
            <>
              <label className="block text-xs font-semibold text-slate-300">
                Full name
                <input
                  name="fullName"
                  value={values.fullName}
                  onChange={updateField}
                  required
                  autoComplete="name"
                  className={fieldClass}
                />
              </label>
              <label className="block text-xs font-semibold text-slate-300">
                Username
                <input
                  name="username"
                  value={values.username}
                  onChange={updateField}
                  required
                  autoComplete="username"
                  className={fieldClass}
                />
              </label>
              <label className="block text-xs font-semibold text-slate-300">
                Email address
                <input
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={updateField}
                  required
                  autoComplete="email"
                  className={fieldClass}
                />
              </label>
              <label className="block text-xs font-semibold text-slate-300">
                Country
                <input
                  name="country"
                  value={values.country}
                  onChange={updateField}
                  autoComplete="country-name"
                  className={fieldClass}
                />
              </label>

              {isEditMode && (
                <div
                  data-testid="admin-edit-wallets-and-password"
                  className="space-y-4 rounded-lg border border-emerald-500/30 bg-[#0d1626] p-4"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    Wallet addresses
                  </p>
                  <label className="block text-xs font-semibold text-slate-300">
                    USDT (TRC20)
                    <input
                      name="usdtTrc20"
                      value={values.usdtTrc20}
                      onChange={updateField}
                      placeholder="T..."
                      className={fieldClass}
                    />
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-xs font-semibold text-slate-300">
                      USDT (ERC20)
                      <input
                        name="usdtErc20"
                        value={values.usdtErc20}
                        onChange={updateField}
                        placeholder="0x..."
                        className={fieldClass}
                      />
                    </label>
                    <label className="block text-xs font-semibold text-slate-300">
                      Bitcoin (BTC)
                      <input
                        name="btcAddress"
                        value={values.btcAddress}
                        onChange={updateField}
                        placeholder="bc1... or 1..."
                        className={fieldClass}
                      />
                    </label>
                    <label className="block text-xs font-semibold text-slate-300">
                      Ethereum (ETH)
                      <input
                        name="ethAddress"
                        value={values.ethAddress}
                        onChange={updateField}
                        placeholder="0x..."
                        className={fieldClass}
                      />
                    </label>
                    <label className="block text-xs font-semibold text-slate-300">
                      BNB (BEP20)
                      <input
                        name="bnbAddress"
                        value={values.bnbAddress}
                        onChange={updateField}
                        placeholder="0x..."
                        className={fieldClass}
                      />
                    </label>
                  </div>

                  <div className="border-t border-slate-700/60 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="admin-edit-password"
                        className="text-xs font-semibold text-slate-300"
                      >
                        Override / reset login password
                      </label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setValues((current) => ({
                              ...current,
                              password: "GrowthPass#2026",
                            }))
                          }
                          className="text-xs font-semibold text-orange-300 hover:text-orange-200"
                        >
                          Use default password
                        </button>
                        {values.password && (
                          <button
                            type="button"
                            onClick={() => navigator.clipboard?.writeText(values.password)}
                            className="text-xs font-semibold text-emerald-300 hover:text-emerald-200"
                          >
                            Copy
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="relative mt-1.5">
                      <input
                        id="admin-edit-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={values.password}
                        onChange={updateField}
                        placeholder="Leave blank to keep current password"
                        className="h-10 w-full rounded-md border border-slate-600 bg-[#0b1220] px-3 pr-20 text-sm font-normal text-slate-100 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-white"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      Only changed when non-empty. Share any default password with the user so they can change it.
                    </p>
                  </div>
                </div>
              )}

              {dialog.mode === "create" && (
                <>
                  <label className="block text-xs font-semibold text-slate-300">
                    Initial account status
                    <select
                      name="status"
                      value={values.status}
                      onChange={updateField}
                      className={fieldClass}
                    >
                      <option value="active">Active</option>
                      <option value="disabled">Disabled</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </label>
                  <p className="rounded-md bg-blue-500/10 px-3 py-2 text-xs leading-5 text-blue-200">
                    For security, create credentials or send an account invitation through your server.
                    This form does not collect or store a user&apos;s password.
                  </p>
                </>
              )}
            </>
          )}

          {isFinancialAction && !confirming && (
            <>
              <label className="block text-xs font-semibold text-slate-300">
                Amount
                <input
                  name="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={values.amount}
                  onChange={updateField}
                  required
                  className={fieldClass}
                />
              </label>
              <label className="block text-xs font-semibold text-slate-300">
                Reason / audit note
                <textarea
                  name="reason"
                  value={values.reason}
                  onChange={updateField}
                  required
                  minLength="5"
                  rows="3"
                  className="mt-1.5 w-full rounded-md border border-slate-600 bg-[#0b1220] px-3 py-2 text-sm font-normal text-slate-100 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                  placeholder="Explain why this adjustment is being made"
                />
              </label>
              <p className="rounded-md bg-amber-500/10 px-3 py-2 text-xs leading-5 text-amber-200">
                This action changes a financial record. Verify the amount and reason before confirming.
              </p>
            </>
          )}

          {isFinancialAction && confirming && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-100">
              <p className="font-bold">Confirm this financial adjustment</p>
              <p className="mt-2">
                {dialog.mode === "funds" ? "Add" : "Apply a penalty of"}{" "}
                <strong>
                  {values.amount || "0"} {dialog.currency || "USD"}
                </strong>{" "}
                to <strong>{dialog.user.username || dialog.user.email}</strong>.
              </p>
              <p className="mt-1 break-words text-xs">Reason: {values.reason || "—"}</p>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="mt-3 text-xs font-bold underline"
              >
                Go back and review
              </button>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200"
            >
              {error}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="rounded-md border border-slate-600 px-4 py-2.5 text-xs font-bold uppercase text-slate-200 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-md bg-orange-600 px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-orange-700 disabled:opacity-60"
            >
              {busy
                ? "Saving…"
                : isFinancialAction && !confirming
                  ? "Review adjustment"
                  : isFinancialAction
                    ? "Confirm adjustment"
                    : dialog.mode === "create"
                      ? "Create account"
                      : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DepositReviewDialog({ deposit, currency, onClose, runAction }) {
  if (!deposit) return null;

  const fields = [
    ["User", deposit._userName],
    ["Email", deposit._email],
    ["Program / Plan", deposit._program],
    ["Payment Method", deposit._method],
    ["Reference / Tx ID", deposit._reference],
    ["Destination Wallet", deposit._destination],
    ["Tx Hash / Proof", deposit._txProof],
    ["Amount", money(deposit.amount, deposit.currency || currency)],
    ["Submitted", deposit._submitted],
    ["Notes", deposit._note],
  ];

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/65 p-4"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="deposit-review-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-700/60 bg-[#151f32] p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-700/60 pb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-orange-300">
              Pending deposit details
            </p>
            <h3 id="deposit-review-title" className="mt-1 text-lg font-bold text-white">
              Review Deposit · {deposit._reference}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <StatusPill status={deposit.status || "Pending"} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close deposit review"
              className="rounded-md p-2 text-slate-400 hover:bg-slate-800"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <dl className="mt-4 divide-y divide-slate-700/50 text-sm">
          {fields.map(([label, value]) => (
            <div
              key={label}
              className="grid gap-1 py-2.5 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-4"
            >
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                {label}
              </dt>
              <dd className="break-all font-mono text-xs text-slate-100 sm:font-sans sm:text-sm">
                {String(value || "—")}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-700/60 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-600 px-4 py-2 text-xs font-bold uppercase text-slate-200 hover:bg-slate-800"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              runAction(
                "Reject deposit",
                `Reject deposit ${deposit._reference}?`,
                "deposit",
                deposit.id,
                "rejected"
              );
            }}
            className="rounded-md bg-rose-700 px-4 py-2 text-xs font-bold uppercase text-white hover:bg-rose-800"
          >
            Reject
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              runAction(
                "Approve deposit",
                `Approve deposit ${deposit._reference}?`,
                "deposit",
                deposit.id,
                "approved"
              );
            }}
            className="rounded-md bg-emerald-600 px-4 py-2 text-xs font-bold uppercase text-white hover:bg-emerald-500"
          >
            Approve
          </button>
        </div>
      </div>
    </div>
  );
}

function WithdrawalReviewDialog({ request, currency, onClose, runAction }) {
  if (!request) return null;

  const fields = [
    ["User", request._userName],
    ["Email", request._email],
    ["Reference", request._reference],
    ["Method", request._method],
    ["Destination", request._destination],
    ["Amount", money(request.amount, request.currency || currency)],
    [
      "Fee",
      request.fee != null && !Number.isNaN(request.fee)
        ? money(request.fee, request.currency || currency)
        : "—",
    ],
    [
      "Net Payout",
      request.net_amount != null && !Number.isNaN(request.net_amount)
        ? money(request.net_amount, request.currency || currency)
        : "—",
    ],
    ["Submitted", request._submitted],
    ["Notes", request._note],
  ];

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/65 p-4"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="withdrawal-review-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-700/60 bg-[#151f32] p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-700/60 pb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-orange-300">
              Withdrawal request details
            </p>
            <h3 id="withdrawal-review-title" className="mt-1 text-lg font-bold text-white">
              Review Withdrawal · {request._reference}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <StatusPill status={request.status || "Pending"} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close withdrawal review"
              className="rounded-md p-2 text-slate-400 hover:bg-slate-800"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <dl className="mt-4 divide-y divide-slate-700/50 text-sm">
          {fields.map(([label, value]) => (
            <div
              key={label}
              className="grid gap-1 py-2.5 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-4"
            >
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                {label}
              </dt>
              <dd className="break-all font-mono text-xs text-slate-100 sm:font-sans sm:text-sm">
                {String(value || "—")}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-700/60 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-600 px-4 py-2 text-xs font-bold uppercase text-slate-200 hover:bg-slate-800"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              runAction(
                "Reject withdrawal",
                "Reject withdrawal " + request._reference + "?",
                "withdrawal",
                request.id,
                "rejected"
              );
            }}
            className="rounded-md bg-rose-700 px-4 py-2 text-xs font-bold uppercase text-white hover:bg-rose-800"
          >
            Reject
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              runAction(
                "Approve withdrawal",
                "Approve withdrawal " + request._reference + "?",
                "withdrawal",
                request.id,
                "approved"
              );
            }}
            className="rounded-md bg-emerald-600 px-4 py-2 text-xs font-bold uppercase text-white hover:bg-emerald-500"
          >
            Approve
          </button>
        </div>
      </div>
    </div>
  );
}

function SystemOverview({ overview, currency }) {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/50 pb-4">
        <h2 className="text-base font-bold uppercase text-slate-100">Information Summary</h2>
        <span className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
          Account data from your server
        </span>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <span className="rounded-md bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-cyan-300">
          Users: {Number(overview.users ?? overview.totalUsers) || 0}
        </span>
        <span className="rounded-md bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300">
          Active Users: {Number(overview.activeUsers ?? overview.totalUsers) || 0}
        </span>
        <span className="rounded-md bg-orange-500/15 px-3 py-1.5 text-xs font-bold text-orange-300">
          Investment Packages: {Number(overview.programs ?? overview.totalPlans) || 0}
        </span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <SummaryCard
          label="Total system deposits"
          value={money(overview.totalDeposits ?? overview.totalApprovedDeposits, currency)}
          tone="emerald"
        />
        <SummaryCard
          label="Net platform volume"
          value={money(overview.netPlatformVolume ?? overview.netVolume, currency)}
          tone="blue"
        />
        <SummaryCard
          label="Pending deposits"
          value={
            (Number(overview.pendingDepositCount) || 0) +
            " (" +
            money(overview.pendingDepositAmount, currency) +
            ")"
          }
          tone="orange"
        />
        <SummaryCard
          label="Total withdrawals"
          value={money(overview.totalWithdrawals, currency)}
          tone="rose"
        />
      </div>
    </section>
  );
}

function ProgramsPage({ programs, onCreateProgram, runAction }) {
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  function getMin(row) {
    return row?.min_deposit ?? row?.min_amount ?? row?.minimumAmount ?? null;
  }

  function getMax(row) {
    return row?.max_deposit ?? row?.max_amount ?? row?.maximumAmount ?? null;
  }

  function getDays(row) {
    return row?.duration_days ?? row?.termDays ?? "—";
  }

  function getDailyProfit(row) {
    return row?.daily_profit ?? row?.profit_percent ?? row?.dailyProfit ?? "—";
  }

  function isRowActive(row) {
    if (typeof row?.is_active === "boolean") return row.is_active;
    return !["inactive", "disabled", "false"].includes(
      String(row?.status || "Active").toLowerCase()
    );
  }

  async function submit(event) {
    event.preventDefault();
    setNotice(null);
    if (!onCreateProgram) {
      setNotice({
        type: "error",
        text: "Connect onCreateProgram to your admin API to save a program.",
      });
      return;
    }

    const form = event.currentTarget;
    const raw = Object.fromEntries(new FormData(form).entries());
    const minVal = Number(raw.min_deposit ?? 100);
    const maxVal =
      raw.max_deposit !== "" && raw.max_deposit != null ? Number(raw.max_deposit) : 10000;
    const daysVal = Number(raw.duration_days ?? 3);
    const profitVal = Number(raw.daily_profit ?? 4);

    const program = {
      name: String(raw.name || "").trim(),
      min_deposit: minVal,
      max_deposit: maxVal,
      daily_profit: profitVal,
      duration_days: daysVal,
      is_active: true,
      minimumAmount: minVal,
      maximumAmount: maxVal,
      termDays: daysVal,
      description: raw.description || "",
    };

    try {
      setSaving(true);
      await onCreateProgram(program);
      form.reset();
      setFormOpen(false);
      setNotice({ type: "success", text: "Investment program saved." });
    } catch (err) {
      setNotice({ type: "error", text: err?.message || "The program could not be saved." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold uppercase text-slate-100">Investment Programs</h2>
          <p className="mt-1 text-sm text-slate-400">Manage the programs shown to clients.</p>
        </div>
        <button
          type="button"
          onClick={() => setFormOpen((open) => !open)}
          className="inline-flex items-center gap-2 rounded-md bg-orange-600 px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-orange-700"
        >
          <Plus size={16} /> {formOpen ? "Close form" : "Add program"}
        </button>
      </div>
      <Notice notice={notice} />

      {formOpen && (
        <form
          onSubmit={submit}
          className="mb-6 grid gap-4 rounded-md border border-slate-700/50 bg-[#101827] p-4 md:grid-cols-2"
        >
          <label className="text-xs font-semibold text-slate-300">
            Program name
            <input name="name" required className={fieldClass} />
          </label>
          <label className="text-xs font-semibold text-slate-300">
            Daily profit (%)
            <input
              name="daily_profit"
              type="number"
              min="0"
              step="0.01"
              defaultValue="4.00"
              required
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-semibold text-slate-300">
            Minimum deposit
            <input
              name="min_deposit"
              type="number"
              min="0"
              step="0.01"
              defaultValue="100.00"
              required
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-semibold text-slate-300">
            Maximum deposit
            <input
              name="max_deposit"
              type="number"
              min="0"
              step="0.01"
              defaultValue="10000.00"
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-semibold text-slate-300">
            Duration (days)
            <input
              name="duration_days"
              type="number"
              min="1"
              step="1"
              defaultValue="3"
              required
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-semibold text-slate-300">
            Description (optional)
            <input name="description" className={fieldClass} />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="w-fit rounded-md bg-orange-600 px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-orange-700 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save program"}
          </button>
        </form>
      )}

      <AdminTable
        rows={programs}
        emptyMessage="No investment programs are available."
        columns={[
          { key: "name", label: "Program" },
          {
            key: "daily_profit",
            label: "Daily Profit (%)",
            render: (row) => {
              const val = getDailyProfit(row);
              return val === "—" ? "—" : `${val}%`;
            },
          },
          {
            key: "min_deposit",
            label: "Minimum",
            render: (row) => (getMin(row) == null ? "—" : getMin(row)),
          },
          {
            key: "max_deposit",
            label: "Maximum",
            render: (row) => (getMax(row) == null ? "No limit set" : getMax(row)),
          },
          { key: "duration_days", label: "Duration (days)", render: (row) => getDays(row) },
          {
            key: "status",
            label: "Status",
            render: (row) => <StatusPill status={isRowActive(row) ? "Active" : "Inactive"} />,
          },
          {
            key: "actions",
            label: "Action",
            render: (row) => {
              const active = isRowActive(row);
              return (
                <button
                  type="button"
                  onClick={() =>
                    runAction(
                      "Change program status",
                      "Update the status of " + (row.name || "this program") + "?",
                      "program",
                      row.id,
                      active ? "inactive" : "active"
                    )
                  }
                  className="text-xs font-semibold text-orange-300 hover:text-orange-200"
                >
                  {active ? "Deactivate" : "Activate"}
                </button>
              );
            },
          },
        ]}
      />
    </section>
  );
}

function ExpiringDepositsPage({ deposits, currency }) {
  return (
    <section>
      <div className="mb-5">
        <h2 className="text-base font-bold uppercase text-slate-100">Expiring Deposits</h2>
        <p className="mt-1 text-sm text-slate-400">
          Review deposits nearing their scheduled end date.
        </p>
      </div>
      <AdminTable
        rows={deposits}
        emptyMessage="No deposits are approaching expiration."
        columns={[
          { key: "user", label: "User", render: (row) => row.username || row.userName || "—" },
          {
            key: "program",
            label: "Program",
            render: (row) => row.program_name || row.programName || row.program || "—",
          },
          { key: "amount", label: "Amount", render: (row) => money(row.amount, currency) },
          {
            key: "expiresAt",
            label: "Expires",
            render: (row) => row.expires_at || row.expiresAt || "—",
          },
          { key: "status", label: "Status", render: (row) => <StatusPill status={row.status} /> },
        ]}
      />
    </section>
  );
}

function PendingDepositsPage({ deposits, users, gateways, currency, runAction }) {
  const [selectedDeposit, setSelectedDeposit] = useState(null);
  const rows = deposits.map((row) => enrichDeposit(row, users, gateways));

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-base font-bold uppercase text-slate-100">Pending Deposits</h2>
        <p className="mt-1 text-sm text-slate-400">
          Review deposit details before approving or rejecting.
        </p>
      </div>
      <AdminTable
        rows={rows}
        emptyMessage="There are no pending deposit requests."
        columns={[
          { key: "user", label: "User", render: (row) => row._userName },
          { key: "program", label: "Program / Plan", render: (row) => row._program },
          { key: "reference", label: "Reference", render: (row) => row._reference },
          { key: "method", label: "Payment method", render: (row) => row._method },
          {
            key: "destination",
            label: "Destination",
            render: (row) => (
              <span
                className="inline-block max-w-36 truncate font-mono text-xs"
                title={row._destination}
              >
                {row._destination}
              </span>
            ),
          },
          { key: "amount", label: "Amount", render: (row) => money(row.amount, currency) },
          { key: "createdAt", label: "Submitted", render: (row) => row._submitted },
          {
            key: "actions",
            label: "Review",
            render: (row) => (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedDeposit(row)}
                  className="inline-flex items-center gap-1 rounded-md bg-cyan-600/20 px-2.5 py-1 text-xs font-bold text-cyan-200 ring-1 ring-cyan-500/30 hover:bg-cyan-600/30"
                >
                  <Eye size={13} /> Review
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runAction(
                      "Approve deposit",
                      `Approve deposit ${row._reference}?`,
                      "deposit",
                      row.id,
                      "approved"
                    )
                  }
                  className="text-xs font-bold text-emerald-300 hover:text-emerald-200"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runAction(
                      "Reject deposit",
                      `Reject deposit ${row._reference}?`,
                      "deposit",
                      row.id,
                      "rejected"
                    )
                  }
                  className="text-xs font-bold text-rose-300 hover:text-rose-200"
                >
                  Reject
                </button>
              </div>
            ),
          },
        ]}
      />

      <DepositReviewDialog
        deposit={selectedDeposit}
        currency={currency}
        onClose={() => setSelectedDeposit(null)}
        runAction={runAction}
      />
    </section>
  );
}

function UsersPage({
  users,
  search,
  setSearch,
  runAction,
  onOpenUserDialog,
  onUpdateUser,
  currency,
}) {
  const filtered = users.filter((user) => {
    const text = [user.username, user.fullName || user.full_name, user.email, user.status]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return text.includes(search.toLowerCase());
  });

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold uppercase text-slate-100">Registered Users</h2>
          <p className="mt-1 text-sm text-slate-400">
            Search registered accounts and review their status.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <label className="relative block">
            <span className="sr-only">Search users</span>
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search users"
              className="h-10 w-full rounded-md border border-slate-600 bg-[#0b1220] pl-9 pr-3 text-sm outline-none focus:border-orange-500 sm:w-64"
            />
          </label>
          <button
            type="button"
            onClick={() => onOpenUserDialog({ mode: "create" })}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-orange-600 px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-orange-700"
          >
            <UserPlus size={16} /> Create user
          </button>
        </div>
      </div>
      <AdminTable
        rows={filtered}
        emptyMessage="No users match your search."
        columns={[
          { key: "username", label: "Username" },
          { key: "fullName", label: "Name", render: (row) => row.fullName || row.full_name || "—" },
          { key: "email", label: "Email" },
          {
            key: "balance",
            label: "Balance",
            render: (row) =>
              row.balance == null ? "—" : money(row.balance, row.currency || currency),
          },
          {
            key: "registeredAt",
            label: "Registered",
            render: (row) => row.registeredAt || row.date_joined || "—",
          },
          {
            key: "status",
            label: "Status",
            render: (row) => (
              <select
                aria-label={`Set status for ${row.username || row.email || "user"}`}
                value={String(row.status || "active").toLowerCase()}
                onChange={(event) => {
                  const status = event.target.value;
                  runAction(
                    "Change user status",
                    `Set ${row.username || row.email || "this account"} to ${status}? This can affect the user's access.`,
                    "user-status",
                    row.id,
                    status,
                    onUpdateUser
                  );
                }}
                className="rounded-md border border-slate-600 bg-[#0b1220] px-2 py-1.5 text-xs font-semibold capitalize text-slate-200 outline-none focus:border-orange-500"
              >
                <option value="active">Active</option>
                <option value="disabled">Disabled</option>
                <option value="suspended">Suspended</option>
              </select>
            ),
          },
          {
            key: "actions",
            label: "Manage user",
            render: (row) => (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <button
                  type="button"
                  onClick={() => onOpenUserDialog({ mode: "edit", user: row })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-300 hover:text-blue-200"
                >
                  <Pencil size={13} /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => onOpenUserDialog({ mode: "funds", user: row })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200"
                >
                  <Wallet size={13} /> Add funds
                </button>
                <button
                  type="button"
                  onClick={() => onOpenUserDialog({ mode: "penalty", user: row })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-amber-200"
                >
                  <CircleDollarSign size={13} /> Penalty
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runAction(
                      "Blacklist account",
                      "Add " + (row.username || "this account") + " to the blacklist?",
                      "user",
                      row.id,
                      "blacklist"
                    )
                  }
                  className="text-xs font-semibold text-rose-300 hover:text-rose-200"
                >
                  Blacklist
                </button>
              </div>
            ),
          },
        ]}
      />
    </section>
  );
}

function KycPage({ records, onKycDecision, onViewKyc }) {
  const [review, setReview] = useState(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  async function submitDecision(event) {
    event.preventDefault();
    setNotice(null);
    if (!onKycDecision) {
      setNotice({
        type: "error",
        text: "Connect onKycDecision to your admin API before reviewing KYC submissions.",
      });
      return;
    }
    if (review.decision === "rejected" && reason.trim().length < 5) {
      setNotice({ type: "error", text: "Add a short reason when rejecting a KYC submission." });
      return;
    }
    try {
      setBusy(true);
      await onKycDecision({
        kycId: review.record.id,
        decision: review.decision,
        reason: reason.trim(),
      });
      setNotice({ type: "success", text: `KYC submission ${review.decision}.` });
      setReview(null);
      setReason("");
    } catch (requestError) {
      setNotice({
        type: "error",
        text: requestError?.message || "The KYC decision could not be saved.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function viewDocuments(record) {
    setNotice(null);
    if (!onViewKyc) {
      setNotice({
        type: "error",
        text: "Connect onViewKyc to an authenticated document viewer before opening identity documents.",
      });
      return;
    }
    try {
      await onViewKyc(record.id);
    } catch (requestError) {
      setNotice({
        type: "error",
        text: requestError?.message || "KYC documents could not be opened.",
      });
    }
  }

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-base font-bold uppercase text-slate-100">User KYC review</h2>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-400">
          Review identity checks, open documents only through your authenticated viewer, and record a
          reason for rejected submissions.
        </p>
      </div>
      <Notice notice={notice} />
      <div className="mb-4 rounded-md border border-blue-400/20 bg-blue-500/10 px-4 py-3 text-xs leading-5 text-blue-200">
        Identity documents are sensitive. This table intentionally shows only masked document
        references; your API should authorize every document view and review decision.
      </div>
      <AdminTable
        rows={records}
        emptyMessage="There are no KYC submissions to review."
        columns={[
          {
            key: "user",
            label: "User",
            render: (row) => row.username || row.fullName || row.userEmail || "—",
          },
          { key: "country", label: "Country" },
          { key: "documentType", label: "Document type" },
          {
            key: "documentLast4",
            label: "Document reference",
            render: (row) =>
              row.documentLast4 ? `•••• ${String(row.documentLast4).slice(-4)}` : "Masked",
          },
          { key: "submittedAt", label: "Submitted" },
          {
            key: "status",
            label: "Status",
            render: (row) => <StatusPill status={row.status || "Pending review"} />,
          },
          {
            key: "actions",
            label: "Review",
            render: (row) => (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => viewDocuments(row)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-300 hover:text-blue-200"
                >
                  <Eye size={14} /> View docs
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReview({ record: row, decision: "approved" });
                    setReason("");
                  }}
                  className="text-xs font-bold text-emerald-300 hover:text-emerald-200"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReview({ record: row, decision: "rejected" });
                    setReason("");
                  }}
                  className="text-xs font-bold text-rose-300 hover:text-rose-200"
                >
                  Reject
                </button>
              </div>
            ),
          },
        ]}
      />

      {review && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={submitDecision}
            role="dialog"
            aria-modal="true"
            aria-labelledby="kyc-review-title"
            className="w-full max-w-md rounded-xl border border-slate-700/50 bg-[#151f32] p-6 shadow-2xl"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-orange-300">
              Identity verification
            </p>
            <h3 id="kyc-review-title" className="mt-1 text-lg font-bold text-white">
              {review.decision === "approved" ? "Approve KYC submission?" : "Reject KYC submission?"}
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              {review.record.username ||
                review.record.fullName ||
                review.record.userEmail ||
                "This user"}{" "}
              · {review.record.documentType || "Identity document"}
            </p>
            {review.decision === "rejected" && (
              <label className="mt-4 block text-xs font-semibold text-slate-300">
                Reason for rejection
                <textarea
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  minLength={5}
                  required
                  rows={3}
                  className="mt-1.5 w-full rounded-md border border-slate-600 bg-[#0b1220] p-3 text-sm font-normal text-slate-100 outline-none focus:border-orange-500"
                />
              </label>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setReview(null)}
                disabled={busy}
                className="rounded-md border border-slate-600 px-4 py-2 text-xs font-bold uppercase text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className={
                  "rounded-md px-4 py-2 text-xs font-bold uppercase text-white disabled:opacity-60 " +
                  (review.decision === "approved"
                    ? "bg-emerald-700 hover:bg-emerald-800"
                    : "bg-rose-700 hover:bg-rose-800")
                }
              >
                {busy ? "Saving…" : `Confirm ${review.decision}`}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

function BlacklistPage({ accounts, runAction }) {
  return (
    <section>
      <div className="mb-5">
        <h2 className="text-base font-bold uppercase text-slate-100">Accounts Blacklist</h2>
        <p className="mt-1 text-sm text-slate-400">
          Review restricted accounts and restore access when authorized.
        </p>
      </div>
      <AdminTable
        rows={accounts}
        emptyMessage="The blacklist is empty."
        columns={[
          { key: "username", label: "Username" },
          { key: "email", label: "Email" },
          { key: "reason", label: "Reason" },
          { key: "createdAt", label: "Added" },
          {
            key: "status",
            label: "Status",
            render: (row) => <StatusPill status={row.status || "Blocked"} />,
          },
          {
            key: "actions",
            label: "Action",
            render: (row) => (
              <button
                type="button"
                onClick={() =>
                  runAction(
                    "Remove blacklist restriction",
                    "Restore access for " + (row.username || "this account") + "?",
                    "user",
                    row.id,
                    "unblacklist"
                  )
                }
                className="text-xs font-semibold text-emerald-300 hover:text-emerald-200"
              >
                Restore access
              </button>
            ),
          },
        ]}
      />
    </section>
  );
}

function WithdrawalRequestsPage({ requests, users, currency, runAction }) {
  const [selectedRequest, setSelectedRequest] = useState(null);
  const rows = requests.map((row) => enrichWithdrawal(row, users));

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-base font-bold uppercase text-slate-100">Withdrawal Requests</h2>
        <p className="mt-1 text-sm text-slate-400">
          Review withdrawal details and confirm each status change.
        </p>
      </div>
      <AdminTable
        rows={rows}
        emptyMessage="There are no withdrawal requests."
        columns={[
          { key: "username", label: "User", render: (row) => row._userName },
          { key: "reference", label: "Reference", render: (row) => row._reference },
          { key: "method", label: "Method", render: (row) => row._method },
          {
            key: "walletAddress",
            label: "Destination",
            render: (row) => (
              <span
                className="inline-block max-w-40 truncate font-mono text-xs"
                title={row._destination}
              >
                {row._destination}
              </span>
            ),
          },
          { key: "amount", label: "Amount", render: (row) => money(row.amount, currency) },
          { key: "submitted", label: "Submitted", render: (row) => row._submitted },
          { key: "status", label: "Status", render: (row) => <StatusPill status={row.status} /> },
          {
            key: "actions",
            label: "Review",
            render: (row) => (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedRequest(row)}
                  className="inline-flex items-center gap-1 rounded-md bg-cyan-600/20 px-2.5 py-1 text-xs font-bold text-cyan-200 ring-1 ring-cyan-500/30 hover:bg-cyan-600/30"
                >
                  <Eye size={13} /> Review
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runAction(
                      "Approve withdrawal",
                      "Approve withdrawal " + row._reference + "?",
                      "withdrawal",
                      row.id,
                      "approved"
                    )
                  }
                  className="text-xs font-bold text-emerald-300 hover:text-emerald-200"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runAction(
                      "Reject withdrawal",
                      "Reject withdrawal " + row._reference + "?",
                      "withdrawal",
                      row.id,
                      "rejected"
                    )
                  }
                  className="text-xs font-bold text-rose-300 hover:text-rose-200"
                >
                  Reject
                </button>
              </div>
            ),
          },
        ]}
      />

      <WithdrawalReviewDialog
        request={selectedRequest}
        currency={currency}
        onClose={() => setSelectedRequest(null)}
        runAction={runAction}
      />
    </section>
  );
}

function PaymentGatewaysPage({
  paymentGateways = EMPTY_GATEWAYS,
  onCreatePaymentGateway,
  onUpdatePaymentGateway,
}) {
  const [gatewayRows, setGatewayRows] = useState(paymentGateways);
  const [viewMode, setViewMode] = useState("list");
  const [selectedGateway, setSelectedGateway] = useState(null);
  const [procForm, setProcForm] = useState({
    name: "",
    status: "ON",
    walletAddress: "",
    instructions: "",
    accountField: "Transaction ID / Batch ID",
    minDeposit: "100.00",
    maxDeposit: "100000.00",
    minWithdraw: "10.00",
    maxWithdraw: "50000.00",
    withdrawAccountField: "Wallet Address",
  });
  const [addFormOpen, setAddFormOpen] = useState(false);
  const [newGateway, setNewGateway] = useState({ name: "", status: "active" });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    setGatewayRows(Array.isArray(paymentGateways) ? paymentGateways : []);
  }, [paymentGateways]);

  function getId(gateway, index) {
    return gateway?.id ?? gateway?.gatewayId ?? gateway?.code ?? index;
  }

  function getDisplayName(gateway) {
    return (
      gateway?.name ||
      gateway?.coinName ||
      gateway?.coin_name ||
      gateway?.coin ||
      gateway?.code ||
      ""
    );
  }

  function toApiStatus(status) {
    const val = String(status || "ON").toUpperCase();
    return val === "OFF" || val === "DISABLED" || val === "INACTIVE" ? "OFF" : "ON";
  }

  function openEditProcessing(gateway, index) {
    const gatewayId = getId(gateway, index);
    setSelectedGateway({ ...gateway, _resolvedId: gatewayId });
    setProcForm({
      name: getDisplayName(gateway),
      status: toApiStatus(gateway?.status),
      walletAddress: gateway?.wallet_address || gateway?.walletAddress || "",
      instructions: gateway?.instructions || "",
      accountField:
        gateway?.accountField || gateway?.account_field || "Transaction ID / Batch ID",
      minDeposit: gateway?.min_deposit ?? gateway?.minDeposit ?? "100.00",
      maxDeposit: gateway?.max_deposit ?? gateway?.maxDeposit ?? "100000.00",
      minWithdraw: gateway?.min_withdraw ?? gateway?.minWithdraw ?? "10.00",
      maxWithdraw: gateway?.max_withdraw ?? gateway?.maxWithdraw ?? "50000.00",
      withdrawAccountField:
        gateway?.withdrawAccountField || gateway?.withdraw_account_field || "Wallet Address",
    });
    setNotice(null);
    setViewMode("edit");
  }

  async function saveProcessing(event) {
    event.preventDefault();
    if (!selectedGateway) return;

    const trimmedName = procForm.name.trim();
    if (!trimmedName) {
      setNotice({ type: "error", text: "Enter a coin or gateway name before saving." });
      return;
    }
    if (!onUpdatePaymentGateway) {
      setNotice({
        type: "error",
        text: "Connect onUpdatePaymentGateway to your admin API to save gateway changes.",
      });
      return;
    }

    try {
      setSaving(true);
      const gatewayId = selectedGateway._resolvedId ?? selectedGateway.id;
      const apiStatus = toApiStatus(procForm.status);
      const trimmedWallet = (procForm.walletAddress || "").trim();

      const payload = {
        id: gatewayId,
        gatewayId,
        name: trimmedName,
        code: selectedGateway?.code,
        status: apiStatus,
        wallet_address: trimmedWallet,
        walletAddress: trimmedWallet,
        instructions: procForm.instructions,
        account_field: procForm.accountField,
        accountField: procForm.accountField,
        min_deposit: procForm.minDeposit,
        max_deposit: procForm.maxDeposit,
        min_withdraw: procForm.minWithdraw,
        max_withdraw: procForm.maxWithdraw,
        withdraw_account_field: procForm.withdrawAccountField,
        withdrawAccountField: procForm.withdrawAccountField,
      };

      const result = await onUpdatePaymentGateway(gatewayId, payload);
      const saved = result?.gateway || result?.data?.gateway || result?.data || result;
      const updatedWallet = String(saved?.wallet_address ?? trimmedWallet).trim();

      const merged = {
        ...selectedGateway,
        ...(saved && typeof saved === "object" ? saved : {}),
        name: trimmedName,
        status: apiStatus,
        wallet_address: updatedWallet,
        walletAddress: updatedWallet,
        instructions: procForm.instructions,
        accountField: procForm.accountField,
        min_deposit: procForm.minDeposit,
        max_deposit: procForm.maxDeposit,
        min_withdraw: procForm.minWithdraw,
        max_withdraw: procForm.maxWithdraw,
        withdrawAccountField: procForm.withdrawAccountField,
      };

      setGatewayRows((rows) =>
        rows.map((row, rowIndex) =>
          String(getId(row, rowIndex)) === String(gatewayId) ? merged : row
        )
      );
      setViewMode("list");
      setSelectedGateway(null);
      setNotice({ type: "success", text: `Payment processing "${trimmedName}" updated.` });
    } catch (requestError) {
      setNotice({
        type: "error",
        text: requestError?.message || "The payment gateway could not be updated.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function createGateway(event) {
    event.preventDefault();
    setNotice(null);
    const trimmedName = newGateway.name.trim();
    if (!trimmedName) {
      setNotice({ type: "error", text: "Enter the coin or gateway name." });
      return;
    }
    if (!onCreatePaymentGateway) {
      setNotice({
        type: "error",
        text: "Connect onCreatePaymentGateway to your admin API to add payment methods.",
      });
      return;
    }

    try {
      setSaving(true);
      const apiStatus = toApiStatus(newGateway.status);
      const result = await onCreatePaymentGateway({ name: trimmedName, status: apiStatus });
      const created =
        result?.gateway ||
        result?.data?.gateway ||
        result?.data ||
        (result && typeof result === "object" ? result : null);
      const rowToAdd = {
        ...(created && typeof created === "object" ? created : {}),
        name: getDisplayName(created) || trimmedName,
        status: created?.status || apiStatus,
      };
      setGatewayRows((rows) => {
        const exists =
          rowToAdd.id != null &&
          rows.some((r, idx) => String(getId(r, idx)) === String(rowToAdd.id));
        return exists ? rows : [rowToAdd, ...rows];
      });
      setNewGateway({ name: "", status: "active" });
      setAddFormOpen(false);
      setNotice({ type: "success", text: "Payment gateway added." });
    } catch (requestError) {
      setNotice({
        type: "error",
        text: requestError?.message || "The payment gateway could not be added.",
      });
    } finally {
      setSaving(false);
    }
  }

  if (viewMode === "edit" && selectedGateway) {
    return (
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/60 pb-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-orange-300">
              Payment Gateways
            </p>
            <h2 className="mt-0.5 text-base font-bold text-white">
              Edit Processing &ldquo;{getDisplayName(selectedGateway) || procForm.name}&rdquo;
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setViewMode("list");
              setSelectedGateway(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-600 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
          >
            <ArrowLeft size={14} /> Back
          </button>
        </div>

        <Notice notice={notice} />

        <form
          onSubmit={saveProcessing}
          className="space-y-5 rounded-lg border border-slate-700/60 bg-[#101827] p-4 sm:p-6"
        >
          <div className="grid gap-4 md:grid-cols-3 md:items-center">
            <label className="text-xs font-bold text-slate-300 md:text-right">Processing:</label>
            <input
              type="text"
              required
              value={procForm.name}
              onChange={(event) =>
                setProcForm((current) => ({ ...current, name: event.target.value }))
              }
              className="h-10 rounded-md border border-slate-600 bg-[#0b1220] px-3 text-sm font-semibold text-white outline-none focus:border-orange-500 md:col-span-2"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3 md:items-center">
            <label className="text-xs font-bold text-slate-300 md:text-right">Status:</label>
            <select
              value={procForm.status}
              onChange={(event) =>
                setProcForm((current) => ({ ...current, status: event.target.value }))
              }
              className="h-10 rounded-md border border-slate-600 bg-[#0b1220] px-3 text-sm text-slate-100 outline-none focus:border-orange-500 md:col-span-2"
            >
              <option value="ON">ON</option>
              <option value="OFF">OFF</option>
            </select>
          </div>

          <div className="space-y-4 border-t border-slate-700/60 pt-4">
            <p className="text-xs font-bold uppercase tracking-wide text-orange-300">Deposit</p>

            <div className="grid gap-4 md:grid-cols-3 md:items-center">
              <label className="text-xs font-bold text-slate-300 md:text-right">
                Wallet Address:
              </label>
              <input
                type="text"
                value={procForm.walletAddress}
                onChange={(event) =>
                  setProcForm((current) => ({ ...current, walletAddress: event.target.value }))
                }
                placeholder="Enter gateway wallet address"
                className="h-10 rounded-md border border-slate-600 bg-[#0b1220] px-3 font-mono text-sm text-slate-100 outline-none focus:border-orange-500 md:col-span-2"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3 md:items-center">
              <label className="text-xs font-bold text-slate-300 md:text-right">
                User Transaction Fields:
              </label>
              <input
                type="text"
                value={procForm.accountField}
                onChange={(event) =>
                  setProcForm((current) => ({ ...current, accountField: event.target.value }))
                }
                className="h-10 rounded-md border border-slate-600 bg-[#0b1220] px-3 text-sm text-slate-100 outline-none focus:border-orange-500 md:col-span-2"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3 md:items-center">
              <label className="text-xs font-bold text-slate-300 md:text-right">
                Deposit Limits ($):
              </label>
              <div className="flex flex-wrap items-center gap-3 md:col-span-2">
                <span className="text-xs text-slate-400">Min ($):</span>
                <input
                  type="number"
                  step="0.01"
                  value={procForm.minDeposit}
                  onChange={(event) =>
                    setProcForm((current) => ({ ...current, minDeposit: event.target.value }))
                  }
                  className="h-10 w-32 rounded-md border border-slate-600 bg-[#0b1220] px-3 text-sm text-slate-100 outline-none focus:border-orange-500"
                />
                <span className="text-xs text-slate-400">Max ($):</span>
                <input
                  type="number"
                  step="0.01"
                  value={procForm.maxDeposit}
                  onChange={(event) =>
                    setProcForm((current) => ({ ...current, maxDeposit: event.target.value }))
                  }
                  className="h-10 w-32 rounded-md border border-slate-600 bg-[#0b1220] px-3 text-sm text-slate-100 outline-none focus:border-orange-500"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-700/60 pt-4">
            <p className="text-xs font-bold uppercase tracking-wide text-orange-300">Withdraw</p>

            <div className="grid gap-4 md:grid-cols-3 md:items-center">
              <label className="text-xs font-bold text-slate-300 md:text-right">
                Withdraw Limits ($):
              </label>
              <div className="flex flex-wrap items-center gap-3 md:col-span-2">
                <span className="text-xs text-slate-400">Min ($):</span>
                <input
                  type="number"
                  step="0.01"
                  value={procForm.minWithdraw}
                  onChange={(event) =>
                    setProcForm((current) => ({ ...current, minWithdraw: event.target.value }))
                  }
                  className="h-10 w-32 rounded-md border border-slate-600 bg-[#0b1220] px-3 text-sm text-slate-100 outline-none focus:border-orange-500"
                />
                <span className="text-xs text-slate-400">Max ($):</span>
                <input
                  type="number"
                  step="0.01"
                  value={procForm.maxWithdraw}
                  onChange={(event) =>
                    setProcForm((current) => ({ ...current, maxWithdraw: event.target.value }))
                  }
                  className="h-10 w-32 rounded-md border border-slate-600 bg-[#0b1220] px-3 text-sm text-slate-100 outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3 md:items-center">
              <label className="text-xs font-bold text-slate-300 md:text-right">
                User Account Fields:
              </label>
              <input
                type="text"
                value={procForm.withdrawAccountField}
                onChange={(event) =>
                  setProcForm((current) => ({
                    ...current,
                    withdrawAccountField: event.target.value,
                  }))
                }
                className="h-10 rounded-md border border-slate-600 bg-[#0b1220] px-3 text-sm text-slate-100 outline-none focus:border-orange-500 md:col-span-2"
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-700/60 pt-4">
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setViewMode("list");
                setSelectedGateway(null);
              }}
              className="rounded-md border border-slate-600 px-5 py-2.5 text-xs font-bold uppercase text-slate-200 hover:bg-slate-800"
            >
              Return
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-emerald-600 px-6 py-2.5 text-xs font-bold uppercase text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {saving ? "Updating…" : "Update"}
            </button>
          </div>
        </form>
      </section>
    );
  }

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-base font-bold uppercase text-slate-100">Payment gateways</h2>
        <p className="mt-1 text-sm text-slate-400">
          Manage the coin and payment options that can be shown in the user deposit flow. Active
          gateways should be provided to the user dashboard by your server.
        </p>
      </div>
      <Notice notice={notice} />
      <AdminTable
        rows={gatewayRows}
        emptyMessage="No payment gateways have been added yet."
        columns={[
          {
            key: "name",
            label: "Name of coins",
            render: (row) => (
              <span className="font-semibold text-white">{getDisplayName(row) || "—"}</span>
            ),
          },
          {
            key: "wallet",
            label: "Wallet address",
            render: (row) => (
              <span
                className="inline-block max-w-44 truncate font-mono text-xs text-slate-300"
                title={row.wallet_address || row.walletAddress || ""}
              >
                {row.wallet_address || row.walletAddress || "Not set"}
              </span>
            ),
          },
          {
            key: "status",
            label: "Status",
            render: (row) => <StatusPill status={row.status || "ON"} />,
          },
          {
            key: "actions",
            label: "Actions",
            render: (row, rowIndex) => (
              <button
                type="button"
                onClick={() => openEditProcessing(row, rowIndex)}
                className="inline-flex items-center gap-1 rounded-md bg-cyan-600/20 px-3 py-1.5 text-xs font-bold uppercase text-cyan-200 ring-1 ring-cyan-500/30 hover:bg-cyan-600/30"
              >
                <Pencil size={13} /> Edit
              </button>
            ),
          },
        ]}
      />

      <div className="mt-6 border-t border-slate-700/60 pt-5">
        {addFormOpen ? (
          <form
            onSubmit={createGateway}
            className="grid gap-4 rounded-lg border border-slate-700/60 bg-[#101827] p-4 sm:grid-cols-[minmax(0,1fr)_190px_auto_auto] sm:items-end"
          >
            <label className="block text-xs font-semibold text-slate-300">
              Name of coin / gateway
              <input
                value={newGateway.name}
                onChange={(event) =>
                  setNewGateway((current) => ({ ...current, name: event.target.value }))
                }
                required
                placeholder="e.g. Bitcoin, USDT TRC20, Ethereum"
                className={fieldClass}
              />
            </label>
            <label className="block text-xs font-semibold text-slate-300">
              Status
              <select
                value={newGateway.status}
                onChange={(event) =>
                  setNewGateway((current) => ({ ...current, status: event.target.value }))
                }
                className={fieldClass}
              >
                <option value="active">Active</option>
                <option value="disabled">Disabled</option>
              </select>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 text-xs font-bold uppercase text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              <Check size={15} /> {saving ? "Saving…" : "Save gateway"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => setAddFormOpen(false)}
              className="h-10 rounded-md border border-slate-600 px-4 text-xs font-bold uppercase text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setAddFormOpen(true)}
            className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-emerald-500"
          >
            <Plus size={16} /> Add new payment gateway
          </button>
        )}
      </div>
    </section>
  );
}

function SettingsPage({ settings, onSaveSettings }) {
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [platformName, setPlatformName] = useState(
    settings.platformName || settings.platform_name || "GROWTH ASSETS LIMITED"
  );
  const [maintenanceMode, setMaintenanceMode] = useState(Boolean(settings.maintenanceMode));
  const [registrationsEnabled, setRegistrationsEnabled] = useState(
    settings.registrationsEnabled !== false
  );
  const [supportEmail, setSupportEmail] = useState(settings.supportEmail || "");
  const [defaultCurrency, setDefaultCurrency] = useState(settings.defaultCurrency || "USD");

  useEffect(() => {
    setPlatformName(
      settings.platformName || settings.platform_name || "GROWTH ASSETS LIMITED"
    );
    setMaintenanceMode(Boolean(settings.maintenanceMode));
    setRegistrationsEnabled(settings.registrationsEnabled !== false);
    setSupportEmail(settings.supportEmail || "");
    setDefaultCurrency(settings.defaultCurrency || "USD");
  }, [settings]);

  async function submit(event) {
    event.preventDefault();
    setNotice(null);
    if (!onSaveSettings) {
      setNotice({
        type: "error",
        text: "Connect onSaveSettings to your admin API to apply settings.",
      });
      return;
    }
    try {
      setSaving(true);
      await onSaveSettings({
        platformName: platformName.trim() || "GROWTH ASSETS LIMITED",
        platform_name: platformName.trim() || "GROWTH ASSETS LIMITED",
        maintenanceMode,
        registrationsEnabled,
        supportEmail,
        defaultCurrency,
      });
      setNotice({ type: "success", text: "System settings saved." });
    } catch (err) {
      setNotice({ type: "error", text: err?.message || "System settings could not be saved." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-base font-bold uppercase text-slate-100">System Settings</h2>
        <p className="mt-1 text-sm text-slate-400">
          Configure platform availability and contact defaults.
        </p>
      </div>
      <form
        onSubmit={submit}
        className="max-w-3xl space-y-5 rounded-md border border-slate-700/50 bg-[#151f32] p-5 sm:p-7"
      >
        <label className="block text-xs font-semibold text-slate-300">
          Platform name
          <input
            type="text"
            value={platformName}
            onChange={(event) => setPlatformName(event.target.value)}
            placeholder="GROWTH ASSETS LIMITED"
            className={fieldClass}
          />
        </label>
        <label className="flex items-start justify-between gap-4 border-b border-slate-700/60 pb-4">
          <span>
            <span className="block text-sm font-semibold text-slate-100">Maintenance mode</span>
            <span className="mt-1 block text-xs text-slate-400">
              Temporarily limit client access when maintenance is planned.
            </span>
          </span>
          <input
            type="checkbox"
            checked={maintenanceMode}
            onChange={(event) => setMaintenanceMode(event.target.checked)}
            className="mt-1 h-4 w-4 accent-orange-600"
          />
        </label>
        <label className="flex items-start justify-between gap-4 border-b border-slate-700/60 pb-4">
          <span>
            <span className="block text-sm font-semibold text-slate-100">New registrations</span>
            <span className="mt-1 block text-xs text-slate-400">
              Allow visitors to create new accounts.
            </span>
          </span>
          <input
            type="checkbox"
            checked={registrationsEnabled}
            onChange={(event) => setRegistrationsEnabled(event.target.checked)}
            className="mt-1 h-4 w-4 accent-orange-600"
          />
        </label>
        <label className="block text-xs font-semibold text-slate-300">
          Support email
          <input
            type="email"
            value={supportEmail}
            onChange={(event) => setSupportEmail(event.target.value)}
            placeholder="support@example.com"
            className={fieldClass}
          />
        </label>
        <label className="block text-xs font-semibold text-slate-300">
          Default currency
          <select
            value={defaultCurrency}
            onChange={(event) => setDefaultCurrency(event.target.value)}
            className={fieldClass}
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="NGN">NGN</option>
          </select>
        </label>
        <Notice notice={notice} />
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-orange-600 px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-orange-700 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save Settings"}
        </button>
      </form>
    </section>
  );
}

function AdminDashboard({
  overview = {},
  programs = [],
  expiringDeposits = [],
  pendingDeposits = [],
  users = [],
  kycRecords = [],
  paymentGateways = EMPTY_GATEWAYS,
  blacklistedAccounts = [],
  withdrawalRequests = [],
  settings = {},
  currency = "USD",
  onCreateProgram,
  onProgramStatusChange,
  onDepositDecision,
  onCreateUser,
  onUpdateUser,
  onAddUserFunds,
  onApplyUserPenalty,
  onKycDecision,
  onViewKyc,
  onCreatePaymentGateway,
  onUpdatePaymentGateway,
  onBlacklistUser,
  onUnblacklistUser,
  onWithdrawalDecision,
  onSaveSettings,
  onLogout,
}) {
  const [activeSection, setActiveSection] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userSearch, setUserSearch] = useState("");
  const [userUpdates, setUserUpdates] = useState({});
  const [createdUsers, setCreatedUsers] = useState([]);
  const [notice, setNotice] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [userDialog, setUserDialog] = useState(null);
  const activeItem =
    sectionItems.find((item) => item.id === activeSection) || sectionItems[0];

  const rawBrand = settings?.platformName || settings?.platform_name || "";
  const brandName =
    rawBrand && !/grove/i.test(rawBrand) ? rawBrand : "GROWTH ASSETS LIMITED";

  function runAction(title, description, kind, id, decision, callbackOverride) {
    let callback;
    let payload;

    if (kind === "deposit") {
      callback = onDepositDecision;
      payload = { depositId: id, decision };
    } else if (kind === "withdrawal") {
      callback = onWithdrawalDecision;
      payload = { withdrawalId: id, decision };
    } else if (kind === "program") {
      callback = onProgramStatusChange;
      payload = {
        programId: id,
        id,
        status: decision,
        is_active: String(decision).toLowerCase() === "active",
      };
    } else if (kind === "user-status") {
      callback = callbackOverride || onUpdateUser;
      payload = { userId: id, id, status: decision };
    } else if (decision === "blacklist") {
      callback = onBlacklistUser;
      payload = { userId: id, id };
    } else {
      callback = onUnblacklistUser;
      payload = { userId: id, id };
    }

    setConfirmAction({ title, description, callback, payload });
  }

  async function confirmActionNow() {
    if (!confirmAction) return;
    if (!confirmAction.callback) {
      setNotice({
        type: "error",
        text: "Connect the matching admin action handler in App.jsx first.",
      });
      setConfirmAction(null);
      return;
    }
    try {
      setActionBusy(true);
      await confirmAction.callback(confirmAction.payload);
      if (confirmAction.payload?.userId && confirmAction.payload?.status) {
        setUserUpdates((current) => ({
          ...current,
          [confirmAction.payload.userId]: {
            ...current[confirmAction.payload.userId],
            status: confirmAction.payload.status,
          },
        }));
      }
      setNotice({ type: "success", text: confirmAction.title + " completed." });
      setConfirmAction(null);
    } catch (err) {
      setNotice({
        type: "error",
        text: err?.message || confirmAction.title + " could not be completed.",
      });
      setConfirmAction(null);
    } finally {
      setActionBusy(false);
    }
  }

  const currentUserIds = new Set(users.map((user) => String(user.id)));
  const visibleUsers = [
    ...createdUsers.filter((user) => !currentUserIds.has(String(user.id))),
    ...users.map((user) => ({ ...user, ...(userUpdates[user.id] || {}) })),
  ];

  function completeUserDialog(message, detail) {
    if (detail?.mode === "edit" && detail.payload?.userId) {
      const returnedUser =
        detail.result?.user ||
        (detail.result && typeof detail.result === "object" ? detail.result : null);
      const {
        password: _omittedPassword,
        new_password: _omittedNewPassword,
        force_password_reset: _omittedForceReset,
        ...safePayload
      } = detail.payload;
      setUserUpdates((current) => ({
        ...current,
        [detail.payload.userId]: {
          ...current[detail.payload.userId],
          ...(returnedUser || safePayload),
        },
      }));
    }
    if (detail?.mode === "create") {
      const returned = detail.result?.user || (detail.result?.id ? detail.result : null);
      const created = returned ? { ...detail.payload, ...returned } : null;
      if (created) setCreatedUsers((current) => [created, ...current]);
    }
    const updatedUser = detail?.result?.user;
    if (["funds", "penalty"].includes(detail?.mode) && updatedUser?.id) {
      setUserUpdates((current) => ({
        ...current,
        [updatedUser.id]: { ...current[updatedUser.id], ...updatedUser },
      }));
    }
    setUserDialog(null);
    setNotice({ type: "success", text: message });
  }

  let pageContent;
  switch (activeSection) {
    case "programs":
      pageContent = (
        <ProgramsPage
          programs={programs}
          onCreateProgram={onCreateProgram}
          runAction={runAction}
        />
      );
      break;
    case "expiring":
      pageContent = <ExpiringDepositsPage deposits={expiringDeposits} currency={currency} />;
      break;
    case "pending-deposits":
      pageContent = (
        <PendingDepositsPage
          deposits={pendingDeposits}
          users={visibleUsers}
          gateways={paymentGateways}
          currency={currency}
          runAction={runAction}
        />
      );
      break;
    case "users":
      pageContent = (
        <UsersPage
          users={visibleUsers}
          search={userSearch}
          setSearch={setUserSearch}
          runAction={runAction}
          onOpenUserDialog={setUserDialog}
          onUpdateUser={onUpdateUser}
          currency={currency}
        />
      );
      break;
    case "kyc":
      pageContent = (
        <KycPage
          records={kycRecords}
          onKycDecision={onKycDecision}
          onViewKyc={onViewKyc}
        />
      );
      break;
    case "blacklist":
      pageContent = <BlacklistPage accounts={blacklistedAccounts} runAction={runAction} />;
      break;
    case "withdrawals":
      pageContent = (
        <WithdrawalRequestsPage
          requests={withdrawalRequests}
          users={visibleUsers}
          currency={currency}
          runAction={runAction}
        />
      );
      break;
    case "processing":
      pageContent = (
        <PaymentGatewaysPage
          paymentGateways={paymentGateways}
          onCreatePaymentGateway={onCreatePaymentGateway}
          onUpdatePaymentGateway={onUpdatePaymentGateway}
        />
      );
      break;
    case "settings":
      pageContent = <SettingsPage settings={settings} onSaveSettings={onSaveSettings} />;
      break;
    default:
      pageContent = <SystemOverview overview={overview} currency={currency} />;
  }

  function chooseSection(id) {
    setActiveSection(id);
    setMobileMenuOpen(false);
    setNotice(null);
  }

  return (
    <div className="min-h-screen bg-[#0b1220] text-slate-100">
      <header className="sticky top-0 z-50 flex min-h-[68px] items-center justify-between border-b border-slate-700/50 bg-[#111827] px-4 text-white shadow-md sm:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? "Close admin menu" : "Open admin menu"}
            aria-expanded={mobileMenuOpen}
            className="rounded p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <span className="hidden h-10 w-10 items-center justify-center rounded-md border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 sm:flex">
            <TrendingUp size={20} />
          </span>
          <div>
            <h1 className="text-sm font-extrabold tracking-wide sm:text-base">{brandName}</h1>
            <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Growth Assets Admin Portal
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold sm:gap-5 sm:text-sm">
          <Link to="/" className="hover:text-orange-100">
            Home
          </Link>
          <span aria-hidden="true" className="text-white/60">
            |
          </span>
          {onLogout ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 hover:text-orange-100"
            >
              <LogOut size={16} /> Logout
            </button>
          ) : (
            <Link to="/login" className="inline-flex items-center gap-2 hover:text-orange-100">
              <LogOut size={16} /> Logout
            </Link>
          )}
        </div>
      </header>

      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close admin menu overlay"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 top-[68px] z-30 bg-slate-900/40 lg:hidden"
        />
      )}

      <div className="mx-auto grid max-w-[1600px] gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:px-8">
        <aside
          className={
            "fixed bottom-0 left-0 top-[68px] z-40 w-[290px] overflow-y-auto border border-slate-700/50 bg-[#151f32] p-3 shadow-lg transition-transform lg:sticky lg:top-[84px] lg:h-fit lg:max-h-[calc(100vh-96px)] lg:w-auto lg:translate-x-0 " +
            (mobileMenuOpen ? "translate-x-0" : "-translate-x-full")
          }
        >
          <div className="mb-2 rounded-md border border-slate-700/50 bg-[#101827] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-orange-300">
            Admin menu
          </div>
          <nav aria-label="Admin sections" className="space-y-1">
            {sectionItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => chooseSection(id)}
                aria-current={activeSection === id ? "page" : undefined}
                className={
                  "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium transition " +
                  (activeSection === id
                    ? "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-500/20"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white")
                }
              >
                <Icon size={17} />
                <span className="flex-1">{label}</span>
                {activeSection === id ? <ChevronRight size={15} /> : null}
              </button>
            ))}
          </nav>
        </aside>

        <main className="min-h-[calc(100vh-130px)] min-w-0 rounded-md border border-slate-700/50 bg-[#151f32] p-5 shadow-sm sm:p-7">
          <Notice notice={notice} />
          <div className="mb-5 flex items-center justify-between border-b border-slate-700/50 pb-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-orange-300">
                Growth Assets Console
              </p>
              <h2 className="mt-1 text-lg font-bold text-white">{activeItem.label}</h2>
            </div>
            <span className="hidden text-[10px] uppercase tracking-wide text-slate-400 sm:block">
              Authorized staff workspace
            </span>
          </div>
          {pageContent}
        </main>
      </div>

      {confirmAction && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-confirm-title"
            className="w-full max-w-md rounded-lg border border-slate-700 bg-[#151f32] p-6 shadow-2xl"
          >
            <h2 id="admin-confirm-title" className="text-lg font-bold text-white">
              {confirmAction.title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">{confirmAction.description}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                disabled={actionBusy}
                className="rounded-md border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmActionNow}
                disabled={actionBusy}
                className="rounded-md bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
              >
                {actionBusy ? "Applying…" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {userDialog && (
        <UserManagementDialog
          key={`${userDialog.mode}-${userDialog.user?.id || "new"}`}
          dialog={{ ...userDialog, currency }}
          onClose={() => setUserDialog(null)}
          handlers={{ onCreateUser, onUpdateUser, onAddUserFunds, onApplyUserPenalty }}
          onSuccess={completeUserDialog}
        />
      )}
    </div>
  );
}

export default AdminDashboard;