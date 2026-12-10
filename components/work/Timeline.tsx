import type { WorkItem } from '@/data/work-items';
import { SmartLink } from '@/components/ui/SmartLink';
import { Dot } from '@/components/ui/Dot';

function TimelineRow({ item }: { item: WorkItem }) {
  return (
    <li className="text-sm leading-relaxed">
      <p className="text-ink">{item.title}</p>
      <div className="text-meta mt-1.5 flex flex-wrap items-center gap-2.5 text-xs">
        <time>{item.date}</time>
        {item.links && item.links.length > 0 && (
          <>
            <Dot />
            {item.links.map((link) => (
              <SmartLink
                key={link.href}
                href={link.href}
                icon
                className="link text-ink-muted hover:text-ink"
              >
                {link.label}
              </SmartLink>
            ))}
          </>
        )}
      </div>
    </li>
  );
}

export function Timeline({ items }: { items: WorkItem[] }) {
  return (
    <ol className="space-y-7">
      {items.map((item) => (
        <TimelineRow key={item.id} item={item} />
      ))}
    </ol>
  );
}
