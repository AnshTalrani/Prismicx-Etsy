/**
 * Etsy Seller Platform — Frontend Service
 * 
 * Interacts with the NestJS backend for Etsy-specific domains:
 * Orders, Listings, Reviews, Inventory, and Marketing.
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface PaginatedResult<T> {
    data: T[];
    total: number;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options?.headers,
        },
    });

    if (!res.ok) {
        throw new Error(`Etsy API error: ${res.status} ${res.statusText}`);
    }

    return res.json();
}

// ── Generic Factory ───────────────────────────────────────────────────────────

function createModuleService<T>(modulePath: string) {
    return {
        findAll: (params?: { search?: string; status?: string; page?: number; limit?: number }) => {
            const query = new URLSearchParams();
            if (params?.search) query.set('search', params.search);
            if (params?.status) query.set('status', params.status);
            if (params?.page) query.set('page', String(params.page));
            if (params?.limit) query.set('limit', String(params.limit));
            const qs = query.toString();
            return request<PaginatedResult<T>>(`/etsy/${modulePath}${qs ? `?${qs}` : ''}`);
        },
        findOne: (id: string) => request<T>(`/etsy/${modulePath}/${id}`),
        create: (data: Partial<T>) => request<T>(`/etsy/${modulePath}`, {
            method: 'POST',
            body: JSON.stringify(data),
        }),
        update: (id: string, data: Partial<T>) => request<T>(`/etsy/${modulePath}/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data),
        }),
        delete: (id: string) => request<boolean>(`/etsy/${modulePath}/${id}`, { method: 'DELETE' }),
        getStats: () => request<any>(`/etsy/${modulePath}/stats`),
    };
}

// ── Exported Services ──────────────────────────────────────────────────────────

export const etsyOrdersService = createModuleService<any>('orders');
export const etsyListingsService = createModuleService<any>('listings');
export const etsyReviewsService = createModuleService<any>('reviews');
export const etsyInventoryService = createModuleService<any>('inventory');
export const etsyMarketingService = createModuleService<any>('marketing');

/** Unified helper for DashboardModule dynamic fetching */
export const getEtsyService = (key: string) => {
    switch (key) {
        case 'orders': return etsyOrdersService;
        case 'listings': return etsyListingsService;
        case 'reviews': return etsyReviewsService;
        case 'inventory': return etsyInventoryService;
        case 'marketing': return etsyMarketingService;
        default: return null;
    }
};
