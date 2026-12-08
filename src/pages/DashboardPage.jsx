import React, { useEffect, useState } from 'react';
import {
  Home,
  Zap,
  Droplets,
  CheckCircle2,
  Clock,
  LogOut,
  MapPin,
  Phone,
  ArrowLeft,
  Receipt,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatINR, formatMonthYear, formatNumber, formatDate } from '../utils/formatters';

export default function DashboardPage() {
  const { logout } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [allBills, setAllBills] = useState([]);
  const [selectedBill, setSelectedBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([apiRequest('/api/customer/dashboard'), apiRequest('/api/customer/bills')])
      .then(([dashRes, billsRes]) => {
        if (!active) return;
        setDashboard(dashRes);
        setAllBills(billsRes.bills || []);
        setSelectedBill(dashRes.currentBill || null);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load your rent details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 text-lg font-medium">
        Aapka kiraya load ho raha hai...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
        <div className="bg-white rounded-2xl border border-red-200 p-6 max-w-md w-full text-center space-y-4">
          <p className="text-red-700 font-semibold">{error}</p>
          <button
            type="button"
            onClick={logout}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-semibold"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  const tenant = dashboard?.tenant;
  const currentBill = dashboard?.currentBill;
  const activeBill = selectedBill || currentBill;
  const isViewingOlderBill =
    activeBill && currentBill && activeBill._id !== currentBill._id;

  const isPaid = activeBill?.paymentStatus === 'paid';
  const previousBills = allBills.filter((b) => !currentBill || b._id !== currentBill._id);

  return (
    <div className="min-h-screen bg-slate-100 pb-12">
      {/* Simple Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Home className="w-5 h-5" />
            </div>
            <div>
              <div className="text-base font-extrabold text-slate-900">
                Namaste, {tenant?.tenantName}
              </div>
              <div className="text-xs text-slate-500">
                {tenant?.propertyNumber} • {tenant?.tenantCode}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-6 space-y-6">
        {isViewingOlderBill && (
          <button
            type="button"
            onClick={() => setSelectedBill(currentBill)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 font-semibold text-sm shadow-sm hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Latest Month Bill Par Wapas Jayein</span>
          </button>
        )}

        {!activeBill ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-sm space-y-2">
            <Receipt className="w-12 h-12 text-slate-400 mx-auto" />
            <h2 className="text-xl font-bold text-slate-900">Abhi Koi Bill Generate Nahi Hua Hai</h2>
            <p className="text-slate-600">
              Jab aapka landlord naya bill banayega, tab aapko yahan poora hisab dikhega.
            </p>
          </div>
        ) : (
          <>
            {/* HERO CARD: Total Payable Amount + Payment Status */}
            <section
              className={`rounded-3xl p-6 sm:p-8 border-2 shadow-sm text-center ${
                isPaid
                  ? 'bg-emerald-50 border-emerald-400'
                  : 'bg-orange-50 border-orange-400'
              }`}
            >
              <p className="text-lg sm:text-xl font-bold text-slate-800">
                Aapka {formatMonthYear(activeBill.billingMonth, activeBill.billingYear)} Ka Kul
                Kiraya
              </p>

              <div className="text-5xl sm:text-6xl font-black text-slate-900 my-4 tracking-tight">
                {formatINR(activeBill.totalAmount)}
              </div>

              <div className="flex flex-col items-center gap-2">
                <span
                  className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-base sm:text-lg font-extrabold ${
                    isPaid ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
                  }`}
                >
                  {isPaid ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                  <span>Payment Status: {isPaid ? 'PAID (Jama Ho Gaya)' : 'UNPAID (Baaki Hai)'}</span>
                </span>

                {isPaid && (
                  <p className="text-sm font-semibold text-emerald-800 mt-1">
                    Jama Tarikh: {formatDate(activeBill.paymentDate)} ({activeBill.paymentMethod})
                  </p>
                )}
              </div>
            </section>

            {/* SIMPLE BREAKDOWN TABLE */}
            <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Kiraye Ka Poora Hisab (Bill Breakdown)
                </h2>
              </div>

              <table className="w-full text-base sm:text-lg">
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-6 py-4 text-slate-700 font-medium flex items-center gap-2.5">
                      <Home className="w-5 h-5 text-slate-500 shrink-0" />
                      <span>House Rent (Makan Ka Kiraya)</span>
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-slate-900">
                      {formatINR(activeBill.fixedRent)}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-slate-700 font-medium flex items-center gap-2.5">
                      <Zap className="w-5 h-5 text-amber-500 shrink-0" />
                      <span>Electricity Bill (Bijli Ka Bill)</span>
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-slate-900">
                      {formatINR(activeBill.electricityCharges)}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-slate-700 font-medium flex items-center gap-2.5">
                      <Droplets className="w-5 h-5 text-blue-500 shrink-0" />
                      <span>Water Bill (Paani Ka Bill)</span>
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-slate-900">
                      {formatINR(activeBill.waterCharges)}
                    </td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="px-6 py-4 font-extrabold text-slate-900 text-lg sm:text-xl">
                      Total (Kul Rakam)
                    </td>
                    <td className="px-6 py-4 text-right font-black text-slate-900 text-xl sm:text-2xl">
                      {formatINR(activeBill.totalAmount)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </section>

            {/* ELECTRICITY CONSUMPTION DETAILS */}
            <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" />
                <span>Bijli Meter Ki Jankari (Electricity Details)</span>
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <div className="text-xs font-semibold text-slate-500">
                    Pichhli Reading (Previous)
                  </div>
                  <div className="text-xl font-extrabold text-slate-900 mt-1">
                    {formatNumber(activeBill.previousMeterReading)}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <div className="text-xs font-semibold text-slate-500">
                    Is Mahine Reading (Current)
                  </div>
                  <div className="text-xl font-extrabold text-slate-900 mt-1">
                    {formatNumber(activeBill.currentMeterReading)}
                  </div>
                </div>

                <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200">
                  <div className="text-xs font-semibold text-amber-800">
                    Total Units Consumed
                  </div>
                  <div className="text-xl font-extrabold text-amber-900 mt-1">
                    {formatNumber(activeBill.unitsConsumed)} Units
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <div className="text-xs font-semibold text-slate-500">
                    Price Per Unit (Rate)
                  </div>
                  <div className="text-xl font-extrabold text-slate-900 mt-1">
                    {formatINR(activeBill.electricityRate)} / unit
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* PREVIOUS BILLS SECTION */}
        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-lg font-extrabold text-slate-900">
              Previous Bills (Purane Mahino Ke Bills)
            </h2>
          </div>

          {previousBills.length === 0 ? (
            <div className="p-6 text-center text-slate-500 text-sm">
              Abhi koi purana bill nahi hai.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {previousBills.map((bill) => {
                const paid = bill.paymentStatus === 'paid';
                const isSelected = activeBill?._id === bill._id;
                return (
                  <button
                    key={bill._id}
                    type="button"
                    onClick={() => {
                      setSelectedBill(bill);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-full px-6 py-4 flex items-center justify-between text-left transition-colors hover:bg-slate-50 ${
                      isSelected ? 'bg-emerald-50/70' : ''
                    }`}
                  >
                    <div>
                      <div className="text-base sm:text-lg font-bold text-slate-900">
                        {formatMonthYear(bill.billingMonth, bill.billingYear)}
                      </div>
                      <div className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        {formatNumber(bill.unitsConsumed)} bijli units • Rent{' '}
                        {formatINR(bill.fixedRent)}
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-3">
                      <div>
                        <div className="text-lg font-extrabold text-slate-900">
                          {formatINR(bill.totalAmount)}
                        </div>
                        <span
                          className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            paid
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {paid ? 'PAID' : 'UNPAID'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* PROPERTY / ROOM DETAILS */}
        {tenant && (
          <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900">
              Aapke Makan / Kamre Ki Jankari (Property Details)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
              <div className="flex items-center gap-2">
                <Home className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  <strong>Room / Property:</strong> {tenant.propertyNumber}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  <strong>Mobile:</strong> {tenant.mobileNumber}
                </span>
              </div>
              <div className="sm:col-span-2 flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Address:</strong> {tenant.address}
                </span>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
