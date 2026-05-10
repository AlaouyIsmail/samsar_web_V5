import AsyncStorage from "@react-native-async-storage/async-storage";

// NOTE: `localhost` ne marche pas sur mobile (Expo Go). Utilisez l’IP de votre backend sur le réseau local.
// Exemple: http://192.168.1.10:3000/api
const BASE = "http://192.168.8.20:3000/api";

const TOKEN_KEY = "samsar_token";

// Fallback en mémoire si AsyncStorage Expo Go est cassé
function getMemoryToken(): string | null {
  return (globalThis as any).__samsar_token ?? null;
}
function setMemoryToken(token: string | null) {
  if (!token) return;
  (globalThis as any).__samsar_token = token;
}
async function safeAsyncGetItem(key: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}
async function safeAsyncSetItem(key: string, value: string): Promise<void> {
  try {
    await AsyncStorage.setItem(key, value);
  } catch {
    // ignore (fallback mémoire)
  }
}

async function getToken(): Promise<string | null> {
  const mem = getMemoryToken();
  if (mem) return mem;

  const token = await safeAsyncGetItem(TOKEN_KEY);
  if (token) setMemoryToken(token);
  return token;
}

export async function setToken(token: string) {
  setMemoryToken(token);
  await safeAsyncSetItem(TOKEN_KEY, token);
}

async function req(path: string, opts: RequestInit = {}) {
  const token = await getToken();
  const isFormData = opts.body instanceof FormData;

  const res = await fetch(BASE + path, {
    ...opts,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers || {}),
    },
  });

  if (!res.ok) {
    let msg = res.statusText;
    try {
      const e = await res.json();
      msg = Array.isArray((e as any).message)
        ? (e as any).message[0]
        : ((e as any).message || msg);
    } catch {}
    throw new Error(msg);
  }

  return res.json();
}

export const api = {
  register: (d: any) =>
    req("/auth/register", { method: "POST", body: JSON.stringify(d) }),
  login: (d: any) => req("/auth/login", { method: "POST", body: JSON.stringify(d) }),
  me: () => req("/auth/me"),
  getProperties: (params = "") => req(`/properties?${params}`),
  getProperty: (id: any) => req(`/properties/${id}`),
};

export const formatPrice = (p: number) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD', maximumFractionDigits: 0 }).format(p);
export const formatDate = (d: any) => new Intl.DateTimeFormat('fr-MA', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(d));
