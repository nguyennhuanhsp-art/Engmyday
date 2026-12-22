import React, { useState } from 'react';
import { type AiConfig, type AiProvider, loadAiConfig, saveAiConfig } from '../services/aiCoach';

interface AiSettingsModalProps {
  onClose: () => void;
  unlockAll: boolean;
  onToggleUnlockAll: (val: boolean) => void;
}

export const AiSettingsModal: React.FC<AiSettingsModalProps> = ({
  onClose,
  unlockAll,
  onToggleUnlockAll,
}) => {
  const initial = loadAiConfig();
  const [provider, setProvider] = useState<AiProvider>(initial.provider);
  const [apiKey, setApiKey] = useState(initial.apiKey);
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = () => {
    const cfg: AiConfig = { provider, apiKey: apiKey.trim() };
    saveAiConfig(cfg);
    setSavedMsg('Đã lưu cấu hình AI!');
    setTimeout(() => {
      setSavedMsg('');
      onClose();
    }, 700);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Cấu hình AI miễn phí">
      <div className="modal-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: '#0369a1' }}>
            🤖 Kết nối AI Chấm Nói & Viết (Free)
          </h2>
          <button
            onClick={onClose}
            style={{
              width: 34,
              height: 34,
              borderRadius: '999px',
              border: 'none',
              background: '#ef4444',
              color: '#fff',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>

        <p style={{ fontSize: '0.88rem', color: '#475569', marginTop: 0 }}>
          App mặc định chạy <strong>Smart Local Coach</strong> hoàn toàn miễn phí không cần key. Nếu muốn AI chấm sâu
          như giáo viên bản xứ, chị có thể gắn 1 trong 3 API miễn phí sau (key lưu ngay trên trình duyệt của chị):
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 800 }}>
            Chọn nguồn AI:
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value as AiProvider)}
              style={{
                width: '100%',
                marginTop: 6,
                padding: '10px 12px',
                borderRadius: 12,
                border: '2px solid #cbd5e1',
                fontWeight: 700,
                fontSize: '0.9rem',
              }}
            >
              <option value="local">Smart Local Coach (Mặc định • 0đ • Không cần Key)</option>
              <option value="groq">Groq Free API (Llama 3.1 • Siêu nhanh • console.groq.com)</option>
              <option value="gemini">Google Gemini Free API (Gemini 2.0 Flash • aistudio.google.com)</option>
              <option value="openrouter">OpenRouter Free Models (openrouter.ai)</option>
            </select>
          </label>

          {provider !== 'local' && (
            <label style={{ fontSize: '0.85rem', fontWeight: 800 }}>
              API Key (Miễn phí):
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Dán API Key của bạn vào đây..."
                style={{
                  width: '100%',
                  marginTop: 6,
                  padding: '10px 12px',
                  borderRadius: 12,
                  border: '2px solid #cbd5e1',
                  fontSize: '0.9rem',
                }}
              />
            </label>
          )}
        </div>

        <div
          style={{
            background: '#f0f9ff',
            border: '2px solid #bae6fd',
            borderRadius: 14,
            padding: 12,
            marginBottom: 16,
          }}
        >
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '0.86rem', fontWeight: 700 }}>
            <input
              type="checkbox"
              checked={unlockAll}
              onChange={(e) => onToggleUnlockAll(e.target.checked)}
              style={{ width: 18, height: 18 }}
            />
            <span>Chế độ Xem trước: Mở khóa tất cả 6 Level (để test nhanh mọi trình độ)</span>
          </label>
        </div>

        {savedMsg && (
          <div style={{ color: '#16a34a', fontWeight: 800, fontSize: '0.88rem', marginBottom: 10 }}>{savedMsg}</div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button onClick={onClose} className="btn-3d btn-blue" style={{ padding: '9px 18px' }}>
            Đóng
          </button>
          <button onClick={handleSave} className="btn-3d btn-green" style={{ padding: '9px 20px' }}>
            Lưu cài đặt ✓
          </button>
        </div>
      </div>
    </div>
  );
};
