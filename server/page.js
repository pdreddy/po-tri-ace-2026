// The one HTML page. The script picks the content from the address.
export const pages = [
  "index", "schedule", "schedule-b", "standings", "playoffs",
  "scoring", "scorecard", "history", "teams", "rules",
];
export const pageHtml = (backend) => `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0b1f36">
<meta name="description" content="TriAce Tennis schedule, scores and standings">
<script>try{document.documentElement.dataset.theme=localStorage.getItem("triace-theme")==="light"?"light":"dark"}catch{}</script>
<title>TriAce Tennis</title>
<link rel="icon" href="/triace-logo.png">
<link rel="stylesheet" href="/app.css">
<body data-backend="${backend}">
<div id="root"></div>
<script src="/app.js"></script>
</html>
`;
export const assets = {
  "/app.js": "text/javascript",
  "/app.css": "text/css",
  "/triace-logo.png": "image/png",
  "/archivo-latin-wdth-normal.woff2": "font/woff2",
};
