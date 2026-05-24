// screen-wardrobe.jsx — Wardrobe screen showing full outfits (套装)

function WardrobeScreen({ onOutfitTap, onTabChange, onUploadEntry, onCameraEntry, avatarConfig={} }) {
  const [activeCategory, setActiveCategory] = React.useState('all');
  const [likedOnly, setLikedOnly] = React.useState(false);
  const { outfits, collections } = useAppStateSnapshot();
  const openCamera = onCameraEntry || onUploadEntry;

  const categories = [
    { id: 'all', label: '全部' },
    { id: 'sweet', label: '甜美系' },
    { id: 'casual', label: '休闲风' },
    { id: 'work', label: '通勤装' },
    { id: 'date', label: '约会装' },
    { id: 'cool', label: '甜酷风' },
  ];

  const outfitSets = React.useMemo(
    () => outfits.map((item) => ({ ...item, category: classifyOutfitCategory(item) })),
    [outfits]
  );

  const filtered = outfitSets
    .filter(i => activeCategory === 'all' ? true : i.category === activeCategory)
    .filter(i => likedOnly ? i.liked : true);

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', background:COLORS.page, fontFamily:FONT }}>
      <AppStatusBar />

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'6px 20px 8px' }}>
        <span style={{ fontWeight:700, fontSize:18, color:COLORS.dark }}>我的衣橱</span>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <button
            onClick={() => setLikedOnly(v => !v)}
            style={{
              display:'flex', alignItems:'center', gap:5,
              border: `1px solid ${likedOnly ? COLORS.primary : COLORS.border}`,
              background: likedOnly ? COLORS.primaryBgDeep : COLORS.white,
              color: likedOnly ? COLORS.primaryDark : COLORS.textSec,
              borderRadius: 999,
              padding: '7px 13px',
              fontFamily: FONT,
              fontSize: 13,
              fontWeight: 600,
              lineHeight: 1,
              boxShadow: '0 4px 12px rgba(124,58,237,0.06)',
              cursor: 'pointer'
            }}
          >
            {IC.filter(likedOnly ? COLORS.primaryDark : COLORS.textSec, 15)}
            筛选
          </button>
          <button
            onClick={openCamera}
            aria-label="拍照识万物"
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              border: 'none',
              background: 'linear-gradient(135deg,#8B5CF6,#7C3AED)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 16px rgba(124,58,237,0.32)',
              cursor: 'pointer'
            }}
          >
            {IC.plus(COLORS.white, 24)}
          </button>
        </div>
      </div>

      {/* Category pills */}
      <div style={{ display:'flex', gap:8, padding:'8px 20px 12px', overflowX:'auto', flexShrink:0 }}>
        {categories.map(c => (
          <div key={c.id} onClick={() => setActiveCategory(c.id)} style={{
            padding:'6px 16px', borderRadius:16, fontSize:13, fontWeight:500, cursor:'pointer',
            background: activeCategory === c.id ? COLORS.primary : COLORS.white,
            color: activeCategory === c.id ? COLORS.white : COLORS.textSec,
            border: `1px solid ${activeCategory === c.id ? COLORS.primary : COLORS.border}`,
            whiteSpace:'nowrap', transition:'all 0.2s',
          }}>
            {c.label}
          </div>
        ))}
      </div>

      <div style={{ flex:1, overflow:'auto', padding:'0 16px' }}>
        {/* Stats bar */}
        <div style={{ display:'flex', gap:12, marginBottom:16 }}>
          {[
            { n: outfitSets.length, l: '套装总数', color: COLORS.primary },
            { n: collections.length, l: '收藏夹', color: COLORS.accent },
            { n: outfitSets.filter((item) => item.savedAt).slice(0, 3).length, l: '最近添加', color: COLORS.green },
          ].map((s, i) => (
            <div key={i} style={{ flex:1, padding:'12px', borderRadius:14, background:COLORS.white, textAlign:'center' }}>
              <div style={{ fontWeight:700, fontSize:18, color:s.color }}>{s.n}</div>
              <div style={{ fontSize:11, color:COLORS.textMuted, marginTop:2 }}>{s.l}</div>
            </div>
          ))}
        </div>

        {/* Outfits grid — 2 columns, each card uses OutfitCard */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(2, 1fr)', gap:12, paddingBottom:20 }}>
          {filtered.map(o => (
            <OutfitCard key={o.id} outfit={o} onTap={() => onOutfitTap && onOutfitTap(o)} />
          ))}

          {/* Add new outfit via 拍照识万物 */}
          <div onClick={openCamera} style={{ cursor:'pointer' }}>
            <div style={{ aspectRatio:'3/5', borderRadius:14, background:COLORS.white, border:`2px dashed ${COLORS.border}`, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:6 }}>
              {IC.plus(COLORS.textMuted, 28)}
              <span style={{ fontSize:11, color:COLORS.textMuted }}>拍照识万物</span>
            </div>
          </div>
        </div>
      </div>

      <TabBar active="wardrobe" onChange={onTabChange} />
    </div>
  );
}

Object.assign(window, { WardrobeScreen });
