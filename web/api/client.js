// Every request to the server goes through here.
export async function request(method, path, body) {
  let res;
  try {
    res = await fetch("/api" + path, {
      method,
      ...(body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    });
  } catch {
    throw Error("No connection. Check your internet and try again.");
  }
  if (!res.ok)
    throw Object.assign(Error((await res.text()) || "Request failed"), {
      status: res.status,
    });
  return res.json();
}
