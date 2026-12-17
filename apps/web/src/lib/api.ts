import type {
  DonationRequest,
  DonorMatch,
  City,
  CompatibilityResult,
  EligibilityResult,
  PlatformStats,
  EligibilityQuery,
} from '@wasl/shared';

/**
 * عميل الـ API — غلاف واحد فوق fetch مع رسائل عربية ودودة عند الفشل.
 * الواجهة تتعامل مع النقاط العامة فقط؛ الاستعلامات الصرفة (الأهلية) تعمل
 * محليًا بالمحرك المشترك عند غياب الشبكة.
 */

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code?: string,
    public readonly details?: unknown,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      headers: { 'Content-Type': 'application/json' },
      ...init,
    });
  } catch {
    throw new ApiError('تعذر الوصول للخادم — تحقق من الاتصال ثم أعد المحاولة', 0, 'NETWORK_ERROR');
  }

  const payload = (await response.json().catch(() => null)) as
    | (T & { message?: string; code?: string; details?: unknown })
    | null;

  if (!response.ok) {
    throw new ApiError(
      payload?.message ?? `فشل الطلب (رمز ${response.status})`,
      response.status,
      payload?.code,
      payload?.details,
    );
  }
  return payload as T;
}

export const api = {
  health: () => request<{ status: string }>('/health'),
  stats: () => request<PlatformStats>('/v1/stats'),
  cities: () => request<City[]>('/v1/cities'),
  listRequests: (filters: { cityId?: string; bloodType?: string; urgency?: string; includeFulfilled?: boolean } = {}) => {
    const params = new URLSearchParams();
    if (filters.cityId) params.set('cityId', filters.cityId);
    if (filters.bloodType) params.set('bloodType', filters.bloodType);
    if (filters.urgency) params.set('urgency', filters.urgency);
    if (filters.includeFulfilled) params.set('includeFulfilled', 'true');
    const query = params.toString();
    return request<DonationRequest[]>(`/v1/requests${query ? `?${query}` : ''}`);
  },
  getRequest: (id: string) => request<DonationRequest>(`/v1/requests/${id}`),
  submitRequest: (body: unknown) =>
    request<{ request: DonationRequest; reviewNote: string }>('/v1/requests', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  pledge: (id: string, body: unknown) =>
    request<{ request: DonationRequest }>(`/v1/requests/${id}/pledge`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  matches: (bloodType: string, cityId?: string) => {
    const params = new URLSearchParams({ bloodType });
    if (cityId) params.set('cityId', cityId);
    return request<DonorMatch[]>(`/v1/requests/matches?${params.toString()}`);
  },
  fullCompatibility: () => request<CompatibilityResult[]>('/v1/compatibility'),
  compatibilityOfType: (bloodType: string) =>
    request<CompatibilityResult>(`/v1/compatibility/type?bloodType=${encodeURIComponent(bloodType)}`),
  evaluateEligibility: (query: EligibilityQuery) =>
    request<EligibilityResult>('/v1/eligibility', { method: 'POST', body: JSON.stringify(query) }),
};
