import React from "react";
import css from "./schedule-b.css";
import Schedule from "./ScheduleView";
import fixtures from "./schedule-b.js";
export default function SchedulePage() {
  return <Schedule css={css} fixtures={fixtures} group="B" />;
}
