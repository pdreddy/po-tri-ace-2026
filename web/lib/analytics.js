// Visitor counts for the live site only.
import config from "../../firebase.config.json";

export async function startAnalytics() {
  try {
    const { initializeApp } = await import("firebase/app");
    const { getAnalytics, isSupported } = await import("firebase/analytics");
    const { path, ...options } = config;
    const app = initializeApp(options);
    if (await isSupported()) getAnalytics(app);
  } catch {
    console.warn("Analytics unavailable");
  }
}
