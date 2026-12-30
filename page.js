export const pageHtml = (season, backend) =>
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#071421"><meta name="description" content="TriAce Tennis schedules, scores and standings"><link rel="icon" href="/triace-logo.png"><title>TriAce 2026</title><link rel="stylesheet" href="/styles.css"><body data-backend="' +
  backend +
  '" data-season="' +
  season +
  '"><div id="root"></div><script src="/app.js"></script></body></html>';
