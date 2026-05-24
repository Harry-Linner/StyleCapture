// screen-wardrobe.jsx — Wardrobe screen showing full outfits (套装)

function WardrobeScreen({ onOutfitTap, onTabChange, avatarConfig={}, onAddNew }) {
  const [activeCategory, setActiveCategory] = React.useState('all');

  const categories = [
    { id: 'all', label: '全部' },
    { id: 'sweet', label: '甜美系' },
    { id: 'casual', label: '休闲风' },
    { id: 'work', label: '通勤装' },
    { id: 'date', label: '约会装' },
    { id: 'cool', label: '甜酷风' },
  ];

  const outfitSets = [
    { ...MOCK_OUTFITS[0], category: 'sweet' },
    { ...MOCK_OUTFITS[1], category: 'casual' },
    { ...MOCK_OUTFITS[2], category: 'sweet' },
    { ...MOCK_OUTFITS[3], category: 'work' },
    { ...MOCK_OUTFITS[4], category: 'cool' },
    { ...MOCK_OUTFITS[5], category: 'date' },
    { ...MOCK_OUTFITS[6], category: 'date' },
    { ...MOCK_OUTFITS[7], category: 'cool' },
  ];

  const filtered = activeCategory === 'all' ? outfitSets : outfitSets.filter(i => i.category === activeCategory);

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', background:COLORS.page, fontFamily:FONT }}>
      <AppStatusBar />

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'6px 20px 8px' }}>
        <span style={{ fontWeight:700, fontSize:18, color:COLORS.dark }}>我的衣橱</span>
        <div style={{ display:'flex', gap:10, alignItems:'center' }}>
          <div style={{ padding:'5px 12px', borderRadius:12, background:COLORS.white, fontSize:12, color:COLORS.textSec, fontWeight:500, display:'flex', alignItems:'center', gap:4, cursor:'pointer' }}>
            {IC.filter(COLORS.textSec, 14)}
            筛选
          </div>
          <div onClick={() => onAddNew && onAddNew()} style={{ width:32, height:32, borderRadius:16, background:`linear-gradient(135deg, ${COLORS.primary}, ${COLORS.primaryDark})`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
            {IC.plus('#fff', 18)}
          </div>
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
            { n: '5', l: '收藏夹', color: COLORS.accent },
            { n: '3', l: '最近添加', color: COLORS.green },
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
          <div style={{ cursor:'pointer' }}>
            <div style={{ aspectRatio:'1/2', borderRadius:14, background:COLORS.white, border:`2px dashed ${COLORS.border}`, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:6 }}>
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
