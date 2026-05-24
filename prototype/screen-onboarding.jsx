// screen-onboarding.jsx — Welcome + Avatar creation screens

/* ─── Welcome Screen ─── */
function WelcomeScreen({ onStart }) {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'linear-gradient(180deg,#F8F5FF 0%,#FFF5F9 40%,#FAF5FF 100%)', position: 'relative', overflow: 'hidden', fontFamily: FONT }}>
      <AppStatusBar />
      <Sparkles count={8} />

      {/* Decorative circles */}
      <div style={{ position: 'absolute', top: -40, right: -40, width: 160, height: 160, borderRadius: '50%', background: '#F3E8FF', opacity: 0.5 }}></div>
      <div style={{ position: 'absolute', bottom: 120, left: -30, width: 100, height: 100, borderRadius: '50%', background: '#FBCFE8', opacity: 0.3 }}></div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 32px', position: 'relative', zIndex: 1 }}>
        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <h1 style={{ fontWeight: 800, color: COLORS.dark, lineHeight: 1.3, margin: 0, letterSpacing: 0.5, fontSize: 22 }}>
            你的专属<br />数字衣橱
          </h1>
          <p style={{ fontSize: 12, color: COLORS.textSec, marginTop: 8, lineHeight: 1.5 }}>
            收藏喜欢的穿搭<br />构建你的时尚宇宙
          </p>
        </div>

        {/* Character illustration area */}
        <div style={{ position: 'relative', width: 260, height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '8px 0 24px' }}>
          <img src={ASSETS.cover} alt="穿搭小镇" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 20 }} />
        </div>
      </div>

      {/* Bottom actions */}
      <div style={{ padding: '0 32px 40px', position: 'relative', zIndex: 1 }}>
        <AppButton variant="primary" fullWidth onClick={onStart} style={{ padding:'11px 24px', fontSize:14, borderRadius:22 }}>开始创建形象</AppButton>
      </div>
    </div>);

}

/* ─── Avatar Creation Screen ─── */
function AvatarScreen({
  mode = 'create',
  initialConfig = { hair: 0, glasses: false, skin: 0 },
  onBack,
  onComplete,
  onSkip
}) {
  const [activeTab, setActiveTab] = React.useState('hair');
  const [config, setConfig] = React.useState(() => ({
    hair: initialConfig.hair ?? 0,
    glasses: Boolean(initialConfig.glasses),
    skin: initialConfig.skin ?? 0
  }));
  const [heartAnim, setHeartAnim] = React.useState(false);
  const isEditMode = mode === 'edit';
  const title = isEditMode ? '修改你的形象' : '创建你的形象';
  const subtitle = isEditMode ? null : '选择你喜欢的发型';
  const completeLabel = isEditMode ? '保存修改' : '完成';

  const hairOptions = [
    { label: '长卷发', value: 0 },
    { label: '丸子头', value: 1 },
    { label: '侧马尾', value: 2 },
    { label: '鸭舌帽', value: 3 },
  ];

  const showHeart = () => {
    setHeartAnim(true);
    setTimeout(() => setHeartAnim(false), 800);
  };

  // Current full-body preview image based on selected hair
  const bodyImg = ASSETS.hairstyles.bodies[config.hair % ASSETS.hairstyles.bodies.length];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.page, fontFamily: FONT }}>
      <AppStatusBar />
      <NavHeader title={title} onBack={onBack} {...(!isEditMode ? { rightLabel: '跳过', onRight: onSkip } : {})} />
      {subtitle ? <div style={{ textAlign: 'center', fontSize: 13, color: COLORS.textMuted, marginTop: 4, marginBottom: 8 }}>{subtitle}</div> : <div style={{ height: 8 }}></div>}

      <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
        {/* Avatar preview — full body PNG */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px 0', position: 'relative' }}>
          <div style={{ position: 'relative' }}>
            <div style={{ background: 'linear-gradient(180deg,#FDFCFF,#FFF9FC)', borderRadius: 24, padding: '16px 40px 12px', position: 'relative', overflow: 'hidden' }}>
              <img src={bodyImg} alt="avatar" style={{ height: 220, maxWidth: 180, objectFit: 'contain', display: 'block' }} />
              {/* Heart button */}
              <div onClick={showHeart} style={{ position: 'absolute', top: 12, right: -8, cursor: 'pointer' }}>
                <svg width="28" height="28" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" fill={heartAnim ? COLORS.heart : '#FBCFE8'} style={{ transition: 'fill 0.3s' }} /></svg>
              </div>
            </div>
          </div>
        </div>

        {/* Hair style label */}
        <div style={{ textAlign: 'center', padding: '4px 0 12px' }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: COLORS.primary }}>{hairOptions[config.hair]?.label || '长卷发'}</span>
        </div>

        {/* Hair options grid — head PNG thumbnails */}
        <div style={{ padding: '0 24px 16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {hairOptions.map((h) =>
              <div key={h.value} onClick={() => setConfig({ ...config, hair: h.value })} style={{ cursor: 'pointer', transition: 'all 0.2s' }}>
                <div style={{
                  aspectRatio: '1', borderRadius: 16, overflow: 'hidden',
                  background: config.hair === h.value ? COLORS.primaryBgDeep : COLORS.white,
                  border: config.hair === h.value ? `2.5px solid ${COLORS.primary}` : '2.5px solid transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: config.hair === h.value ? '0 2px 12px rgba(139,92,246,0.2)' : '0 1px 4px rgba(0,0,0,0.04)',
                }}>
                  <img src={ASSETS.hairstyles.heads[h.value]} alt={h.label} style={{ width: '85%', height: '85%', objectFit: 'contain' }} />
                </div>
                <div style={{ textAlign: 'center', marginTop: 4, fontSize: 11, color: config.hair === h.value ? COLORS.primary : COLORS.textMuted, fontWeight: config.hair === h.value ? 600 : 400 }}>{h.label}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Complete button */}
      <div style={{ padding: '12px 24px 36px', flexShrink: 0 }}>
        <AppButton variant="accent" fullWidth onClick={() => onComplete && onComplete(config)}>{completeLabel}</AppButton>
      </div>
    </div>
  );
}

Object.assign(window, { WelcomeScreen, AvatarScreen });
