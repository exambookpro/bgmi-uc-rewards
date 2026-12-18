(() => {
  const $ = (id) => document.getElementById(id);
  const config = window.BGMI_REWARDS_CONFIG || {};
  const today = new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeZone: "Asia/Kolkata" }).format(new Date());
  $("today-date").textContent = today;
  $("year").textContent = String(new Date().getFullYear());

  function setMessage(id, message) { $(id).textContent = message; }

  function setProgress(count, keys = []) {
    const safeCount = Math.max(0, Math.min(3, Number(count) || 0));
    $("progress-count").textContent = String(safeCount);
    $("progress-bar").style.width = (safeCount / 3 * 100) + "%";
    for (let i = 1; i <= 3; i++) {
      const slot = $("slot-" + i);
      const done = i <= safeCount;
      slot.classList.toggle("done", done);
      slot.querySelector("small").textContent = done ? "Verified by server" : "Not verified";
    }
    $("claim-button").disabled = true; // Enabled only after authenticated backend integration is complete.
    if (safeCount === 3) setMessage("progress-message", "All three offers are verified. Secure claim integration is still being finalized.");
  }

  async function requestProgress() {
    if (!config.supabaseUrl || !config.supabaseAnonKey) {
      setProgress(0);
      setMessage("progress-message", "Backend connection is not configured yet. Sign-in and secure progress integration are required.");
      return;
    }
    setMessage("progress-message", "Checking secure progress…");
    try {
      // This endpoint must validate the user's Supabase access token and derive the user ID server-side.
      const response = await fetch(config.supabaseUrl.replace(/\/$/, "") + "/functions/v1/" + config.functions.progress, {
        headers: { apikey: config.supabaseAnonKey, Authorization: "Bearer " + config.supabaseAnonKey }
      });
      if (!response.ok) throw new Error("Progress endpoint returned " + response.status);
      const data = await response.json();
      const count = Number(data.verified_count ?? data.progress ?? 0);
      setProgress(count);
      setMessage("progress-message", "Progress response received. Sign-in integration must be completed before user claims can be enabled.");
    } catch (error) {
      setProgress(0);
      setMessage("progress-message", "Could not verify progress. Please try again later.");
      console.error("Progress check failed:", error);
    }
  }

  $("refresh-button").addEventListener("click", requestProgress);
  $("claim-button").addEventListener("click", () => {
    setMessage("claim-message", "Claims are disabled until authenticated user verification, partner callbacks and real code inventory are ready.");
  });
  requestProgress();
})();