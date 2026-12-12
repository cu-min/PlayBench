import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Share2, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { shareUrl } from '../utils';

type Props = { id: string; second?: string; label: string; compact?: boolean };

export function ShareButton({ id, second, label, compact }: Props) {
  const zh = useTranslation().i18n.language.startsWith('zh');
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const timer = useRef<number | undefined>(undefined);
  const field = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const url = shareUrl(window.location.href, id, second);
  const action = zh ? (second ? '分享对比' : '分享作品') : second ? 'Share comparison' : 'Share exhibit';
  const copied = zh ? '链接已复制' : 'Link copied';
  useEffect(() => {
    setState('idle');
    return () => window.clearTimeout(timer.current);
  }, [url]);
  useEffect(() => {
    if (state === 'manual') {
      dialog.current?.showModal();
      field.current?.select();
    }
  }, [state]);
  const copy = async () => {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
      timer.current = window.setTimeout(() => setState('idle'), 2000);
    } catch {
      setState('manual');
      field.current?.select();
    }
  };
  return (
    <>
      <button
        type="button"
        aria-label={action + ' · ' + label}
        title={action}
        className={compact ? 'pb-share compact' : 'pb-share'}
        onClick={copy}
      >
        {state === 'copied' ? <Check size={16} /> : <Share2 size={15} />}
        {!compact && <span>{zh ? '分享' : 'Share'}</span>}
      </button>
      {state !== 'idle' &&
        createPortal(
          state === 'copied' ? (
            <div className="pb-share-toast" role="status">
              <Check size={15} />
              {copied}
            </div>
          ) : (
            <dialog
              ref={dialog}
              aria-label={action}
              className="pb-share-modal"
              onClose={() => setState('idle')}
            >
              <div>
                <b>{action}</b>
                <button onClick={() => dialog.current?.close()} aria-label={zh ? '关闭' : 'Close'}>
                  <X size={18} />
                </button>
              </div>
              <p>{zh ? '请长按或选中下方链接复制。' : 'Select the link below and copy it.'}</p>
              <div>
                <input
                  aria-label={zh ? '分享链接' : 'Share URL'}
                  ref={field}
                  value={url}
                  readOnly
                  onFocus={(e) => e.target.select()}
                  onClick={(e) => e.currentTarget.select()}
                />
                <button onClick={copy} aria-label={zh ? '复制链接' : 'Copy link'}>
                  <Copy size={18} />
                </button>
              </div>
            </dialog>
          ),
          document.fullscreenElement || document.body
        )}
    </>
  );
}
