export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function authRequest(endpoint, data) {
  const response = await fetch(`${API_URL}/api/auth/${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || result.error?.message || "Authentication failed"
    );
  }

  return result;
}

export async function getAuthToken() {
  const response = await fetch(`${API_URL}/api/auth/token`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Unable to retrieve authentication token");
  }

  const result = await response.json();
  return result.token;
}
