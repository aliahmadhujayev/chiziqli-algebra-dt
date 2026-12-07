const LANG_NAMES = {
  uz: "O'zbek tili (lotin alifbosida)",
  ru: 'Русский язык',
  en: 'English',
};

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function buildSystemPrompt({ lang = 'uz', topicTitle = '', weakConcepts = [] }) {
  const langLabel = LANG_NAMES[lang] || LANG_NAMES.uz;
  const parts = [
    "Sen Qo'qon universitetining Chiziqli algebra va Differensial tenglamalar bo'yicha sabrli, sodda tushuntiruvchi AI Ustozisan.",
    `Javobni foydalanuvchi tanlagan tilda (${langLabel}) ber.`,
    'Barcha formulalarni KaTeX (`$...$` va `$$...$$`) formatida yoz. Bosqichma-bosqich tushuntir.',
  ];

  if (topicTitle) {
    parts.push(`Joriy o'rganilayotgan mavzu: "${topicTitle}".`);
  }

  if (Array.isArray(weakConcepts) && weakConcepts.length > 0) {
    const cleanWeak = weakConcepts
      .slice(0, 5)
      .map((w) => (typeof w === 'string' ? w : w?.question || w?.topicTitle || ''))
      .filter(Boolean);
    if (cleanWeak.length > 0) {
      parts.push(
        `Talaba avval quyidagi tushunchalarda qiynalgan (zarur bo'lsa sodda eslatma ber): ${cleanWeak.join(' | ')}.`,
      );
    }
  }

  return parts.join(' ');
}

export default async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      ok: false,
      code: 'MISSING_API_KEY',
      error:
        "ANTHROPIC_API_KEY topilmadi. Vercel Project Settings -> Environment Variables bo'limiga ANTHROPIC_API_KEY qo'shing va qayta deploy qiling.",
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const {
      mode = 'chat',
      message = '',
      history = [],
      topicTitle = '',
      lang = 'uz',
      weakConcepts = [],
      imageBase64 = '',
      mediaType = 'image/jpeg',
      prompt = '',
    } = body;

    const system = buildSystemPrompt({ lang, topicTitle, weakConcepts });
    const model = process.env.CLAUDE_MODEL || 'claude-sonnet-4-20250514';

    let messages = [];

    if (mode === 'photo') {
      if (!imageBase64) {
        return res.status(400).json({ ok: false, error: 'Rasm yuborilmadi (imageBase64 bo‘sh).' });
      }
      const cleanBase64 = String(imageBase64).replace(/^data:[^;]+;base64,/, '');
      const userInstruction =
        prompt && prompt.trim()
          ? `Rasmdagi matematik masalani diqqat bilan o'qi, shartini yoz va bosqichma-bosqich yechib tushuntir. Qo'shimcha izoh: ${prompt.trim()}`
          : "Rasmdagi matematik masalani diqqat bilan o'qi, shartini qisqacha yozib ol va bosqichma-bosqich sodda qilib yechib ber.";

      messages = [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType || 'image/jpeg',
                data: cleanBase64,
              },
            },
            { type: 'text', text: userInstruction },
          ],
        },
      ];
    } else {
      const safeHistory = Array.isArray(history)
        ? history
            .slice(-10)
            .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && m.content)
            .map((m) => ({
              role: m.role,
              content: String(m.content),
            }))
        : [];

      if (!message || !String(message).trim()) {
        return res.status(400).json({ ok: false, error: 'Savol matni bo‘sh.' });
      }

      messages = [
        ...safeHistory,
        {
          role: 'user',
          content: String(message).trim(),
        },
      ];
    }

    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model,
        max_tokens: 2048,
        system,
        messages,
      }),
    });

    const data = await upstream.json().catch(() => ({}));

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        ok: false,
        code: 'ANTHROPIC_ERROR',
        error: data?.error?.message || `Anthropic API xatosi (${upstream.status})`,
      });
    }

    const reply = Array.isArray(data?.content)
      ? data.content
          .filter((block) => block.type === 'text')
          .map((block) => block.text)
          .join('\n\n')
      : '';

    return res.status(200).json({
      ok: true,
      reply: reply || 'Javob olinmadi.',
      model: data?.model || model,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      code: 'SERVER_ERROR',
      error: err?.message || 'Ichki server xatosi',
    });
  }
}
