// Lightweight per-user notifications store backed by localStorage.
// Designed for the bell drawer in DashboardLayout.

export type NotifType =
  | "alert"
  | "health"
  | "environment"
  | "city"
  | "system"
  | "success";

export interface Notification {
  id: string;
  type: NotifType;
  title: string;
  message: string;
  createdAt: number; // epoch ms
  read: boolean;
}

const KEY_PREFIX = "smartlife_notifications_v2:";
const MAX_ITEMS = 50;
const EVENT = "smartlife:notifications";

function keyFor(userId: string | null | undefined) {
  return `${KEY_PREFIX}${userId || "guest"}`;
}

function read(userId: string | null | undefined): Notification[] {
  try {
    const raw = localStorage.getItem(keyFor(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write(userId: string | null | undefined, items: Notification[]) {
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify(items.slice(0, MAX_ITEMS)));
    window.dispatchEvent(new CustomEvent(EVENT, { detail: { userId } }));
  } catch {
    /* ignore quota errors */
  }
}

export const notificationsStore = {
  EVENT,
  list(userId: string | null | undefined): Notification[] {
    return read(userId).sort((a, b) => b.createdAt - a.createdAt);
  },
  add(
    userId: string | null | undefined,
    n: Omit<Notification, "id" | "createdAt" | "read"> & { read?: boolean },
  ): Notification {
    const item: Notification = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      read: n.read ?? false,
      type: n.type,
      title: n.title,
      message: n.message,
    };
    const items = [item, ...read(userId)];
    write(userId, items);
    return item;
  },
  markAllRead(userId: string | null | undefined) {
    write(
      userId,
      read(userId).map((n) => ({ ...n, read: true })),
    );
  },
  toggleRead(userId: string | null | undefined, id: string) {
    write(
      userId,
      read(userId).map((n) => (n.id === id ? { ...n, read: !n.read } : n)),
    );
  },
  remove(userId: string | null | undefined, id: string) {
    write(
      userId,
      read(userId).filter((n) => n.id !== id),
    );
  },
  clear(userId: string | null | undefined) {
    write(userId, []);
  },
};

export function formatRelativeTime(ts: number): string {
  const diff = (Date.now() - ts) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 7 * 86400) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(ts).toLocaleDateString();
}
