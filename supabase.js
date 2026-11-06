/* Fill in these values from Supabase > Project Settings > API.
   Use only the publishable/anon key in the browser, never service_role. */
window.MESS_EASY_CONFIG = {
  SUPABASE_URL: "https://sdoauneellfmgynmxywv.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_zdm03uGl0QHosVmtV4CaXA_FwG3J5Kl"
};

window.MessEasyAPI = (() => {
  const cfg = window.MESS_EASY_CONFIG || {};
  const configured = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_URL.includes("YOUR-PROJECT") &&
    !cfg.SUPABASE_ANON_KEY.includes("YOUR_SUPABASE");
  const client = configured && window.supabase
    ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY)
    : null;

  async function invoke(action, payload = {}) {
    if (!client) throw new Error("Supabase is not configured yet. Add your project URL and publishable key in supabase.js, then deploy the Edge Function.");
    const { data, error } = await client.functions.invoke("mess-admin", {
      body: { action, ...payload }
    });
    if (error) {
      let message = error.message || "The server request failed.";
      try {
        if (error.context && typeof error.context.json === "function") {
          const body = await error.context.json();
          if (body && body.error) message = body.error;
        }
      } catch (_) {}
      throw new Error(message);
    }
    if (data && data.error) throw new Error(data.error);
    return data;
  }

  return {
    isConfigured: () => Boolean(client),
    savePreference: (record) => invoke("save-preference", { record }),
    loadPreferences: (date, year, roomNo) => invoke("load-preferences", { date, academicYear: year, roomNo }),
    getReports: (date) => {
      const rosterCounts = {};
      for (const [year, rooms] of Object.entries(window.MESS_STUDENTS || {})) {
        rosterCounts[year] = (rooms || []).reduce((sum, room) => sum + ((room.students || []).length), 0);
      }
      return invoke("get-reports", { date, rosterCounts });
    },
    getPasswordStatus: () => invoke("password-status"),
    clearAll: (password, confirmed) => invoke("clear-all", { password, confirmed }),
    renewPassword: (adminSecret, newPassword) => invoke("renew-password", { adminSecret, newPassword })
  };
})();
