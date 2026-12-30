// The one HTML page. The script picks the content from the address.
export const pages = [
  "index", "schedule", "schedule-b", "standings", "playoffs",
  "scoring", "scorecard", "history", "performance", "teams", "rules",
];
export const pageHtml = (backend) => `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#173f7a">
<meta name="description" content="TriAce Tennis schedule, scores and standings">
<script>try{if(localStorage.getItem("triace-theme")==="dark"){document.documentElement.dataset.theme="dark";document.querySelector("[name=theme-color]").content="#0b1f36"}}catch{}</script>
<title>TriAce Tennis</title>
<link rel="manifest" href="/manifest.webmanifest">
<meta name="apple-mobile-web-app-title" content="TriAce">
<link rel="icon" href="/icon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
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
  "/pprc-logo.webp": "image/webp",
  "/icon-192.png": "image/png",
  "/icon-512.png": "image/png",
  "/icon-maskable.png": "image/png",
  "/apple-touch-icon.png": "image/png",
  "/manifest.webmanifest": "application/manifest+json",
  "/sw.js": "text/javascript",
  "/archivo-latin-wdth-normal.woff2": "font/woff2",
};
