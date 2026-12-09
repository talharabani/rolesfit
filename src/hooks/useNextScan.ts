import { useEffect, useState } from 'react';
import { SCAN_HOURS, TIMEZONE } from '../config';

function getKarachiParts(date: Date) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    hour12: false,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  });

  const parts = formatter.formatToParts(date);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);

  let hour = get('hour');
  if (hour === 24) hour = 0;

  return {
    hour,
    minute: get('minute'),
    second: get('second'),
  };
}

function computeNextScanLabel(): string {
  const { hour, minute, second } = getKarachiParts(new Date());
  const nowMinutes = hour * 60 + minute + second / 60;

  let nextHour = SCAN_HOURS.find((h) => h * 60 > nowMinutes);
  let diffMinutes: number;

  if (nextHour !== undefined) {
    diffMinutes = Math.ceil(nextHour * 60 - nowMinutes);
  } else {
    // Next scan is tomorrow at first SCAN_HOURS slot (08:00)
    nextHour = SCAN_HOURS[0];
    diffMinutes = Math.ceil((24 * 60 - nowMinutes) + nextHour * 60);
  }

  const h = Math.floor(diffMinutes / 60);
  const m = diffMinutes % 60;

  if (h === 0 && m <= 1) return '< 1m';
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function useNextScan() {
  const [label, setLabel] = useState<string>(() => computeNextScanLabel());

  useEffect(() => {
    const id = window.setInterval(() => {
      setLabel(computeNextScanLabel());
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return label;
}
