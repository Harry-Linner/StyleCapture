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
        <div style={{ position: 'relative', width: 220, height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '8px 0 24px' }}>
          {/* Mirror/closet background */}
          <div style={{ position: 'absolute', right: -10, top: 10, width: 90, height: 160, borderRadius: 16, background: 'linear-gradient(135deg,#E0E7FF,#C7D2FE)', opacity: 0.5, transform: 'rotate(5deg)' }}></div>
          <div style={{ position: 'absolute', right: 0, top: 15, width: 80, height: 150, borderRadius: 14, background: 'linear-gradient(180deg,#EEF2FF,#E0E7FF)', opacity: 0.4, transform: 'rotate(5deg)' }}></div>
          <ChibiAvatar size={180} hairStyle={0} hasGlasses={false} outfitIdx={0} skinIdx={0} showFull={true} />
          {/* Small decorative items */}
          <div style={{ position: 'absolute', top: 5, left: 10 }}>
            <svg width="30" height="30" viewBox="0 0 30 30"><path d="M15 0L17.5 12.5L30 15L17.5 17.5L15 30L12.5 17.5L0 15L12.5 12.5Z" fill="#C4B5FD" opacity="0.6" /></svg>
          </div>
          <div style={{ position: 'absolute', bottom: 20, right: 15 }}>
            <svg width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="#FBCFE8" opacity="0.5" /></svg>
          </div>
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
  const subtitle = isEditMode ? null : '让我们更了解你';
  const completeLabel = isEditMode ? '保存修改' : '完成';

  const tabs = [
  { id: 'hair', label: '发型', icon: IC.hair },
  { id: 'glasses', label: '眼镜', icon: IC.glasses },
  { id: 'skin', label: '肤色', icon: IC.palette }];


  const hairOptions = [
  { label: '长卷发', value: 0 },
  { label: '黑长直', value: 1 },
  { label: '棕色波浪', value: 2 },
  { label: '粉色短发', value: 3 }];


  const glassesOptions = [
  { label: '无眼镜', value: false },
  { label: '圆框眼镜', value: true }];


  const skinOptions = [
  { label: '自然白', value: 0, color: '#FFE0BD' },
  { label: '暖白', value: 1, color: '#FFF0DB' },
  { label: '小麦色', value: 2, color: '#FFCBA4' },
  { label: '蜜糖色', value: 3, color: '#D4A67D' },
  { label: '深棕色', value: 4, color: '#C68642' }];


  const showHeart = () => {
    setHeartAnim(true);
    setTimeout(() => setHeartAnim(false), 800);
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.page, fontFamily: FONT }}>
      <AppStatusBar />
      <NavHeader title={title} onBack={onBack} {...(!isEditMode ? { rightLabel: '跳过', onRight: onSkip } : {})} />
      {subtitle ? <div style={{ textAlign: 'center', fontSize: 13, color: COLORS.textMuted, marginTop: 8, marginBottom: 16 }}>{subtitle}</div> : <div style={{ height: 16 }}></div>}

      <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
        {/* Avatar preview */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12px 0', position: 'relative' }}>
          <div style={{ position: 'relative' }}>
            <div style={{ background: 'linear-gradient(180deg,#FDFCFF,#FFF9FC)', borderRadius: 24, padding: '24px 44px 16px', position: 'relative' }}>
              <ChibiAvatar size={180} hairStyle={config.hair} hasGlasses={config.glasses} skinIdx={config.skin} outfitIdx={0} showFull={true} />
              {/* Heart button */}
              <div onClick={showHeart} style={{ position: 'absolute', top: 12, right: -16, cursor: 'pointer' }}>
                <svg width="28" height="28" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" fill={heartAnim ? COLORS.heart : '#FBCFE8'} style={{ transition: 'fill 0.3s' }} /></svg>
              </div>
            </div>
            {/* Prev / Next step buttons */}
            <div style={{ position: 'absolute', left: -48, top: '50%', transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div onClick={() => { const order = ['hair','glasses','skin']; const idx = order.indexOf(activeTab); if (idx > 0) setActiveTab(order[idx-1]); }} style={{ width: 36, height: 36, borderRadius: 18, background: COLORS.white, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', opacity: activeTab==='hair' ? 0.35 : 1, transition:'opacity 0.2s' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M19 12H5M12 5l-7 7 7 7" stroke={COLORS.textSec} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              <div onClick={() => { const order = ['hair','glasses','skin']; const idx = order.indexOf(activeTab); if (idx < order.length-1) setActiveTab(order[idx+1]); }} style={{ width: 36, height: 36, borderRadius: 18, background: COLORS.white, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', opacity: activeTab==='skin' ? 0.35 : 1, transition:'opacity 0.2s' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M12 5l7 7-7 7" stroke={COLORS.textSec} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 32, padding: '8px 0 16px' }}>
          {tabs.map((t) =>
          <div key={t.id} onClick={() => setActiveTab(t.id)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, cursor: 'pointer', opacity: activeTab === t.id ? 1 : 0.5, transition: 'opacity 0.2s' }}>
              {t.icon(activeTab === t.id ? COLORS.primary : COLORS.textSec)}
              <span style={{ fontSize: 12, color: activeTab === t.id ? COLORS.primary : COLORS.textSec, fontWeight: activeTab === t.id ? 600 : 400 }}>{t.label}</span>
            </div>
          )}
        </div>

        {/* Options grid */}
        <div style={{ padding: '0 24px 16px' }}>
          {activeTab === 'hair' &&
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
              {hairOptions.map((h, i) =>
            <div key={i} onClick={() => setConfig({ ...config, hair: h.value })} style={{ aspectRatio: '1', borderRadius: 14, background: config.hair === h.value ? COLORS.primaryBgDeep : COLORS.white, border: config.hair === h.value ? `2px solid ${COLORS.primary}` : `2px solid transparent`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                  <ChibiAvatar size={56} hairStyle={h.value} hasGlasses={false} skinIdx={config.skin} showFull={false} />
                </div>
            )}
            </div>
          }
          {activeTab === 'glasses' &&
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
              {glassesOptions.map((g, i) =>
            <div key={i} onClick={() => setConfig({ ...config, glasses: g.value })} style={{ aspectRatio: '1', borderRadius: 14, background: config.glasses === g.value ? COLORS.primaryBgDeep : COLORS.white, border: config.glasses === g.value ? `2px solid ${COLORS.primary}` : `2px solid transparent`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                  <ChibiAvatar size={56} hairStyle={config.hair} hasGlasses={g.value} skinIdx={config.skin} showFull={false} />
                </div>
            )}
            </div>
          }
          {activeTab === 'skin' &&
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
              {skinOptions.map((s, i) =>
            <div key={i} onClick={() => setConfig({ ...config, skin: s.value })} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <div style={{ width: 48, height: 48, borderRadius: 24, background: s.color, border: config.skin === s.value ? `3px solid ${COLORS.primary}` : '3px solid transparent', transition: 'border 0.2s', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}></div>
                  <span style={{ fontSize: 11, color: config.skin === s.value ? COLORS.primary : COLORS.textMuted }}>{s.label}</span>
                </div>
            )}
            </div>
          }
        </div>
      </div>

      {/* Complete button */}
      <div style={{ padding: '12px 24px 36px', flexShrink: 0 }}>
        <AppButton variant="accent" fullWidth onClick={() => onComplete && onComplete(config)}>{completeLabel}</AppButton>
      </div>
    </div>);

}

Object.assign(window, { WelcomeScreen, AvatarScreen });
