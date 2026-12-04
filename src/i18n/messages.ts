import type { Locale } from '../types/card';

export interface I18nMessages {
  brandTagline: string;
  nav: {
    presets: string;
    binder: string;
    exportBtn: string;
    resetDemo: string;
  };
  tabs: {
    photo: string;
    foil: string;
    text: string;
    export: string;
  };
  stage: {
    dragHint: string;
    autoSpin: string;
    gyro: string;
    gyroUnsupported: string;
    gyroDenied: string;
    resetTilt: string;
    stageBgLabel: string;
    bgOptions: {
      'dark-glow': string;
      'theme-gradient': string;
      'solid-dark': string;
      'solid-light': string;
      transparent: string;
    };
  };
  photo: {
    layoutTitle: string;
    framed: string;
    framedDesc: string;
    fullArt: string;
    fullArtDesc: string;
    mainLayerTitle: string;
    uploadMain: string;
    replaceMain: string;
    dragPadHint: string;
    zoomLabel: string;
    resetPos: string;
    fgLayerTitle: string;
    fgBadge: string;
    fgHint: string;
    uploadFg: string;
    replaceFg: string;
    removeFg: string;
    parallaxDepth: string;
    popOutToggle: string;
    popOutDesc: string;
  };
  foil: {
    quickTemplates: string;
    foilCraftTitle: string;
    foilTypes: {
      matte: { name: string; desc: string };
      diagonal: { name: string; desc: string };
      textured: { name: string; desc: string };
      cosmos: { name: string; desc: string };
      rainbow: { name: string; desc: string };
      gold: { name: string; desc: string };
    };
    intensity: string;
    borderTitle: string;
    borders: {
      silver: string;
      gold: string;
      holo: string;
      none: string;
    };
    fgHoloToggle: string;
    fgHoloDesc: string;
    themeTitle: string;
    showTypeIcon: string;
    themes: {
      fire: string;
      water: string;
      grass: string;
      electric: string;
      psychic: string;
      dark: string;
      steel: string;
      fairy: string;
      custom: string;
    };
  };
  text: {
    optionalNotice: string;
    clearAllText: string;
    basicInfoTitle: string;
    subTag: string;
    subTagPlaceholder: string;
    cardName: string;
    cardNamePlaceholder: string;
    statLabel: string;
    statValue: string;
    skillsTitle: string;
    addSkill: string;
    maxSkills: string;
    skillName: string;
    skillNamePlaceholder: string;
    skillDamage: string;
    skillDesc: string;
    skillDescPlaceholder: string;
    energyCount: string;
    footerTitle: string;
    flavorText: string;
    flavorPlaceholder: string;
    illustrator: string;
    illustratorPlaceholder: string;
    backdropTitle: string;
    backdrops: {
      outline: string;
      glass: string;
      gradient: string;
    };
  };
  exportPanel: {
    motionTitle: string;
    motions: {
      figure8: string;
      sweep: string;
      float: string;
    };
    stageTitle: string;
    actionsTitle: string;
    pngTitle: string;
    pngDesc: string;
    pngBtn: string;
    mp4Title: string;
    mp4Badge: string;
    mp4Desc: string;
    mp4Btn: string;
    gifTitle: string;
    gifDesc: string;
    gifBtn: string;
    gifQualityLabel: string;
    gifQualities: {
      standard: string;
      hd: string;
      ultra: string;
    };
    gifDitherToggle: string;
    gifColorTip: string;
    rendering: string;
    cancel: string;
    cancelled: string;
    doneTitle: string;
    downloadAgain: string;
    shareNative: string;
    fallbackWebmNote: string;
    projectFileTitle: string;
    exportJson: string;
    importJson: string;
    importError: string;
  };
  binder: {
    title: string;
    subtitle: string;
    saveCurrent: string;
    saveAsNew: string;
    newBlank: string;
    newDemo: string;
    empty: string;
    load: string;
    duplicate: string;
    delete: string;
    untitled: string;
    savedToast: string;
    loadedToast: string;
  };
  presets: {
    classicHolo: string;
    sarTextured: string;
    cosmosDream: string;
    rainbowPrism: string;
    goldPalace: string;
    purePhoto: string;
  };
  common: {
    close: string;
    autoSaved: string;
    imageTooLarge: string;
    loading: string;
  };
}

