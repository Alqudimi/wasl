import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import { RequestCard } from '../components/RequestCard';
import { StatCard } from '../components/StatCard';
import { EmptyState } from '../components/EmptyState';
import { MEDICAL_DISCLAIMER_AR } from '@wasl/shared';
import type { DonationRequest, PlatformStats } from '@wasl/shared';

/** الرئيسية: صورة المنصة في شاشة واحدة — إحصاءات ثم أحدث الطلبات الحرجة. */
export function Home(): JSX.Element {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [offline, setOffline] = useState(false);
  const todayIso = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    let active = true;
    async function load(): Promise<void> {
      try {
        const [statsData, requestsData] = await Promise.all([api.stats(), api.listRequests()]);
        if (!active) return;
        setStats(statsData);
        setRequests(requestsData.slice(0, 6));
        setOffline(false);
      } catch (error) {
        if (active && error instanceof ApiError && error.statusCode === 0) {
          setOffline(true);
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-gradient-to-l from-blood-950 via-blood-900 to-blood-800 p-8 text-white">
        <h1 className="text-3xl font-black leading-tight sm:text-4xl">فصيلتك تنقذ حياة اليوم</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-blood-100">
          وصل يربط المتبرعين التطوعيين بالحالات المحتاجة في مدن اليمن — طلبات موثقة تُراجع بشرًا قبل النشر،
          مطابقة فصائل دقيقة بمصفوفة ABO/Rh، وكل شيء يعمل حتى مع انقطاع الشبكة.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/requests" className="btn-primary bg-white text-blood-900 hover:bg-blood-100">
            تصفح الطلبات المفتوحة
          </Link>
          <Link to="/eligibility" className="btn-ghost border-blood-300 bg-transparent text-white hover:bg-blood-800">
            هل أستطيع التبرع؟
          </Link>
        </div>
        {offline ? (
          <p className="mt-4 rounded-lg bg-blood-800 px-3 py-2 text-sm text-blood-100">
            تعمل الآن دون اتصال — آخر بيانات محفوظة معروضة وتتحدث تلقائيًا عند عودة الشبكة.
          </p>
        ) : null}
      </section>

      {stats ? (
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="طلبات مفتوحة" value={stats.openRequests} hint="معتمدة وتنتظر متبرعين" />
          <StatCard label="حالات حرجة" value={stats.criticalOpen} hint="خلال 24 ساعة" />
          <StatCard label="وحدات مطلوبة" value={stats.unitsNeededTotal} hint={`${stats.unitsPledgedTotal} تغطيتها بالتعهد`} />
          <StatCard label="تعهدات المتبرعين" value={stats.pledgesCount} hint="شكرًا لكم" />
        </section>
      ) : null}

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-blood-950">أحدث الطلبات المعتمدة</h2>
          <Link to="/requests" className="text-sm font-semibold text-blood-700 underline">
            كل الطلبات
          </Link>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {requests.length > 0 ? (
            requests.map((request) => <RequestCard key={request.id} request={request} todayIso={todayIso} />)
          ) : (
            <div className="sm:col-span-2 lg:col-span-3">
              <EmptyState
                title="لا توجد طلبات معروضة حاليًا"
                hint="قد يكون الخادم في وضع التجربة الأول — جرّب لاحقًا أو أعلن حالة من صفحة «أعلن حالة»."
              />
            </div>
          )}
        </div>
      </section>

      <section className="card border-r-4 border-r-blood-600">
        <h3 className="font-bold text-blood-900">تنبيه طبي مهم</h3>
        <p className="mt-1 text-sm leading-relaxed text-blood-800">{MEDICAL_DISCLAIMER_AR}</p>
      </section>
    </div>
  );
}
