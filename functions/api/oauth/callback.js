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
  const returnedState = url.searchParams.get("state");

  const savedState = getCookie(request, "deriv_oauth_state");
  const verifier = getCookie(request, "deriv_code_verifier");

  if (url.searchParams.get("error")) {
    return new Response("Deriv login was cancelled or denied.", {
      status: 400
    });
  }

  if (!code || !returnedState || returnedState !== savedState || !verifier) {
    return new Response("OAuth verification failed. Please try again.", {
      status: 400
    });
  }

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: "35ltEM7n5ErgvxKg9Zv0W",
    code: code,
    code_verifier: verifier,
    redirect_uri: "https://richsonwins.pages.dev/oauth/callback"
  });

  const tokenResponse = await fetch(
    "https://auth.deriv.com/oauth2/token",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body
    }
  );

  const tokenData = await tokenResponse.json();

  if (!tokenResponse.ok || !tokenData.access_token) {
    return new Response("Deriv token exchange failed. Please try again.", {
      status: 400
    });
  }

  const headers = new Headers({
    Location: "/deriv.html?deriv=connected"
  });

  headers.append(
    "Set-Cookie",
    `deriv_access_token=${encodeURIComponent(tokenData.access_token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${tokenData.expires_in || 3600}`
  );

  headers.append(
    "Set-Cookie",
    "deriv_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"
  );

  headers.append(
    "Set-Cookie",
    "deriv_code_verifier=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"
  );

  return new Response(null, {
    status: 302,
    headers
  });
}
