import { useLayoutEffect, useRef, useState } from 'react';
import { Check, Copy, Share2, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import type { Locale, WorkItem } from '../types';
import { labelFor, topicName, trackName } from '../topics';
import { shareUrl } from '../utils';
import { openDialog } from '../dialog';
import { Cover } from './Cover';

type Props = { work: WorkItem; second?: WorkItem; compact?: boolean };

export function ShareButton({ work, second, compact }: Props) {
  const locale: Locale = useTranslation().i18n.language.startsWith('zh') ? 'zh' : 'en';
  const [open, setOpen] = useState(false);
  const zh = locale === 'zh';
  const action = zh ? (second ? '分享对比' : '分享作品') : second ? 'Share comparison' : 'Share exhibit';
  return (
    <>
      <button
        type="button"
        aria-label={action + ' · ' + topicName(work, locale)}
        title={action}
        aria-haspopup="dialog"
        className={compact ? 'pb-share compact' : 'pb-share'}
        onClick={() => setOpen(true)}
      >
        <Share2 size={15} />
        {!compact && <span>{zh ? '分享' : 'Share'}</span>}
      </button>
      {open &&
        createPortal(
          <ShareDialog
            work={work}
            second={second}
            action={action}
            locale={locale}
            close={() => setOpen(false)}
          />,
          document.fullscreenElement || document.body
        )}
    </>
  );
}

function ShareDialog({
  work,
  second,
  action,
  locale,
  close,
}: Props & { action: string; locale: Locale; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const zh = locale === 'zh';
  const url = shareUrl(window.location.href, work.id, second?.id);
  useLayoutEffect(() => {
    if (dialog.current) return openDialog(dialog.current, close);
  }, []);
  const dismiss = () => {
    if (dialog.current?.open && typeof dialog.current.close === 'function') dialog.current.close();
    else close();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
    } catch {
      setState('manual');
      field.current?.focus();
      field.current?.select();
    }
  };
  return (
    <dialog
      className="pb-share-modal"
      aria-label={action}
      ref={dialog}
      onClose={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div className="pb-share-body">
        <div className="pb-share-head">
          <h2>{action}</h2>
          <button
            type="button"
            onClick={dismiss}
            aria-label={zh ? '关闭' : 'Close'}
          >
            <X size={18} />
          </button>
        </div>
        <div className="pb-share-preview">
          <strong>{topicName(work, locale)}</strong>
          {(second ? [work, second] : [work]).map((item, i) => (
            <div className="pb-share-entry" key={item.id}>
              <Cover work={item} />
              <div>
                {second && <b>{i === 0 ? 'A' : 'B'}</b>}
                {labelFor(item, locale)}
                {item.topic && <small>{trackName(item, locale)}</small>}
              </div>
            </div>
          ))}
        </div>
        <input
          readOnly
          ref={field}
          aria-label={zh ? '分享链接' : 'Share URL'}
          value={url}
          onFocus={(event) => event.currentTarget.select()}
          onClick={(event) => {
            event.currentTarget.select();
            void copy();
          }}
        />
        {state === 'manual' && (
          <p role="status">
            {zh
              ? '链接已选中，请长按或用快捷键复制。'
              : 'Link selected. Long press or use your copy shortcut.'}
          </p>
        )}
        <button type="button" className="pb-copy" onClick={copy} aria-live="polite">
          {state === 'copied' ? (
            <>
              <Check size={17} />
              {zh ? '链接已复制' : 'Link copied'}
            </>
          ) : (
            <>
              <Copy size={17} />
              {zh ? '复制链接' : 'Copy link'}
            </>
          )}
        </button>
      </div>
    </dialog>
  );
}
