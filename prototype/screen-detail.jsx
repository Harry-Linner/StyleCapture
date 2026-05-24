// screen-detail.jsx — Outfit detail + Collections screens

/* ─── Outfit Detail Screen ─── */
function DetailScreen({ outfit, onBack, onTabChange }) {
  const [liked, setLiked] = React.useState(outfit?.liked || false);
  if (!outfit) return null;

  const sideActions = [
  { icon: () => liked ? IC.heartFill(COLORS.heart, 20) : IC.heart('#fff', 20), action: () => setLiked(!liked), label: '喜欢' },
  { icon: () => IC.share('#fff', 20), action: () => {}, label: '分享' },
  { icon: () => IC.bookmark('#fff', 20), action: () => {}, label: '收藏' },
  { icon: () => IC.copy('#fff', 20), action: () => {}, label: '复制' }];


  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.page, fontFamily: FONT }}>
      <AppStatusBar />
      <NavHeader title="穿搭详情" onBack={onBack} rightIcon={IC.edit(COLORS.textSec, 20)} />

      <div style={{ flex: 1, overflow: 'auto' }}>
        {/* Outfit display — dual column */}
        <div style={{ margin: '0 16px 16px', display: 'flex', gap: 10 }}>
          {/* Left: pixel art or avatar */}
          <div style={{ flex: 1, position: 'relative', borderRadius: 16, background: 'linear-gradient(180deg,#F3EEFF 0%,#FFF5F9 100%)', padding: '16px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 240, overflow: 'hidden' }}>
            {outfit.pixelPhotoUrl
              ? <img src={outfit.pixelPhotoUrl} style={{ width: '100%', height: '100%', objectFit: 'contain', imageRendering: 'pixelated', position: 'absolute', inset: 0 }} alt="" />
              : <ChibiAvatar size={150} hairStyle={outfit.hair || 0} hasGlasses={false} skinIdx={outfit.skin || 0} outfitIdx={outfit.outfit} showFull={true} />
            }
            <div style={{ display: 'flex', gap: 6, marginTop: 8, position: 'relative', zIndex: 1 }}>
              <span style={{ fontSize: 10, background: COLORS.primaryBgDeep, color: COLORS.primary, padding: '2px 8px', borderRadius: 8, fontWeight: 500 }}>甜美系</span>
              <span style={{ fontSize: 10, background: COLORS.accentLight, color: COLORS.heart, padding: '2px 8px', borderRadius: 8, fontWeight: 500 }}>粉色调</span>
            </div>
            {/* Side action buttons */}
            <div style={{ position: 'absolute', left: 6, top: '50%', transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', gap: 6, zIndex: 2 }}>
              {sideActions.map((a, i) =>
              <div key={i} onClick={a.action} style={{ width: 28, height: 28, borderRadius: 14, background: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  {a.icon()}
                </div>
              )}
            </div>
          </div>
          {/* Right: real outfit photo or placeholder */}
          <div style={{ flex: 1, borderRadius: 16, minHeight: 240, position: 'relative', overflow: 'hidden' }}>
            {outfit.realPhotoUrl ? (
              <>
                <img src={outfit.realPhotoUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                <div style={{ position: 'absolute', top: 8, left: 8, background: 'rgba(0,0,0,0.45)', borderRadius: 8, padding: '3px 10px', fontSize: 10, color: '#fff', fontFamily: FONT }}>真实穿搭</div>
              </>
            ) : (
              <div style={{ width: '100%', height: '100%', background: '#F9FAFB', border: '1.5px dashed #E5E7EB', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <div style={{ width: '100%', height: '100%', position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#FFF5F9 0%,#F3EEFF 50%,#EDE9FE 100%)', opacity: 0.4 }}></div>
                <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none"><rect x="2" y="4" width="20" height="16" rx="3" stroke={COLORS.textMuted} strokeWidth="1.5"/><circle cx="8.5" cy="10" r="2" stroke={COLORS.textMuted} strokeWidth="1.5"/><path d="M2 16l5-4 3 2 5-5 7 7" stroke={COLORS.textMuted} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  <span style={{ fontSize: 11, color: COLORS.textMuted, textAlign: 'center', lineHeight: 1.4 }}>真实穿搭图</span>
                  <span style={{ fontSize: 10, color: COLORS.primary, fontWeight: 500, padding: '3px 10px', borderRadius: 10, background: COLORS.primaryBgDeep, cursor: 'pointer' }}>上传图片</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Source info */}
        <div style={{ padding: '0 20px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill={COLORS.primary}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" /></svg>
              <span style={{ fontSize: 13, color: COLORS.textSec }}>来自{outfit.source}</span>
            </div>
            <span style={{ fontSize: 12, color: COLORS.textMuted }}>2026-{outfit.date} 收藏</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 16, background: 'linear-gradient(135deg,#E0D4FC,#FBCFE8)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              <ChibiAvatar size={28} hairStyle={1} showFull={false} />
            </div>
            <span style={{ fontSize: 14, color: COLORS.dark, fontWeight: 500 }}>{outfit.creator}</span>
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 3 }}>
              {IC.heartFill('#ddd', 14)}
              <span style={{ fontSize: 12, color: COLORS.textMuted }}>{outfit.likes}</span>
            </div>
          </div>
        </div>

        {/* Related products */}
        <div style={{ padding: '0 20px 24px' }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: COLORS.dark, marginBottom: 12 }}>相关商品 <span style={{ color: COLORS.textMuted, fontWeight: 400 }}>({MOCK_PRODUCTS.length})</span></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            {MOCK_PRODUCTS.map((p) =>
            <div key={p.id} style={{ cursor: 'pointer' }}>
                <div style={{ aspectRatio: '1', borderRadius: 12, background: 'linear-gradient(135deg,#F3EEFF,#FFF5F9)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
                  <ChibiAvatar size={48} outfitIdx={p.id % 5} showFull={false} hairStyle={0} />
                </div>
                <div style={{ fontSize: 11, color: COLORS.text, lineHeight: 1.3, marginBottom: 2 }}>{p.name}</div>
                <div style={{ fontSize: 12, color: COLORS.heart, fontWeight: 600 }}>¥{p.price}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom action bar */}
      <div style={{ display: 'flex', gap: 12, padding: '12px 20px 36px', background: COLORS.white, borderTop: `1px solid ${COLORS.border}`, flexShrink: 0 }}>
        <AppButton variant="outline" onClick={() => {}} style={{ flex: 1 }}>
          {IC.bookmark(COLORS.textSec, 16)} 加入收藏夹
        </AppButton>
        <AppButton variant="pink" onClick={() => {}} style={{ flex: 1.2 }}>查看同款</AppButton>
      </div>
    </div>);

}

/* ─── Collections Screen ─── */
function CollectionsScreen({ onBack, onOutfitTap, onTabChange }) {
  const [selectedCol, setSelectedCol] = React.useState(null);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.page, fontFamily: FONT }}>
      <AppStatusBar />
      <NavHeader title="我的收藏夹" onBack={onBack} rightLabel="管理" onRight={() => {}} />

      <div style={{ flex: 1, overflow: 'auto', padding: '0 16px' }}>
        {/* Collections grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
          {/* Create new */}
          <div onClick={() => {}} style={{ cursor: 'pointer' }}>
            <div style={{ aspectRatio: '1', borderRadius: 16, background: COLORS.white, border: `2px dashed ${COLORS.border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              {IC.plus(COLORS.textMuted, 28)}
            </div>
            <div style={{ textAlign: 'center', marginTop: 6, fontSize: 12, color: COLORS.textSec }}>新建收藏夹</div>
          </div>

          {/* Existing collections */}
          {MOCK_COLLECTIONS.map((col) =>
          <div key={col.id} onClick={() => setSelectedCol(selectedCol === col.id ? null : col.id)} style={{ cursor: 'pointer' }}>
              <div style={{ aspectRatio: '1', borderRadius: 16, background: `linear-gradient(135deg, ${col.color}, ${col.color}88)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, position: 'relative', border: selectedCol === col.id ? `2px solid ${COLORS.primary}` : '2px solid transparent', transition: 'border 0.2s' }}>
                <span style={{ fontSize: 28 }}>{col.emoji}</span>
                {/* Small outfit preview */}
                <div style={{ position: 'absolute', bottom: 6, right: 6, width: 28, height: 28, borderRadius: 8, background: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ChibiAvatar size={22} outfitIdx={col.id % 5} showFull={false} />
                </div>
              </div>
              <div style={{ textAlign: 'center', marginTop: 6 }}>
                <div style={{ fontSize: 12, color: COLORS.dark, fontWeight: 500 }}>{col.name}</div>
                <div style={{ fontSize: 11, color: COLORS.textMuted }}>{col.count}套</div>
              </div>
            </div>
          )}
        </div>

        {/* Collection outfits */}
        {selectedCol &&
        <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: COLORS.dark, marginBottom: 12 }}>
              收藏夹内穿搭 <span style={{ color: COLORS.textMuted, fontWeight: 400 }}>({MOCK_COLLECTIONS.find((c) => c.id === selectedCol)?.count || 0})</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, paddingBottom: 20 }}>
              {MOCK_OUTFITS.slice(0, 4).map((o) =>
            <OutfitCard key={o.id} outfit={o} small onTap={() => onOutfitTap && onOutfitTap(o)} />
            )}
              {/* Add more placeholder */}
              <div style={{ aspectRatio: '1', borderRadius: 14, background: COLORS.white, border: `2px dashed ${COLORS.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                {IC.plus(COLORS.textMuted, 24)}
              </div>
            </div>
          </div>
        }
      </div>

      <TabBar active="collections" onChange={onTabChange || ((tab) => { if (tab === 'home') onBack && onBack(); })} />
    </div>);

}

Object.assign(window, { DetailScreen, CollectionsScreen });
