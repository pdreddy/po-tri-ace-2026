// Playoff scores.
import { change } from "./season.js";

export const savePlayoff = ({ slot, teams, singles, scores }) =>
  change("POST", "/playoffs", { slot, teams, singles, scores });
export const deletePlayoff = (slot) => change("DELETE", "/playoffs/" + slot);
