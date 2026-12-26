import React, { useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";

import Navbar from "./Components/Navbar";
import Home from "./Components/Home";
import Footer from "./Components/Footer";
import AboutUs from "./Components/AboutUs";
import Faq from "./Components/Faq";
import Contact from "./Components/Contact";
import RegisterPage from "./Components/RegisterPage";
import LoginPage from "./Components/LoginPage";
import PlansPage from "./Components/PlansPage";
import UserDashboard from "./Pages/UserDashboard";
import AdminDashboard from "./Pages/AdminDashboard";
import {
  adminApi,
  apiRequest,
  authApi,
  captureReferralCodeFromUrl,
  extractErrorMessage,
  fetchInvestmentPlans,
  fetchPaymentMethods,
  fetchUserDashboardStats,
  fetchUserDeposits,
  fetchUserProfile,
  fetchUserTransactions,
  getAdminPaymentGateways,
  handleCreatePaymentGateway,
  handleCreateProgram,
  handleDepositDecision,
  handleSaveSettings,
  handleUpdatePaymentGateway,
  handleUpdateUser,
  handleWithdrawalDecision,
  investInPlan,
  loadAdminAnalytics,
  logoutUser,
  parseResponseBody,
  submitUserDeposit,
  submitUserWithdrawal,
  updateUserProfile,
} from "./api/api";

function HomePage() {
  return <Home />;
}

function isAccountBalanceSelection(payload) {
  if (Boolean(payload?.skipTransactionHash ?? payload?.skip_transaction_hash)) {
    return true;
  }
  const rawMethod = String(
    payload?.paymentMethod ?? payload?.payment_method ?? payload?.gateway ?? ""
  )
    .trim()
    .toLowerCase();
  return (
    rawMethod === "account balance" ||
    rawMethod === "account_balance" ||
    rawMethod === "balance" ||
    rawMethod.startsWith("account balance") ||
    rawMethod.includes("balance")
  );
}

function App() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    captureReferralCodeFromUrl(search);
  }, [search]);

  const normalizedPath = pathname.replace(/\/+$/, "") || "/";
  const dashboardPaths = [
    "/account/edit",
    "/deposit",
    "/withdrawal",
    "/referrals",
    "/transactions",
  ];
  const isDashboardArea =
    normalizedPath.startsWith("/dashboard") ||
    normalizedPath.startsWith("/deposit/confirm/") ||
    dashboardPaths.includes(normalizedPath);
  const isAdminArea = normalizedPath.startsWith("/admin");
  const hidePublicChrome = isDashboardArea || isAdminArea;

  const [userState, setUserState] = useState({
    user: {},
    summary: { balance: 0, pendingWithdrawals: 0 },
    investments: [],
    plans: [],
    paymentMethods: [],
    transactions: [],
    referralsData: null,
  });

  const [adminState, setAdminState] = useState({
    overview: {},
    users: [],
    blacklistedAccounts: [],
    programs: [],
    expiring: [],
    pendingDeposits: [],
    withdrawals: [],
    gateways: [],
    settings: { platformName: "Growth Assets Limited" },
  });

  const refreshUserArea = useCallback(async () => {
    try {
      const [profileData, statsData, plansData, methodsData, txData, refsData] =
        await Promise.all([
          fetchUserProfile().catch(() => ({})),
          fetchUserDashboardStats().catch(() => ({})),
          fetchInvestmentPlans().catch(() => []),
          fetchPaymentMethods().catch(() => []),
          fetchUserTransactions().catch(() => []),
          authApi.getReferrals().catch(() => null),
        ]);

      setUserState({
        user: profileData || {},
        summary: {
          balance: Number(statsData.balance ?? profileData?.balance ?? 0),
          pendingWithdrawals: Number(statsData.pending_withdrawals ?? 0),
          referralBonus: Number(
            refsData?.stats?.totalCommission ??
              refsData?.referral_bonus_earned ??
              statsData.ref_bonus ??
              profileData?.referral_bonus_earned ??
              0
          ),
          ...statsData,
        },
        investments: Array.isArray(statsData.investments) ? statsData.investments : [],
        plans: Array.isArray(plansData) ? plansData : [],
        paymentMethods: Array.isArray(methodsData) ? methodsData : [],
        transactions: Array.isArray(txData) ? txData : [],
        referralsData: refsData,
      });
    } catch (err) {
      console.error("refreshUserArea failed:", err);
    }
  }, []);

  const refreshAdminArea = useCallback(async () => {
    try {
      const [
        analyticsData,
        usersData,
        plansData,
        depositsData,
        withdrawalsData,
        expiringData,
        gatewaysData,
        settingsData,
      ] = await Promise.all([
        loadAdminAnalytics().catch(() => ({})),
        adminApi.getUsers().catch(() => []),
        fetchInvestmentPlans().catch(() => []),
        adminApi.getPendingDeposits("PENDING").catch(() => []),
        adminApi.getPendingWithdrawals().catch(() => []),
        adminApi.getExpiringInvestments().catch(() => []),
        getAdminPaymentGateways().catch(() => []),
        adminApi.getSettings().catch(() => ({})),
      ]);

      const ov = analyticsData.overview || {};
      const dep = analyticsData.deposits || {};
      const wth = analyticsData.withdrawals || {};
      const allUsers = Array.isArray(usersData) ? usersData : [];
      const blacklisted = allUsers.filter((u) =>
        Boolean(
          u?.is_blacklisted ||
            u?.blacklisted ||
            String(u?.status || "").toLowerCase() === "blacklisted"
        )
      );

      setAdminState((prev) => ({
        overview: {
          users: ov.totalUsers ?? 0,
          activeUsers: ov.activeUsers ?? ov.totalUsers ?? 0,
          programs: ov.totalPlans ?? 0,
          totalUsers: ov.totalUsers ?? 0,
          netPlatformVolume: Number(ov.netPlatformVolume ?? 0),
          activePlans: ov.activePlans ?? 0,
          totalPlans: ov.totalPlans ?? 0,
          pendingDepositCount: dep.pendingCount ?? 0,
          pendingDepositAmount: Number(dep.pendingAmount ?? 0),
          totalDeposits: Number(dep.totalApproved ?? 0),
          totalApprovedDeposits: Number(dep.totalApproved ?? 0),
          totalWithdrawals: Number(wth.totalApproved ?? 0),
          pendingWithdrawalCount: wth.pendingCount ?? 0,
          pendingWithdrawalAmount: Number(wth.pendingAmount ?? 0),
        },
        users: allUsers,
        blacklistedAccounts: blacklisted,
        programs: Array.isArray(plansData) ? plansData : [],
        pendingDeposits: Array.isArray(depositsData) ? depositsData : [],
        withdrawals: Array.isArray(withdrawalsData) ? withdrawalsData : [],
        expiring: Array.isArray(expiringData) ? expiringData : [],
        gateways: Array.isArray(gatewaysData) ? gatewaysData : [],
        settings: {
          ...prev.settings,
          ...(settingsData && typeof settingsData === "object" ? settingsData : {}),
          platformName:
            settingsData?.platform_name ||
            settingsData?.platformName ||
            prev.settings.platformName ||
            "Growth Assets Limited",
        },
      }));
    } catch (err) {
      console.error("refreshAdminArea failed:", err);
    }
  }, []);

  useEffect(() => {
    if (isDashboardArea) refreshUserArea();
  }, [isDashboardArea, refreshUserArea]);

  useEffect(() => {
    if (isAdminArea) refreshAdminArea();
  }, [isAdminArea, refreshAdminArea]);

  function handleLogout() {
    logoutUser();
    navigate("/login", { replace: true });
  }

  async function onUserDeposit(payload) {
    const rawMethod = String(
      payload?.paymentMethod ?? payload?.payment_method ?? payload?.gateway ?? ""
    ).trim();
    const isBalance = isAccountBalanceSelection(payload);
    const planId = payload?.planId ?? payload?.plan_id ?? null;
    const numericAmount = Number(payload?.amount);

    if (isBalance) {
      if (!planId) throw new Error("Please select an investment plan.");
      const investData = await investInPlan({
        planId,
        amount: numericAmount,
        paymentMethod: "Account Balance",
      });
      await refreshUserArea();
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
        paymentMethod: "Account Balance",
        gateway: "Account Balance",
        amount: numericAmount,
        status: investData?.status || "ACTIVE",
        transaction_id: "",
        transactionHash: "",
      };
    }

    const result = await submitUserDeposit({
      ...payload,
      paymentMethod: rawMethod,
      gateway: rawMethod,
      amount: numericAmount,
    });
    await refreshUserArea();
    return result;
  }

  async function onUserGetDeposit(depositId) {
    const list = await fetchUserDeposits();
    const match = list.find(
      (item) =>
        String(item.id) === String(depositId) ||
        String(item.transaction_id) === String(depositId)
    );
    if (!match) throw new Error("Deposit record not found.");
    return match;
  }

  async function onUserWithdraw(payload) {
    const result = await submitUserWithdrawal(payload);
    await refreshUserArea();
    return result;
  }

  async function onUserProfileUpdate(payload) {
    const result = await updateUserProfile(payload);
    await refreshUserArea();
    return result;
  }

  async function onAdminDepositDecision(payload) {
    const result = await handleDepositDecision(payload);
    await refreshAdminArea();
    return result;
  }

  async function onAdminWithdrawalDecision(payload) {
    const result = await handleWithdrawalDecision(payload);
    await refreshAdminArea();
    return result;
  }

  async function onAdminCreateProgram(program) {
    const result = await handleCreateProgram(program);
    await Promise.all([refreshAdminArea(), refreshUserArea()]);
    return result;
  }

  async function onAdminProgramStatusChange({ programId, status }) {
    const isActive = String(status).toLowerCase() === "active";
    const result = await adminApi.updateInvestmentPlan(programId, { is_active: isActive });
    await Promise.all([refreshAdminArea(), refreshUserArea()]);
    return result;
  }

  async function onAdminCreatePaymentGateway(gatewayPayload) {
    const result = await handleCreatePaymentGateway(gatewayPayload);
    await Promise.all([refreshAdminArea(), refreshUserArea()]);
    return result;
  }

  async function onAdminUpdatePaymentGateway(gatewayId, gatewayPayload) {
    const targetId = gatewayId ?? gatewayPayload?.gatewayId ?? gatewayPayload?.id;
    const payload =
      gatewayPayload && typeof gatewayPayload === "object"
        ? gatewayPayload
        : { name: gatewayPayload };
    const result = await handleUpdatePaymentGateway(targetId, payload);
    await Promise.all([refreshAdminArea(), refreshUserArea()]);
    return result;
  }

  async function onAdminCreateUser(payload) {
    const res = await apiRequest("/investments/admin/users/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const data = await parseResponseBody(res);
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to create user."));
    await refreshAdminArea();
    return data;
  }

  async function onAdminUpdateUser(payload) {
    const result = await handleUpdateUser(payload);
    await refreshAdminArea();
    return result;
  }

  async function onAdminAddUserFunds({ userId, id, amount, note }) {
    const targetId = userId || id;
    const result = await handleUpdateUser({
      userId: targetId,
      id: targetId,
      action: "add_funds",
      amount: Number(amount),
      balance_delta: Number(amount),
      note,
    });
    await refreshAdminArea();
    return result;
  }

  async function onAdminApplyUserPenalty({ userId, id, amount, reason }) {
    const targetId = userId || id;
    const result = await handleUpdateUser({
      userId: targetId,
      id: targetId,
      action: "apply_penalty",
      amount: Number(amount),
      penalty_delta: Number(amount),
      reason,
    });
    await refreshAdminArea();
    return result;
  }

  async function onAdminBlacklistUser({ userId, id }) {
    const targetId = userId || id;
    const result = await handleUpdateUser({
      userId: targetId,
      id: targetId,
      is_blacklisted: true,
      blacklisted: true,
      status: "BLACKLISTED",
    });
    await refreshAdminArea();
    return result;
  }

  async function onAdminUnblacklistUser({ userId, id }) {
    const targetId = userId || id;
    const result = await handleUpdateUser({
      userId: targetId,
      id: targetId,
      is_blacklisted: false,
      blacklisted: false,
      status: "ACTIVE",
    });
    await refreshAdminArea();
    return result;
  }

  async function onAdminSaveSettings(payload) {
    const result = await handleSaveSettings(payload);
    await refreshAdminArea();
    return result;
  }

  const refsData = userState.referralsData;
  const referralCode =
    refsData?.referralCode ||
    refsData?.referral_code ||
    userState.user?.referral_code ||
    (userState.user?.id ? String(userState.user.id) : "");

  const referralLink =
    refsData?.referralLink ||
    refsData?.referral_link ||
    userState.user?.referral_link ||
    (referralCode ? `${window.location.origin}/register?ref=${referralCode}` : "");

  const referralStats = {
    totalReferrals:
      refsData?.stats?.totalReferrals ??
      refsData?.total_referrals ??
      userState.user?.total_referrals ??
      0,
    totalCommission:
      refsData?.stats?.totalCommission ??
      refsData?.referral_bonus_earned ??
      userState.user?.referral_bonus_earned ??
      0,
    referral_bonus_earned:
      refsData?.stats?.totalCommission ??
      refsData?.referral_bonus_earned ??
      userState.user?.referral_bonus_earned ??
      0,
  };

  const referralsList = Array.isArray(refsData?.referrals)
    ? refsData.referrals
    : Array.isArray(userState.user?.referrals)
      ? userState.user.referrals
      : [];

  const userDashboardProps = {
    user: userState.user,
    summary: userState.summary,
    investments: userState.investments,
    plans: userState.plans,
    paymentMethods: userState.paymentMethods,
    transactions: userState.transactions,
    referralCode,
    referralLink,
    referralStats,
    referrals: referralsList,
    onDeposit: onUserDeposit,
    onGetDeposit: onUserGetDeposit,
    onSubmitDepositHash: undefined,
    onWithdraw: onUserWithdraw,
    onUpdate: onUserProfileUpdate,
    onLogout: handleLogout,
    navigate,
  };

  return (
    <>
      {!hidePublicChrome && <Navbar />}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/aboutus" element={<AboutUs />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/plans" element={<PlansPage plans={userState.plans} />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/dashboard" element={<UserDashboard {...userDashboardProps} />} />
        <Route path="/account/edit" element={<UserDashboard {...userDashboardProps} />} />
        <Route path="/deposit" element={<UserDashboard {...userDashboardProps} />} />
        <Route path="/deposit/confirm/:depositId" element={<UserDashboard {...userDashboardProps} />} />
        <Route path="/withdrawal" element={<UserDashboard {...userDashboardProps} />} />
        <Route path="/referrals" element={<UserDashboard {...userDashboardProps} />} />
        <Route path="/transactions" element={<UserDashboard {...userDashboardProps} />} />

        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route
          path="/admin/*"
          element={
            <AdminDashboard
              overview={adminState.overview}
              users={adminState.users}
              blacklistedAccounts={adminState.blacklistedAccounts}
              programs={adminState.programs}
              expiringDeposits={adminState.expiring}
              pendingDeposits={adminState.pendingDeposits}
              withdrawalRequests={adminState.withdrawals}
              paymentGateways={adminState.gateways}
              settings={adminState.settings}
              onDepositDecision={onAdminDepositDecision}
              onWithdrawalDecision={onAdminWithdrawalDecision}
              onCreateProgram={onAdminCreateProgram}
              onProgramStatusChange={onAdminProgramStatusChange}
              onCreatePaymentGateway={onAdminCreatePaymentGateway}
              onUpdatePaymentGateway={onAdminUpdatePaymentGateway}
              onCreateUser={onAdminCreateUser}
              onUpdateUser={onAdminUpdateUser}
              onAddUserFunds={onAdminAddUserFunds}
              onApplyUserPenalty={onAdminApplyUserPenalty}
              onBlacklistUser={onAdminBlacklistUser}
              onUnblacklistUser={onAdminUnblacklistUser}
              onSaveSettings={onAdminSaveSettings}
              onLogout={handleLogout}
            />
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!hidePublicChrome && <Footer />}
    </>
  );
}

export default App;