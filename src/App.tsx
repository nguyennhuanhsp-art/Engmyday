import React, { useEffect, useState } from 'react';
import { CURRICULUM, type LevelData, type SkillKey, SKILLS_META } from './data/curriculum';
import { RobloxAvatar, RobloxPetSVG } from './components/RobloxAvatar';
import { SkillLesson } from './components/SkillLesson';
import { AiSettingsModal } from './components/AiSettingsModal';
import { ProfileSyncModal } from './components/ProfileSyncModal';
import {
  type KidProfile,
  loadProfileStore,
  type ProfileStoreState,
  saveProfileStore,
} from './services/profileStore';
import { isSupabaseConfigured, pullProfilesFromCloud, pushProfileToCloud } from './services/cloudSync';
import {
  Lock,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  Trophy,
  Headphones,
  Mic,
  BookOpen,
  PenTool,
  UserCheck,
} from 'lucide-react';

const SKILL_ICONS: Record<SkillKey, React.ReactNode> = {
  listening: <Headphones size={24} />,
  speaking: <Mic size={24} />,
  reading: <BookOpen size={24} />,
  writing: <PenTool size={24} />,
};

export function App() {
  const [store, setStore] = useState<ProfileStoreState>(loadProfileStore);
  const [view, setView] = useState<'lobby' | 'hub' | 'lesson'>('lobby');
  const [activeLevelId, setActiveLevelId] = useState<number>(1);
  const [activeSkill, setActiveSkill] = useState<SkillKey>('listening');
  const [showAiModal, setShowAiModal] = useState(false);
  const [showPetsModal, setShowPetsModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
    saveProfileStore(store);
  }, [store]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    pullProfilesFromCloud().then((res) => {
      if (res.ok && res.profiles && res.profiles.length > 0) {
        handleMergeCloudProfiles(res.profiles);
      }
    });
  }, []);

  const activeProfile: KidProfile =
    store.profiles.find((p) => p.id === store.activeProfileId) || store.profiles[0];

  const updateActiveProfile = (updater: (prev: KidProfile) => KidProfile) => {
    setStore((prev) => {
      const updatedProfiles = prev.profiles.map((p) =>
        p.id === activeProfile.id ? updater(p) : p
      );
      const nextActive = updatedProfiles.find((p) => p.id === activeProfile.id);
      if (nextActive && isSupabaseConfigured()) {
        pushProfileToCloud(nextActive).catch(() => {});
      }
      return { ...prev, profiles: updatedProfiles };
    });
  };

  const handleCreateOrUpdateProfile = (profile: KidProfile) => {
    setStore((prev) => {
      const exists = prev.profiles.some((p) => p.id === profile.id);
      const profiles = exists
        ? prev.profiles.map((p) => (p.id === profile.id ? profile : p))
        : [...prev.profiles, profile];
      if (isSupabaseConfigured()) {
        pushProfileToCloud(profile).catch(() => {});
      }
      return { ...prev, profiles };
    });
  };

  const handleMergeCloudProfiles = (cloudProfiles: KidProfile[]) => {
    setStore((prev) => {
      const map = new Map<string, KidProfile>();
      prev.profiles.forEach((p) => map.set(p.id, p));
      cloudProfiles.forEach((cp) => {
        const local = map.get(cp.id);
        if (!local || new Date(cp.updatedAt).getTime() >= new Date(local.updatedAt).getTime()) {
          map.set(cp.id, cp);
        }
      });
      return { ...prev, profiles: Array.from(map.values()) };
    });
  };

  const isLevelUnlocked = (lvlId: number): boolean => {
    if (activeProfile.unlockAllPreview || lvlId === 1) return true;
    const prevDone = activeProfile.completedSkills[lvlId - 1] || [];
    return prevDone.length >= 4;
  };

  const unlockedPets = CURRICULUM.filter(
    (lvl) => (activeProfile.completedSkills[lvl.id] || []).length >= 4
  ).map((lvl) => lvl.rewardPet);

  const activeLevel: LevelData =
    CURRICULUM.find((l) => l.id === activeLevelId) || CURRICULUM[0];

  const activeCompleted = activeProfile.completedSkills[activeLevel.id] || [];
  const allFourDone = activeCompleted.length >= 4;

  const handleSaveMidLesson = (nextIdx: number) => {
    const key = `${activeLevel.id}_${activeSkill}`;
    updateActiveProfile((p) => ({
      ...p,
      inProgress: { ...p.inProgress, [key]: nextIdx },
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleCompleteSkill = (earnedGems: number) => {
    updateActiveProfile((p) => {
      const currentList = p.completedSkills[activeLevel.id] || [];
      const updatedList = currentList.includes(activeSkill)
        ? currentList
        : [...currentList, activeSkill];
      return {
        ...p,
        gems: p.gems + earnedGems,
        completedSkills: {
          ...p.completedSkills,
          [activeLevel.id]: updatedList,
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  return (
    <div className="app-shell stud-bg">
      {/* Top Sticky Header */}
      <header className="top-header">
        <div className="top-header-inner">
          <button
            onClick={() => setView('lobby')}
            className="brand-btn"
            aria-label="Về màn hình chính"
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: '#0369a1',
                border: '3px solid #fff3c4',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <RobloxAvatar variant={activeProfile.avatar} size={38} />
            </div>
            <div>
              <div className="brand-title">
                Eng<span>MyDay</span>
              </div>
              <div className="brand-sub">4 Kỹ năng song song • Phong cách Roblox</div>
            </div>
          </button>

          {/* Peeking Roblox Characters (Desktop) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: 4,
              marginBottom: -12,
            }}
            aria-hidden="true"
          >
            <RobloxAvatar variant="explorer" size={40} />
            <RobloxAvatar variant="dj" size={44} />
            <RobloxAvatar variant="master" size={40} />
          </div>

          <div className="hud-pills">
            <button
              onClick={() => setShowProfileModal(true)}
              className="hud-pill"
              style={{ background: '#16a34a', boxShadow: '0 3px 0 #15803d' }}
              title="Lưu tên bé, đổi hồ sơ hoặc đồng bộ nhiều máy"
            >
              <UserCheck size={15} />
              <span>{activeProfile.name}</span>
            </button>
            <div className="hud-pill" title="Kim cương tích lũy">
              <span>💎</span>
              <span>{activeProfile.gems}</span>
            </div>
            <button onClick={() => setShowPetsModal(true)} className="hud-pill">
              <Trophy size={15} />
              <span>Pets: {unlockedPets.length}/6</span>
            </button>
            <button onClick={() => setShowAiModal(true)} className="hud-pill ai-pill">
              <Sparkles size={15} />
              <span>AI Free</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Stage */}
      <main className="main-stage">
        {view === 'lobby' && (
          <section className="game-panel">
            <div className="panel-header">
              <h1 className="panel-title">Chọn Level để bắt đầu!</h1>
              <p className="panel-subtitle">
                Không phân biệt lớp — Hoàn thành cả <strong>4 kỹ năng (Nghe • Nói • Đọc • Viết)</strong> để mở khóa gói Level tiếp theo.
              </p>
            </div>

            {/* Active Kid Banner + Save Name / Switch Profile button */}
            <div
              style={{
                background: 'rgba(3, 105, 161, 0.85)',
                border: '3px solid #fff3c4',
                borderRadius: 18,
                padding: '10px 14px',
                marginBottom: 16,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                color: '#ffffff',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <RobloxAvatar variant={activeProfile.avatar} size={38} />
                <div>
                  <div style={{ fontSize: '0.78rem', color: '#bae6fd', fontWeight: 800 }}>
                    Hồ sơ đang học:
                  </div>
                  <div style={{ fontSize: '1.02rem', fontWeight: 900, color: '#fef08a' }}>
                    {activeProfile.name}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowProfileModal(true)}
                className="btn-3d btn-gold"
              >
                👤 Lưu tên / Đổi bé / Đồng bộ
              </button>
            </div>

            <div className="level-list">
              {CURRICULUM.map((lvl) => {
                const unlocked = isLevelUnlocked(lvl.id);
                const doneCount = (activeProfile.completedSkills[lvl.id] || []).length;
                const pct = Math.round((doneCount / 4) * 100);

                return (
                  <button
                    key={lvl.id}
                    disabled={!unlocked}
                    onClick={() => {
                      setActiveLevelId(lvl.id);
                      setView('hub');
                    }}
                    className={`level-card ${unlocked ? '' : 'locked'}`}
                  >
                    <div className="level-card-left">
                      <div className="avatar-badge">
                        <RobloxAvatar variant={lvl.avatarVariant} size={48} />
                      </div>
                      <div className="level-info">
                        <h2 className="level-title">
                          {lvl.title}{' '}
                          <span
                            style={{
                              fontSize: '0.75rem',
                              background: 'rgba(255,255,255,0.22)',
                              padding: '2px 8px',
                              borderRadius: 999,
                              marginLeft: 6,
                            }}
                          >
                            {lvl.cefr}
                          </span>
                        </h2>
                        <p className="level-desc">{lvl.subtitle}</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="mini-progress-track">
                            <div className="mini-progress-fill" style={{ width: `${pct}%` }} />
                          </div>
                          <span style={{ fontSize: '0.78rem', fontWeight: 800 }}>
                            {doneCount}/4 kỹ năng
                          </span>
                        </div>
                      </div>
                    </div>

                    <div style={{ flexShrink: 0 }}>
                      {unlocked ? (
                        <span className="btn-3d btn-green" style={{ padding: '8px 16px', fontSize: '0.88rem' }}>
                          {doneCount === 4 ? 'Đã xong ✓' : 'Vào luyện →'}
                        </span>
                      ) : (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            background: 'rgba(15, 23, 42, 0.35)',
                            padding: '8px 14px',
                            borderRadius: 999,
                            fontSize: '0.82rem',
                            fontWeight: 800,
                          }}
                        >
                          <Lock size={15} /> Đạt Level {lvl.id - 1}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mobile Install Guide Note */}
            <div
              style={{
                marginTop: 20,
                background: 'rgba(3, 105, 161, 0.72)',
                border: '3px solid #fff3c4',
                borderRadius: 20,
                padding: '14px 16px',
                color: '#ffffff',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.02rem',
                  fontWeight: 700,
                  color: '#fef08a',
                  marginBottom: 8,
                  lineHeight: 1.4,
                }}
              >
                📲 Muốn cài App về máy? Bấm <strong>...</strong> ở góc màn hình, chọn{' '}
                <strong>Mở bằng trình duyệt</strong>, rồi cài <strong>Thêm vào màn hình</strong>.
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 10,
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  color: '#e0f2fe',
                }}
              >
                <div style={{ background: 'rgba(0, 35, 70, 0.28)', borderRadius: 12, padding: '10px 12px' }}>
                  <strong style={{ color: '#ffffff' }}>🍎 iPhone (Safari):</strong> Bấm nút{' '}
                  <strong>Chia sẻ (Share ⬆️)</strong> ở thanh dưới → chọn{' '}
                  <strong>Thêm vào MH chính (Add to Home Screen)</strong> → bấm <strong>Thêm</strong>.
                </div>
                <div style={{ background: 'rgba(0, 35, 70, 0.28)', borderRadius: 12, padding: '10px 12px' }}>
                  <strong style={{ color: '#ffffff' }}>🤖 Android (Chrome):</strong> Bấm menu{' '}
                  <strong>⋮</strong> góc trên bên phải → chọn{' '}
                  <strong>Cài đặt ứng dụng (Install app)</strong> hoặc <strong>Thêm vào màn hình chính</strong>.
                </div>
              </div>
            </div>
          </section>
        )}

        {view === 'hub' && (
          <section className="game-panel">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                marginBottom: 18,
              }}
            >
              <div>
                <button
                  onClick={() => setView('lobby')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#fef08a',
                    fontWeight: 800,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: 0,
                    marginBottom: 4,
                  }}
                >
                  <ArrowLeft size={16} /> Quay lại danh sách Level
                </button>
                <h1 className="panel-title" style={{ textAlign: 'left', margin: 0 }}>
                  {activeLevel.title} — 4 Kỹ Năng Song Song
                </h1>
              </div>

              <div
                style={{
                  background: '#0369a1',
                  border: '3px solid #fff3c4',
                  borderRadius: 18,
                  padding: '8px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  color: '#fff',
                }}
              >
                <RobloxAvatar variant={activeLevel.avatarVariant} size={42} />
                <div style={{ fontSize: '0.82rem', fontWeight: 800 }}>
                  <div>{activeProfile.name}</div>
                  <div style={{ color: '#a3e635', fontSize: '0.95rem' }}>
                    {activeCompleted.length}/4 kỹ năng đạt
                  </div>
                </div>
              </div>
            </div>

            {allFourDone && (
              <div
                style={{
                  background: 'linear-gradient(90deg, #fef08a, #fde047)',
                  border: '3px solid #ffffff',
                  borderRadius: 18,
                  padding: '12px 16px',
                  marginBottom: 16,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  color: '#713f12',
                  fontWeight: 800,
                }}
              >
                <span>
                  🎉 Tuyệt vời {activeProfile.name}! Bạn đã hoàn thành cả 4 kỹ năng và mở khóa Pet{' '}
                  <strong>{activeLevel.rewardPet.name}</strong>!
                </span>
                {activeLevel.id < CURRICULUM.length && (
                  <button
                    onClick={() => setActiveLevelId(activeLevel.id + 1)}
                    className="btn-3d btn-green"
                  >
                    Sang Level {activeLevel.id + 1} →
                  </button>
                )}
              </div>
            )}

            <div className="skills-grid">
              {SKILLS_META.map((sk) => {
                const done = activeCompleted.includes(sk.key);
                const savedIdx = activeProfile.inProgress[`${activeLevel.id}_${sk.key}`] || 0;
                const totalQ = activeLevel[sk.key].length;
                return (
                  <button
                    key={sk.key}
                    onClick={() => {
                      setActiveSkill(sk.key);
                      setView('lesson');
                    }}
                    className={`skill-card ${done ? 'completed' : ''}`}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="skill-icon-box" style={{ background: sk.color }}>
                        {SKILL_ICONS[sk.key]}
                      </div>
                      <div>
                        <div
                          style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: '1.15rem',
                            fontWeight: 700,
                            color: '#0f172a',
                          }}
                        >
                          {sk.emoji} {sk.title} ({sk.viTitle})
                        </div>
                        <div style={{ fontSize: '0.84rem', color: '#475569', fontWeight: 700 }}>
                          {sk.desc}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingTop: 8,
                        borderTop: '2px solid #f1f5f9',
                      }}
                    >
                      {done ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            color: '#16a34a',
                            fontWeight: 900,
                            fontSize: '0.86rem',
                          }}
                        >
                          <CheckCircle2 size={17} /> Đã hoàn thành
                        </span>
                      ) : savedIdx > 0 ? (
                        <span style={{ color: '#0284c7', fontWeight: 800, fontSize: '0.84rem' }}>
                          Đang làm dở: câu {savedIdx + 1}/{totalQ}
                        </span>
                      ) : (
                        <span style={{ color: '#64748b', fontWeight: 800, fontSize: '0.84rem' }}>
                          {totalQ} bài tập tương tác
                        </span>
                      )}

                      <span className="btn-3d btn-green" style={{ padding: '6px 14px', fontSize: '0.82rem' }}>
                        {done ? 'Luyện lại' : savedIdx > 0 ? 'Học tiếp →' : 'Bắt đầu →'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {view === 'lesson' && (
          <SkillLesson
            level={activeLevel}
            skillKey={activeSkill}
            initialIndex={activeProfile.inProgress[`${activeLevel.id}_${activeSkill}`] || 0}
            onSaveProgress={handleSaveMidLesson}
            onExit={() => setView('hub')}
            onCompleteSkill={handleCompleteSkill}
          />
        )}
      </main>

      {/* Bottom Game HUD */}
      <footer className="bottom-hud">
        <div className="bottom-hud-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button onClick={() => setView('lobby')} className="btn-3d btn-blue" style={{ padding: '6px 14px', fontSize: '0.82rem' }}>
              🗺️ 6 Levels
            </button>
            <span>
              Bé: <strong>{activeProfile.name}</strong> • {activeLevel.title}
            </span>
          </div>
          <div>Lộ trình song song: Nghe • Nói (AI) • Đọc • Viết (AI)</div>
        </div>
      </footer>

      {/* Profile & Sync Modal */}
      {showProfileModal && (
        <ProfileSyncModal
          profiles={store.profiles}
          activeProfile={activeProfile}
          onSelectProfile={(id) => setStore((prev) => ({ ...prev, activeProfileId: id }))}
          onCreateOrUpdateProfile={handleCreateOrUpdateProfile}
          onMergeCloudProfiles={handleMergeCloudProfiles}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {/* AI Settings Modal */}
      {showAiModal && (
        <AiSettingsModal
          onClose={() => setShowAiModal(false)}
          unlockAll={activeProfile.unlockAllPreview}
          onToggleUnlockAll={(val) =>
            updateActiveProfile((p) => ({ ...p, unlockAllPreview: val }))
          }
        />
      )}

      {/* Roblox Pets Collection Modal */}
      {showPetsModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Bộ sưu tập Pets">
          <div className="modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: '#0369a1' }}>
                🐾 Bộ Sưu Tập Pets của {activeProfile.name}
              </h2>
              <button
                onClick={() => setShowPetsModal(false)}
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
            <p style={{ fontSize: '0.86rem', color: '#475569', marginTop: 0 }}>
              Hoàn thành cả 4 kỹ năng của mỗi Level để mở khóa Pet đồng hành và mở gói Level tiếp theo!
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 10,
                marginBottom: 16,
              }}
            >
              {CURRICULUM.map((lvl) => {
                const owned = (activeProfile.completedSkills[lvl.id] || []).length >= 4;
                return (
                  <div
                    key={lvl.id}
                    style={{
                      borderRadius: 16,
                      padding: 12,
                      textAlign: 'center',
                      border: owned ? '3px solid #22c55e' : '2px solid #cbd5e1',
                      background: owned ? '#f0fdf4' : '#f8fafc',
                      opacity: owned ? 1 : 0.55,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}>
                      {owned ? <RobloxPetSVG id={lvl.rewardPet.id} size={46} /> : <Lock size={34} color="#64748b" />}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.82rem' }}>{lvl.rewardPet.name}</div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Level {lvl.id}</div>
                  </div>
                );
              })}
            </div>
            <button onClick={() => setShowPetsModal(false)} className="btn-3d btn-green" style={{ width: '100%' }}>
              Tiếp tục luyện tập →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
