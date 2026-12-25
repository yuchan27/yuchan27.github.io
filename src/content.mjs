/* All page copy. Two marks control line breaks:
 *   |  a place where the line may break (Chinese never breaks anywhere else,
 *      apart from after punctuation and at spaces)
 *   ~  a space that must not break
 * After editing run `npm run build`, then `npm test`. */

export const rooms = [
  // key, target, landscape grid-area, portrait grid-area (row / col / row-end / col-end)
  ['rag', 'rag', '1/1/4/9', '1/1/4/7'],
  ['voice', 'voice', '1/9/4/18', '1/7/4/13'],
  ['health', 'health', '1/18/4/33', '5/2/8/7'],
  ['fire', 'fire', '5/2/8/13', '5/8/8/13'],
  ['game', 'game', '5/14/8/21', '9/2/12/7'],
  ['cat', 'cat', '5/22/8/32', '9/8/12/13'],
  ['food', 'food', '9/1/12/12', '13/2/16/8'],
  ['about', 'about', '9/12/12/20', '13/9/16/13'],
  ['contact', 'contact', '9/20/12/33', '17/1/19/13'],
];

const EMAIL = 'wuwu6249@gmail.com';
const GH = 'https://github.com/yuchan27/';
export const links = {
  email: EMAIL,
  github: 'https://github.com/yuchan27',
  linkedin: 'https://www.linkedin.com/in/yu-cheng-chien-a42472384/',
  fire: GH + 'Vision-Communication-Routing-based-on-Sensor-Fusion',
  game: GH + 'Game',
  cat: GH + 'Anime_Cat',
  food: GH + 'Ingredient-AI',
  ledger: GH + 'smart-diet-ledger',
  shop: GH + 'Student_Shopping',
};

