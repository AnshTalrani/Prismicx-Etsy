/**
 * Events Module — Frontend Service
 * Events are stored in the church module's events collection on the backend.
 * GET  /api/church/events       — list events
 * POST /api/church/events       — create event
 * DELETE /api/church/events/:id — delete event
 */

const envBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
const BASE = `${envBaseUrl?.trim() ? envBaseUrl.trim().replace(/\/$/, '') : 'https://pjpmzvu7wn.us-east-1.awsapprunner.com/api'}/church`;

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Event {
  id?: string;
  _id?: string;
  name?: string;
  title?: string;
  dateTime?: string;
  date?: string;
  time?: string;
  location?: string;
  capacityStatus?: string;
  visibility?: string;
  eventType?: string;
  description?: string;
  status?: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const mapEvent = (r: any): Event => ({
  id: String(r.id ?? r._id ?? ''),
  _id: String(r._id ?? r.id ?? ''),
  name: r.title ?? r.name ?? 'Untitled Event',
  title: r.title ?? r.name ?? 'Untitled Event',
  dateTime: r.dateTime ?? (r.date ? `${r.date}${r.time ? ' ' + r.time : ''}` : '—'),
  date: r.date ?? '',
  time: r.time ?? '',
  location: r.location ?? '',
  capacityStatus: r.capacityStatus ?? 'Open',
  visibility: r.visibility ?? r.eventType ?? 'Public',
  eventType: r.eventType ?? 'service',
  description: r.description ?? '',
  status: r.status ?? 'active',
});

// ── API calls ─────────────────────────────────────────────────────────────────

export const eventsService = {
  getEvents: async (params?: { eventType?: string; limit?: number }): Promise<Event[]> => {
    const query = new URLSearchParams();
    if (params?.eventType) query.set('eventType', params.eventType);
    if (params?.limit) query.set('limit', String(params.limit));
    try {
      const res = await fetch(`${BASE}/events?${query.toString()}`);
      if (!res.ok) return [];
      const json = await res.json();
      const raw: any[] = Array.isArray(json) ? json : (json.data ?? []);
      return raw.map(mapEvent);
    } catch {
      return [];
    }
  },

  createEvent: async (data: Partial<Event>): Promise<Event> => {
    const res = await fetch(`${BASE}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: data.name ?? data.title ?? 'New Event',
        date: data.date ?? '',
        time: data.time ?? '',
        location: data.location ?? '',
        eventType: data.eventType ?? data.visibility ?? 'service',
        visibility: data.visibility ?? 'Public',
        description: data.description ?? '',
      }),
    });
    const json = await res.json();
    return mapEvent(json);
  },

  deleteEvent: async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`${BASE}/events/${id}`, { method: 'DELETE' });
      if (!res.ok) return false;
      const json = await res.json();
      return json.success !== false;
    } catch {
      return false;
    }
  },
};
