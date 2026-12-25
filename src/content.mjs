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
  hero: ['I build backends that get', 'things where they need to go.'], // one entry per line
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
    h: ['Private projects'], note: 'The animations are illustrations. They use no real~data.', ask: 'Search again',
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
  description: '我是 Yu-Cheng Chien，叫我 yuchan 就好。高雄科技大學資工系大四，平常寫後端，做搜尋、語音通話，也整理健康資料。',
  skip: '跳到主要內容',
  nav: { work: '作品', about: '關於', contact: '聯絡' }, navLabel: '主選單',
  langLabel: '語言',
  lights: ['開燈', '關燈'],
  hero: ['我寫後端，', '把資料送到對的地方。'],
  intro: '嗨，|我是~Yu-Cheng~Chien，|叫我~yuchan~就好。|我在|高雄科技大學|念資工，|今年大四。|平常寫後端，|做搜尋、|語音通話，|也整理|健康資料。',
  plan: {
    label: '我的作品，一棟建築模型',
    help: '點走廊|會起火，|R-17~會自己繞路。|點房間|可以看作品。',
    burn: '點火', clear: '滅火', again: '再來一次',
    ready: '離出口|還有~{n}~步',
    walking: '往出口走，|還有~{n}~步',
    out: 'R-17~逃出來了',
    blocked: '沒路了，|先滅個火吧',
  },
  rooms: { rag: '混合搜尋', voice: '語音通話', health: '健康資料', fire: '火災偵測', game: '像素遊戲', cat: '貓咪實驗室', food: '食伴 AI', about: '關於', contact: '聯絡' },
  work: '作品',
  fire: {
    h: ['火災偵測', '逃生路線'],
    p: [
      '用四支攝影機|看學校地下室，|YOLO~負責|抓火和煙，|再配合溫度|判斷|危不危險，|最後用~BFS 找一條|能走的路。',
      '封面上的~R-17 也是|這樣找路的。',
      '這只是|研究用的原型，|別拿來|當真的警報器。',
    ],
    tools: 'Python、FastAPI、YOLO11、OpenCV、scikit-fuzzy',
    slider: '比較攝影機畫面和模型標記的結果',
    left: '攝影機', right: '模型',
    cap: '左右拖拖看。|這是模擬畫面，|不是|真的失火。',
  },
  closed: {
    h: ['沒公開的專案'], note: '動畫只是示意，|沒有用到|真實資料。', ask: '再搜一次',
    items: [
      ['rag', '混合搜尋', '關鍵字|和向量|一起搜，|合併後|重新排序，|最後才|交給模型。|每個租戶的|資料|都分開；|就算|重排序|掛了，|搜尋|還是能用。', 'TypeScript、PostgreSQL、pgvector、BGE~reranker'],
      ['voice', '即時語音通話', '打電話|就能跟~AI~講話。|Twilio~把聲音|傳到~Node.js，|再接上|即時語音模型。|我特別在意|對話狀態、|斷線|和延遲。', 'Node.js、WebSocket、Twilio、Realtime~API'],
      ['health', '健康資料整理', '台灣的|健康服務據點，|資料|散在各處。|我把它們|合併、|去掉重複，|統一地址|和電話的寫法，|再對好座標。|沒有座標的|就標出來，|不亂猜。', 'Back4App、Parse、CSV、JSON、GeoPoint'],
    ],
  },
  game: {
    h: ['廢土回收商'],
    p: [
      '用~Godot~做的|單機像素遊戲。|你就是|騎士~R-17，|要跑遍|六個區域，|打怪、|撿物資，|查出村子|為什麼沒水。',
      '撿到的東西|要活著|帶回村子|才算數。|遊戲還在做。',
    ],
    tools: 'Godot~4.6、GDScript',
    pick: '選一個區域', whole: '整張地圖', mapAlt: '《廢土回收商》的世界地圖',
    regions: [['highway', '廢鐵公路'], ['marsh', '毒沼'], ['crystal', '紫晶裂隙'], ['factory', '舊工廠'], ['city', '都心'], ['vault', '地下設施']],
    alt: '《廢土回收商》遊戲畫面：',
  },
  cat: {
    h: ['Cat Future Lab'],
    p: [
      '打一句話|就能操作的網站。|模型只能|從清單裡|挑動作，|程式檢查過，|再問你|要不要做。',
      '這裡|也能玩玩看，|只是把模型|換成了|簡單的規則。',
    ],
    tools: 'JavaScript、Node.js、Three.js',
    label: '想讓這頁做什麼？', placeholder: '把燈打開', send: '送出',
    tries: ['把燈打開', '點火', '字大一點', '看遊戲'],
    triesLabel: '範例',
    idle: '你說好，|它才會動。',
    accept: '好', reject: '不要', undo: '復原',
    say: { lights_off: '要關燈嗎？', lights_on: '要開燈嗎？', fire: '要在封面點火嗎？', clear: '要把火都滅掉嗎？', bigger: '字要大一點嗎？', smaller: '字要調回來嗎？', go: '要去看「{t}」嗎？' },
    done: '好了。', rejected: '好，那就不動。', undone: '復原了。',
    unknown: '這個我做不到，|換一句試試。',
  },
  food: {
    h: ['食伴 AI'],
    p: ['拍一下餐點|或食品標示，|就會變成|可以修改的|飲食紀錄。|不登入|每天能分析~5~次，|資料|只留在手機；|登入後|有~50~次，|還會同步|到雲端。'],
    tools: 'Flutter、Firebase、Vercel、Gemini',
  },
  more: {
    h: '其他專案',
    items: [['ledger', 'Smart Diet Ledger', '每餐|花多少錢、|有多少營養，|一起記。'], ['shop', 'Student Shopping', '用~Django~做的|購物網站，|打意思相近的字|也搜得到。']],
  },
  source: '看原始碼', madeWith: '使用技術',
  about: {
    h: '關於',
    lead: '我想搞懂|系統|是怎麼動的：|資料|從哪來、|服務|怎麼接、|壞了|怎麼辦。',
    p: [
      '我念|國立|高雄科技大學|資訊工程系，|現在大四。',
      '最近在學|機器學習|和深度學習，|還有怎麼判斷|搜尋結果|好不好。|另外|也在做|自己的遊戲。',
    ],
    facts: [
      ['平常用', 'TypeScript、Node.js、Python、PostgreSQL'],
      ['搜尋和模型', 'pgvector、Embedding、BGE~reranker、Gemini、YOLO'],
      ['資料和服務', 'Back4App、Firebase、Twilio、Vercel'],
    ],
  },
  contact: {
    h: '出口',
    p: '想聊後端、|搜尋|或語音，|直接寫信|給我就好。',
    copy: '複製信箱', copied: '複製好了', failed: '複製不了，請手動選取',
  },
  foot: { credit: '騎士、截圖|和攝影機畫面，|都是|我專案裡的。', top: '回到最上面' },
};
