/* Public client configuration only. Never put service-role or partner secrets here. */
window.BGMI_REWARDS_CONFIG = {
  supabaseUrl: "https://vhvormaiwxycpxooufce.supabase.co",
  supabaseAnonKey: "",
  functions: {
    progress: "get-progress",
    claim: "claim-daily-reward"
  }
};