// screen-wardrobe.jsx — Wardrobe screen showing full outfits (套装)

function WardrobeScreen({ onOutfitTap, onTabChange, onUploadEntry, avatarConfig={} }) {
  const [activeCategory, setActiveCategory] = React.useState('all');
  const { outfits, collections } = useAppStateSnapshot();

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

  const filtered = activeCategory === 'all' ? outfitSets : outfitSets.filter(i => i.category === activeCategory);

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', background:COLORS.page, fontFamily:FONT }}>
      <AppStatusBar />

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'6px 20px 8px' }}>
        <span style={{ fontWeight:700, fontSize:18, color:COLORS.dark }}>我的衣橱</span>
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

          {/* Add new outfit */}
          <div onClick={onUploadEntry} style={{ cursor:'pointer' }}>
            <div style={{ aspectRatio:'3/5', borderRadius:14, background:COLORS.white, border:`2px dashed ${COLORS.border}`, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:6 }}>
              {IC.plus(COLORS.textMuted, 28)}
              <span style={{ fontSize:11, color:COLORS.textMuted }}>添加套装</span>
            </div>
          </div>
        </div>
      </div>

      <TabBar active="wardrobe" onChange={onTabChange} />
    </div>
  );
}

Object.assign(window, { WardrobeScreen });
