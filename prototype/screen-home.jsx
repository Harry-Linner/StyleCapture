// screen-home.jsx — Home / Digital wardrobe screen

function HomeScreen({ onOutfitTap, onTabChange, avatarConfig = {} }) {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.page, fontFamily: FONT }}>
      <AppStatusBar />

      {/* Profile header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 20px 8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 40, height: 40, borderRadius: 20, background: 'linear-gradient(135deg,#E0D4FC,#FBCFE8)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <ChibiAvatar size={36} hairStyle={avatarConfig.hair || 0} hasGlasses={avatarConfig.glasses || false} skinIdx={avatarConfig.skin || 0} showFull={false} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontWeight: 700, fontSize: 16, color: COLORS.dark }}>小甜甜</span>
            </div>
            <span style={{ fontSize: 11, color: COLORS.white, background: 'linear-gradient(90deg,#8B5CF6,#A78BFA)', padding: '1px 8px', borderRadius: 8, fontWeight: 600 }}>Lv.3</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {IC.bell(COLORS.textSec, 22)}
          {IC.grid(COLORS.textSec, 22)}
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {/* Character display area */}
        <div style={{ position: 'relative', margin: '0 16px 12px', borderRadius: 20, overflow: 'hidden', minHeight: 220, border: '1px solid #F0ECF5' }}>
          {/* Wardrobe background photo */}
          <img src="images/wardrobe-bg.png" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.88 }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(248,245,255,0.18) 100%)' }} />
          <Sparkles count={4} />
          <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', minHeight: 220 }}>
            <ChibiAvatar size={200} hairStyle={avatarConfig.hair || 0} hasGlasses={avatarConfig.glasses || false} skinIdx={avatarConfig.skin || 0} outfitIdx={0} showFull={true} />
          </div>
          {/* Save avatar button */}
          <div style={{ position: 'absolute', bottom: 12, right: 12, background: COLORS.white, borderRadius: 12, padding: '6px 12px', fontSize: 12, color: COLORS.green, fontWeight: 600, boxShadow: '0 2px 8px rgba(0,0,0,0.10)', display: 'flex', alignItems: 'center', gap: 4, zIndex: 2 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill={COLORS.green}><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" /></svg>
            保存形象
          </div>
        </div>

        {/* Wardrobe section */}
        <div style={{ padding: '0 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontWeight: 700, fontSize: 16, color: COLORS.dark }}>我的穿搭 <span style={{ color: COLORS.textMuted, fontWeight: 400 }}>({MOCK_OUTFITS.length * 6})</span></span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', padding: '4px 10px', borderRadius: 12, background: COLORS.white }}>
              {IC.filter(COLORS.textSec, 14)}
              <span style={{ fontSize: 13, color: COLORS.textSec }}>筛选</span>
            </div>
          </div>

          {/* Outfit grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, paddingBottom: 20 }}>
            {MOCK_OUTFITS.map((o) =>
            <OutfitCard key={o.id} outfit={o} onTap={() => onOutfitTap && onOutfitTap(o)} />
            )}
          </div>
        </div>
      </div>

      <TabBar active="home" onChange={onTabChange} />
    </div>);

}

Object.assign(window, { HomeScreen });
