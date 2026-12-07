/**
 * /api/ai-ustoz serverless endpoint bilan xavfsiz ishlash (offline va lokal dev zaxirasi bilan)
 */

export async function callAiUstoz(payload) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      ok: false,
      code: 'OFFLINE',
      error: "Internet aloqasi yo'q (Offline rejim). Offline Kalkulyator bo'limidan foydalanishingiz mumkin.",
    };
  }

  try {
    const res = await fetch('/api/ai-ustoz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        code: 'LOCAL_DEV_UNAVAILABLE',
        error:
          "Lokal Vite serverda `/api/ai-ustoz` serverless funksiyasi ishlamaydi. Vercelda ishlatish uchun loyiha sozlamalariga `ANTHROPIC_API_KEY` qo'shing, hozircha esa Offline Kalkulyatordan foydalaning.",
      };
    }

    const data = await res.json();
    if (!res.ok || !data?.ok) {
      return {
        ok: false,
        code: data?.code || 'API_ERROR',
        error: data?.error || `Server javob bermadi (${res.status}).`,
      };
    }

    return { ok: true, reply: data.reply, model: data.model };
  } catch (err) {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: err?.message || "Server bilan bog'lanib bo'lmadi. Offline Kalkulyator ishlamoqda.",
    };
  }
}

/**
 * LaTeX formulalarni ovozli o'qish (SpeechSynthesis) uchun tushunarli matnga tozalash
 */
export function cleanLatexForSpeech(rawText = '') {
  return String(rawText)
    .replace(/\$\$/g, ' ')
    .replace(/\$/g, ' ')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 taqsim $2')
    .replace(/\\sqrt\{([^}]+)\}/g, 'ildiz ostida $1')
    .replace(/\\det/g, 'determinant ')
    .replace(/\\cdot/g, ' ko‘paytiruv ')
    .replace(/\\times/g, ' ko‘paytiruv ')
    .replace(/\\implies/g, ' demak ')
    .replace(/\\to/g, ' ga intiladi ')
    .replace(/\\lambda/g, 'lyambda')
    .replace(/\\alpha/g, 'alfa')
    .replace(/\\beta/g, 'beta')
    .replace(/\\varphi/g, 'fi')
    .replace(/\\int/g, 'integral ')
    .replace(/\\partial/g, 'xususiy hosila ')
    .replace(/\\neq/g, ' teng emas ')
    .replace(/\\approx/g, ' taqriban ')
    .replace(/\\begin\{[^}]+\}|\\end\{[^}]+\}/g, ' ')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}^_\\`#*]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
