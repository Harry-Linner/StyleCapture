// shared.jsx — Design tokens, icons, chibi avatar, and shared UI components

const COLORS = {
  primary: '#8B5CF6',
  primaryDark: '#7C3AED',
  primaryLight: '#C4B5FD',
  primaryBg: '#F8F5FF',
  primaryBgDeep: '#EDE9FE',
  accent: '#F472B6',
  accentLight: '#FBCFE8',
  dark: '#1E1B2E',
  text: '#1F2937',
  textSec: '#6B7280',
  textMuted: '#9CA3AF',
  card: '#FFFFFF',
  page: '#FAF5FF',
  border: '#E8E5F0',
  heart: '#EC4899',
  white: '#FFFFFF',
  green: '#10B981',
  tagBg: '#EDE9FE'
};

const FONT = '"PingFang SC","Noto Sans SC",-apple-system,"Helvetica Neue",sans-serif';

/* ─── Pixel Art Asset Paths ─── */
const ASSETS = {
  characters: {
    default: 'assets/characters/char_default.png',
    pink_date: 'assets/characters/char_pink_date.png',
    office: 'assets/characters/char_office.png',
    travel: 'assets/characters/char_travel.png',
    graduation: 'assets/characters/char_graduation.png',
  },
  cover: 'assets/cover/cover_main.png',
  nav: {
    home: 'assets/icons/nav/icon_home.png',
    wardrobe: 'assets/icons/nav/icon_wardrobe.png',
    ai: 'assets/icons/nav/icon_ai_friend.png',
    profile: 'assets/icons/nav/icon_profile.png',
  },
  folders: {
    special: 'assets/icons/folders/folder_special_event.png',
    date: 'assets/icons/folders/folder_date.png',
    commute: 'https://pro.filesystem.site/cdn/20260524/0eed2f819dd34e93adb078634c9fb157.png',
    travel: 'assets/icons/folders/folder_travel.png',
    graduation: 'assets/icons/folders/folder_graduation.png',
  },
  avatars: {
    ai: 'https://pro.filesystem.site/cdn/20260524/442506f78b284dba95dce61481b09f74.png',
    user: 'assets/avatars/avatar_user_default.png',
  },
  hairstyles: {
    heads: [
      'assets/hairstyles/hair_0_head.png',  // 长卷发
      'assets/hairstyles/hair_1_head.png',  // 丸子头
      'assets/hairstyles/hair_2_head.png',  // 侧马尾
      'assets/hairstyles/hair_3_head.png',  // 鸭舌帽
    ],
    bodies: [
      'assets/hairstyles/hair_0_body.png',
      'assets/hairstyles/hair_1_body.png',
      'assets/hairstyles/hair_2_body.png',
      'assets/hairstyles/hair_3_body.png',
    ],
  },
};

// Map outfitIdx → character PNG
const OUTFIT_CHAR_MAP = [
  ASSETS.characters.pink_date,    // 0: sweet / date outfits
  ASSETS.characters.travel,       // 1: youthful / casual
  ASSETS.characters.default,      // 2: denim / basic
  ASSETS.characters.office,       // 3: work / formal
  ASSETS.characters.graduation,   // 4: special occasion
];

