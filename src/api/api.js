const RAW_ENV = String(import.meta.env.VITE_API_URL || "").trim();
const SANITIZED_ENV = RAW_ENV.replace(/^\[+|\]+$/g, "").replace(/^["']|["']$/g, "");
const RAW_BASE = /^https?:\/\//i.test(SANITIZED_ENV)
  ? SANITIZED_ENV
  : "http://127.0.0.1:8000";
const CLEAN_BASE = RAW_BASE.replace(/\/+$/, "");

export const API_BASE = CLEAN_BASE.endsWith("/api")
  ? CLEAN_BASE
  : `${CLEAN_BASE}/api`;

const ACCESS_KEY = "access_token";
const REFRESH_KEY = "refresh_token";
const REFERRAL_CODE_KEY = "pending_referral_code";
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

function generateClientTxRef(prefix = "TX") {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${stamp}${rand}`;
}

function pickNonEmpty(...values) {
  for (const value of values) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return String(value).trim();
    }
  }
  return "";
}

export function getAccessToken() {
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

export function setTokens({ access, refresh }) {
  if (access) localStorage.setItem(ACCESS_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export function captureReferralCodeFromUrl(search = window.location.search) {
  try {
    const params = new URLSearchParams(search || "");
    const ref = pickNonEmpty(params.get("ref"), params.get("referral"), params.get("referred_by"));
    if (ref) {
      sessionStorage.setItem(REFERRAL_CODE_KEY, ref);
      return ref;
    }
  } catch {
    // Ignore malformed search strings
  }
  return getPendingReferralCode();
}

export function getPendingReferralCode() {
  try {
    return pickNonEmpty(sessionStorage.getItem(REFERRAL_CODE_KEY));
  } catch {
    return "";
  }
}

export function clearPendingReferralCode() {
  try {
    sessionStorage.removeItem(REFERRAL_CODE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function buildUrl(endpoint) {
  const trimmed = String(endpoint || "").trim();
  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;

  if (normalizedPath.startsWith("/api/")) {
    const rootWithoutApi = CLEAN_BASE.endsWith("/api")
      ? CLEAN_BASE.slice(0, -4)
      : CLEAN_BASE;
    return `${rootWithoutApi}${normalizedPath}`;
  }

  return `${API_BASE}${normalizedPath}`;
}

export async function parseResponseBody(res) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { detail: text };
  }
}

export function extractErrorMessage(data, fallback = "Request failed.") {
  if (!data) return fallback;
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  if (data.error) return data.error;
  if (data.message) return data.message;

  const firstKey = Object.keys(data)[0];
  if (firstKey) {
    const val = data[firstKey];
    if (Array.isArray(val) && val.length > 0) return `${firstKey}: ${val[0]}`;
    if (typeof val === "string") return `${firstKey}: ${val}`;
  }
  return fallback;
}

function normalizeListResponse(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.gateways)) return data.gateways;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function toBackendGatewayStatus(status, fallback = "ON") {
  if (status === undefined || status === null || String(status).trim() === "") {
    return fallback;
  }
  const upper = String(status).trim().toUpperCase();
  if (
    upper === "OFF" ||
    upper === "DISABLED" ||
    upper === "INACTIVE" ||
    upper === "FALSE"
  ) {
    return "OFF";
  }
  return "ON";
}

export function normalizeGatewayItem(raw = {}) {
  const resolvedName = String(
    raw.name ??
      raw.coinName ??
      raw.coin_name ??
      raw.coin ??
      raw.coinTitle ??
      raw.gatewayName ??
      raw.label ??
      raw.title ??
      raw.currency ??
      ""
  ).trim();

  const resolvedCode = String(raw.code ?? raw.symbol ?? "").trim();
  const displayName = resolvedName || resolvedCode || "";
  const minDeposit = raw.min_deposit ?? raw.minDeposit ?? raw.min ?? "";
  const maxDeposit = raw.max_deposit ?? raw.maxDeposit ?? raw.max ?? "";
  const minWithdraw = raw.min_withdraw ?? raw.minWithdraw ?? minDeposit;
  const maxWithdraw = raw.max_withdraw ?? raw.maxWithdraw ?? maxDeposit;
  const normalizedStatus = toBackendGatewayStatus(raw.status, "ON");

  return {
    ...raw,
    id: raw.id ?? raw.gatewayId ?? raw.gateway_id ?? resolvedCode ?? displayName,
    name: displayName,
    coinName: displayName,
    coin_name: displayName,
    coin: displayName,
    coinTitle: displayName,
    gatewayName: displayName,
    label: displayName,
    title: displayName,
    code: resolvedCode,
    status: normalizedStatus,
    wallet_address: raw.wallet_address ?? raw.walletAddress ?? raw.address ?? "",
    walletAddress: raw.walletAddress ?? raw.wallet_address ?? raw.address ?? "",
    instructions: raw.instructions ?? raw.note ?? "",
    min_deposit: minDeposit,
    max_deposit: maxDeposit,
    minDeposit,
    maxDeposit,
    min: minDeposit,
    max: maxDeposit,
    min_withdraw: minWithdraw,
    max_withdraw: maxWithdraw,
    minWithdraw,
    maxWithdraw,
  };
}

export function normalizeDepositRecord(raw = {}) {
  const planName = pickNonEmpty(
    raw.plan_name,
    raw.planName,
    raw.program_name,
    raw.programName,
    raw.program,
    raw.plan?.name
  );
  const gateway = pickNonEmpty(raw.gateway, raw.method, raw.payment_method) || "USDT TRC20";
  const txId = pickNonEmpty(raw.transaction_id, raw.tx_hash, raw.txHash, raw.reference);
  const walletAddress = pickNonEmpty(
    raw.wallet_address,
    raw.walletAddress,
    raw.destination_address,
    raw.destination,
    raw.deposit_address
  );
  const note = pickNonEmpty(raw.note, raw.notes, raw.memo, raw.description);
  const userEmail = pickNonEmpty(raw.user_email, raw.userEmail, raw.email, raw.user?.email);
  const username = pickNonEmpty(raw.username, raw.userName, raw.user_name, raw.user?.username);

  return {
    ...raw,
    username: username || "Unknown",
    user_email: userEmail,
    plan_name: planName || null,
    program_name: planName || "Account Balance",
    program: planName || "Account Balance",
    gateway,
    method: gateway,
    transaction_id: txId,
    tx_hash: txId,
    wallet_address: walletAddress,
    walletAddress,
    note,
    created_at: pickNonEmpty(raw.created_at, raw.createdAt, raw.submitted_at),
  };
}

export function normalizeWithdrawalRecord(raw = {}) {
  const method = pickNonEmpty(raw.method, raw.gateway, raw.payment_method) || "USDT TRC20";
  const txId = pickNonEmpty(raw.transaction_id, raw.tx_hash, raw.reference);
  const walletAddress = pickNonEmpty(
    raw.wallet_address,
    raw.walletAddress,
    raw.destination_wallet_address,
    raw.destination,
    raw.payout_address,
    raw.account
  );
  const note = pickNonEmpty(raw.note, raw.notes, raw.reason, raw.memo);
  const userEmail = pickNonEmpty(raw.user_email, raw.userEmail, raw.email, raw.user?.email);
  const username = pickNonEmpty(raw.username, raw.userName, raw.user_name, raw.user?.username);
  const amountNum = Number(raw.amount);
  const feeNum = raw.fee != null && raw.fee !== "" ? Number(raw.fee) : null;
  const netRaw = raw.net_amount ?? raw.netAmount;
  const netNum =
    netRaw != null && netRaw !== ""
      ? Number(netRaw)
      : feeNum != null && !Number.isNaN(amountNum) && !Number.isNaN(feeNum)
        ? amountNum - feeNum
        : null;

  return {
    ...raw,
    username: username || "Unknown",
    user_email: userEmail,
    method,
    gateway: method,
    transaction_id: txId,
    wallet_address: walletAddress,
    walletAddress,
    note,
    fee: feeNum,
    net_amount: netNum,
    created_at: pickNonEmpty(raw.created_at, raw.createdAt, raw.submitted_at),
  };
}

async function refreshAccessToken() {
  const refresh = getRefreshToken();
  if (!refresh) return null;

  try {
    const res = await fetch(buildUrl("/accounts/token/refresh/"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });

    if (res.ok) {
      const data = await parseResponseBody(res);
      if (data.access) {
        setTokens({ access: data.access, refresh: data.refresh || refresh });
        return data.access;
      }
    }
  } catch {
    // Refresh request failed
  }

  clearTokens();
  return null;
}

export async function apiRequest(endpoint, options = {}, retryOnAuth = true) {
  const url = buildUrl(endpoint);
  const token = getAccessToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let res = await fetch(url, { ...options, headers });

  if (res.status === 401 && retryOnAuth && token) {
    const newAccess = await refreshAccessToken();
    if (newAccess) {
      res = await fetch(url, {
        ...options,
        headers: { ...headers, Authorization: `Bearer ${newAccess}` },
      });
    }
  }

  return res;
}

export const authApi = {
  async login(credentials) {
    const email = String(credentials.email || credentials.username || "").trim();
    const res = await fetch(buildUrl("/accounts/login/"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: credentials.password }),
    });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Invalid email or password."));
    const access = data.access || data.access_token || data.token;
    const refresh = data.refresh || data.refresh_token;
    if (!access) throw new Error("Login succeeded but no access token was returned.");
    setTokens({ access, refresh });
    return data;
  },

  async register(payload = {}) {
    const referredBy = pickNonEmpty(
      payload.referred_by,
      payload.referredBy,
      payload.ref,
      getPendingReferralCode()
    );
    const body = {
      ...payload,
      ...(referredBy ? { referred_by: referredBy } : {}),
    };

    const res = await fetch(buildUrl("/accounts/register/"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Registration failed."));
    clearPendingReferralCode();
    return data;
  },

  logout() {
    clearTokens();
  },

  async getProfile() {
    const res = await apiRequest("/accounts/profile/", { method: "GET" });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to load profile."));
    return data;
  },

  async updateProfile(payload) {
    const res = await apiRequest("/accounts/profile/", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to update profile."));
    return data;
  },

  async getReferrals() {
    const res = await apiRequest("/accounts/referrals/", { method: "GET" });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to load referrals."));
    return data;
  },
};

export const loginUser = authApi.login;
export const registerUser = authApi.register;
export const logoutUser = authApi.logout;
export const fetchUserProfile = authApi.getProfile;
export const updateUserProfile = authApi.updateProfile;
export const fetchUserReferrals = authApi.getReferrals;

export const userInvestmentsApi = {
  async getDashboardStats() {
    const res = await apiRequest("/investments/user/profile/", { method: "GET" });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to load dashboard stats."));
    return data;
  },

  async getPlans() {
    const res = await apiRequest("/investments/plans/", { method: "GET" });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to load investment plans."));
    return normalizeListResponse(data);
  },

  async getPaymentMethods() {
    const res = await apiRequest("/investments/processings/", { method: "GET" });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to load payment methods."));
    return normalizeListResponse(data)
      .map(normalizeGatewayItem)
      .filter((item) => toBackendGatewayStatus(item.status, "ON") === "ON");
  },

  async getTransactions() {
    const res = await apiRequest("/investments/transactions/", { method: "GET" });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to load transactions."));
    return normalizeListResponse(data);
  },

  async getDeposits() {
    const res = await apiRequest("/investments/user/deposits/", { method: "GET" });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to load deposits."));
    return normalizeListResponse(data).map(normalizeDepositRecord);
  },

  async submitDepositHash() {
    throw new Error("Transaction hash submission is handled when creating the deposit.");
  },

  async investInPlan({ planId, plan, amount, paymentMethod }) {
    const res = await apiRequest("/investments/invest/", {
      method: "POST",
      body: JSON.stringify({
        plan_id: planId ?? plan,
        amount,
        ...(paymentMethod ? { payment_method: paymentMethod } : {}),
      }),
    });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to activate investment plan."));
    return data;
  },

  async submitDeposit(payload = {}) {
    const planId = payload.planId ?? payload.plan_id ?? null;
    const paymentMethod = String(
      payload.paymentMethod ?? payload.payment_method ?? payload.gateway ?? ""
    ).trim();
    const paymentGatewayId = payload.paymentGatewayId ?? payload.gateway_id ?? null;
    const walletAddress = pickNonEmpty(
      payload.walletAddress,
      payload.wallet_address,
      payload.destinationAddress
    );
    const note = pickNonEmpty(payload.note, payload.notes);
    const amount = Number(payload.amount);
    const transactionId =
      payload.transactionId ?? payload.transaction_id ?? payload.transactionHash ?? "";
    const skipTransactionHash = Boolean(
      payload.skipTransactionHash ?? payload.skip_transaction_hash
    );

    const isBalanceDeposit = skipTransactionHash || isAccountBalanceMethod(paymentMethod);
    const cleanHash = String(transactionId || "").trim();

    if (isBalanceDeposit) {
      if (!planId) throw new Error("Please select an investment plan.");
      const investData = await userInvestmentsApi.investInPlan({
        planId,
        amount,
        paymentMethod: ACCOUNT_BALANCE_METHOD,
      });
      const resolvedId =
        investData?.active_investment_id ?? investData?.deposit_id ?? investData?.id ?? null;
      return {
        ...investData,
        id: resolvedId,
        depositId: resolvedId,
        reference:
          investData?.transaction_id ||
          investData?.reference ||
          (resolvedId ? `BALANCE-${resolvedId}` : "BALANCE-INVEST"),
        paymentMethod: ACCOUNT_BALANCE_METHOD,
        gateway: ACCOUNT_BALANCE_METHOD,
        amount,
        status: investData?.status || "ACTIVE",
        transaction_id: "",
        transactionHash: "",
      };
    }

    const txRefForBackend = cleanHash || generateClientTxRef("DEP");
    const res = await apiRequest("/investments/deposit/", {
      method: "POST",
      body: JSON.stringify({
        gateway: paymentMethod || "USDT TRC20",
        payment_method: paymentMethod || "USDT TRC20",
        plan_id: planId,
        gateway_id: paymentGatewayId,
        amount,
        transaction_id: txRefForBackend,
        ...(walletAddress ? { wallet_address: walletAddress } : {}),
        ...(note ? { note } : {}),
      }),
    });

    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Deposit request failed."));

    const resolvedId = data?.deposit_id ?? data?.id ?? data?.deposit?.id;
    const reference = data?.transaction_id || data?.reference || cleanHash || txRefForBackend;

    return {
      ...data,
      id: resolvedId,
      depositId: resolvedId,
      reference,
      transaction_id: data?.transaction_id || txRefForBackend,
      transactionHash: cleanHash,
      wallet_address: walletAddress,
    };
  },

  async submitWithdrawal({ amount, paymentMethod, walletAddress }) {
    const cleanWallet = String(walletAddress || "").trim();
    const res = await apiRequest("/investments/withdraw/", {
      method: "POST",
      body: JSON.stringify({
        amount,
        gateway: paymentMethod,
        method: paymentMethod,
        wallet_address: cleanWallet,
        payout_address: cleanWallet,
      }),
    });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Withdrawal request failed."));
    return normalizeWithdrawalRecord({
      ...data,
      method: paymentMethod,
      gateway: paymentMethod,
      wallet_address: data?.wallet_address || cleanWallet,
      amount,
    });
  },
};

export const fetchInvestmentPlans = userInvestmentsApi.getPlans;
export const fetchPaymentMethods = userInvestmentsApi.getPaymentMethods;
export const fetchUserDashboardStats = userInvestmentsApi.getDashboardStats;
export const fetchUserTransactions = userInvestmentsApi.getTransactions;
export const fetchUserDeposits = userInvestmentsApi.getDeposits;
export const submitDepositTransactionHash = userInvestmentsApi.submitDepositHash;
export const submitUserDeposit = userInvestmentsApi.submitDeposit;
export const submitUserWithdrawal = userInvestmentsApi.submitWithdrawal;
export const investInPlan = userInvestmentsApi.investInPlan;

export const adminApi = {
  async getAnalytics() {
    const res = await apiRequest("/investments/admin/analytics/", { method: "GET" });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to load admin analytics."));
    return data;
  },

  async getUsers() {
    const res = await apiRequest("/investments/admin/users/", { method: "GET" });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to load users."));
    return normalizeListResponse(data);
  },

  async updateUser(payload) {
    const userId = payload.userId || payload.id;
    const res = await apiRequest(`/investments/admin/users/${userId}/`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to update user."));
    return data;
  },

  async getInvestmentPlans() {
    const res = await apiRequest("/investments/admin/investment-plans/", { method: "GET" });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to load investment plans."));
    return normalizeListResponse(data);
  },

  async createInvestmentPlan(program = {}) {
    const payload = {
      name: String(program.name || "").trim(),
      min_deposit: Number(program.min_deposit ?? program.minimumAmount ?? 100),
      max_deposit: Number(program.max_deposit ?? program.maximumAmount ?? 10000),
      daily_profit: Number(program.daily_profit ?? program.dailyProfit ?? 4),
      duration_days: Number(program.duration_days ?? program.termDays ?? 3),
      is_active:
        program.is_active !== undefined
          ? Boolean(program.is_active)
          : String(program.status || "Active").toLowerCase() !== "inactive",
    };
    const res = await apiRequest("/investments/admin/investment-plans/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to create investment plan."));
    return data;
  },

  async updateInvestmentPlan(planId, program = {}) {
    const res = await apiRequest(`/investments/admin/investment-plans/${planId}/`, {
      method: "PUT",
      body: JSON.stringify(program),
    });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to update investment plan."));
    return data;
  },

  async getPendingDeposits(status = "PENDING") {
    const query = status ? `?status=${encodeURIComponent(status)}` : "";
    const res = await apiRequest(`/investments/admin/deposits/${query}`, { method: "GET" });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to load deposits."));
    return normalizeListResponse(data).map(normalizeDepositRecord);
  },

  async decideDeposit({ depositId, decision }) {
    const action = decision === "approved" || decision === "approve" ? "approve" : "reject";
    const res = await apiRequest(`/investments/admin/deposits/${depositId}/action/`, {
      method: "POST",
      body: JSON.stringify({ deposit_id: depositId, action }),
    });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Deposit update failed."));
    return data;
  },

  async getPendingWithdrawals() {
    const res = await apiRequest("/investments/admin/withdrawals/pending/", { method: "GET" });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to load withdrawals."));
    return normalizeListResponse(data).map(normalizeWithdrawalRecord);
  },

  async decideWithdrawal({ withdrawalId, decision }) {
    const action = decision === "approved" || decision === "approve" ? "approve" : "reject";
    const res = await apiRequest(`/investments/admin/withdrawals/${withdrawalId}/process/`, {
      method: "POST",
      body: JSON.stringify({ withdrawal_id: withdrawalId, action }),
    });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Withdrawal update failed."));
    return data;
  },

  async getExpiringInvestments() {
    const res = await apiRequest("/investments/admin/expiring-deposits/", { method: "GET" });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to load expiring investments."));
    return normalizeListResponse(data);
  },

  async releaseExpiringInvestment(investmentId) {
    const res = await apiRequest(`/investments/admin/expiring-deposits/${investmentId}/release/`, {
      method: "POST",
    });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to release investment."));
    return data;
  },

  async getPaymentGateways() {
    const res = await apiRequest("/investments/admin/processings/", { method: "GET" });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to load payment gateways."));
    return normalizeListResponse(data).map(normalizeGatewayItem);
  },

  async createPaymentGateway(gatewayPayload = {}) {
    const name = String(
      gatewayPayload.name ??
        gatewayPayload.coinName ??
        gatewayPayload.coin_name ??
        gatewayPayload.coin ??
        gatewayPayload.coinTitle ??
        gatewayPayload.gatewayName ??
        gatewayPayload.label ??
        gatewayPayload.title ??
        gatewayPayload.currency ??
        ""
    ).trim();
    if (!name) throw new Error("Gateway / coin name is required.");

    const rawCode = String(gatewayPayload.code ?? gatewayPayload.symbol ?? "")
      .trim()
      .toUpperCase();
    const slugPrefix =
      name.replace(/[^A-Za-z0-9]/g, "").slice(0, 6).toUpperCase() || "GW";
    const uniqueSuffix = `${Date.now().toString(36).slice(-4)}${Math.random()
      .toString(36)
      .slice(2, 4)}`.toUpperCase();
    const code = rawCode || `${slugPrefix}_${uniqueSuffix}`;
    const minDeposit = gatewayPayload.min_deposit ?? gatewayPayload.minDeposit ?? gatewayPayload.min ?? 0;
    const maxDeposit = gatewayPayload.max_deposit ?? gatewayPayload.maxDeposit ?? gatewayPayload.max ?? 0;
    const minWithdraw = gatewayPayload.min_withdraw ?? gatewayPayload.minWithdraw ?? minDeposit;
    const maxWithdraw = gatewayPayload.max_withdraw ?? gatewayPayload.maxWithdraw ?? maxDeposit;
    const status = toBackendGatewayStatus(gatewayPayload.status, "ON");

    const payload = {
      name,
      code,
      status,
      wallet_address:
        gatewayPayload.wallet_address ?? gatewayPayload.walletAddress ?? gatewayPayload.address ?? "",
      instructions: gatewayPayload.instructions ?? gatewayPayload.note ?? "",
      min_deposit: minDeposit,
      max_deposit: maxDeposit,
      min_withdraw: minWithdraw,
      max_withdraw: maxWithdraw,
    };

    const res = await apiRequest("/investments/admin/processings/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to create payment gateway."));
    const rawSaved = data.gateway || data.data || data;
    return normalizeGatewayItem({
      ...payload,
      ...(rawSaved && typeof rawSaved === "object" ? rawSaved : {}),
      name: String(rawSaved?.name || name).trim(),
      status: toBackendGatewayStatus(rawSaved?.status ?? status, status),
    });
  },

  async updatePaymentGateway(gatewayId, gatewayPayload = {}) {
    const resolvedId = gatewayId ?? gatewayPayload?.gatewayId ?? gatewayPayload?.id;
    if (!resolvedId) throw new Error("Missing payment gateway ID.");

    const resolvedName =
      gatewayPayload.name ??
      gatewayPayload.coinName ??
      gatewayPayload.coin_name ??
      gatewayPayload.coin ??
      gatewayPayload.coinTitle ??
      gatewayPayload.gatewayName ??
      gatewayPayload.label ??
      gatewayPayload.title ??
      gatewayPayload.currency;

    const payload = {
      ...(resolvedName !== undefined ? { name: String(resolvedName).trim() } : {}),
      ...(gatewayPayload.code !== undefined ? { code: gatewayPayload.code } : {}),
      ...(gatewayPayload.status !== undefined
        ? { status: toBackendGatewayStatus(gatewayPayload.status, "ON") }
        : {}),
      ...(gatewayPayload.wallet_address !== undefined ||
      gatewayPayload.walletAddress !== undefined ||
      gatewayPayload.address !== undefined
        ? {
            wallet_address:
              gatewayPayload.wallet_address ?? gatewayPayload.walletAddress ?? gatewayPayload.address,
          }
        : {}),
      ...(gatewayPayload.instructions !== undefined || gatewayPayload.note !== undefined
        ? { instructions: gatewayPayload.instructions ?? gatewayPayload.note }
        : {}),
      ...(gatewayPayload.min_deposit !== undefined ||
      gatewayPayload.minDeposit !== undefined ||
      gatewayPayload.min !== undefined
        ? { min_deposit: gatewayPayload.min_deposit ?? gatewayPayload.minDeposit ?? gatewayPayload.min }
        : {}),
      ...(gatewayPayload.max_deposit !== undefined ||
      gatewayPayload.maxDeposit !== undefined ||
      gatewayPayload.max !== undefined
        ? { max_deposit: gatewayPayload.max_deposit ?? gatewayPayload.maxDeposit ?? gatewayPayload.max }
        : {}),
      ...(gatewayPayload.min_withdraw !== undefined || gatewayPayload.minWithdraw !== undefined
        ? { min_withdraw: gatewayPayload.min_withdraw ?? gatewayPayload.minWithdraw }
        : {}),
      ...(gatewayPayload.max_withdraw !== undefined || gatewayPayload.maxWithdraw !== undefined
        ? { max_withdraw: gatewayPayload.max_withdraw ?? gatewayPayload.maxWithdraw }
        : {}),
    };

    const res = await apiRequest(`/investments/admin/processings/${resolvedId}/`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to update payment gateway."));
    const rawSaved = data.gateway || data.data || data;
    return normalizeGatewayItem({
      ...payload,
      ...(rawSaved && typeof rawSaved === "object" ? rawSaved : {}),
      id: rawSaved?.id ?? resolvedId,
      name: String(rawSaved?.name || payload.name || "").trim(),
      status: toBackendGatewayStatus(rawSaved?.status ?? payload.status, "ON"),
    });
  },

  async getSettings() {
    const res = await apiRequest("/investments/admin/settings/", { method: "GET" });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to load settings."));
    return data;
  },

  async saveSettings(settingsPayload) {
    const platformName = settingsPayload.platformName || settingsPayload.platform_name || "";
    const res = await apiRequest("/investments/admin/settings/", {
      method: "PUT",
      body: JSON.stringify({ ...settingsPayload, platform_name: platformName }),
    });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to save settings."));
    return data;
  },
};

export const loadAdminAnalytics = adminApi.getAnalytics;
export const getAdminPaymentGateways = adminApi.getPaymentGateways;
export const handleDepositDecision = adminApi.decideDeposit;
export const handleWithdrawalDecision = adminApi.decideWithdrawal;
export const handleCreateProgram = adminApi.createInvestmentPlan;
export const handleUpdateUser = adminApi.updateUser;
export const handleCreatePaymentGateway = adminApi.createPaymentGateway;
export const handleUpdatePaymentGateway = adminApi.updatePaymentGateway;
export const handleSaveSettings = adminApi.saveSettings;