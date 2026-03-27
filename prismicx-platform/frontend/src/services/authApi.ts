import { auth } from "@/lib/firebase";
import { getIdToken } from "firebase/auth";

export async function getFirebaseIdToken(): Promise<string> {
  const user = auth?.currentUser;
  if (!user) throw new Error("Not authenticated");
  return getIdToken(user, true);
}

export async function authedFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const token = await getFirebaseIdToken();
  const headers: HeadersInit = {
    ...(init?.headers || {}),
    Authorization: `Bearer ${token}`,
  };

  return fetch(input, {
    ...init,
    headers,
  });
}
