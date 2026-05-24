// app.jsx — Main app shell with screen routing and transitions

function App() {
  const [screen, setScreen] = React.useState('welcome');
  const [prevScreen, setPrevScreen] = React.useState(null);
  const [selectedOutfit, setSelectedOutfit] = React.useState(null);
  const [avatarConfig, setAvatarConfig] = React.useState({ hair: 0, glasses: false, skin: 0 });
  const [direction, setDirection] = React.useState('forward');

  const navigate = (target, dir='forward') => {
    setDirection(dir);
    setPrevScreen(screen);
    setScreen(target);
  };

  const goBack = () => {
    if (screen === 'avatar-create') navigate('welcome', 'back');
    else if (screen === 'avatar-edit') navigate('profile', 'back');
    else if (screen === 'detail') navigate('home', 'back');
    else if (screen === 'collections') navigate('home', 'back');
    else if (screen === 'chat') navigate('home', 'back');
    else if (screen === 'recognizer') navigate('home', 'back');
    else if (screen === 'camera') navigate('wardrobe', 'back');
    else if (screen === 'profile') navigate('home', 'back');
    else navigate('home', 'back');
  };

  const handleTabChange = (tab) => {
    if (tab === 'home') navigate('home');
    else if (tab === 'wardrobe') navigate('wardrobe');
    else if (tab === 'collections') navigate('collections');
    else if (tab === 'ai') navigate('chat');
    else if (tab === 'profile') navigate('profile');
  };

  const handleOutfitTap = (outfit) => {
    setSelectedOutfit(outfit);
    navigate('detail');
  };

  const handleAvatarComplete = (config, target = 'home') => {
    setAvatarConfig(config);
    navigate(target);
  };

  const renderScreen = () => {
    switch(screen) {
      case 'welcome':
        return <WelcomeScreen onStart={() => navigate('avatar-create')} />;
      case 'avatar-create':
        return <AvatarScreen mode="create" initialConfig={{ hair: 0, glasses: false, skin: 0 }} onBack={() => navigate('welcome', 'back')} onComplete={(config) => handleAvatarComplete(config, 'home')} onSkip={() => navigate('home')} />;
      case 'avatar-edit':
        return <AvatarScreen mode="edit" initialConfig={avatarConfig} onBack={() => navigate('profile', 'back')} onComplete={(config) => handleAvatarComplete(config, 'profile')} />;
      case 'wardrobe':
        return <WardrobeScreen onOutfitTap={handleOutfitTap} onTabChange={handleTabChange} onUploadEntry={() => navigate('recognizer')} onCameraEntry={() => navigate('camera')} avatarConfig={avatarConfig} />;
      case 'home':
        return <HomeScreen onOutfitTap={handleOutfitTap} onTabChange={handleTabChange} onUploadEntry={() => navigate('recognizer')} avatarConfig={avatarConfig} />;
      case 'recognizer':
        return <RecognizerScreen onBack={goBack} onSaved={() => navigate('home', 'back')} />;
      case 'camera':
        return <CameraScreen onBack={goBack} onSaved={() => navigate('wardrobe', 'back')} />;
      case 'detail':
        return <DetailScreen outfit={selectedOutfit} onBack={goBack} onTabChange={handleTabChange} />;
      case 'chat':
        return <ChatScreen onBack={goBack} onTabChange={handleTabChange} />;
      case 'collections':
        return <CollectionsScreen onBack={goBack} onOutfitTap={handleOutfitTap} onTabChange={handleTabChange} />;
      case 'profile':
        return <ProfileScreen onBack={goBack} onTabChange={handleTabChange} avatarConfig={avatarConfig} onEditAvatar={() => navigate('avatar-edit')} />;
      default:
        return <WelcomeScreen onStart={() => navigate('avatar-create')} />;
    }
  };

  return (
    <div style={{ width:'100%', height:'100%', overflow:'hidden', position:'relative', background:COLORS.page }}>
      <style>{`
        @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes slideInLeft { from { transform: translateX(-100%); } to { transform: translateX(0); } }
        .screen-enter-forward { animation: slideInRight 0.3s ease-out; }
        .screen-enter-back { animation: slideInLeft 0.3s ease-out; }
      `}</style>
      <div key={screen} className={`screen-enter-${direction}`} style={{ width:'100%', height:'100%' }}>
        {renderScreen()}
      </div>
    </div>
  );
}