/* ─── SVG Icons ─── */
const IC = {
  back: (c = '#1F2937', s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M15 19l-7-7 7-7" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  bell: (c = '#1F2937', s = 22) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9z" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /><path d="M13.73 21a2 2 0 01-3.46 0" stroke={c} strokeWidth="1.8" strokeLinecap="round" /></svg>,
  grid: (c = '#1F2937', s = 22) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1.5" stroke={c} strokeWidth="1.8" /><rect x="14" y="3" width="7" height="7" rx="1.5" stroke={c} strokeWidth="1.8" /><rect x="3" y="14" width="7" height="7" rx="1.5" stroke={c} strokeWidth="1.8" /><rect x="14" y="14" width="7" height="7" rx="1.5" stroke={c} strokeWidth="1.8" /></svg>,
  heart: (c = '#D1D5DB', s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  heartFill: (c = COLORS.heart, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" fill={c} /></svg>,
  filter: (c = '#6B7280', s = 16) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M4 6h16M7 12h10M10 18h4" stroke={c} strokeWidth="2" strokeLinecap="round" /></svg>,
  edit: (c = '#6B7280', s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke={c} strokeWidth="1.8" /><path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke={c} strokeWidth="1.8" /></svg>,
  share: (c = '#6B7280', s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  bookmark: (c = '#6B7280', s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  copy: (c = '#6B7280', s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><rect x="9" y="9" width="13" height="13" rx="2" stroke={c} strokeWidth="1.8" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" stroke={c} strokeWidth="1.8" /></svg>,
  send: (c = COLORS.primary, s = 22) => <svg width={s} height={s} viewBox="0 0 24 24" fill={c}><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" /></svg>,
  plus: (c = '#fff', s = 24) => <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke={c} strokeWidth="2.5" strokeLinecap="round" /></svg>,
  home: (c, s = 24) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" stroke={c} strokeWidth="1.8" fill={c === COLORS.primary ? c + '22' : 'none'} /><path d="M9 21V14h6v7" stroke={c} strokeWidth="1.8" /></svg>,
  wardrobe: (c, s = 24) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 2C6.48 2 2 4.5 2 7.5V8l4 3v9h12v-9l4-3v-.5C22 4.5 17.52 2 12 2z" stroke={c} strokeWidth="1.8" fill={c === COLORS.primary ? c + '22' : 'none'} /><circle cx="12" cy="7" r="1" fill={c} /></svg>,
  robot: (c, s = 24) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><rect x="4" y="8" width="16" height="12" rx="3" stroke={c} strokeWidth="1.8" fill={c === COLORS.primary ? c + '22' : 'none'} /><circle cx="9" cy="14" r="2" fill={c} /><circle cx="15" cy="14" r="2" fill={c} /><path d="M12 4v4M10 4h4" stroke={c} strokeWidth="1.8" strokeLinecap="round" /></svg>,
  user: (c, s = 24) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke={c} strokeWidth="1.8" fill={c === COLORS.primary ? c + '22' : 'none'} /><circle cx="12" cy="7" r="4" stroke={c} strokeWidth="1.8" /></svg>,
  hair: (c = '#6B7280', s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 2C8 2 4 5 4 10c0 3 1 5 3 7v3h10v-3c2-2 3-4 3-7 0-5-4-8-8-8z" stroke={c} strokeWidth="1.8" /><path d="M8 6c2-1 6-1 8 0" stroke={c} strokeWidth="1.5" strokeLinecap="round" /></svg>,
  glasses: (c = '#6B7280', s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="7" cy="13" r="4" stroke={c} strokeWidth="1.8" /><circle cx="17" cy="13" r="4" stroke={c} strokeWidth="1.8" /><path d="M11 13h2M3 13H1M23 13h-2" stroke={c} strokeWidth="1.8" strokeLinecap="round" /></svg>,
  palette: (c = '#6B7280', s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke={c} strokeWidth="1.8" /><circle cx="8" cy="10" r="1.5" fill={c} /><circle cx="12" cy="7" r="1.5" fill={c} /><circle cx="16" cy="10" r="1.5" fill={c} /><circle cx="14" cy="15" r="1.5" fill={c} /></svg>,
  star: (c = COLORS.primaryLight, s = 16) => <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" fill={c} opacity="0.7" /></svg>,
  close: (c = '#6B7280', s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke={c} strokeWidth="2" strokeLinecap="round" /></svg>,
  refresh: (c = '#6B7280', s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M1 4v6h6M23 20v-6h-6" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
};

/* ─── Status Bar ─── */
function AppStatusBar() {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px 8px', fontFamily: FONT }}>
      <span style={{ fontWeight: 600, fontSize: 15, color: COLORS.dark }}>9:41</span>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <svg width="17" height="11" viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx="0.6" fill={COLORS.dark} /><rect x="4.5" y="4.5" width="3" height="6.5" rx="0.6" fill={COLORS.dark} /><rect x="9" y="2" width="3" height="9" rx="0.6" fill={COLORS.dark} /><rect x="13.5" y="0" width="3" height="11" rx="0.6" fill={COLORS.dark} /></svg>
        <svg width="15" height="11" viewBox="0 0 15 11"><path d="M7.5 2.8C9.5 2.8 11.2 3.5 12.5 4.7L13.5 3.7C11.9 2.1 9.8 1.1 7.5 1.1S3.1 2.1 1.5 3.7L2.5 4.7C3.8 3.5 5.5 2.8 7.5 2.8z" fill={COLORS.dark} /><path d="M7.5 6C8.6 6 9.6 6.4 10.4 7L11.4 6C10.3 5 8.9 4.3 7.5 4.3S4.7 5 3.6 6L4.6 7C5.4 6.4 6.4 6 7.5 6z" fill={COLORS.dark} /><circle cx="7.5" cy="9.5" r="1.3" fill={COLORS.dark} /></svg>
        <svg width="25" height="12" viewBox="0 0 25 12"><rect x="0.5" y="0.5" width="21" height="11" rx="3" stroke={COLORS.dark} strokeOpacity="0.35" fill="none" /><rect x="2" y="2" width="18" height="8" rx="2" fill={COLORS.dark} /><path d="M23 4v4c.7-.2 1.2-1 1.2-2s-.5-1.8-1.2-2z" fill={COLORS.dark} fillOpacity="0.4" /></svg>
      </div>
    </div>);

}

/* ─── Nav Header ─── */
function NavHeader({ title, onBack, rightLabel, onRight, rightIcon, transparent = false }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 16px 10px', background: transparent ? 'transparent' : COLORS.white, fontFamily: FONT }}>
      {onBack ? <div onClick={onBack} style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>{IC.back()}</div> : <div style={{ width: 36 }}></div>}
      <span style={{ fontWeight: 700, fontSize: 17, color: COLORS.dark, letterSpacing: -0.2 }}>{title}</span>
      {rightLabel ? <div onClick={onRight} style={{ cursor: 'pointer', fontSize: 14, color: COLORS.textSec, fontWeight: 500 }}>{rightIcon || rightLabel}</div> : rightIcon ? <div onClick={onRight} style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>{rightIcon}</div> : <div style={{ width: 36 }}></div>}
    </div>);

}

/* ─── Bottom Tab Bar ─── */
function TabBar({ active = 'home', onChange }) {
  const tabs = [
    { id: 'home', label: '首页', png: ASSETS.nav.home },
    { id: 'wardrobe', label: '衣橱', png: ASSETS.nav.wardrobe },
    { id: 'collections', label: '收藏夹', icon: IC.bookmark },
    { id: 'ai', label: 'AI闺蜜', png: ASSETS.nav.ai },
    { id: 'profile', label: '我的', png: ASSETS.nav.profile },
  ];

  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', padding: '8px 8px 28px', background: COLORS.white, borderTop: `1px solid ${COLORS.border}`, fontFamily: FONT, flexShrink: 0 }}>
      {tabs.map((t) => {
        const isActive = active === t.id;
        const c = isActive ? COLORS.primary : COLORS.textMuted;
        return (
          <div key={t.id} onClick={() => onChange && onChange(t.id)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, cursor: 'pointer', padding: '2px 8px', minWidth: 56 }}>
            <div style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {t.png
                ? <img src={t.png} alt={t.label} style={{ width: 26, height: 26, objectFit: 'contain', opacity: isActive ? 1 : 0.5, transition: 'opacity 0.2s' }} />
                : t.icon(c, 22)
              }
            </div>
            <span style={{ fontSize: 10, color: c, fontWeight: isActive ? 600 : 400 }}>{t.label}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ─── App Button ─── */
function AppButton({ children, variant = 'primary', onClick, fullWidth = false, style = {} }) {
  const base = { fontFamily: FONT, fontWeight: 600, fontSize: 16, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'transform 0.1s, opacity 0.1s' };
  const variants = {
    primary: { ...base, background: COLORS.dark, color: COLORS.white, padding: '14px 32px', borderRadius: 28, width: fullWidth ? '100%' : undefined },
    accent: { ...base, background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.primaryDark})`, color: COLORS.white, padding: '14px 32px', borderRadius: 28, width: fullWidth ? '100%' : undefined },
    outline: { ...base, background: 'transparent', color: COLORS.primary, padding: '12px 24px', borderRadius: 24, border: `1.5px solid ${COLORS.border}` },
    pink: { ...base, background: COLORS.heart, color: COLORS.white, padding: '14px 32px', borderRadius: 28 }
  };
  return <button onClick={onClick} style={{ ...variants[variant], ...style }}>{children}</button>;
}

/* ─── Chibi Avatar SVG ─── */
function ChibiAvatar({ hairStyle = 0, hasGlasses = false, skinIdx = 0, outfitIdx = 0, size = 160, showFull = true }) {
  const skins = ['#FFE0BD', '#FFF0DB', '#FFCBA4', '#D4A67D', '#C68642'];
  const skin = skins[skinIdx % skins.length];
  const hairColors = [['#5C3D2E', '#7B5B3A'], ['#1A1A2E', '#2D2D4E'], ['#8B4513', '#A0522D'], ['#C2185B', '#E91E63']];
  const hc = hairColors[hairStyle % hairColors.length];
  const outfits = [
  { top: '#FFFFFF', bottom: '#B8C9E0', acc: '#F472B6', shoe: '#FFFFFF' },
  { top: '#FFB6C1', bottom: '#FFB6C1', acc: '#FFFFFF', shoe: '#FFB6C1' },
  { top: '#FFFFFF', bottom: '#6B8DD6', acc: '#6B8DD6', shoe: '#FFFFFF' },
  { top: '#E8D5F5', bottom: '#374151', acc: '#A78BFA', shoe: '#374151' },
  { top: '#FEF3C7', bottom: '#92400E', acc: '#F59E0B', shoe: '#92400E' }];

  const o = outfits[outfitIdx % outfits.length];
  const vw = 160,vh = showFull ? 250 : 130;

  return (
    <svg width={size} height={size * (vh / vw)} viewBox={`0 0 ${vw} ${vh}`} style={{ display: 'block' }}>
      {showFull && <>
        {/* Hair back flowing */}
        <path d={`M28 62 C22 100,18 155,34 205 C38 213,46 209,43 200 C36 162,39 108,46 72Z`} fill={hc[0]} />
        <path d={`M132 62 C138 100,142 155,126 205 C122 213,114 209,117 200 C124 162,121 108,114 72Z`} fill={hc[0]} />
        <path d={`M34 200 Q36 215,45 212`} fill={hc[1]} opacity="0.5" />
        <path d={`M126 200 Q124 215,115 212`} fill={hc[1]} opacity="0.5" />
      </>}
      {/* Head */}
      <ellipse cx="80" cy="72" rx="50" ry="46" fill={skin} />
      {/* Eyes */}
      <ellipse cx="60" cy="76" rx="7.5" ry="9" fill="#2D1B14" />
      <circle cx="63" cy="72" r="3" fill="white" /><circle cx="57" cy="79" r="1.2" fill="white" opacity="0.5" />
      <ellipse cx="100" cy="76" rx="7.5" ry="9" fill="#2D1B14" />
      <circle cx="103" cy="72" r="3" fill="white" /><circle cx="97" cy="79" r="1.2" fill="white" opacity="0.5" />
      {/* Eyebrows - subtle arcs */}
      <path d="M52 64 Q57 60,65 63" stroke={hc[0]} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M95 63 Q103 60,108 64" stroke={hc[0]} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* Blush */}
      <ellipse cx="48" cy="87" rx="7" ry="4" fill="#FFB6C1" opacity="0.35" />
      <ellipse cx="112" cy="87" rx="7" ry="4" fill="#FFB6C1" opacity="0.35" />
      {/* Mouth */}
      <path d="M74 93 Q80 98,86 93" stroke="#D4845A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* Nose */}
      <circle cx="80" cy="85" r="1" fill="#E8C4A0" />
      {/* Hair front */}
      <path d={`M30 54 C34 26,68 15,80 18 C92 15,126 26,130 54 C126 38,106 29,80 33 C54 29,34 38,30 54Z`} fill={hc[0]} />
      <path d="M38 56 Q48 36,60 50" fill={hc[1]} opacity="0.5" />
      <path d="M56 46 Q69 30,83 44" fill={hc[0]} />
      <path d="M78 44 Q91 30,104 46" fill={hc[1]} opacity="0.5" />
      <path d="M102 50 Q112 36,122 56" fill={hc[0]} />
      {/* Hair sides */}
      <path d="M30 54 C26 60,23 82,27 105 C29 90,33 68,39 58Z" fill={hc[0]} />
      <path d="M130 54 C134 60,137 82,133 105 C131 90,127 68,121 58Z" fill={hc[0]} />
      {/* Glasses */}
      {hasGlasses && <>
        <circle cx="60" cy="76" r="13" fill="none" stroke="#555" strokeWidth="1.8" />
        <circle cx="100" cy="76" r="13" fill="none" stroke="#555" strokeWidth="1.8" />
        <path d="M73 76h14" stroke="#555" strokeWidth="1.8" />
        <path d="M47 74L32 70" stroke="#555" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M113 74L128 70" stroke="#555" strokeWidth="1.2" strokeLinecap="round" />
      </>}
      {showFull && <>
        {/* Neck */}
        <rect x="72" y="115" width="16" height="8" rx="4" fill={skin} />
        {/* Body top */}
        <rect x="56" y="120" width="48" height="38" rx="10" fill={o.top} />
        {/* Heart/accent detail */}
        <path d={`M80 133 C80 130,76 128,74 130 C72 132,75 135,80 139 C85 135,88 132,86 130 C84 128,80 130,80 133Z`} fill={o.acc} opacity="0.7" />
        {/* Arms */}
        <rect x="40" y="124" width="18" height="30" rx="9" fill={skin} />
        <rect x="102" y="124" width="18" height="30" rx="9" fill={skin} />
        {/* Bottom / shorts */}
        <rect x="56" y="154" width="48" height="20" rx="6" fill={o.bottom} />
        {/* Legs */}
        <rect x="62" y="170" width="13" height="38" rx="6.5" fill={skin} />
        <rect x="85" y="170" width="13" height="38" rx="6.5" fill={skin} />
        {/* Shoes */}
        <ellipse cx="68.5" cy="210" rx="14" ry="8" fill={o.shoe} />
        <ellipse cx="91.5" cy="210" rx="14" ry="8" fill={o.shoe} />
        <ellipse cx="68.5" cy="208" rx="12" ry="5" fill="#F0F0F0" />
        <ellipse cx="91.5" cy="208" rx="12" ry="5" fill="#F0F0F0" />
      </>}
    </svg>);

}

/* ─── Outfit Card ─── */
function OutfitCard({ outfit, onTap, small = false }) {
  const [liked, setLiked] = React.useState(Boolean(outfit?.liked));
  const tags = getOutfitTags(outfit);
  // small: 收藏夹3列 ~80px高; normal: 衣橱2列 ~140px高
  const imgH = small ? 70 : 130;
  const realPhotoUrl = String(outfit?.originalImageUrl || '').trim();
  // 文件夹中同时展示真人穿搭图与像素风格图
  const showDual = !small && Boolean(realPhotoUrl);
  return (
    <div onClick={onTap} style={{ cursor: 'pointer', flex: '0 0 auto' }}>
      <div style={{ position: 'relative', borderRadius: 14, overflow: 'hidden', background: 'linear-gradient(180deg,#FFFFFF 0%,#FDFAFE 100%)', border: '1px solid #F0ECF5', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: showDual ? 0 : (small ? '6px' : '10px 6px 6px'), aspectRatio: small ? '3/4' : '3/5' }}>
        {showDual ? (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
              <img src={realPhotoUrl} alt={`${outfit?.name || '穿搭'} 真人图`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              <span style={{ position: 'absolute', left: 6, bottom: 6, fontSize: 9, fontWeight: 700, color: '#fff', background: 'rgba(31,27,46,0.55)', borderRadius: 6, padding: '1px 6px' }}>真人</span>
            </div>
            <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(180deg,#F6F1FF 0%,#FFF5FA 100%)', borderTop: '1px solid #F0ECF5' }}>
              <OutfitImage outfit={outfit} alt={`${outfit?.name || '穿搭'} 像素图`} style={{ height: '88%', maxWidth: '88%', objectFit: 'contain' }} />
              <span style={{ position: 'absolute', left: 6, bottom: 6, fontSize: 9, fontWeight: 700, color: COLORS.primaryDark, background: 'rgba(255,255,255,0.82)', borderRadius: 6, padding: '1px 6px' }}>像素</span>
            </div>
          </div>
        ) : (
          <OutfitImage outfit={outfit} alt={outfit?.name} style={{ height: imgH, maxWidth: '95%', objectFit: 'contain' }} />
        )}
        <div onClick={(e) => { e.stopPropagation(); setLiked(!liked); }} style={{ position: 'absolute', top: 6, right: 6, cursor: 'pointer', zIndex: 2 }}>
          {liked ? IC.heartFill(COLORS.heart, 14) : IC.heart('#ccc', 14)}
        </div>
        {!small && outfit?.pixelAvatarUrl && (
          <div style={{ position: 'absolute', left: 6, top: 6, borderRadius: 999, padding: '2px 6px', background: COLORS.primaryBgDeep, color: COLORS.primaryDark, fontSize: 9, fontWeight: 700, zIndex: 2 }}>
            已生成
          </div>
        )}
      </div>
      {!small && <div style={{ marginTop: 5, fontSize: 11, color: COLORS.text, textAlign: 'center', fontFamily: FONT, fontWeight: 600, lineHeight: 1.3 }}>{outfit?.name || '未命名穿搭'}</div>}
      {!small && tags.length > 0 && (
        <div style={{ marginTop: 2, fontSize: 9, color: COLORS.textMuted, textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {tags.slice(0, 3).join(' / ')}
        </div>
      )}
    </div>
  );
}

/* ─── Sparkle decoration ─── */
function Sparkles({ count = 5, style = {} }) {
  const positions = React.useMemo(() => Array.from({ length: count }, (_, i) => ({
    left: `${10 + Math.random() * 80}%`, top: `${5 + Math.random() * 85}%`,
    size: 8 + Math.random() * 12, delay: Math.random() * 3, opacity: 0.3 + Math.random() * 0.5,
    color: ['#C4B5FD', '#FBCFE8', '#A78BFA', '#F9A8D4'][i % 4]
  })), [count]);
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', ...style }}>
      <style>{`@keyframes sparkle{0%,100%{transform:scale(1) rotate(0deg);opacity:0.4}50%{transform:scale(1.3) rotate(45deg);opacity:1}}`}</style>
      {positions.map((p, i) =>
      <div key={i} style={{ position: 'absolute', left: p.left, top: p.top, animation: `sparkle ${2 + p.delay}s ease-in-out ${p.delay}s infinite` }}>
          <svg width={p.size} height={p.size} viewBox="0 0 24 24"><path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" fill={p.color} opacity={p.opacity} /></svg>
        </div>
      )}
    </div>);

}

/* ─── Toast Notification ─── */
function useToast() {
  const [toast, setToast] = React.useState(null);
  const show = (message, icon) => {
    setToast({ message, icon, id: Date.now() });
    setTimeout(() => setToast(null), 1800);
  };
  const ToastUI = () => toast ? (
    <div key={toast.id} style={{
      position: 'fixed', top: '45%', left: '50%', transform: 'translate(-50%, -50%)',
      background: 'rgba(30,27,46,0.85)', backdropFilter: 'blur(8px)',
      color: '#fff', padding: '14px 28px', borderRadius: 16, fontSize: 14, fontWeight: 500,
      fontFamily: FONT, display: 'flex', alignItems: 'center', gap: 8,
      zIndex: 9999, animation: 'toastIn 0.3s ease-out',
      boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
    }}>
      {toast.icon && <span style={{ fontSize: 18 }}>{toast.icon}</span>}
      {toast.message}
    </div>
  ) : null;
  return { show, ToastUI };
}

/* ─── Runtime app state helpers ─── */
function getAppStateSnapshot() {
  const state = window.app?.state;
  return {
    outfits: Array.isArray(state?.outfits) ? state.outfits : [],
    collections: Array.isArray(state?.collections) ? state.collections : [],
    avatarAttributes: state?.avatarAttributes || {},
    currentOutfitId: state?.currentOutfitId || null
  };
}

function useAppStateSnapshot() {
  const [snapshot, setSnapshot] = React.useState(getAppStateSnapshot);

  React.useEffect(() => {
    const handleChange = (event) => {
      setSnapshot({
        outfits: Array.isArray(event?.detail?.outfits) ? event.detail.outfits : [],
        collections: Array.isArray(event?.detail?.collections) ? event.detail.collections : [],
        avatarAttributes: event?.detail?.avatarAttributes || {},
        currentOutfitId: event?.detail?.currentOutfitId || null
      });
    };

    window.addEventListener('app-state-change', handleChange);
    return () => window.removeEventListener('app-state-change', handleChange);
  }, []);

  return snapshot;
}

function getFallbackOutfitImage(outfit) {
  const rawIndex = Number(outfit?.outfit);
  const index = Number.isFinite(rawIndex) ? Math.abs(Math.floor(rawIndex)) : 0;
  return OUTFIT_CHAR_MAP[index % OUTFIT_CHAR_MAP.length] || ASSETS.characters.default;
}

function getOutfitDescription(outfit) {
  const summary = String(outfit?.featureJson?.summary || '').trim();
  const featureText = String(outfit?.featureText || '').trim();
  const tags = Array.isArray(outfit?.clothingTags) ? outfit.clothingTags.filter(Boolean).join('、') : '';
  return featureText || summary || tags || outfit?.name || '暂无配装描述';
}

function getOutfitProducts(outfit) {
  return Array.isArray(outfit?.productLinks) ? outfit.productLinks.filter((item) => item && item.url) : [];
}

function getOutfitTags(outfit) {
  const tags = Array.isArray(outfit?.clothingTags) ? outfit.clothingTags.filter(Boolean) : [];
  if (tags.length > 0) {
    return tags;
  }

  return String(outfit?.name || '')
    .split(/[+、\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function getOutfitSourceLabel(outfit) {
  return outfit?.sourceLabel || outfit?.source || '识别入衣橱';
}

function formatOutfitSavedDate(outfit) {
  if (outfit?.date) {
    return `2026-${outfit.date}`;
  }

  const raw = outfit?.savedAt;
  if (!raw) {
    return '';
  }

  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function classifyOutfitCategory(outfit) {
  const text = [outfit?.name, outfit?.featureText, ...(Array.isArray(outfit?.clothingTags) ? outfit.clothingTags : [])]
    .join(' ')
    .toLowerCase();

  if (/通勤|职场|西装|衬衫|blazer|office|commute/.test(text)) return 'work';
  if (/约会|date/.test(text)) return 'date';
  if (/粉|甜美|裙|连衣裙|sweet/.test(text)) return 'sweet';
  if (/休闲|牛仔|t恤|t-shirt|卫衣|casual|denim/.test(text)) return 'casual';
  if (/黑|酷|街头|机车|cool|street/.test(text)) return 'cool';
  return 'all';
}

function OutfitImage({ outfit, alt, style = {} }) {
  const [failedPixelUrl, setFailedPixelUrl] = React.useState('');
  const pixelUrl = String(outfit?.pixelAvatarUrl || '').trim();
  const src = pixelUrl && failedPixelUrl !== pixelUrl ? pixelUrl : getFallbackOutfitImage(outfit);

  React.useEffect(() => {
    setFailedPixelUrl('');
  }, [outfit?.id, pixelUrl]);

  return (
    <img
      src={src}
      alt={alt || outfit?.name || 'outfit'}
      onError={() => {
        if (pixelUrl && failedPixelUrl !== pixelUrl) {
          setFailedPixelUrl(pixelUrl);
        }
      }}
      style={style}
    />
  );
}

/* ─── Collection → Outfit Mapping ─── */
const COLLECTION_OUTFIT_MAP = {
  1: [5, 1, 6],        // 特殊场合: 温柔甜酷风, 甜美粉色系, 日系森女风
  2: [1, 6, 3, 7],     // 约会: 甜美粉色系, 日系森女风, 清新学院风, 法式优雅
  3: [4, 8, 2],        // 通勤: 通勤简约风, 街头潮流, 休闲牛仔风
  4: [2, 3, 7],        // 旅行: 休闲牛仔风, 清新学院风, 法式优雅
  5: [5, 8],           // 毕业季: 温柔甜酷风, 街头潮流
};

/* ─── Mock Data ─── */
const MOCK_OUTFITS = [
{ id: 1, name: '甜美粉色系', date: '05-20', liked: true, outfit: 0, hair: 0, skin: 0, source: '抖音视频', creator: '@穿搭灵感库', likes: '2.4w' },
{ id: 2, name: '休闲牛仔风', date: '05-20', liked: true, outfit: 2, hair: 0, skin: 0, source: '小红书', creator: '@日常穿搭分享', likes: '1.8w' },
{ id: 3, name: '清新学院风', date: '05-20', liked: false, outfit: 1, hair: 1, skin: 0, source: '抖音视频', creator: '@校园风穿搭', likes: '3.1w' },
{ id: 4, name: '通勤简约风', date: '05-20', liked: true, outfit: 3, hair: 0, skin: 1, source: '小红书', creator: '@职场穿搭记', likes: '9.5k' },
{ id: 5, name: '温柔甜酷风', date: '05-18', liked: false, outfit: 4, hair: 2, skin: 0, source: '抖音视频', creator: '@甜酷女孩', likes: '5.2w' },
{ id: 6, name: '日系森女风', date: '05-18', liked: true, outfit: 0, hair: 1, skin: 1, source: '小红书', creator: '@森系穿搭', likes: '1.1w' },
{ id: 7, name: '法式优雅', date: '05-16', liked: false, outfit: 1, hair: 2, skin: 0, source: '抖音视频', creator: '@法式衣橱', likes: '7.8k' },
{ id: 8, name: '街头潮流', date: '05-16', liked: true, outfit: 3, hair: 3, skin: 0, source: '小红书', creator: '@街头风尚', likes: '4.3w' }];


const MOCK_COLLECTIONS = [
{ id: 1, name: '特殊场合', count: 3, emoji: '✨', color: '#FBCFE8', folderImage: ASSETS.folders.special },
{ id: 2, name: '约会', count: 4, emoji: '💕', color: '#FDE7F3', folderImage: ASSETS.folders.date },
{ id: 3, name: '通勤', count: 3, emoji: '💼', color: '#E0D4FC', folderImage: ASSETS.folders.commute },
{ id: 4, name: '旅行', count: 3, emoji: '🧳', color: '#DBEAFE', folderImage: ASSETS.folders.travel },
{ id: 5, name: '毕业季', count: 2, emoji: '🎓', color: '#D1FAE5', folderImage: ASSETS.folders.graduation }];


const MOCK_PRODUCTS = [
{ id: 1, name: '粉色棒球帽', price: 59 },
{ id: 2, name: '粉色针织开衫', price: 129 },
{ id: 3, name: '白色阔腿裤', price: 149 },
{ id: 4, name: '粉色帆布鞋', price: 199 }];


Object.assign(window, {
  COLORS, FONT, ASSETS, OUTFIT_CHAR_MAP, IC, AppStatusBar, NavHeader, TabBar,
  AppButton, ChibiAvatar, OutfitCard, Sparkles, useToast, getAppStateSnapshot,
  useAppStateSnapshot, getFallbackOutfitImage, getOutfitDescription, getOutfitProducts,
  getOutfitTags, getOutfitSourceLabel, formatOutfitSavedDate, classifyOutfitCategory,
  OutfitImage, COLLECTION_OUTFIT_MAP, MOCK_OUTFITS, MOCK_COLLECTIONS, MOCK_PRODUCTS
});
