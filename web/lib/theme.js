// Dark is the tournament look. A visitor's own choice is kept on their device.
// server/page.js applies it before the first paint, so pages never flash.
import { createStore } from "./store.js";

const root = document.documentElement;
const theme = createStore(root.dataset.theme === "light" ? "light" : "dark");
export const useTheme = theme.use;
export function setTheme(next) {
  root.dataset.theme = next;
  theme.set(next);
  try {
    localStorage.setItem("triace-theme", next);
  } catch {} // Private browsing can block storage.
}
// Another open tab changed it.
addEventListener("storage", (e) => {
  if (e.key === "triace-theme" && e.newValue) {
    root.dataset.theme = e.newValue;
    theme.set(e.newValue);
  }
});
