function base64url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export async function onRequestGet({ request }) {
  const verifierBytes = crypto.getRandomValues(new Uint8Array(32));
  const verifier = base64url(verifierBytes);

  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier)
  );

  const challenge = base64url(hash);
  const state = base64url(
    crypto.getRandomValues(new Uint8Array(24))
  );

  const auth = new URL("https://auth.deriv.com/oauth2/auth");

  auth.searchParams.set("response_type", "code");
  auth.searchParams.set("client_id", "35ltEM7n5ErgvxKg9Zv0W");
  auth.searchParams.set(
    "redirect_uri",
    "https://richsonwins.pages.dev/oauth/callback"
  );
  auth.searchParams.set("scope", "trade account_manage");
  auth.searchParams.set("state", state);
  auth.searchParams.set("code_challenge", challenge);
  auth.searchParams.set("code_challenge_method", "S256");

  const headers = new Headers();
  headers.set("Location", auth.toString());

  headers.append(
    "Set-Cookie",
    `deriv_oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`
  );

  headers.append(
    "Set-Cookie",
    `deriv_code_verifier=${verifier}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`
  );

  return new Response(null, {
    status: 302,
    headers
  });
}