export const en = {
  lang: 'en', path: '/', other: '/zh/',
  title: 'yuchan, backend developer (Yu-Cheng Chien)',
  description: 'Yu-Cheng Chien (yuchan), fourth-year CSIE student at NKUST in Taiwan. Backends for hybrid search, realtime voice and health data.',
  skip: 'Skip to content',
  nav: { work: 'Work', about: 'About', contact: 'Contact' }, navLabel: 'Main',
  langLabel: 'Language',
  lights: ['Lights on', 'Lights off'], // label at night, label by day
  hero: ['I build backends', 'that get things where', 'they need to go.'], // one entry per line
  intro: 'I’m Yu-Cheng Chien. Call me yuchan. Fourth-year computer science student at NKUST, working on backends for search, realtime voice and health~data.',
  plan: {
    label: 'A model of my work, as a building',
    help: 'Tap a corridor to start a fire. R-17 finds another way~out. Tap a room to see the~work.',
    burn: 'Start a fire', clear: 'Put it out', again: 'Restart',
    ready: '{n} steps to the exit.',
    walking: 'Heading out, {n} steps to~go.',
    out: 'R-17 is out.',
    blocked: 'No way out. Put a fire~out.',
  },
  rooms: { rag: 'Hybrid search', voice: 'Voice calls', health: 'Health data', fire: 'Fire detection', game: 'Pixel game', cat: 'Cat Lab', food: 'FoodLens', about: 'About', contact: 'Contact' },
  work: 'Work',
  fire: {
    h: ['Fire Vision', 'Command Center'],
    p: [
      'Four cameras watch a campus basement. YOLO detects fire and smoke, a rule engine weighs that against temperature, and a breadth-first search finds a safe way~out.',
      'R-17 on the cover uses the same~search.',
      'A research prototype, not a certified~alarm.',
    ],
    tools: 'Python, FastAPI, YOLO11, OpenCV, scikit-fuzzy',
    slider: 'Compare the camera image with what the model marked',
    left: 'Camera', right: 'Model',
    cap: 'Drag to compare. Simulated image, not a real~fire.',
  },
  closed: {
    h: ['Private projects'],
    items: [
      ['rag', 'Hybrid search', 'Keyword and vector search run together. Results are merged and reranked before the model reads them. Tenants stay isolated, and search still works if the reranker~fails.', 'TypeScript, PostgreSQL, pgvector, BGE reranker'],
      ['voice', 'Realtime voice calls', 'Twilio streams call audio to Node.js over WebSocket and on to a realtime voice model, both ways. The focus is conversation state, dropped connections and~latency.', 'Node.js, WebSocket, Twilio, Realtime API'],
      ['health', 'Health data', 'Taiwan’s health service listings, merged from many sources: deduplicated, addresses and phone numbers normalised, coordinates aligned. Missing coordinates are flagged, not~guessed.', 'Back4App, Parse, CSV, JSON, GeoPoint'],
    ],
  },
  game: {
    h: ['Wasteland Recycler'],
    p: [
      'A single-player pixel game made in Godot. You are the knight R-17, crossing six regions to fight, salvage and find out why the water~stopped.',
      'Loot only counts if you bring it home~alive. In~development.',
    ],
    tools: 'Godot 4.6, GDScript',
    pick: 'Choose a region', whole: 'The whole map', mapAlt: 'The world map from Wasteland Recycler',
    regions: [['highway', 'Scrap Highway'], ['marsh', 'Toxic Marsh'], ['crystal', 'Crystal Scar'], ['factory', 'Old Factory'], ['city', 'Ruined Metropolis'], ['vault', 'Underground Facility']],
    alt: 'Screenshot from Wasteland Recycler: ',
  },
  cat: {
    h: ['Cat Future Lab'],
    p: [
      'A website you control in plain words. The model proposes an action from a fixed list, the code checks it, and you~decide.',
      'Try it here. On this page, simple rules stand in for the~model.',
    ],
    tools: 'JavaScript, Node.js, Three.js',
    label: 'Type a command', placeholder: 'turn the lights on', send: 'Propose',
    tries: ['turn the lights on', 'start a fire', 'make the text bigger', 'show me the game'],
    triesLabel: 'Examples',
    idle: 'Nothing runs until you accept~it.',
    accept: 'Accept', reject: 'Reject', undo: 'Undo',
    say: { lights_off: 'Turn the lights off?', lights_on: 'Turn the lights on?', fire: 'Start a fire on the cover?', clear: 'Put out every fire?', bigger: 'Make the text bigger?', smaller: 'Reset the text size?', go: 'Go to “{t}”?' },
    done: 'Done.', rejected: 'Rejected.', undone: 'Undone.',
    unknown: 'Not an allowed action. Nothing~ran.',
  },
  food: {
    h: ['FoodLens AI'],
    p: ['An Android app that turns a photo of a meal or food label into an editable record. Guests get 5 analyses a day, stored on the phone. Signed-in users get 50 and cloud~sync.'],
    tools: 'Flutter, Firebase, Vercel, Gemini',
  },
  more: {
    h: 'Other projects',
    items: [['ledger', 'Smart Diet Ledger', 'Tracks the cost and nutrition of each~meal. Flutter, SQLite.'], ['shop', 'Student Shopping', 'A Django shop with semantic product~search.']],
  },
  source: 'Source code', madeWith: 'Built with',
  about: {
    h: 'About',
    lead: 'I care about how a system works: where the data comes from, how services connect, and what happens when one~fails.',
    p: [
      'Fourth year, Computer Science and Information Engineering, National Kaohsiung University of Science and~Technology.',
      'Currently studying machine learning, deep learning and retrieval evaluation, and building my own~game.',
    ],
    facts: [
      ['Core', 'TypeScript, Node.js, Python, PostgreSQL'],
      ['Search and models', 'pgvector, embeddings, BGE reranker, Gemini, YOLO'],
      ['Data and services', 'Back4App, Firebase, Twilio, Vercel'],
    ],
  },
  contact: {
    h: 'Exit',
    p: 'Backends, search or voice: write to~me.',
    copy: 'Copy email', copied: 'Copied', failed: 'Please copy it by~hand',
  },
  foot: { credit: 'Knight, screenshots and camera images are from my own~projects.', top: 'Back to top' },
};