/* ─── Profile Screen ─── */
function ProfileScreen({ onBack, onTabChange, avatarConfig={}, onEditAvatar }) {
  const menuItems = [
    { icon: IC.edit, label: '修改形象', action: onEditAvatar },
    { icon: IC.bookmark, label: '收藏夹管理', action: () => onTabChange('collections') },
    { icon: IC.share, label: '分享给朋友', action: () => {} },
  ];
  const settingItems = [
    { label: '通知设置', detail: '已开启' },
    { label: '隐私设置', detail: '' },
    { label: '清除缓存', detail: '23.5MB' },
    { label: '关于我们', detail: 'v1.0.0' },
  ];

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', background:COLORS.page, fontFamily:FONT }}>
      <AppStatusBar />

      <div style={{ flex:1, overflow:'auto' }}>
        {/* Profile card */}
        <div style={{ margin:'8px 16px 16px', borderRadius:20, background:'linear-gradient(135deg,#F3EEFF,#FFF0F5)', padding:'24px', display:'flex', alignItems:'center', gap:16, position:'relative', overflow:'hidden' }}>
          <Sparkles count={3} />
          <div style={{ width:64, height:64, borderRadius:32, overflow:'hidden', boxShadow:'0 2px 12px rgba(139,92,246,0.15)' }}>
            <img src={ASSETS.avatars.user} alt="avatar" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
          </div>
          <div style={{ position:'relative' }}>
            <div style={{ fontWeight:700, fontSize:18, color:COLORS.dark }}>小甜甜</div>
            <span style={{ fontSize:11, color:COLORS.white, background:'linear-gradient(90deg,#8B5CF6,#A78BFA)', padding:'2px 10px', borderRadius:8, fontWeight:600 }}>Lv.3</span>
            <div style={{ fontSize:12, color:COLORS.textSec, marginTop:6 }}>已收藏 48 套穿搭</div>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display:'flex', justifyContent:'space-around', padding:'0 16px 20px' }}>
          {[{ n:'48', l:'收藏穿搭' }, { n:'5', l:'收藏夹' }, { n:'3', l:'分享' }].map((s,i) => (
            <div key={i} style={{ textAlign:'center' }}>
              <div style={{ fontWeight:700, fontSize:20, color:COLORS.dark }}>{s.n}</div>
              <div style={{ fontSize:11, color:COLORS.textMuted, marginTop:2 }}>{s.l}</div>
            </div>
          ))}
        </div>

        {/* Menu items */}
        <div style={{ margin:'0 16px 16px', borderRadius:16, background:COLORS.white, overflow:'hidden' }}>
          {menuItems.map((item, i) => (
            <div key={i} onClick={item.action} style={{ display:'flex', alignItems:'center', gap:12, padding:'14px 16px', cursor:'pointer', borderBottom: i < menuItems.length - 1 ? `1px solid ${COLORS.border}` : 'none' }}>
              {item.icon(COLORS.primary, 20)}
              <span style={{ flex:1, fontSize:15, color:COLORS.text }}>{item.label}</span>
              <svg width="8" height="14" viewBox="0 0 8 14"><path d="M1 1l6 6-6 6" stroke={COLORS.textMuted} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
          ))}
        </div>

        {/* Settings */}
        <div style={{ padding:'0 16px' }}>
          <div style={{ fontSize:13, color:COLORS.textMuted, fontWeight:600, marginBottom:8, paddingLeft:4 }}>设置</div>
          <div style={{ borderRadius:16, background:COLORS.white, overflow:'hidden' }}>
            {settingItems.map((item, i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', padding:'14px 16px', cursor:'pointer', borderBottom: i < settingItems.length - 1 ? `1px solid ${COLORS.border}` : 'none' }}>
                <span style={{ flex:1, fontSize:15, color:COLORS.text }}>{item.label}</span>
                <span style={{ fontSize:13, color:COLORS.textMuted, marginRight:8 }}>{item.detail}</span>
                <svg width="8" height="14" viewBox="0 0 8 14"><path d="M1 1l6 6-6 6" stroke={COLORS.textMuted} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
            ))}
          </div>
        </div>

        <div style={{ height:24 }}></div>
      </div>

      <TabBar active="profile" onChange={onTabChange} />
    </div>
  );
}

Object.assign(window, { App, ProfileScreen });
