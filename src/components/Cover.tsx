import type { WorkItem } from '../types';
import { resolveAssetUrl } from '../utils';

interface Props {
  work: WorkItem;
  deferred?: boolean;
  priority?: boolean;
}

export function Cover({ work, deferred, priority }: Props) {
  const original = resolveAssetUrl(work.cover);
  const src = import.meta.env.PROD ? resolveAssetUrl('previews/' + work.id + '.webp') : original;
  return (
    <img
      alt=""
      width={480}
      height={270}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      src={deferred ? undefined : src}
      data-cover={deferred ? src : undefined}
      onError={(event) => {
        const img = event.currentTarget;
        if (img.getAttribute('src') !== original) img.src = original;
      }}
    />
  );
}
