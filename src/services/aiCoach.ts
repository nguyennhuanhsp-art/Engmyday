export type AiProvider = 'local' | 'groq' | 'gemini' | 'openrouter';

export interface AiConfig {
  provider: AiProvider;
  apiKey: string;
}

export interface SpeakingEvaluation {
  score: number;
  passed: boolean;
  transcript: string;
  matchedWords: { word: string; ok: boolean }[];
  feedbackVi: string;
  tipVi: string;
  source: string;
}

export interface WritingEvaluation {
  score: number;
  passed: boolean;
  corrected: string;
  errors: { issue: string; fix: string; explanationVi: string }[];
  praiseVi: string;
  source: string;
}

const STORAGE_KEY = 'engmyday_ai_config_v1';

export function loadAiConfig(): AiConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { provider: 'local', apiKey: '' };
}

export function saveAiConfig(cfg: AiConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
}

function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

async function callFreeLlm(cfg: AiConfig, systemPrompt: string, userPrompt: string): Promise<string | null> {
  if (cfg.provider === 'local' || !cfg.apiKey.trim()) return null;

  try {
    if (cfg.provider === 'groq') {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          temperature: 0.2,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data?.choices?.[0]?.message?.content ?? null;
    }

    if (cfg.provider === 'openrouter') {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: 'meta-llama/llama-3.2-3b-instruct:free',
          temperature: 0.2,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data?.choices?.[0]?.message?.content ?? null;
    }

    if (cfg.provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        cfg.apiKey.trim()
      )}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
          generationConfig: { temperature: 0.2 },
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
    }
  } catch {
    return null;
  }
  return null;
}

