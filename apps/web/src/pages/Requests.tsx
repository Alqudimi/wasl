import { useEffect, useState } from 'react';
import { api, ApiError } from '../lib/api';
import { RequestCard } from '../components/RequestCard';
import { EmptyState } from '../components/EmptyState';
import { BLOOD_TYPES, YEMENI_CITIES, URGENCY_META } from '@wasl/shared';
import type { DonationRequest } from '@wasl/shared';

/** صفحة الطلبات: فلترة بالمدينة والفصيلة والاستعجال مع ذاكرة محلية عند الانقطاع. */
export function Requests(): JSX.Element {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [cityId, setCityId] = useState('');
  const [bloodType, setBloodType] = useState('');
  const [urgency, setUrgency] = useState('');
  const [error, setError] = useState<string | null>(null);
  const todayIso = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    let active = true;
    async function load(): Promise<void> {
      try {
        const data = await api.listRequests({ cityId, bloodType, urgency });
        if (!active) return;
        setRequests(data);
        setError(null);
      } catch (caught) {
        if (active && caught instanceof ApiError) {
          setError(caught.statusCode === 0 ? 'لا اتصال بالخادم — عرض آخر نسخة محفوظة إن وجدت' : caught.message);
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [cityId, bloodType, urgency]);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-black text-blood-950">طلبات التبرع المفتوحة</h1>

      <div className="card grid gap-3 sm:grid-cols-3">
        <div>
          <label className="field-label" htmlFor="filter-city">المدينة</label>
          <select id="filter-city" className="input-field" value={cityId} onChange={(e) => setCityId(e.target.value)}>
            <option value="">كل المدن</option>
            {YEMENI_CITIES.map((city) => (
              <option key={city.id} value={city.id}>{city.nameAr}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="filter-type">الفصيلة المطلوبة</label>
          <select id="filter-type" className="input-field" value={bloodType} onChange={(e) => setBloodType(e.target.value)}>
            <option value="">كل الفصائل</option>
            {BLOOD_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="filter-urgency">الاستعجال</label>
          <select id="filter-urgency" className="input-field" value={urgency} onChange={(e) => setUrgency(e.target.value)}>
            <option value="">كل المستويات</option>
            {Object.entries(URGENCY_META).map(([key, meta]) => (
              <option key={key} value={key}>{meta.labelAr}</option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <p className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">{error}</p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {requests.length > 0 ? (
          requests.map((request) => <RequestCard key={request.id} request={request} todayIso={todayIso} />)
        ) : (
          <div className="sm:col-span-2 lg:col-span-3">
            <EmptyState
              title="لا طلبات مطابقة للفلاتر"
              hint="جرّب توسيع الفلاتر أو أعد المحاولة لاحقًا — الطلبات الجديدة تظهر بعد اعتماد المراجع مباشرة."
            />
          </div>
        )}
      </div>
    </div>
  );
}
