import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Mail, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import modelsCatalog from '../data/models.json';
import {
  CATEGORIES,
  type CategoryId,
  type VendorModels,
} from '../types';
import { openDialog } from '../dialog';
import { CategoryIcon } from './CategoryIcon';

const VENDORS = modelsCatalog as VendorModels[];
const CONTACT_EMAIL = 'zrannnnnl@gmail.com';
const CUSTOM_OPTION = '__custom__';

interface SubmitModalProps {
  open: boolean;
  onClose: () => void;
}

export function SubmitModal({ open, onClose }: SubmitModalProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [category, setCategory] = useState<CategoryId | ''>('');
  const [vendor, setVendor] = useState<string>('');
  const [model, setModel] = useState<string>('');
  const [customModel, setCustomModel] = useState<string>('');
  const [workTitle, setWorkTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [sourceLink, setSourceLink] = useState('');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let cleanup: (() => void) | undefined;

    if (open) {
      setCopyState('idle');
      cleanup = openDialog(dialog, onClose);
      document.body.style.overflow = 'hidden';
    } else {
      if (dialog.open) {
        dialog.close();
      }
      document.body.style.overflow = '';
    }

    return () => {
      cleanup?.();
      document.body.style.overflow = '';
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [open]);

  const activeVendorModels = useMemo(() => {
    if (!vendor) return [];
    return VENDORS.find((v) => v.vendor === vendor)?.models ?? [];
  }, [vendor]);

  // Do NOT silently pre-select the first model when switching vendors — let the user pick explicitly
  const handleSelectVendor = (nextVendor: string) => {
    setVendor(nextVendor);
    setModel('');
    setCustomModel('');
  };

  const resolvedVendor = vendor === CUSTOM_OPTION ? '' : vendor;
  const resolvedModel =
    vendor === CUSTOM_OPTION || model === CUSTOM_OPTION
      ? customModel.trim()
      : model;

  const submissionSummary = useMemo(() => {
    const lines = [
      `[PlayBench Submission]`,
      `Category: ${category || 'Unspecified (to be categorized)'}`,
      ...(resolvedVendor ? [`Vendor: ${resolvedVendor}`] : []),
      ...(resolvedModel ? [`Model: ${resolvedModel}`] : []),
      ...(workTitle.trim() ? [`Title: ${workTitle.trim()}`] : []),
      ...(author.trim() ? [`Author: ${author.trim()}`] : []),
      ...(sourceLink.trim() ? [`Source/Notes: ${sourceLink.trim()}`] : []),
    ];
    return lines.join('\n');
  }, [category, resolvedVendor, resolvedModel, workTitle, author, sourceLink]);

  const subject = `[PlayBench] ${workTitle.trim() || category || 'New Exhibit'}${resolvedModel ? ` (${resolvedModel})` : ''}`;
  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(submissionSummary + '\n\n(Attach .html or .zip here)')}`;

  const handleCopy = async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(submissionSummary);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      const textarea = document.createElement('textarea');
      textarea.value = submissionSummary;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      const host = dialogRef.current ?? document.body;
      host.appendChild(textarea);
      try {
        textarea.select();
        ok = Boolean(document.execCommand?.('copy'));
      } catch {
        ok = false;
      } finally {
        host.removeChild(textarea);
      }
    }

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }

    if (ok) {
      setCopyState('copied');
      copyTimerRef.current = window.setTimeout(() => setCopyState('idle'), 1800);
    } else {
      setCopyState('failed');
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="submit-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="playbench-dialog m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-0 text-[var(--ink)] shadow-2xl"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="submit-modal-title"
              className="text-base font-semibold tracking-tight text-[var(--ink)]"
            >
              {t('submit.title')}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
              {t('submit.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('submit.close')}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {/* Category pills (optional; can leave unspecified for curator to categorize) */}
          <div>
            <p className="mb-2 text-xs font-medium text-[var(--ink)]">
              {t('submit.categoryLabel')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCategory('')}
                aria-pressed={category === ''}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  category === ''
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                }`}
              >
                {t('submit.categoryUnspecified')}
              </button>
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--ink)] text-[var(--bg)]'
                        : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <CategoryIcon category={cat} active={active} className="h-3.5 w-3.5 shrink-0" />
                    <span>{t(`categories.${cat}`)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vendor -> Model cascading selector (zero manual typing, explicit model pick) */}
          <div>
            <p className="mb-2 text-xs font-medium text-[var(--ink)]">
              {t('submit.vendorLabel')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectVendor('')}
                aria-pressed={vendor === ''}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  vendor === ''
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                }`}
              >
                {t('submit.unspecified')}
              </button>
              {VENDORS.map((item) => {
                const active = vendor === item.vendor;
                return (
                  <button
                    key={item.vendor}
                    type="button"
                    onClick={() => handleSelectVendor(item.vendor)}
                    aria-pressed={active}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--ink)] text-[var(--bg)]'
                        : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {item.vendor}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleSelectVendor(CUSTOM_OPTION)}
                aria-pressed={vendor === CUSTOM_OPTION}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  vendor === CUSTOM_OPTION
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                }`}
              >
                {t('submit.customVendor')}
              </button>
            </div>

            {vendor === CUSTOM_OPTION && (
              <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <input
                  type="text"
                  value={customModel}
                  onChange={(e) => setCustomModel(e.target.value)}
                  placeholder={t('submit.customOtherPlaceholder')}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:border-[var(--ink)] focus:outline-none"
                />
              </div>
            )}

            {activeVendorModels.length > 0 && (
              <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <p className="mb-2 text-xs font-medium text-[var(--ink-muted)]">
                  {t('submit.modelLabel')} · {vendor}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeVendorModels.map((m) => {
                    const active = model === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setModel(active ? '' : m);
                          if (!active) setCustomModel('');
                        }}
                        aria-pressed={active}
                        className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--ink)] text-[var(--bg)]'
                            : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {m}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      const next = model === CUSTOM_OPTION ? '' : CUSTOM_OPTION;
                      setModel(next);
                      if (!next) setCustomModel('');
                    }}
                    aria-pressed={model === CUSTOM_OPTION}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      model === CUSTOM_OPTION
                        ? 'bg-[var(--ink)] text-[var(--bg)]'
                        : 'border border-dashed border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                    }`}
                  >
                    + {t('submit.customModel')}
                  </button>
                </div>

                {model === CUSTOM_OPTION && (
                  <input
                    type="text"
                    value={customModel}
                    onChange={(e) => setCustomModel(e.target.value)}
                    placeholder={t('submit.customModelPlaceholder')}
                    className="mt-2.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:border-[var(--ink)] focus:outline-none"
                  />
                )}
              </div>
            )}
          </div>

          {/* Optional title, author & source link */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[var(--ink)]">
                {t('submit.workTitleLabel')}
              </span>
              <input
                type="text"
                value={workTitle}
                onChange={(e) => setWorkTitle(e.target.value)}
                placeholder={t('submit.workTitlePlaceholder')}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:border-[var(--ink)] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[var(--ink)]">
                {t('submit.authorLabel')}
              </span>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder={t('submit.authorPlaceholder')}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:border-[var(--ink)] focus:outline-none"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-medium text-[var(--ink)]">
                {t('submit.linkLabel')}
              </span>
              <input
                type="text"
                value={sourceLink}
                onChange={(e) => setSourceLink(e.target.value)}
                placeholder={t('submit.linkPlaceholder')}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:border-[var(--ink)] focus:outline-none"
              />
            </label>
          </div>

          {/* Manual copy fallback when browser denies clipboard */}
          {copyState === 'failed' && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
              <p className="mb-1.5 text-xs font-medium text-[var(--ink-muted)]">
                {t('submit.copyFailed')}
              </p>
              <pre className="select-all overflow-x-auto whitespace-pre-wrap font-mono text-xs text-[var(--ink)]">
                {submissionSummary}
              </pre>
            </div>
          )}
        </div>

        {/* Action buttons: Copy + Email (GitHub button omitted until public repo exists) */}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] pt-4">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          >
            {copyState === 'copied' ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copyState === 'copied' ? t('submit.copied') : t('submit.copy')}
          </button>

          <a
            href={mailtoHref}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 text-xs font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
          >
            <Mail className="h-3.5 w-3.5" />
            {t('submit.viaEmail')}
          </a>
        </div>
      </div>
    </dialog>
  );
}
