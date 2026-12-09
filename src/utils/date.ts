export function formatRelativeDate(iso: string): { relative: string; full: string } {
  if (!iso) {
    return { relative: 'Date unknown', full: 'Posting date not provided' };
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return { relative: 'Date unknown', full: iso };
  }

  const full = date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return { relative: 'Just now', full };
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return { relative: `${diffMin}m ago`, full };
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) {
    return { relative: `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`, full };
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return { relative: `${diffDays} day${diffDays === 1 ? '' : 's'} ago`, full };
  }
  const diffMonths = Math.floor(diffDays / 30);
  return { relative: `${diffMonths} month${diffMonths === 1 ? '' : 's'} ago`, full };
}