export const MESSAGES: Record<Locale, I18nMessages> = {
  'zh-TW': {
    brandTagline: '純前端 3D 閃卡製作所',
    nav: {
      presets: '一鍵範本',
      binder: '我的卡冊',
      exportBtn: '匯出分享',
      resetDemo: '重設範例',
    },
    tabs: {
      photo: '照片圖層',
      foil: '閃卡工藝',
      text: '卡面文字',
      export: '匯出短片',
    },
    stage: {
      dragHint: '移動滑鼠或手指拖曳轉動閃卡',
      autoSpin: '自動運鏡',
      gyro: '體感傾斜',
      gyroUnsupported: '此裝置或瀏覽器不支援體感陀螺儀',
      gyroDenied: '尚未取得體感權限',
      resetTilt: '回正視角',
      stageBgLabel: '舞台背景',
      bgOptions: {
        'dark-glow': '深色光暈',
        'theme-gradient': '主題漸層',
        'solid-dark': '純黑舞台',
        'solid-light': '純白畫布',
        transparent: '透明去背',
      },
    },
    photo: {
      layoutTitle: '卡面構圖',
      framed: '經典半圖框',
      framedDesc: '保留古典遊戲卡框線與底色',
      fullArt: '全圖滿版',
      fullArtDesc: '照片延伸至整張卡面超有氣勢',
      mainLayerTitle: '主照片圖層',
      uploadMain: '點擊或拖曳上傳照片',
      replaceMain: '更換主照片',
      dragPadHint: '在下方方框拖曳調整構圖位置',
      zoomLabel: '畫面縮放',
      resetPos: '重置構圖',
      fgLayerTitle: '前景去背圖層（3D 視差）',
      fgBadge: '選配進階',
      fgHint: '上傳透明背景 PNG，轉動卡片時主體會產生立體前後層次！',
      uploadFg: '上傳去背前景 PNG',
      replaceFg: '更換前景圖',
      removeFg: '移除前景',
      parallaxDepth: '視差立體深度',
      popOutToggle: '主體破框浮出',
      popOutDesc: '允許前景人物略微超出邊框限制',
    },
    foil: {
      quickTemplates: '一鍵工藝風格範本（無稀有度標籤）',
      foilCraftTitle: '閃卡光澤工藝',
      foilTypes: {
        matte: { name: '霧面緞光', desc: '溫潤低調，不加炫彩反光' },
        diagonal: { name: '斜紋雷射', desc: '經典 45° 金屬光柵掃光' },
        textured: { name: '細紋壓紋', desc: 'SAR 風指紋等高線折光' },
        cosmos: { name: '星塵閃粉', desc: '繁星點點隨傾角閃爍' },
        rainbow: { name: '彩虹炫彩', desc: '極致液態稜鏡全彩光澤' },
        gold: { name: '24K 鎏金', desc: '奢華浮雕拉絲黃金質感' },
      },
      intensity: '閃光強度',
      borderTitle: '邊框材質',
      borders: {
        silver: '霧銀經典',
        gold: '香檳金邊',
        holo: '全息雷射邊',
        none: '無邊框',
      },
      fgHoloToggle: '前景主體也套用閃光',
      fgHoloDesc: '關閉時只有背景閃耀，人物保持純淨清晰',
      themeTitle: '主題色系與屬性圖示',
      showTypeIcon: '顯示右上屬性符號',
      themes: {
        fire: '熾焰紅',
        water: '澄海藍',
        grass: '森木綠',
        electric: '閃電黃',
        psychic: '幻夢紫',
        dark: '夜影墨',
        steel: '冷鋼銀',
        fairy: '甜莓粉',
        custom: '自訂色',
      },
    },
    text: {
      optionalNotice: '所有文字欄位皆為選填，留空就會自動隱藏且不佔版面！',
      clearAllText: '清空全部文字',
      basicInfoTitle: '頂部標題與數值',
      subTag: '左上副標（如 基礎 / LV.X）',
      subTagPlaceholder: '留空隱藏',
      cardName: '卡片名稱',
      cardNamePlaceholder: '例如：宇宙柴柴',
      statLabel: '數值前綴',
      statValue: '數值',
      skillsTitle: '技能／效果文字欄（0～3 欄）',
      addSkill: '新增技能欄',
      maxSkills: '最多 3 欄',
      skillName: '招式／標題',
      skillNamePlaceholder: '例如：星光賣萌',
      skillDamage: '右側數值',
      skillDesc: '效果說明（支援多行）',
      skillDescPlaceholder: '輸入你想寫的趣味效果、紀念文字或心情語錄...',
      energyCount: '左側圓點數量',
      footerTitle: '底部引言與署名',
      flavorText: '風味引言',
      flavorPlaceholder: '例如：在銀河系最閃亮的那一顆星上睡午覺。',
      illustrator: '創作者／年份署名',
      illustratorPlaceholder: '例如：Photo by Louis · 2026',
      backdropTitle: '全圖文字底襯樣式',
      backdrops: {
        outline: '白字描邊',
        glass: '毛玻璃卡',
        gradient: '漸層暗底',
      },
    },
    exportPanel: {
      motionTitle: '動態運鏡軌跡',
      motions: {
        figure8: '8 字形炫光搖擺',
        sweep: '水平緩慢掃光',
        float: '呼吸微傾懸浮',
      },
      stageTitle: '匯出舞台背景',
      actionsTitle: '選擇匯出格式（純本機運算，零伺服器上傳）',
      pngTitle: '高畫質靜態圖 PNG',
      pngDesc: '1080×1440 清晰輸出，支援透明去背圖層',
      pngBtn: '匯出 PNG',
      mp4Title: '循環短片 MP4',
      mp4Badge: 'IG / Threads / LINE 推薦',
      mp4Desc: '720×960 全彩 30fps 無縫循環，閃卡雷射最不失真',
      mp4Btn: '匯出 MP4',
      gifTitle: '相容動圖 GIF',
      gifDesc: '論壇／聊天室自動循環播放格式',
      gifBtn: '匯出 GIF',
      gifQualityLabel: '解析度',
      gifQualities: {
        standard: '標準 480p',
        hd: '高畫質 600p',
        ultra: '超清 720p',
      },
      gifDitherToggle: '平滑抖色（消除漸層色塊）',
      gifColorTip: '提示：GIF 受限於 256 色；若追求極致全彩畫質與小檔，建議優先匯出 MP4 或使用純色背景。',
      rendering: '正在渲染每一幀閃卡光澤...',
      cancel: '取消匯出',
      cancelled: '已取消匯出',
      doneTitle: '成品製作完成！',
      downloadAgain: '下載檔案',
      shareNative: '呼叫手機分享',
      fallbackWebmNote: '此瀏覽器不支援 WebCodecs H.264，已自動改用 WebM 影片格式輸出。',
      projectFileTitle: '專案備份檔（.cardpop.json）',
      exportJson: '匯出專案設定檔',
      importJson: '匯入專案檔',
      importError: '無法讀取專案檔，請確認為有效的 CardPop JSON 檔案',
    },
    binder: {
      title: '本機我的卡冊',
      subtitle: '卡片與照片皆安全儲存於此瀏覽器的 IndexedDB 中',
      saveCurrent: '更新目前卡片',
      saveAsNew: '另存新卡到卡冊',
      newBlank: '開新空白卡',
      newDemo: '載入官方範例',
      empty: '卡冊裡還沒有收藏卡片，快把眼前這張存起來吧！',
      load: '開啟編輯',
      duplicate: '複製',
      delete: '刪除',
      untitled: '未命名閃卡',
      savedToast: '已儲存到本機卡冊！',
      loadedToast: '已載入卡片設定',
    },
    presets: {
      classicHolo: '經典斜紋閃卡',
      sarTextured: '全圖細紋壓紋',
      cosmosDream: '星塵夢幻全圖',
      rainbowPrism: '彩虹稜鏡全圖',
      goldPalace: '鎏金殿堂特卡',
      purePhoto: '純美照無字卡',
    },
    common: {
      close: '關閉',
      autoSaved: '已自動暫存於本機',
      imageTooLarge: '圖片載入失敗，請選擇常見圖片格式（JPG / PNG / WebP）',
      loading: '正在喚醒 3D 閃卡舞台...',
    },
  },
  en: {
    brandTagline: 'Client-Side 3D Holo Card Studio',
    nav: {
      presets: 'Presets',
      binder: 'My Binder',
      exportBtn: 'Export',
      resetDemo: 'Demo Card',
    },
    tabs: {
      photo: 'Photo & Layers',
      foil: 'Foil Craft',
      text: 'Card Text',
      export: 'Export Video',
    },
    stage: {
      dragHint: 'Move pointer or drag to tilt the 3D card',
      autoSpin: 'Auto Motion',
      gyro: 'Gyroscope',
      gyroUnsupported: 'Gyroscope is unavailable on this device/browser',
      gyroDenied: 'Motion sensor permission was denied',
      resetTilt: 'Reset Angle',
      stageBgLabel: 'Backdrop',
      bgOptions: {
        'dark-glow': 'Dark Glow',
        'theme-gradient': 'Theme Grad',
        'solid-dark': 'Pure Black',
        'solid-light': 'Pure White',
        transparent: 'Transparent',
      },
    },
    photo: {
      layoutTitle: 'Card Composition',
      framed: 'Classic Framed',
      framedDesc: 'Traditional TCG art window & themed body',
      fullArt: 'Full Art',
      fullArtDesc: 'Edge-to-edge full bleed artwork',
      mainLayerTitle: 'Main Photo Layer',
      uploadMain: 'Click or drop photo here',
      replaceMain: 'Replace Main Photo',
      dragPadHint: 'Drag inside the pad to reposition',
      zoomLabel: 'Zoom',
      resetPos: 'Reset Framing',
      fgLayerTitle: 'Foreground Cutout (3D Parallax)',
      fgBadge: 'Optional',
      fgHint: 'Upload a transparent PNG to create layered 3D depth as the card tilts.',
      uploadFg: 'Upload Cutout PNG',
      replaceFg: 'Replace Foreground',
      removeFg: 'Remove',
      parallaxDepth: 'Parallax Depth',
      popOutToggle: 'Pop-Out Frame Break',
      popOutDesc: 'Allow foreground subject to break past borders',
    },
    foil: {
      quickTemplates: 'One-Click Craft Styles (No Rarity Badges)',
      foilCraftTitle: 'Foil & Finish Craft',
      foilTypes: {
        matte: { name: 'Matte Satin', desc: 'Clean soft sheen without holo rainbow' },
        diagonal: { name: 'Diagonal Holo', desc: 'Classic 45° prismatic laser sweep' },
        textured: { name: 'SAR Texture', desc: 'Fine etched contour embossing' },
        cosmos: { name: 'Cosmos Sparkle', desc: 'Twinkling starlight dust flecks' },
        rainbow: { name: 'Rainbow Prism', desc: 'Vibrant liquid holographic spectrum' },
        gold: { name: '24K Gold Foil', desc: 'Brushed metallic gold relief finish' },
      },
      intensity: 'Foil Intensity',
      borderTitle: 'Border Finish',
      borders: {
        silver: 'Silver',
        gold: 'Gold',
        holo: 'Holo Edge',
        none: 'Borderless',
      },
      fgHoloToggle: 'Apply Foil to Foreground',
      fgHoloDesc: 'Turn off to keep your subject crisp while background shines',
      themeTitle: 'Theme Palette & Symbol',
      showTypeIcon: 'Show Top-Right Symbol',
      themes: {
        fire: 'Flame',
        water: 'Ocean',
        grass: 'Forest',
        electric: 'Spark',
        psychic: 'Mystic',
        dark: 'Shadow',
        steel: 'Steel',
        fairy: 'Berry',
        custom: 'Custom',
      },
    },
    text: {
      optionalNotice: 'Every text field is optional—leave blank to hide cleanly!',
      clearAllText: 'Clear All Text',
      basicInfoTitle: 'Header & Stat',
      subTag: 'Top Tag (e.g. BASIC / LV.X)',
      subTagPlaceholder: 'Empty to hide',
      cardName: 'Card Title',
      cardNamePlaceholder: 'e.g. Astro Shiba',
      statLabel: 'Prefix',
      statValue: 'Value',
      skillsTitle: 'Skill / Effect Blocks (0–3)',
      addSkill: 'Add Block',
      maxSkills: 'Max 3',
      skillName: 'Title',
      skillNamePlaceholder: 'e.g. Cosmic Blep',
      skillDamage: 'Right Stat',
      skillDesc: 'Effect Description',
      skillDescPlaceholder: 'Write custom abilities, inside jokes, or captions...',
      energyCount: 'Energy Dots',
      footerTitle: 'Flavor & Signature',
      flavorText: 'Flavor Quote',
      flavorPlaceholder: 'e.g. Napping on the brightest star in the galaxy.',
      illustrator: 'Credit / Date',
      illustratorPlaceholder: 'e.g. Photo by Louis · 2026',
      backdropTitle: 'Full-Art Text Readability',
      backdrops: {
        outline: 'Crisp Outline',
        glass: 'Frosted Glass',
        gradient: 'Dark Scrim',
      },
    },
    exportPanel: {
      motionTitle: 'Loop Camera Motion',
      motions: {
        figure8: 'Figure-8 Tilt',
        sweep: 'Smooth Pan Sweep',
        float: 'Gentle Float',
      },
      stageTitle: 'Export Backdrop',
      actionsTitle: 'Export Formats (100% Client-Side)',
      pngTitle: 'High-Res PNG',
      pngDesc: '1080×1440 crisp still, supports transparent cutout',
      pngBtn: 'Export PNG',
      mp4Title: 'Looping MP4 Video',
      mp4Badge: 'Best for IG / Threads / X',
      mp4Desc: '720×960 true-color 30fps loop with smooth holo gradients',
      mp4Btn: 'Export MP4',
      gifTitle: 'Animated GIF',
      gifDesc: 'Universal auto-loop for chats & forums',
      gifBtn: 'Export GIF',
      gifQualityLabel: 'Resolution',
      gifQualities: {
        standard: '480p',
        hd: '600p HD',
        ultra: '720p Ultra',
      },
      gifDitherToggle: 'Smooth dithering (reduces color banding)',
      gifColorTip: 'Tip: GIF is limited to 256 colors. For lossless gradients & smaller files, export MP4 or use a solid backdrop.',
      rendering: 'Rendering holographic frames...',
      cancel: 'Cancel',
      cancelled: 'Export cancelled',
      doneTitle: 'Ready to Share!',
      downloadAgain: 'Download File',
      shareNative: 'Native Share',
      fallbackWebmNote: 'WebCodecs H.264 is unsupported in this browser; exported as WebM instead.',
      projectFileTitle: 'Project Backup (.cardpop.json)',
      exportJson: 'Save Project JSON',
      importJson: 'Load Project JSON',
      importError: 'Invalid CardPop project file.',
    },
    binder: {
      title: 'My Local Binder',
      subtitle: 'All cards & photos stay privately in your browser IndexedDB',
      saveCurrent: 'Update Current',
      saveAsNew: 'Save as New',
      newBlank: 'New Blank Card',
      newDemo: 'Load Demo',
      empty: 'Your binder is empty. Save your current creation here!',
      load: 'Load',
      duplicate: 'Duplicate',
      delete: 'Delete',
      untitled: 'Untitled Card',
      savedToast: 'Saved to local binder!',
      loadedToast: 'Card loaded',
    },
    presets: {
      classicHolo: 'Classic Holo',
      sarTextured: 'Full-Art Etched',
      cosmosDream: 'Cosmos Full-Art',
      rainbowPrism: 'Rainbow Prism',
      goldPalace: '24K Gold Foil',
      purePhoto: 'Pure Photo Card',
    },
    common: {
      close: 'Close',
      autoSaved: 'Auto-saved locally',
      imageTooLarge: 'Failed to decode image. Try JPG, PNG, or WebP.',
      loading: 'Warming up 3D holo stage...',
    },
  },
  ja: {
    brandTagline: 'ブラウザ完結 3D ホロカード工房',
    nav: {
      presets: 'プリセット',
      binder: 'マイバインダー',
      exportBtn: '書き出し',
      resetDemo: 'サンプル',
    },
    tabs: {
      photo: '写真・レイヤー',
      foil: 'ホロ加工',
      text: 'テキスト',
      export: '動画書き出し',
    },
    stage: {
      dragHint: 'マウスや指でドラッグしてカードを傾ける',
      autoSpin: '自動モーション',
      gyro: 'ジャイロ',
      gyroUnsupported: 'この端末・ブラウザはジャイロに非対応です',
      gyroDenied: 'センサーの許可が得られませんでした',
      resetTilt: '角度リセット',
      stageBgLabel: '背景',
      bgOptions: {
        'dark-glow': 'ダークグロー',
        'theme-gradient': 'テーマグラデ',
        'solid-dark': 'ピュアブラック',
        'solid-light': 'ピュアホワイト',
        transparent: '透過背景',
      },
    },
    photo: {
      layoutTitle: 'レイアウト',
      framed: 'クラシック枠',
      framedDesc: '伝統的な枠とテーマカラー背景',
      fullArt: 'フルアート',
      fullArtDesc: 'カード全面に広がる迫力の写真',
      mainLayerTitle: 'メイン写真レイヤー',
      uploadMain: 'クリックまたはドロップで写真を追加',
      replaceMain: '写真を変更',
      dragPadHint: '下の枠内をドラッグして位置を調整',
      zoomLabel: '拡大・縮小',
      resetPos: '位置をリセット',
      fgLayerTitle: '前景切り抜き（3D 視差）',
      fgBadge: 'オプション',
      fgHint: '透過 PNG を追加すると、傾けたときに立体的な奥行きが生まれます。',
      uploadFg: '透過 PNG を追加',
      replaceFg: '前景を変更',
      removeFg: '削除',
      parallaxDepth: '視差の奥行き',
      popOutToggle: '枠飛び出し表現',
      popOutDesc: '前景がフレームや縁から少し飛び出すようにする',
    },
    foil: {
      quickTemplates: 'ワンクリック加工スタイル（レア度表記なし）',
      foilCraftTitle: 'ホログラム加工',
      foilTypes: {
        matte: { name: 'マットサテン', desc: '落ち着いた上品な質感' },
        diagonal: { name: '斜めレーザー', desc: '定番の 45° レインボー光沢' },
        textured: { name: 'レリーフ加工', desc: 'SAR 風の繊細な指紋テクスチャ' },
        cosmos: { name: 'スターダスト', desc: '角度で瞬く星屑ラメ' },
        rainbow: { name: 'レインボー', desc: '鮮やかなプリズム全彩光沢' },
        gold: { name: '24K ゴールド', desc: '高級感あふれる黄金レリーフ' },
      },
      intensity: '光沢の強さ',
      borderTitle: 'フレーム質感',
      borders: {
        silver: 'シルバー',
        gold: 'ゴールド',
        holo: 'ホロ縁',
        none: '枠なし',
      },
      fgHoloToggle: '前景にもホロを適用',
      fgHoloDesc: 'オフにすると背景だけ輝き、被写体がくっきり見えます',
      themeTitle: 'テーマカラー＆シンボル',
      showTypeIcon: '右上シンボルを表示',
      themes: {
        fire: 'フレア',
        water: 'アクア',
        grass: 'リーフ',
        electric: 'スパーク',
        psychic: 'ミスティック',
        dark: 'シャドウ',
        steel: 'スチール',
        fairy: 'ベリー',
        custom: 'カスタム',
      },
    },
    text: {
      optionalNotice: 'すべての文字項目は任意です。空欄にすると自動で非表示になります！',
      clearAllText: '文字をすべて消去',
      basicInfoTitle: 'ヘッダー・数値',
      subTag: '左上タグ（例: たね / LV.X）',
      subTagPlaceholder: '空欄で非表示',
      cardName: 'カード名',
      cardNamePlaceholder: '例：うちゅうシバ',
      statLabel: 'ラベル',
      statValue: '数値',
      skillsTitle: 'ワザ・効果テキスト（0〜3 件）',
      addSkill: '項目を追加',
      maxSkills: '最大 3 件',
      skillName: 'タイトル',
      skillNamePlaceholder: '例：スターウィンク',
      skillDamage: '右側数値',
      skillDesc: '説明テキスト',
      skillDescPlaceholder: '効果やメッセージ、思い出の一言などを入力...',
      energyCount: 'ドット数',
      footerTitle: 'フレーバー・署名',
      flavorText: 'フレーバーテキスト',
      flavorPlaceholder: '例：銀河で一番まぶしい星の上でお昼寝中。',
      illustrator: 'クレジット・年',
      illustratorPlaceholder: '例：Photo by Louis · 2026',
      backdropTitle: 'フルアート文字の視認性',
      backdrops: {
        outline: '白文字フチ取り',
        glass: 'すりガラス',
        gradient: '暗色グラデ',
      },
    },
    exportPanel: {
      motionTitle: 'カメラモーション',
      motions: {
        figure8: '8 の字スイング',
        sweep: '水平スキャン',
        float: 'ふんわり浮遊',
      },
      stageTitle: '書き出し背景',
      actionsTitle: '書き出し形式（完全ローカル処理）',
      pngTitle: '高画質静止画 PNG',
      pngDesc: '1080×1440 高精細出力・透過背景に対応',
      pngBtn: 'PNG 書き出し',
      mp4Title: 'ループ動画 MP4',
      mp4Badge: 'SNS 投稿におすすめ',
      mp4Desc: '720×960 フルカラー 30fps でホロが滑らかに輝く',
      mp4Btn: 'MP4 書き出し',
      gifTitle: 'アニメーション GIF',
      gifDesc: 'チャットや掲示板向けの自動ループ形式',
      gifBtn: 'GIF 書き出し',
      gifQualityLabel: '解像度',
      gifQualities: {
        standard: '標準 480p',
        hd: '高画質 600p',
        ultra: '超高精細 720p',
      },
      gifDitherToggle: 'ディザリング（階調の縞模様を軽減）',
      gifColorTip: 'ヒント：GIF は 256 色制限があります。滑らかな発色には MP4 または単色背景がおすすめです。',
      rendering: 'ホログラムを 1 フレームずつ生成中...',
      cancel: 'キャンセル',
      cancelled: '書き出しを中止しました',
      doneTitle: '完成しました！',
      downloadAgain: 'ダウンロード',
      shareNative: 'スマホで共有',
      fallbackWebmNote: 'お使いのブラウザは WebCodecs H.264 非対応のため、WebM 形式で書き出しました。',
      projectFileTitle: 'プロジェクト保存（.cardpop.json）',
      exportJson: 'JSON を保存',
      importJson: 'JSON を読み込む',
      importError: '有効な CardPop JSON ファイルではありません。',
    },
    binder: {
      title: 'マイバインダー',
      subtitle: 'カードと写真はブラウザ内の IndexedDB に安全保存されます',
      saveCurrent: '現在のカードを更新',
      saveAsNew: '新規保存',
      newBlank: '白紙カードを作成',
      newDemo: 'サンプルを読み込む',
      empty: 'まだ保存されたカードがありません。お気に入りを保存しましょう！',
      load: '編集する',
      duplicate: '複製',
      delete: '削除',
      untitled: '無題のカード',
      savedToast: 'バインダーに保存しました！',
      loadedToast: 'カードを読み込みました',
    },
    presets: {
      classicHolo: '定番斜めホロ',
      sarTextured: 'フルアート彫金',
      cosmosDream: '星屑フルアート',
      rainbowPrism: 'レインボー全彩',
      goldPalace: '24K ゴールド',
      purePhoto: '文字なし写真カード',
    },
    common: {
      close: '閉じる',
      autoSaved: 'ローカル自動保存済み',
      imageTooLarge: '画像を読み込めませんでした（JPG / PNG / WebP 対応）',
      loading: '3D ホロステージを起動中...',
    },
  },
};
