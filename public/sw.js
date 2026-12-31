// Never cache authenticated API responses, sign-in links or score submissions.
self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate" || event.request.method !== "GET")
    return;
  event.respondWith(
    fetch(event.request).catch(
      () =>
        new Response(
          '<meta name="viewport" content="width=device-width"><title>TriAce</title><h1>TriAce is offline</h1><p>Reconnect and reload to see current scores.</p>',
          {
            status: 503,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          },
        ),
    ),
  );
});
