import { createClient } from "https://esm.sh/@supabase/supabase-js@2.90.1";

(() => {
  const $ = (id) => document.getElementById(id);
  const config = window.BGMI_REWARDS_CONFIG || {};
  const supabase = config.supabaseUrl && config.supabasePublishableKey
    ? createClient(config.supabaseUrl, config.supabasePublishableKey)
    : null;
  let currentSession = null;

  $("today-date").textContent = new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeZone: "Asia/Kolkata" }).format(new Date());
  $("year").textContent = String(new Date().getFullYear());

  function message(id, value) { $(id).textContent = value; }
  function setProgress(count, claimed) {
    const n = Math.max(0, Math.min(3, Number(count) || 0));
    $("progress-count").textContent = String(n);
    $("progress-bar").style.width = (n / 3 * 100) + "%";
    for (let i = 1; i <= 3; i++) {
      const slot = $("slot-" + i);
      const done = i <= n;
      slot.classList.toggle("done", done);
      slot.querySelector("small").textContent = done ? "Verified by server" : "Not verified";
    }
    $("claim-button").disabled = !currentSession || n < 3 || Boolean(claimed);
    if (claimed) message("claim-message", "Today's reward has already been claimed on this account.");
    else if (n === 3) message("claim-message", "All 3 offers are verified. Check availability and claim your reward.");
    else message("claim-message", "Complete 3 server-verified offers to unlock the daily claim.");
  }

  async function refreshProgress() {
    if (!currentSession || !supabase) {
      setProgress(0, false);
      message("progress-message", "Sign in to check your verified progress.");
      return;
    }
    $("refresh-button").disabled = true;
    message("progress-message", "Checking verified progress…");
    try {
      const { data, error } = await supabase.functions.invoke(config.functions.progress, {
        headers: { Authorization: "Bearer " + currentSession.access_token }
      });
      if (error) throw error;
      const completed = Number(data.completed || 0);
      setProgress(completed, data.claimed);
      message("progress-message", completed + " of 3 distinct offers verified for " + data.date + " (India time).");
    } catch (error) {
      setProgress(0, false);
      message("progress-message", error.message || "Could not verify progress. Please try again.");
    } finally {
      $("refresh-button").disabled = !currentSession;
    }
  }

  async function applySession(session) {
    currentSession = session;
    const signedIn = Boolean(session);
    $("auth-status").textContent = signedIn ? "Signed in" : "Not signed in";
    $("auth-title").textContent = signedIn ? "Your account" : "Sign in to continue";
    $("login-form").classList.toggle("hidden", signedIn);
    $("signout-button").classList.toggle("hidden", !signedIn);
    $("refresh-button").disabled = !signedIn;
    if (signedIn) {
      message("auth-message", "Signed in as " + (session.user.email || "your account") + ".");
      await refreshProgress();
    } else {
      message("auth-message", "Sign in is required to view your verified progress.");
      setProgress(0, false);
      message("progress-message", "Sign in to check your verified progress.");
    }
  }

  $("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabase) return message("auth-message", "Supabase public configuration is missing.");
    const email = $("email-input").value.trim();
    $("login-button").disabled = true;
    message("auth-message", "Sending secure sign-in link…");
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.href }
      });
      if (error) throw error;
      message("auth-message", "Sign-in link sent. Open your email on this device and click the link.");
    } catch (error) {
      message("auth-message", error.message || "Could not send sign-in link.");
    } finally {
      $("login-button").disabled = false;
    }
  });

  $("signout-button").addEventListener("click", async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) message("auth-message", error.message);
    else await applySession(null);
  });

  $("refresh-button").addEventListener("click", refreshProgress);
  $("claim-button").addEventListener("click", async () => {
    if (!currentSession || !supabase) return;
    $("claim-button").disabled = true;
    message("claim-message", "Checking eligibility and reserving a reward code…");
    try {
      const { data, error } = await supabase.functions.invoke(config.functions.claim, {
        headers: { Authorization: "Bearer " + currentSession.access_token },
        body: {}
      });
      if (error) throw error;
      const reward = data?.reward;
      if (!data?.success || !reward?.redeem_code) throw new Error("The server did not return a reward code. Please contact support.");
      message("claim-message", "Your 60 UC code: " + reward.redeem_code + " — save it securely and redeem it through the official BGMI redemption process.");
      await refreshProgress();
    } catch (error) {
      message("claim-message", error.message || "Reward claim failed. Please try again later.");
      await refreshProgress();
    }
  });

  if (!supabase) {
    message("auth-message", "Supabase configuration is missing. Please contact the site administrator.");
    return;
  }
  supabase.auth.onAuthStateChange((_event, session) => {
    // Avoid awaiting Supabase calls inside the auth callback.
    queueMicrotask(() => applySession(session));
  });
  supabase.auth.getSession().then(({ data }) => applySession(data.session));
})();