function extractJson(text: string): Record<string, unknown> | null {
  try {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

export async function evaluateSpeaking(
  targetSentence: string,
  spokenTranscript: string,
  levelTitle: string
): Promise<SpeakingEvaluation> {
  const targetWords = normalizeWords(targetSentence);
  const spokenWords = normalizeWords(spokenTranscript);

  const matchedWords = targetWords.map((w) => ({
    word: w,
    ok: spokenWords.includes(w),
  }));
  const hits = matchedWords.filter((m) => m.ok).length;
  const localScore = targetWords.length > 0 ? Math.round((hits / targetWords.length) * 100) : 0;

  const cfg = loadAiConfig();
  if (cfg.provider !== 'local' && cfg.apiKey.trim()) {
    const sys =
      'You are a friendly English pronunciation & speaking coach for Vietnamese learners. Respond ONLY in valid JSON with keys: score (0-100 number), feedbackVi (string in Vietnamese), tipVi (short pronunciation tip in Vietnamese).';
    const usr = `Level: ${levelTitle}\nTarget sentence: "${targetSentence}"\nLearner said (speech-to-text): "${spokenTranscript}"\nCompare accuracy, missing words, and give encouraging Vietnamese feedback.`;
    const raw = await callFreeLlm(cfg, sys, usr);
    const parsed = raw ? extractJson(raw) : null;
    if (parsed && typeof parsed.score === 'number') {
      return {
        score: parsed.score,
        passed: parsed.score >= 60,
        transcript: spokenTranscript,
        matchedWords,
        feedbackVi: String(parsed.feedbackVi || 'Phát âm khá tốt!'),
        tipVi: String(parsed.tipVi || 'Tiếp tục giữ nhịp nói tự nhiên nhé.'),
        source: `AI (${cfg.provider.toUpperCase()} Free)`,
      };
    }
  }

  const missing = matchedWords.filter((m) => !m.ok).map((m) => m.word);
  return {
    score: localScore,
    passed: localScore >= 60,
    transcript: spokenTranscript,
    matchedWords,
    feedbackVi:
      localScore >= 80
        ? 'Tuyệt vời! Bạn phát âm rất chuẩn và rõ chữ.'
        : localScore >= 60
        ? 'Khá tốt! Bạn đã nói đúng phần lớn câu.'
        : 'Cần luyện thêm một chút ở các từ bị thiếu/sai âm.',
    tipVi:
      missing.length > 0
        ? `Hãy chú ý đọc rõ hơn các từ: ${missing.slice(0, 4).join(', ')}.`
        : 'Ngữ điệu và độ rõ rất ổn!',
    source: 'Smart Local Speech Coach (Miễn phí)',
  };
}

export async function evaluateWriting(
  prompt: string,
  userText: string,
  sampleAnswer: string,
  levelTitle: string
): Promise<WritingEvaluation> {
  const trimmed = userText.trim();
  const cfg = loadAiConfig();

  if (cfg.provider !== 'local' && cfg.apiKey.trim()) {
    const sys =
      'You are an encouraging English writing teacher for Vietnamese learners. Respond ONLY in valid JSON with keys: score (0-100 number), corrected (natural corrected English version), errors (array of {issue, fix, explanationVi}), praiseVi (short encouraging comment in Vietnamese).';
    const usr = `Level: ${levelTitle}\nTask: ${prompt}\nSample reference: ${sampleAnswer}\nStudent wrote: "${trimmed}"\nAnalyze grammar, spelling, word choice, and provide clear Vietnamese explanations.`;
    const raw = await callFreeLlm(cfg, sys, usr);
    const parsed = raw ? extractJson(raw) : null;
    if (parsed && typeof parsed.score === 'number') {
      const errs = Array.isArray(parsed.errors)
        ? parsed.errors.map((e: Record<string, unknown>) => ({
            issue: String(e.issue || ''),
            fix: String(e.fix || ''),
            explanationVi: String(e.explanationVi || ''),
          }))
        : [];
      return {
        score: parsed.score,
        passed: parsed.score >= 60,
        corrected: String(parsed.corrected || trimmed),
        errors: errs,
        praiseVi: String(parsed.praiseVi || 'Bài viết có ý tưởng tốt!'),
        source: `AI (${cfg.provider.toUpperCase()} Free)`,
      };
    }
  }

  // Smart Local Fallback Checker
  const errors: { issue: string; fix: string; explanationVi: string }[] = [];
  let corrected = trimmed;

  if (corrected.length > 0 && corrected[0] !== corrected[0].toUpperCase()) {
    errors.push({
      issue: 'Chữ cái đầu câu chưa viết hoa',
      fix: corrected[0].toUpperCase() + corrected.slice(1),
      explanationVi: 'Trong tiếng Anh, luôn viết hoa chữ cái đầu tiên của câu.',
    });
    corrected = corrected[0].toUpperCase() + corrected.slice(1);
  }

  if (corrected.length > 0 && !/[.!?]$/.test(corrected)) {
    errors.push({
      issue: 'Thiếu dấu kết thúc câu (. ! ?)',
      fix: `${corrected}.`,
      explanationVi: 'Thêm dấu chấm hoặc dấu hỏi ở cuối câu để hoàn chỉnh.',
    });
    corrected = `${corrected}.`;
  }

  if (/\bi\b/.test(corrected)) {
    errors.push({
      issue: 'Đại từ "i" viết thường',
      fix: 'Thay "i" thành "I"',
      explanationVi: 'Đại từ ngôi thứ nhất "I" (tôi) luôn phải viết hoa.',
    });
    corrected = corrected.replace(/\bi\b/g, 'I');
  }

  if (/\bvery like\b/i.test(corrected)) {
    errors.push({
      issue: 'Dùng "very like" chưa tự nhiên',
      fix: 'really like',
      explanationVi: 'Trong tiếng Anh không dùng "very + động từ"; hãy dùng "really like".',
    });
    corrected = corrected.replace(/\bvery like\b/gi, 'really like');
  }

  if (/\blike play\b/i.test(corrected)) {
    errors.push({
      issue: 'Sau "like" cần V-ing hoặc to-V',
      fix: 'like playing',
      explanationVi: 'Cấu trúc chuẩn là "like + V-ing" (like playing) hoặc "like to play".',
    });
    corrected = corrected.replace(/\blike play\b/gi, 'like playing');
  }

  if (/\blisten music\b/i.test(corrected)) {
    errors.push({
      issue: 'Thiếu giới từ "to" sau "listen"',
      fix: 'listen to music',
      explanationVi: 'Động từ "listen" luôn đi kèm giới từ "to" (listen to music).',
    });
    corrected = corrected.replace(/\blisten music\b/gi, 'listen to music');
  }

  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  if (wordCount < 4) {
    errors.push({
      issue: 'Câu hơi ngắn',
      fix: 'Mở rộng thêm chủ ngữ, động từ hoặc chi tiết',
      explanationVi: 'Hãy viết ít nhất 4–6 từ để tạo thành câu hoàn chỉnh.',
    });
  }

  const score = Math.max(45, Math.min(95, wordCount >= 5 ? 92 - errors.length * 10 : 55));

  return {
    score,
    passed: score >= 60 && wordCount >= 4,
    corrected,
    errors,
    praiseVi:
      errors.length === 0 && wordCount >= 5
        ? 'Câu viết sạch đẹp, đúng ngữ pháp cơ bản! (Gắn API key miễn phí Groq/Gemini để AI chấm sâu hơn về từ vựng & văn phong).'
        : 'Bạn đã hoàn thành ý chính! Xem các gợi ý chỉnh lỗi bên dưới nhé.',
    source: 'Smart Local Grammar Coach (Miễn phí)',
  };
}
