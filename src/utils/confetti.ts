import confetti from 'canvas-confetti';

export function triggerAppliedConfetti() {
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  void confetti({
    particleCount: 75,
    spread: 68,
    origin: { y: 0.65 },
    colors: ['#dc2626', '#171717', '#10b981', '#d97706'],
  });
}
