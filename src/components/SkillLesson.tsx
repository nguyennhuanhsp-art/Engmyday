import React, { useState } from 'react';
import {
  type LevelData,
  type ListeningExercise,
  type ReadingExercise,
  type SkillKey,
  SKILLS_META,
  type SpeakingExercise,
  type WritingExercise,
} from '../data/curriculum';
import {
  evaluateSpeaking,
  evaluateWriting,
  type SpeakingEvaluation,
  type WritingEvaluation,
} from '../services/aiCoach';
import { RobloxPetSVG } from './RobloxAvatar';

interface SkillLessonProps {
  level: LevelData;
  skillKey: SkillKey;
  initialIndex?: number;
  onSaveProgress?: (nextIndex: number) => void;
  onExit: () => void;
  onCompleteSkill: (earnedGems: number) => void;
}

export const SkillLesson: React.FC<SkillLessonProps> = ({
  level,
  skillKey,
  initialIndex = 0,
  onSaveProgress,
  onExit,
  onCompleteSkill,
}) => {
  const skillMeta = SKILLS_META.find((s) => s.key === skillKey)!;
  const exercises = level[skillKey] as (
    | ListeningExercise
    | SpeakingExercise
    | ReadingExercise
    | WritingExercise
  )[];

  const [idx, setIdx] = useState(
    initialIndex >= 0 && initialIndex < exercises.length ? initialIndex : 0
  );
  const [earnedGems, setEarnedGems] = useState(0);
  const [showHint, setShowHint] = useState(false);

  // MC state (Listening / Reading)
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);
  const [activeVocab, setActiveVocab] = useState<{ word: string; meaning: string } | null>(null);

  // Speaking state
  const [isRecording, setIsRecording] = useState(false);
  const [spokenInput, setSpokenInput] = useState('');
  const [speakingEval, setSpeakingEval] = useState<SpeakingEvaluation | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Writing state
  const [wordOrder, setWordOrder] = useState<number[]>([]);
  const [orderChecked, setOrderChecked] = useState<boolean | null>(null);
  const [freeText, setFreeText] = useState('');
  const [writingEval, setWritingEval] = useState<WritingEvaluation | null>(null);

  const isDone = idx >= exercises.length;

  const speakAudio = (text: string, rate = 0.95) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = rate;
      window.speechSynthesis.speak(utter);
    }
  };

  const resetPerQuestion = () => {
    setShowHint(false);
    setSelectedChoice(null);
    setShowTranscript(false);
    setActiveVocab(null);
    setIsRecording(false);
    setSpokenInput('');
    setSpeakingEval(null);
    setWordOrder([]);
    setOrderChecked(null);
    setFreeText('');
    setWritingEval(null);
  };

  const handleNext = () => {
    const nextIdx = idx + 1;
    resetPerQuestion();
    setIdx(nextIdx);
    if (nextIdx >= exercises.length) {
      onSaveProgress?.(0);
      onCompleteSkill(earnedGems + 15);
    } else {
      onSaveProgress?.(nextIdx);
    }
  };

  if (isDone) {
    return (
      <div className="lesson-box">
        <div className="candy-stripe" />
        <div className="lesson-content" style={{ textAlign: 'center', padding: '32px 20px' }}>
          <div className="float-slow" style={{ display: 'inline-block', marginBottom: 12 }}>
            <RobloxPetSVG id={level.rewardPet.id} size={84} />
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: '#0369a1', margin: '0 0 8px' }}>
            🎉 Hoàn thành {skillMeta.emoji} {skillMeta.title}!
          </h2>
          <p style={{ color: '#475569', fontWeight: 700, margin: '0 0 18px' }}>
            Bạn đã đạt kỹ năng <strong>{skillMeta.viTitle}</strong> ở <strong>{level.title}</strong> và nhận{' '}
            <strong style={{ color: '#0284c7' }}>+{earnedGems + 15} 💎</strong>!
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button onClick={onExit} className="btn-3d btn-green">
              Quay lại 4 Kỹ Năng →
            </button>
          </div>
        </div>
        <div className="candy-stripe" />
      </div>
    );
  }

  const current = exercises[idx];
  const pct = Math.round((idx / exercises.length) * 100);

  const canAdvance =
    (skillKey === 'listening' && selectedChoice !== null) ||
    (skillKey === 'reading' && selectedChoice !== null) ||
    (skillKey === 'speaking' && speakingEval !== null) ||
    (skillKey === 'writing' &&
      ((current as WritingExercise).mode === 'order' ? orderChecked !== null : writingEval !== null));

  const startMicRecognition = (targetSentence: string) => {
    interface SpeechRecInstance {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstance;
      webkitSpeechRecognition?: new () => SpeechRecInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      // Fallback: fill sample or ask user to type what they said
      setSpokenInput(targetSentence);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setIsRecording(true);

    rec.onresult = async (ev) => {
      const transcript = ev.results[0]?.[0]?.transcript || '';
      setSpokenInput(transcript);
      setIsRecording(false);
      setIsEvaluating(true);
      const res = await evaluateSpeaking(targetSentence, transcript, level.title);
      setSpeakingEval(res);
      if (res.passed) setEarnedGems((g) => g + 10);
      setIsEvaluating(false);
    };

    rec.onerror = () => {
      setIsRecording(false);
    };
    rec.onend = () => {
      setIsRecording(false);
    };
    rec.start();
  };

  const handleManualSpeakingCheck = async (targetSentence: string) => {
    if (!spokenInput.trim()) return;
    setIsEvaluating(true);
    const res = await evaluateSpeaking(targetSentence, spokenInput, level.title);
    setSpeakingEval(res);
    if (res.passed) setEarnedGems((g) => g + 10);
    setIsEvaluating(false);
  };

  const handleWritingFreeCheck = async (ex: WritingExercise) => {
    if (!freeText.trim()) return;
    setIsEvaluating(true);
    const res = await evaluateWriting(ex.prompt, freeText, ex.sampleAnswer || '', level.title);
    setWritingEval(res);
    if (res.passed) setEarnedGems((g) => g + 10);
    setIsEvaluating(false);
  };

  return (
    <div className="lesson-box">
      <div className="candy-stripe" />
      <div className="lesson-content">
        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <button
            onClick={onExit}
            aria-label="Thoát bài học"
            style={{
              width: 36,
              height: 36,
              borderRadius: '999px',
              border: '2px solid #fecdd3',
              background: '#ef4444',
              color: '#fff',
              fontWeight: 900,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            ✕
          </button>

          <div
            style={{
              flex: 1,
              height: 16,
              background: '#e2e8f0',
              borderRadius: 999,
              overflow: 'hidden',
              border: '2px solid #cbd5e1',
            }}
          >
            <div
              style={{
                width: `${Math.max(12, pct)}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #84cc16, #22c55e)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>

          <button onClick={() => setShowHint((h) => !h)} className="btn-3d btn-gold">
            💡 Gợi ý
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#f0f9ff',
            padding: '8px 14px',
            borderRadius: 14,
            marginBottom: 14,
            fontSize: '0.84rem',
            fontWeight: 800,
            color: '#0369a1',
          }}
        >
          <span>
            {skillMeta.emoji} {skillMeta.title} • {level.title}
          </span>
          <span>
            Câu {idx + 1}/{exercises.length}
          </span>
        </div>

        {showHint && (
          <div
            style={{
              background: '#fef9c3',
              border: '2px solid #fde047',
              borderRadius: 14,
              padding: '10px 14px',
              marginBottom: 14,
              fontSize: '0.88rem',
              fontWeight: 700,
              color: '#713f12',
            }}
          >
            💡 Gợi ý: {current.hint}
          </div>
        )}

        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', margin: '0 0 14px', color: '#0f172a' }}>
          {current.prompt}
        </h3>

        {/* LISTENING */}
        {skillKey === 'listening' && (() => {
          const ex = current as ListeningExercise;
          return (
            <div>
              <div
                style={{
                  background: '#0369a1',
                  borderRadius: 18,
                  padding: 16,
                  marginBottom: 16,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <button onClick={() => speakAudio(ex.audioText, 0.95)} className="btn-3d btn-orange">
                  🔊 Nghe chuẩn (1.0x)
                </button>
                <button onClick={() => speakAudio(ex.audioText, 0.72)} className="btn-3d btn-blue">
                  🐢 Nghe chậm (0.75x)
                </button>
                <button
                  onClick={() => setShowTranscript((s) => !s)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#fde047',
                    fontWeight: 800,
                    fontSize: '0.84rem',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    marginLeft: 'auto',
                  }}
                >
                  {showTranscript ? 'Ẩn phụ đề' : 'Xem phụ đề'}
                </button>
              </div>

              {showTranscript && (
                <div
                  style={{
                    background: '#f8fafc',
                    border: '2px dashed #94a3b8',
                    borderRadius: 12,
                    padding: 10,
                    marginBottom: 14,
                    fontWeight: 700,
                    color: '#334155',
                  }}
                >
                  📝 "{ex.audioText}"
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {ex.options.map((opt, i) => {
                  let cls = 'choice-btn';
                  if (selectedChoice !== null) {
                    if (i === ex.correct) cls += ' correct';
                    else if (i === selectedChoice) cls += ' wrong';
                  }
                  return (
                    <button
                      key={i}
                      disabled={selectedChoice !== null}
                      onClick={() => {
                        setSelectedChoice(i);
                        if (i === ex.correct) setEarnedGems((g) => g + 10);
                      }}
                      className={cls}
                    >
                      {String.fromCharCode(65 + i)}. {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* SPEAKING */}
        {skillKey === 'speaking' && (() => {
          const ex = current as SpeakingExercise;
          return (
            <div>
              <div
                style={{
                  background: 'linear-gradient(135deg, #0369a1 0%, #0284c7 100%)',
                  color: '#fff',
                  borderRadius: 18,
                  padding: 18,
                  marginBottom: 14,
                }}
              >
                {ex.question && (
                  <div style={{ fontSize: '0.85rem', color: '#fde047', fontWeight: 800, marginBottom: 6 }}>
                    Câu hỏi: "{ex.question}"
                  </div>
                )}
                <div style={{ fontSize: '1.25rem', fontWeight: 900, marginBottom: 4 }}>"{ex.targetSentence}"</div>
                <div style={{ fontSize: '0.85rem', color: '#bae6fd', marginBottom: 12 }}>
                  {ex.phonetic} • <em>{ex.meaning}</em>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <button onClick={() => speakAudio(ex.targetSentence, 0.9)} className="btn-3d btn-blue">
                    🔊 Nghe mẫu
                  </button>
                  <button
                    onClick={() => startMicRecognition(ex.targetSentence)}
                    className="btn-3d btn-orange"
                    disabled={isRecording}
                  >
                    {isRecording ? '🎙️ Đang nghe bạn nói...' : '🎙️ Bấm Mic để Nói'}
                  </button>
                </div>
              </div>

              {/* Manual / Transcript check */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <input
                  type="text"
                  value={spokenInput}
                  onChange={(e) => setSpokenInput(e.target.value)}
                  placeholder="Hoặc gõ câu bạn vừa nói (nếu máy không có mic)..."
                  style={{
                    flex: 1,
                    minWidth: 220,
                    padding: '10px 14px',
                    borderRadius: 12,
                    border: '2px solid #cbd5e1',
                    fontSize: '0.92rem',
                    fontWeight: 700,
                  }}
                />
                <button
                  onClick={() => handleManualSpeakingCheck(ex.targetSentence)}
                  disabled={isEvaluating || !spokenInput.trim()}
                  className="btn-3d btn-green"
                >
                  {isEvaluating ? 'Đang chấm...' : '🤖 AI Chấm Phát Âm'}
                </button>
              </div>

              {speakingEval && (
                <div className="ai-feedback-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <strong style={{ color: '#5b21b6' }}>🤖 {speakingEval.source}</strong>
                    <span
                      style={{
                        background: speakingEval.passed ? '#22c55e' : '#f59e0b',
                        color: '#fff',
                        padding: '3px 10px',
                        borderRadius: 999,
                        fontWeight: 900,
                        fontSize: '0.85rem',
                      }}
                    >
                      Điểm: {speakingEval.score}/100
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                    {speakingEval.matchedWords.map((mw, i) => (
                      <span
                        key={i}
                        style={{
                          padding: '3px 9px',
                          borderRadius: 8,
                          fontWeight: 800,
                          fontSize: '0.85rem',
                          background: mw.ok ? '#dcfce7' : '#fee2e2',
                          color: mw.ok ? '#166534' : '#991b1b',
                        }}
                      >
                        {mw.word} {mw.ok ? '✓' : '✗'}
                      </span>
                    ))}
                  </div>
                  <p style={{ margin: '0 0 4px', fontWeight: 700, fontSize: '0.9rem' }}>{speakingEval.feedbackVi}</p>
                  <p style={{ margin: 0, color: '#6d28d9', fontWeight: 700, fontSize: '0.85rem' }}>
                    💡 Mẹo: {speakingEval.tipVi}
                  </p>
                </div>
              )}
            </div>
          );
        })()}

        {/* READING */}
        {skillKey === 'reading' && (() => {
          const ex = current as ReadingExercise;
          return (
            <div>
              <div
                style={{
                  background: '#f0f9ff',
                  border: '3px solid #bae6fd',
                  borderRadius: 18,
                  padding: 16,
                  marginBottom: 14,
                  fontSize: '1.05rem',
                  lineHeight: 1.65,
                  fontWeight: 700,
                  color: '#0f172a',
                }}
              >
                {ex.passage}
                {ex.vocab.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                    {ex.vocab.map((v, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveVocab(v)}
                        style={{
                          background: activeVocab?.word === v.word ? '#fde047' : '#ffffff',
                          border: '2px solid #7dd3fc',
                          borderRadius: 999,
                          padding: '4px 10px',
                          fontSize: '0.8rem',
                          fontWeight: 800,
                          color: '#0369a1',
                          cursor: 'pointer',
                        }}
                      >
                        📖 {v.word}
                      </button>
                    ))}
                  </div>
                )}
                {activeVocab && (
                  <div style={{ marginTop: 8, fontSize: '0.86rem', color: '#0369a1', fontWeight: 800 }}>
                    → <strong>{activeVocab.word}</strong>: {activeVocab.meaning}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {ex.options.map((opt, i) => {
                  let cls = 'choice-btn';
                  if (selectedChoice !== null) {
                    if (i === ex.correct) cls += ' correct';
                    else if (i === selectedChoice) cls += ' wrong';
                  }
                  return (
                    <button
                      key={i}
                      disabled={selectedChoice !== null}
                      onClick={() => {
                        setSelectedChoice(i);
                        if (i === ex.correct) setEarnedGems((g) => g + 10);
                      }}
                      className={cls}
                    >
                      {String.fromCharCode(65 + i)}. {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* WRITING */}
        {skillKey === 'writing' && (() => {
          const ex = current as WritingExercise;
          if (ex.mode === 'order' && ex.words) {
            const built = wordOrder.map((wIdx) => ex.words![wIdx]).join(' ');
            return (
              <div>
                <div
                  style={{
                    minHeight: 62,
                    background: '#f8fafc',
                    border: '3px dashed #94a3b8',
                    borderRadius: 16,
                    padding: 12,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 8,
                    alignItems: 'center',
                    marginBottom: 14,
                  }}
                >
                  {wordOrder.length === 0 ? (
                    <span style={{ color: '#64748b', fontSize: '0.88rem', fontWeight: 700 }}>
                      Bấm các thẻ từ bên dưới để ghép thành câu hoàn chỉnh...
                    </span>
                  ) : (
                    wordOrder.map((wIdx, pos) => (
                      <button
                        key={pos}
                        onClick={() => {
                          if (orderChecked !== null) return;
                          const copy = [...wordOrder];
                          copy.splice(pos, 1);
                          setWordOrder(copy);
                        }}
                        style={{
                          background: '#fde047',
                          border: '2px solid #eab308',
                          borderRadius: 10,
                          padding: '6px 12px',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        {ex.words![wIdx]}
                      </button>
                    ))
                  )}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                  {ex.words.map((w, i) => {
                    const used = wordOrder.includes(i);
                    return (
                      <button
                        key={i}
                        disabled={used || orderChecked !== null}
                        onClick={() => setWordOrder([...wordOrder, i])}
                        style={{
                          background: used ? '#e2e8f0' : '#ffffff',
                          opacity: used ? 0.45 : 1,
                          border: '2px solid #cbd5e1',
                          borderRadius: 10,
                          padding: '8px 14px',
                          fontWeight: 800,
                          cursor: used ? 'default' : 'pointer',
                        }}
                      >
                        {w}
                      </button>
                    );
                  })}
                </div>

                {orderChecked === null && wordOrder.length === ex.words.length && (
                  <button
                    onClick={() => {
                      const ok = built.trim() === ex.answer?.trim();
                      setOrderChecked(ok);
                      if (ok) setEarnedGems((g) => g + 10);
                    }}
                    className="btn-3d btn-green"
                  >
                    Kiểm tra câu ✓
                  </button>
                )}

                {orderChecked !== null && (
                  <div
                    style={{
                      marginTop: 10,
                      padding: 12,
                      borderRadius: 14,
                      fontWeight: 800,
                      background: orderChecked ? '#dcfce7' : '#fee2e2',
                      color: orderChecked ? '#166534' : '#991b1b',
                    }}
                  >
                    {orderChecked
                      ? '🎉 Chính xác tuyệt đối!'
                      : `💡 Đáp án chuẩn là: "${ex.answer}"`}
                  </div>
                )}
              </div>
            );
          }

          return (
            <div>
              <textarea
                rows={4}
                value={freeText}
                onChange={(e) => setFreeText(e.target.value)}
                placeholder="Nhập câu hoặc đoạn tiếng Anh của bạn vào đây..."
                style={{
                  width: '100%',
                  padding: 14,
                  borderRadius: 16,
                  border: '3px solid #cbd5e1',
                  fontSize: '0.98rem',
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  marginBottom: 12,
                }}
              />
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  onClick={() => handleWritingFreeCheck(ex)}
                  disabled={isEvaluating || !freeText.trim()}
                  className="btn-3d btn-green"
                >
                  {isEvaluating ? '🤖 AI đang phân tích...' : '🤖 AI Chấm & Sửa Lỗi'}
                </button>
                {ex.sampleAnswer && (
                  <button
                    onClick={() => setFreeText(ex.sampleAnswer!)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#0284c7',
                      fontWeight: 800,
                      fontSize: '0.84rem',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                    }}
                  >
                    Dùng câu mẫu để thử AI
                  </button>
                )}
              </div>

              {writingEval && (
                <div className="ai-feedback-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <strong style={{ color: '#5b21b6' }}>🤖 {writingEval.source}</strong>
                    <span
                      style={{
                        background: writingEval.passed ? '#22c55e' : '#f59e0b',
                        color: '#fff',
                        padding: '3px 10px',
                        borderRadius: 999,
                        fontWeight: 900,
                        fontSize: '0.85rem',
                      }}
                    >
                      Điểm: {writingEval.score}/100
                    </span>
                  </div>
                  <p style={{ margin: '0 0 8px', fontWeight: 700, fontSize: '0.9rem' }}>{writingEval.praiseVi}</p>
                  <div
                    style={{
                      background: '#ffffff',
                      border: '2px solid #ddd6fe',
                      borderRadius: 12,
                      padding: 10,
                      marginBottom: 8,
                    }}
                  >
                    <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#6d28d9' }}>✨ BẢN SỬA GỢI Ý:</div>
                    <div style={{ fontWeight: 800, color: '#0f172a', marginTop: 2 }}>{writingEval.corrected}</div>
                  </div>
                  {writingEval.errors.length > 0 && (
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.85rem', color: '#334155' }}>
                      {writingEval.errors.map((err, i) => (
                        <li key={i} style={{ marginBottom: 4 }}>
                          <strong>{err.issue}</strong> → <span style={{ color: '#16a34a', fontWeight: 800 }}>{err.fix}</span>:{' '}
                          {err.explanationVi}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {/* Next button */}
        {canAdvance && (
          <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
            <button onClick={handleNext} className="btn-3d btn-green">
              {idx + 1 >= exercises.length ? 'Hoàn thành kỹ năng 🎉' : 'Câu tiếp theo →'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