export const zh = {
  lang: 'zh-Hant', path: '/zh/', other: '/',
  title: 'yuchan｜後端開發 Yu-Cheng Chien',
  description: 'Yu-Cheng Chien（yuchan），高雄科技大學資工系四年級，專注後端：混合檢索、即時語音與健康資料。',
  skip: '跳到主要內容',
  nav: { work: '作品', about: '關於', contact: '聯絡' }, navLabel: '主選單',
  langLabel: '語言',
  lights: ['開燈', '關燈'],
  hero: ['我寫後端，', '把資料送到', '對的地方。'],
  intro: '我是~Yu-Cheng~Chien，|可以叫我~yuchan。|高雄科技大學|資工系四年級，|專注後端：|檢索、|即時語音|與健康資料。',
  plan: {
    label: '我的作品，一棟建築模型',
    help: '點走廊放火，|R-17~會改道。|點房間|看作品。',
    burn: '點火', clear: '滅火', again: '重來',
    ready: '距離出口~{n}~步',
    walking: '前往出口，|剩~{n}~步',
    out: 'R-17~已離開',
    blocked: '無路可走，|先滅火',
  },
  rooms: { rag: '混合檢索', voice: '即時語音', health: '健康資料', fire: '火災偵測', game: '像素遊戲', cat: '貓咪實驗室', food: '食伴 AI', about: '關於', contact: '聯絡' },
  work: '作品',
  fire: {
    h: ['火災偵測', '疏散導引'],
    p: [
      '四支攝影機|監看|校園地下室。|YOLO~偵測|火焰與煙霧，|規則引擎|結合溫度|判斷風險，|再用~BFS~找出|安全路線。',
      '封面的~R-17 也用~BFS~找路。',
      '研究原型，|非認證警報器。',
    ],
    tools: 'Python、FastAPI、YOLO11、OpenCV、scikit-fuzzy',
    slider: '比較攝影機畫面與模型標記的結果',
    left: '攝影機', right: '模型',
    cap: '左右拖曳對照。|模擬畫面，|非真實火場。',
  },
  closed: {
    h: ['未公開專案'],
    items: [
      ['rag', '混合檢索', '關鍵字|與向量搜尋|並行，|合併後|重新排序，|再交給模型。|各租戶|資料隔離；|重排序|失效時，|搜尋|照常運作。', 'TypeScript、PostgreSQL、pgvector、BGE~reranker'],
      ['voice', '即時語音通話', 'Twilio~經~WebSocket 把|通話音訊|傳到~Node.js，|串接|即時語音模型，|雙向對話。|重點是|對話狀態、|斷線處理|與延遲。', 'Node.js、WebSocket、Twilio、Realtime~API'],
      ['health', '健康資料整理', '整合台灣|各來源的|健康服務據點：|去重、|統一地址|與電話格式、|對齊座標。|座標缺漏|只標記，|不猜測。', 'Back4App、Parse、CSV、JSON、GeoPoint'],
    ],
  },
  game: {
    h: ['廢土回收商'],
    p: [
      '以~Godot~開發的|單機像素遊戲。|玩家是騎士~R-17，|穿越六個區域，|戰鬥、|回收物資，|追查|停水的真相。',
      '物資|活著帶回村莊|才算數。|開發中。',
    ],
    tools: 'Godot~4.6、GDScript',
    pick: '選擇區域', whole: '整張地圖', mapAlt: '《廢土回收商》的世界地圖',
    regions: [['highway', '廢鐵公路'], ['marsh', '毒沼'], ['crystal', '紫晶裂隙'], ['factory', '舊工廠'], ['city', '都心'], ['vault', '地下設施']],
    alt: '《廢土回收商》遊戲畫面：',
  },
  cat: {
    h: ['Cat Future Lab'],
    p: [
      '用一句話|操作網站。|模型只能從|固定清單|提出動作，|程式檢查後，|由你接受、|拒絕|或復原。',
      '在這裡試試。|本頁以|簡單規則|代替模型。',
    ],
    tools: 'JavaScript、Node.js、Three.js',
    label: '輸入指令', placeholder: '把燈打開', send: '送出',
    tries: ['把燈打開', '點火', '放大文字', '看遊戲'],
    triesLabel: '範例',
    idle: '接受後才會執行。',
    accept: '接受', reject: '拒絕', undo: '復原',
    say: { lights_off: '關燈？', lights_on: '開燈？', fire: '在封面點火？', clear: '全部滅火？', bigger: '放大文字？', smaller: '恢復文字大小？', go: '前往「{t}」？' },
    done: '完成。', rejected: '已拒絕。', undone: '已復原。',
    unknown: '不在允許的動作內，|未執行。',
  },
  food: {
    h: ['食伴 AI'],
    p: ['拍下餐點|或食品標示，|產生可編輯的|飲食紀錄。|訪客每天|可分析~5~次，|資料|只存在手機；|登入後~50~次，|雲端同步。'],
    tools: 'Flutter、Firebase、Vercel、Gemini',
  },
  more: {
    h: '其他專案',
    items: [['ledger', 'Smart Diet Ledger', '記錄每餐|花費與營養。|Flutter、SQLite。'], ['shop', 'Student Shopping', 'Django~購物網站，|支援語意搜尋。']],
  },
  source: '原始碼', madeWith: '使用技術',
  about: {
    h: '關於',
    lead: '我在意|系統怎麼運作：|資料|從哪裡來，|服務|如何串接，|出錯時|怎麼處理。',
    p: [
      '國立|高雄科技大學|資訊工程系，|四年級。',
      '正在學|機器學習、|深度學習|與檢索評估，|也在開發|自己的遊戲。',
    ],
    facts: [
      ['主要技術', 'TypeScript、Node.js、Python、PostgreSQL'],
      ['檢索與模型', 'pgvector、Embedding、BGE~reranker、Gemini、YOLO'],
      ['資料與服務', 'Back4App、Firebase、Twilio、Vercel'],
    ],
  },
  contact: {
    h: '出口',
    p: '聊後端、|檢索或語音，|歡迎來信。',
    copy: '複製信箱', copied: '已複製', failed: '請手動複製',
  },
  foot: { credit: '騎士、截圖|與攝影機|畫面|皆出自|我的專案。', top: '回頁首' },
};
