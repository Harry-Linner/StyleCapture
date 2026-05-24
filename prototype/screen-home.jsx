// screen-home.jsx — Home / Digital wardrobe screen

function HomeScreen({ onOutfitTap, onTabChange, onUploadEntry, avatarConfig = {} }) {
  const { outfits, currentOutfitId } = useAppStateSnapshot();
  const sortedOutfits = React.useMemo(
    () => outfits.slice().sort((a, b) => String(b.savedAt || '').localeCompare(String(a.savedAt || ''))),
    [outfits]
  );
  const currentOutfit = outfits.find((item) => item.id === currentOutfitId) || sortedOutfits[0] || null;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.page, fontFamily: FONT }}>
      <AppStatusBar />

      {/* Profile header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 20px 8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 40, height: 40, borderRadius: 20, overflow: 'hidden', boxShadow: '0 2px 8px rgba(139,92,246,0.15)' }}>
            <img src={ASSETS.avatars.user} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontWeight: 700, fontSize: 16, color: COLORS.dark }}>小甜甜</span>
            </div>
            <span style={{ fontSize: 11, color: COLORS.white, background: 'linear-gradient(90deg,#8B5CF6,#A78BFA)', padding: '1px 8px', borderRadius: 8, fontWeight: 600 }}>Lv.3</span>
          </div>
        </div>
        <button
          onClick={onUploadEntry}
          style={{
            border: `1px solid ${COLORS.primaryLight}`,
            background: COLORS.white,
            color: COLORS.primaryDark,
            borderRadius: 999,
            padding: '7px 13px',
            fontFamily: FONT,
            fontSize: 13,
            fontWeight: 700,
            lineHeight: 1,
            boxShadow: '0 4px 12px rgba(124,58,237,0.10)',
            cursor: 'pointer'
          }}
        >
          上传入口
        </button>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {/* Character display area */}
        <div style={{ position: 'relative', margin: '0 16px 12px', borderRadius: 20, background: 'linear-gradient(180deg,#FFFFFF 0%,#FBF8FF 50%,#FFF9FC 100%)', padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 220, overflow: 'hidden', border: '1px solid #F0ECF5' }}>
          {/* Background wardrobe illustration */}
          <div style={{ position: 'absolute', right: 12, top: 12, opacity: 0.15 }}>
            <svg width="80" height="120" viewBox="0 0 80 120"><rect x="5" y="10" width="70" height="100" rx="4" fill={COLORS.primary} /><line x1="40" y1="10" x2="40" y2="110" stroke="white" strokeWidth="2" /><circle cx="36" cy="60" r="3" fill="white" /><circle cx="44" cy="60" r="3" fill="white" /><rect x="15" y="0" width="50" height="10" rx="3" fill={COLORS.primary} opacity="0.7" /></svg>
          </div>
          <Sparkles count={4} />
          <OutfitImage outfit={currentOutfit} alt="avatar" style={{ height: 170, maxWidth: '60%', objectFit: 'contain' }} />
          {/* Save avatar button */}
          <div style={{ position: 'absolute', bottom: 12, right: 12, background: COLORS.white, borderRadius: 12, padding: '6px 12px', fontSize: 12, color: COLORS.green, fontWeight: 600, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill={COLORS.green}><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" /></svg>
            保存形象
          </div>
        </div>

        {/* Wardrobe section */}
        <div style={{ padding: '0 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontWeight: 700, fontSize: 16, color: COLORS.dark }}>我的穿搭 <span style={{ color: COLORS.textMuted, fontWeight: 400 }}>({sortedOutfits.length})</span></span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', padding: '4px 10px', borderRadius: 12, background: COLORS.white }}>
              {IC.filter(COLORS.textSec, 14)}
              <span style={{ fontSize: 13, color: COLORS.textSec }}>筛选</span>
            </div>
          </div>

          {/* Outfit grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, paddingBottom: 20 }}>
            {sortedOutfits.map((o) =>
            <OutfitCard key={o.id} outfit={o} onTap={() => onOutfitTap && onOutfitTap(o)} />
            )}
            {sortedOutfits.length === 0 && (
              <div style={{ gridColumn: '1 / -1', padding: '36px 12px', textAlign: 'center', color: COLORS.textMuted, fontSize: 13, background: COLORS.white, borderRadius: 16 }}>
                还没有穿搭，点击右上角上传入口保存第一套。
              </div>
            )}
          </div>
        </div>
      </div>

      <TabBar active="home" onChange={onTabChange} />
    </div>);

}

Object.assign(window, { HomeScreen });
