import confetti from 'canvas-confetti';

/**
 * Fires a joyful celebratory confetti burst when a merchant records a payment,
 * settles a bill, or marks a due as received.
 */
export const triggerConfetti = (originY = 0.6) => {
  try {
    // Left cannon
    confetti({
      particleCount: 40,
      angle: 60,
      spread: 55,
      origin: { x: 0.1, y: originY },
      colors: ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6'],
    });

    // Right cannon
    confetti({
      particleCount: 40,
      angle: 120,
      spread: 55,
      origin: { x: 0.9, y: originY },
      colors: ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6'],
    });
  } catch {
    // Graceful fallback if canvas is unsupported
  }
};
