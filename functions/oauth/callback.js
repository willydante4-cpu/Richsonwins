function getCookie(request, name) {
  const cookies = request.headers.get("Cookie") || "";
  const match = cookies.match(
    new RegExp("(?:^|;\\s*)" + name + "=([^;]*)")
  );
  return match ? decodeURIComponent(match[1]) : null;
}

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  const savedState = getCookie(request, "deriv_oauth_state");
  const verifier = getCookie(request, "deriv_code_verifier");

  if (url.searchParams.get("error")) {
    return new Response("Deriv login cancelled.", { status: 400 });
  }

  if (!code || !state || state !== savedState || !verifier) {
    return new Response("OAuth verification failed.", { status: 400 });
  }

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: "35ltEM7n5ErgvxKg9Zv0W",
    code,
    code_verifier: verifier,
    redirect_uri: "https://richsonwins.pages.dev/oauth/callback"
  });

  const response = await fetch("https://auth.deriv.com/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body
  });

  const data = await response.json();

  if (!response.ok || !data.access_token) {
    return new Response("Deriv token exchange failed.", { status: 400 });
  }

  const headers = new Headers({
    Location: "/deriv.html?deriv=connected"
  });

  headers.append(
    "Set-Cookie",
    `deriv_access_token=${encodeURIComponent(data.access_token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${data.expires_in || 3600}`
  );

  headers.append(
    "Set-Cookie",
    "deriv_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"
  );

  headers.append(
    "Set-Cookie",
    "deriv_code_verifier=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"
  );

  return new Response(null, { status: 302, headers });
}
