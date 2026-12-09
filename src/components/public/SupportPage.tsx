import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { Copy, Check, Landmark, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { db } from '../../lib/firebase';
import { submitVisitorTransferClaim } from '../../lib/firestoreService';
import { useApp } from '../../contexts/AppContext';
import { pickLocalized } from '../../i18n/translations';
import type { BankAccount } from '../../types/domain';

export function SupportPage() {
  const { language, t } = useApp();
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  // Visitor transfer notice form
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('ETB');
  const [dateSent, setDateSent] = useState(() => new Date().toISOString().slice(0, 10));
  const [purpose, setPurpose] = useState("Qur'an Education Support");
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [donorNote, setDonorNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const q = query(
      collection(db, 'bankAccounts'),
      where('isActive', '==', true),
      where('isPublic', '==', true)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<BankAccount, 'id'>) }))
          .sort((a, b) => a.sortOrder - b.sortOrder);
        setAccounts(list);
      },
      (error) => {
        console.warn('bankAccounts snapshot notice:', error.message);
      }
    );
    return () => unsub();
  }, []);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2200);
    } catch {
      // Fallback
    }
  };

  const handleSubmitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!numeric || numeric <= 0 || !purpose.trim()) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      await submitVisitorTransferClaim({
        amount: numeric,
        currency,
        dateReceived: dateSent,
        purpose,
        paymentMethod,
        referenceNumber,
        donorNote,
      });
      setSubmitted(true);
      setAmount('');
      setReferenceNumber('');
      setDonorNote('');
    } catch {
      setSubmitError(t.common.errorOccurred);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-12">
      {/* Header Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#087A50]">
            {t.brandName}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#064E3B]">
            {t.support.title}
          </h1>
          <p className="text-base text-[#6B7C72] leading-relaxed">{t.support.subtitle}</p>
          <div className="bg-[#E9F7EF] border border-[#087A50]/20 rounded-xl p-5 space-y-1.5">
            <h2 className="font-semibold text-sm text-[#064E3B]">
              {t.support.instructionsTitle}
            </h2>
            <p className="text-sm text-[#172B24]/85 leading-relaxed">
              {t.support.instructionsBody}
            </p>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl overflow-hidden border border-[#E5EDE8] bg-[#E9F7EF] aspect-[4/3] flex items-center justify-center">
            {!imgFailed ? (
              <img
                src="/src/assets/images/support_geometric_art_1796496728830.jpg"
                alt={t.support.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <Landmark className="w-12 h-12 text-[#087A50]" />
            )}
          </div>
        </div>
      </div>

      {/* Published Bank Accounts */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#064E3B]">
          {t.support.bankAccountsTitle}
        </h2>

        {accounts.length === 0 ? (
          <div className="bg-[#F8FBF9] border border-[#E5EDE8] rounded-xl p-8 text-center text-sm text-[#6B7C72]">
            {t.support.noAccounts}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {accounts.map((acc) => {
              const purposeText = pickLocalized(
                language,
                acc.purposeAm,
                acc.purposeEn,
                acc.purposeAr
              );
              const isCopied = copiedId === acc.id;
              return (
                <div
                  key={acc.id}
                  className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#6B7C72]">{t.support.bankName}</p>
                      <h3 className="font-display font-bold text-lg text-[#064E3B]">
                        {acc.bankName}
                      </h3>
                    </div>
                    <span className="text-xs font-mono-num font-semibold px-2.5 py-1 rounded-md bg-[#E9F7EF] text-[#064E3B]">
                      {acc.currency}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="block text-xs text-[#6B7C72]">
                        {t.support.accountHolder}
                      </span>
                      <span className="font-medium text-[#172B24]">{acc.accountHolder}</span>
                    </div>
                    {acc.branchInfo && (
                      <div>
                        <span className="block text-xs text-[#6B7C72]">{t.support.branch}</span>
                        <span className="font-medium text-[#172B24]">{acc.branchInfo}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#F8FBF9] border border-[#E5EDE8] flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[11px] text-[#6B7C72]">
                        {t.support.accountNumber}
                      </span>
                      <span className="font-mono-num font-bold text-base text-[#064E3B] select-all">
                        {acc.accountNumber}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopy(acc.id, acc.accountNumber)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#087A50] text-white text-xs font-semibold hover:bg-[#075B42] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>{t.support.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{t.support.copyAccount}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {purposeText && (
                    <p className="text-xs text-[#6B7C72]">
                      <strong className="text-[#172B24]">{t.support.purpose}:</strong>{' '}
                      {purposeText}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Optional Transfer Notice Form (Strictly reported_by_visitor until Admin verification) */}
      <div className="bg-[#F8FBF9] border border-[#E5EDE8] rounded-xl p-6 sm:p-8 max-w-3xl">
        <h2 className="font-display font-bold text-xl text-[#064E3B] mb-2">
          {t.support.reportTitle}
        </h2>
        <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-white border border-[#E5EDE8] mb-6 text-xs text-[#6B7C72]">
          <ShieldAlert className="w-4 h-4 text-[#C6A45C] shrink-0 mt-0.5" />
          <p>{t.support.reportNote}</p>
        </div>

        {submitted && (
          <div className="mb-5 p-4 rounded-lg bg-[#E9F7EF] border border-[#087A50]/25 text-sm text-[#064E3B] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#087A50] shrink-0" />
            <span>{t.support.reportSuccess}</span>
          </div>
        )}

        {submitError && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {submitError}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmitClaim(e)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#172B24] mb-1">
              {t.support.amount} *
            </label>
            <input
              type="number"
              min="1"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5EDE8] bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172B24] mb-1">
              {t.support.currency} *
            </label>
            <input
              type="text"
              required
              maxLength={12}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5EDE8] bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172B24] mb-1">
              {t.support.dateSent} *
            </label>
            <input
              type="date"
              required
              value={dateSent}
              onChange={(e) => setDateSent(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5EDE8] bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172B24] mb-1">
              {t.support.paymentMethod} *
            </label>
            <input
              type="text"
              required
              maxLength={60}
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5EDE8] bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172B24] mb-1">
              {t.support.purpose} *
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5EDE8] bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172B24] mb-1">
              {t.support.referenceNumber}
            </label>
            <input
              type="text"
              maxLength={100}
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5EDE8] bg-white text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#172B24] mb-1">
              {t.support.donorNote}
            </label>
            <input
              type="text"
              maxLength={180}
              value={donorNote}
              onChange={(e) => setDonorNote(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5EDE8] bg-white text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 cursor-pointer"
            >
              {submitting ? t.common.loading : t.support.submitReport}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
