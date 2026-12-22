import React, { useState } from 'react';
import {
  type AvatarVariant,
  createNewProfile,
  decodeProfileSyncCode,
  encodeProfileSyncCode,
  type KidProfile,
} from '../services/profileStore';
import {
  isSupabaseConfigured,
  loadSupabaseConfig,
  pullProfilesFromCloud,
  pushProfileToCloud,
  saveSupabaseConfig,
} from '../services/cloudSync';
import { RobloxAvatar } from './RobloxAvatar';

interface ProfileSyncModalProps {
  profiles: KidProfile[];
  activeProfile: KidProfile;
  onSelectProfile: (id: string) => void;
  onCreateOrUpdateProfile: (profile: KidProfile) => void;
  onMergeCloudProfiles: (profiles: KidProfile[]) => void;
  onClose: () => void;
}

const AVATAR_CHOICES: AvatarVariant[] = ['noob', 'explorer', 'knight', 'builder', 'dj', 'master'];

export const ProfileSyncModal: React.FC<ProfileSyncModalProps> = ({
  profiles,
  activeProfile,
  onSelectProfile,
  onCreateOrUpdateProfile,
  onMergeCloudProfiles,
  onClose,
}) => {
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState<AvatarVariant>('explorer');
  const [renameText, setRenameText] = useState(activeProfile.name);
  const [syncTab, setSyncTab] = useState<'code' | 'supabase'>('supabase');

  // Sync code state
  const [importCode, setImportCode] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Supabase state
  const initialSb = loadSupabaseConfig();
  const [sbUrl, setSbUrl] = useState(initialSb.url);
  const [sbKey, setSbKey] = useState(initialSb.anonKey);
  const [sbBusy, setSbBusy] = useState(false);

  const showStatus = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3500);
  };

  const handleRenameCurrent = () => {
    if (!renameText.trim()) return;
    onCreateOrUpdateProfile({
      ...activeProfile,
      name: renameText.trim(),
      updatedAt: new Date().toISOString(),
    });
    showStatus(`✅ Đã lưu tên "${renameText.trim()}"!`);
  };

  const handleAddKid = () => {
    if (!newName.trim()) return;
    const created = createNewProfile(newName.trim(), newAvatar);
    onCreateOrUpdateProfile(created);
    onSelectProfile(created.id);
    setNewName('');
    setRenameText(created.name);
    showStatus(`🎉 Đã tạo hồ sơ cho ${created.name}!`);
  };

  const handleCopyCode = async () => {
    const code = encodeProfileSyncCode(activeProfile);
    try {
      await navigator.clipboard.writeText(code);
      showStatus('📋 Đã copy mã đồng bộ! Dán mã này sang máy khác nhé.');
    } catch {
      setImportCode(code);
      showStatus('Hãy copy mã ở ô bên dưới.');
    }
  };

  const handleImportCode = () => {
    const decoded = decodeProfileSyncCode(importCode);
    if (!decoded) {
      showStatus('❌ Mã đồng bộ không hợp lệ.');
      return;
    }
    onCreateOrUpdateProfile(decoded);
    onSelectProfile(decoded.id);
    setImportCode('');
    setRenameText(decoded.name);
    showStatus(`✅ Đã đồng bộ hồ sơ "${decoded.name}" thành công!`);
  };

  const handleSaveSupabase = () => {
    saveSupabaseConfig({ url: sbUrl, anonKey: sbKey });
    showStatus('✅ Đã lưu cấu hình Supabase!');
  };

  const handlePushCloud = async () => {
    setSbBusy(true);
    const res = await pushProfileToCloud(activeProfile);
    setSbBusy(false);
    if (res.ok) showStatus(`☁️ Đã lưu "${activeProfile.name}" lên Supabase Cloud!`);
    else showStatus(`❌ Lỗi đẩy Cloud: ${res.error}`);
  };

  const handlePullCloud = async () => {
    setSbBusy(true);
    const res = await pullProfilesFromCloud();
    setSbBusy(false);
    if (res.ok && res.profiles) {
      onMergeCloudProfiles(res.profiles);
      showStatus(`☁️ Đã tải ${res.profiles.length} hồ sơ từ Supabase Cloud!`);
    } else {
      showStatus(`❌ Lỗi tải Cloud: ${res.error}`);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Hồ sơ bé và đồng bộ">
      <div className="modal-card" style={{ maxWidth: 580 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: '#0369a1' }}>
            👤 Hồ Sơ Bé & Đồng Bộ Nhiều Máy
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

        {statusMsg && (
          <div
            style={{
              background: '#f0fdf4',
              border: '2px solid #86efac',
              color: '#166534',
              borderRadius: 12,
              padding: '8px 12px',
              fontWeight: 800,
              fontSize: '0.86rem',
              marginBottom: 12,
            }}
          >
            {statusMsg}
          </div>
        )}

        {/* Rename current profile */}
        <div style={{ background: '#f0f9ff', border: '2px solid #bae6fd', borderRadius: 16, padding: 12, marginBottom: 14 }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0369a1', marginBottom: 6 }}>
            Đang học: <strong>{activeProfile.name}</strong> (Đổi tên để dễ nhận biết)
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="text"
              value={renameText}
              onChange={(e) => setRenameText(e.target.value)}
              placeholder="Nhập tên bé..."
              style={{
                flex: 1,
                minWidth: 160,
                padding: '8px 12px',
                borderRadius: 10,
                border: '2px solid #cbd5e1',
                fontWeight: 700,
              }}
            />
            <button onClick={handleRenameCurrent} className="btn-3d btn-green" style={{ padding: '8px 16px', fontSize: '0.84rem' }}>
              💾 Lưu tên bé
            </button>
          </div>
        </div>

        {/* Switch among saved profiles */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 800, marginBottom: 8 }}>
            Chọn bé đang học trên máy này ({profiles.length} hồ sơ):
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
            {profiles.map((p) => {
              const isAct = p.id === activeProfile.id;
              const doneSkills = Object.values(p.completedSkills).reduce((sum, arr) => sum + arr.length, 0);
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    onSelectProfile(p.id);
                    setRenameText(p.name);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 10px',
                    borderRadius: 14,
                    border: isAct ? '3px solid #22c55e' : '2px solid #cbd5e1',
                    background: isAct ? '#f0fdf4' : '#ffffff',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <RobloxAvatar variant={p.avatar} size={34} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 900, fontSize: '0.85rem', color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: '#475569', fontWeight: 700 }}>
                      💎 {p.gems} • {doneSkills}/24 kỹ năng
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Add another kid profile */}
        <div style={{ background: '#fffbeb', border: '2px solid #fde68a', borderRadius: 16, padding: 12, marginBottom: 16 }}>
          <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#92400e', marginBottom: 8 }}>
            ➕ Thêm hồ sơ cho bé khác (cùng dùng 1 máy):
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
            {AVATAR_CHOICES.map((av) => (
              <button
                key={av}
                onClick={() => setNewAvatar(av)}
                style={{
                  padding: 4,
                  borderRadius: 10,
                  border: newAvatar === av ? '3px solid #f59e0b' : '2px solid #e2e8f0',
                  background: '#fff',
                  cursor: 'pointer',
                }}
              >
                <RobloxAvatar variant={av} size={30} />
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ví dụ: Bé Bông, Bé Bin..."
              style={{
                flex: 1,
                minWidth: 160,
                padding: '8px 12px',
                borderRadius: 10,
                border: '2px solid #cbd5e1',
                fontWeight: 700,
              }}
            />
            <button onClick={handleAddKid} className="btn-3d btn-orange" style={{ padding: '8px 16px', fontSize: '0.84rem' }}>
              Tạo hồ sơ mới
            </button>
          </div>
        </div>

        {/* Cross-device sync */}
        <div style={{ borderTop: '2px solid #e2e8f0', paddingTop: 14 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button
              onClick={() => setSyncTab('code')}
              className={`btn-3d ${syncTab === 'code' ? 'btn-blue' : 'btn-gold'}`}
              style={{ padding: '7px 14px', fontSize: '0.82rem' }}
            >
              🔑 Mã Đồng Bộ Nhanh
            </button>
            <button
              onClick={() => setSyncTab('supabase')}
              className={`btn-3d ${syncTab === 'supabase' ? 'btn-blue' : 'btn-gold'}`}
              style={{ padding: '7px 14px', fontSize: '0.82rem' }}
            >
              ☁️ Đồng Bộ Cloud (Supabase)
            </button>
          </div>

          {syncTab === 'code' ? (
            <div>
              <p style={{ fontSize: '0.82rem', color: '#475569', margin: '0 0 10px' }}>
                Copy mã của <strong>{activeProfile.name}</strong> gửi qua Zalo/Messenger để chuyển tiến độ sang iPad hoặc điện thoại khác:
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <button onClick={handleCopyCode} className="btn-3d btn-green" style={{ padding: '8px 14px', fontSize: '0.82rem' }}>
                  📋 Copy mã của {activeProfile.name}
                </button>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input
                  type="text"
                  value={importCode}
                  onChange={(e) => setImportCode(e.target.value)}
                  placeholder="Dán mã EMD1:... từ máy khác vào đây"
                  style={{
                    flex: 1,
                    minWidth: 180,
                    padding: '8px 12px',
                    borderRadius: 10,
                    border: '2px solid #cbd5e1',
                    fontSize: '0.84rem',
                  }}
                />
                <button onClick={handleImportCode} className="btn-3d btn-blue" style={{ padding: '8px 14px', fontSize: '0.82rem' }}>
                  📥 Nhập mã
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p style={{ fontSize: '0.82rem', color: '#475569', margin: '0 0 10px' }}>
                Kết nối Supabase miễn phí để tự động đồng bộ hồ sơ các bé giữa nhiều thiết bị:
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <button
                  disabled={sbBusy || !isSupabaseConfigured()}
                  onClick={handlePushCloud}
                  className="btn-3d btn-green"
                  style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                >
                  ☁️ Đẩy {activeProfile.name} lên Cloud
                </button>
                <button
                  disabled={sbBusy || !isSupabaseConfigured()}
                  onClick={handlePullCloud}
                  className="btn-3d btn-blue"
                  style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                >
                  ☁️ Tải hồ sơ từ Cloud
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, background: '#f8fafc', padding: 10, borderRadius: 12 }}>
                <input
                  type="text"
                  value={sbUrl}
                  onChange={(e) => setSbUrl(e.target.value)}
                  placeholder="Supabase Project URL (https://xxx.supabase.co)"
                  style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.82rem' }}
                />
                <input
                  type="password"
                  value={sbKey}
                  onChange={(e) => setSbKey(e.target.value)}
                  placeholder="Supabase Anon Public Key"
                  style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.82rem' }}
                />
                <button onClick={handleSaveSupabase} className="btn-3d btn-gold" style={{ alignSelf: 'flex-start', padding: '6px 12px', fontSize: '0.78rem' }}>
                  Lưu kết nối Supabase
                </button>
                <details style={{ fontSize: '0.76rem', color: '#475569' }}>
                  <summary style={{ cursor: 'pointer', fontWeight: 800 }}>Xem 1 lệnh SQL tạo bảng trên Supabase</summary>
                  <pre style={{ background: '#0f172a', color: '#e2e8f0', padding: 8, borderRadius: 8, overflowX: 'auto', marginTop: 6 }}>
{`create table engmyday_profiles (
  id text primary key,
  name text not null,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table engmyday_profiles enable row level security;
create policy "public_sync" on engmyday_profiles for all using (true) with check (true);`}
                  </pre>
                </details>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
