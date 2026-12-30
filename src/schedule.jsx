import React from "react";
import css from "./schedule.css";
import Schedule from "./ScheduleView";
import fixtures from "./schedule.js";
export default function SchedulePage() {
  return <Schedule css={css} fixtures={fixtures} group="A" />;
}
