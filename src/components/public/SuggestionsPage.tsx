import { useState } from 'react';
import { MessageSquarePlus, Lock, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { submitPublicSuggestion } from '../../lib/firestoreService';
import type { SuggestionCategory } from '../../types/domain';

export function SuggestionsPage() {
  const { t } = useApp();
  const [senderName, setSenderName] = useState('');
  const [senderContact, setSenderContact] = useState('');
  const [category, setCategory] = useState<SuggestionCategory>('education');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 3 || submitting) return;
    setSubmitting(true);
    setError('');
    setSuccess(false);

    try {
      const checkRes = await fetch('/api/suggestions/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          website: honeypot,
          messageLength: message.trim().length,
        }),
      });
      const checkData = (await checkRes.json()) as { allowed?: boolean; reason?: string };
      if (!checkRes.ok || !checkData.allowed) {
        setError(checkData.reason || t.common.errorOccurred);
        setSubmitting(false);
        return;
      }

      await submitPublicSuggestion({
        senderName,
        senderContact,
        category,
        message,
      });

      setSuccess(true);
      setSenderName('');
      setSenderContact('');
      setMessage('');
    } catch {
      setError(t.common.errorOccurred);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-8">
      <div className="space-y-3">
        <div className="w-11 h-11 rounded-xl bg-[#E9F7EF] text-[#087A50] flex items-center justify-center">
          <MessageSquarePlus className="w-5 h-5" />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#064E3B]">
          {t.suggestions.title}
        </h1>
        <p className="text-base text-[#6B7C72] leading-relaxed">{t.suggestions.subtitle}</p>
      </div>

      <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-2 text-xs text-[#6B7C72] bg-[#F8FBF9] border border-[#E5EDE8] rounded-lg px-3.5 py-2.5">
          <Lock className="w-4 h-4 text-[#087A50] shrink-0" />
          <span>{t.suggestions.privacyNote}</span>
        </div>

        {success && (
          <div className="p-4 rounded-lg bg-[#E9F7EF] border border-[#087A50]/25 text-sm text-[#064E3B] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#087A50] shrink-0" />
            <span>{t.suggestions.successMsg}</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {/* Anti-spam honeypot hidden from humans */}
          <div className="hidden" aria-hidden="true">
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#172B24] mb-1">
                {t.suggestions.nameLabel}
              </label>
              <input
                type="text"
                maxLength={100}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5EDE8] bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172B24] mb-1">
                {t.suggestions.contactLabel}
              </label>
              <input
                type="text"
                maxLength={140}
                value={senderContact}
                onChange={(e) => setSenderContact(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5EDE8] bg-white text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B24] mb-1">
              {t.suggestions.categoryLabel}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as SuggestionCategory)}
              className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5EDE8] bg-white text-sm"
            >
              <option value="education">{t.suggestions.categories.education}</option>
              <option value="activities">{t.suggestions.categories.activities}</option>
              <option value="website">{t.suggestions.categories.website}</option>
              <option value="community">{t.suggestions.categories.community}</option>
              <option value="other">{t.suggestions.categories.other}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B24] mb-1">
              {t.suggestions.messageLabel} *
            </label>
            <textarea
              required
              minLength={3}
              maxLength={1900}
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 rounded-lg border border-[#E5EDE8] bg-white text-sm leading-relaxed"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || message.trim().length < 3}
            className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 cursor-pointer"
          >
            {submitting ? t.common.loading : t.suggestions.submitBtn}
          </button>
        </form>
      </div>
    </div>
  );
}
