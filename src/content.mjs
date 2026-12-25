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
  description: 'Yu-Cheng Chien (yuchan) is a fourth-year CSIE student at NKUST in Taiwan who builds backends: hybrid search for language models, realtime voice calls and health data.',
  skip: 'Skip to content', home: 'yuchan, back to top',
  nav: { work: 'Work', about: 'About', contact: 'Contact' }, navLabel: 'Main',
  langLabel: 'Language',
  lights: ['Lights off', 'Lights on'],
  // Each inner array is one line; the second set is for narrow screens.
  hero: [['I build backends that get', 'things where they need~to~go.'], ['I build backends', 'that get things where', 'they need to go.']],
  intro: 'I’m Yu-Cheng Chien, yuchan online, a fourth-year computer science student at NKUST in Taiwan. I work on search for language models, phone calls a model can answer, and health data that needs tidying before anyone can use~it.',
  plan: {
    label: 'Floor plan of my work', exit: 'Exit',
    help: 'Tap a corridor to start a fire. R-17 will look for another way~out. The rooms are links to my~work.',
    burn: 'Start a fire', clear: 'Put them out', again: 'Run again',
    ready: 'The way out is {n} steps.',
    walking: 'Heading for the exit, {n} steps to~go.',
    out: 'R-17 is out.',
    blocked: 'Every way out is blocked. Put a fire~out.',
  },
  rooms: { rag: 'Hybrid search', voice: 'Voice calls', health: 'Health data', fire: 'Fire detection', game: 'Pixel game', cat: 'Cat Lab', food: 'FoodLens', about: 'About me', contact: 'Contact' },
  work: 'What’s in the rooms',
  fire: {
    h: ['Fire Vision', 'Command Center'],
    p: [
      'Four cameras watch one basement floor on campus. A YOLO model looks for fire and smoke, a set of rules weighs what it sees against the temperature, and a breadth-first search picks a corridor that~is~still~safe.',
      'The floor plan at the top of this page uses the same kind of~search.',
      'It’s a research prototype, not a certified~alarm.',
    ],
    tools: 'Python, FastAPI, YOLO11, OpenCV, scikit-fuzzy',
    slider: 'Compare the camera image with what the model marked',
    left: 'Camera', right: 'Model',
    cap: 'Drag across the picture. This is a simulated test image, not a real~fire.',
  },
  closed: {
    h: ['Work I can describe', 'but not open up'],
    items: [
      ['rag', 'Hybrid search for language models', 'Keyword search and vector search miss different things. I run both, merge the results and rerank them before the model reads anything. Each tenant’s data stays separate, and if the reranker is down the search still~answers.', 'TypeScript, PostgreSQL, pgvector, BGE reranker'],
      ['voice', 'Phone calls with a model on the line', 'Twilio streams the call to a Node.js server over WebSocket. The server passes the audio to a realtime model and sends the reply back into the call. Most of the work is conversation state, dropped connections and~delay.', 'Node.js, WebSocket, Twilio, Realtime API'],
      ['health', 'Taiwan’s health services, cleaned up', 'The listings come from many sources that don’t agree with each other. I merge them, remove duplicates, normalise addresses and phone numbers, and line up the coordinates for import. If a coordinate is missing it gets flagged, not~guessed.', 'Back4App, Parse, CSV, JSON, GeoPoint'],
    ],
  },
  game: {
    h: ['Wasteland Recycler'],
    p: [
      'A single-player pixel game I’m making in Godot. You play R-17, the knight from the floor plan. You leave the village, cross six regions, fight, salvage, and find out why the water was shut~off.',
      'What you pick up only counts if you make it back~alive. It’s still in development.',
    ],
    tools: 'Godot 4.6, GDScript',
    pick: 'Choose a region',
    regions: [['highway', 'Scrap Highway'], ['marsh', 'Toxic Marsh'], ['crystal', 'Crystal Scar'], ['factory', 'Old Factory'], ['city', 'Ruined Metropolis'], ['vault', 'Underground Facility']],
    alt: 'Screenshot from Wasteland Recycler: ',
  },
  cat: {
    h: ['Cat Future Lab'],
    p: [
      'A site you steer by typing. The model can only propose actions from a fixed list. The code checks each one, then it’s yours to accept, reject or~undo.',
      'You can try the idea on this page. Here a few simple rules stand in for the~model.',
    ],
    tools: 'JavaScript, Node.js, Three.js',
    label: 'Tell this page what to do', placeholder: 'turn the lights off', send: 'Propose',
    tries: ['turn the lights off', 'start a fire', 'make the text bigger', 'show me the game'],
    triesLabel: 'Examples',
    idle: 'Nothing changes until you accept~it.',
    accept: 'Accept', reject: 'Reject', undo: 'Undo',
    say: { lights_off: 'Turn the lights off?', lights_on: 'Turn the lights on?', fire: 'Start a fire on the floor plan?', clear: 'Put out every fire?', bigger: 'Make the text bigger?', smaller: 'Set the text back to normal?', go: 'Go to “{t}”?' },
    done: 'Done.', rejected: 'Rejected. Nothing changed.', undone: 'Undone.',
    unknown: 'That isn’t on the list of allowed actions, so nothing changed. Try one of the~examples.',
  },
  food: {
    h: ['FoodLens AI'],
    p: ['An Android app that reads a photo of a meal or a food label and turns it into a record you can edit. Guests get five analyses a day and everything stays on the phone. Sign in and it syncs, with fifty a~day. The server enforces the~limit.'],
    tools: 'Flutter, Firebase, Vercel, Gemini',
    alt: 'FoodLens app icon: a smiling plate that doubles as a magnifying glass',
  },
  more: {
    h: 'Also on GitHub',
    items: [['ledger', 'Smart Diet Ledger', 'Logs what a meal cost and what was in~it. Flutter and SQLite.'], ['shop', 'Student Shopping', 'A small Django shop with semantic product~search.']],
  },
  source: 'See the code', madeWith: 'Built with',
  about: {
    h: 'About me',
    p: [
      'I’m in my fourth year of Computer Science and Information Engineering at National Kaohsiung University of Science and~Technology.',
      'I lean toward the backend: where the data comes from, how services talk to each other, and what should happen when one of them fails. The model is only one~piece.',
      'Right now I’m studying machine learning and deep learning, and how to tell whether a search result is any~good. The rest of the time goes into R-17 and his~wasteland.',
    ],
    facts: [
      ['Every day', 'TypeScript, Node.js, Python, PostgreSQL'],
      ['Search and models', 'pgvector, embeddings, BGE reranker, Gemini, YOLO'],
      ['Data and services', 'Back4App, Firebase, Twilio, Vercel'],
      ['Studying', 'Machine learning, deep learning, retrieval evaluation'],
    ],
  },
  contact: {
    h: 'You found the exit',
    p: 'If you’re working on a backend, a search problem or something with voice, write to~me.',
    copy: 'Copy email', copied: 'Copied', failed: 'Select the address to copy~it',
  },
  foot: { credit: 'The knight, the screenshots and the camera images come from my own~projects.', top: 'Back to top' },
};

export const zh = {
  lang: 'zh-Hant', path: '/zh/', other: '/',
  title: 'yuchan｜後端開發 Yu-Cheng Chien',
  description: 'Yu-Cheng Chien（yuchan），高雄科技大學資工系四年級，主要做後端：語言模型的混合檢索、即時語音通話與健康資料整理。',
  skip: '跳到主要內容', home: 'yuchan，回到頁首',
  nav: { work: '作品', about: '關於', contact: '聯絡' }, navLabel: '主選單',
  langLabel: '語言',
  lights: ['關燈', '開燈'],
  hero: [['我寫後端，', '讓資料走到該去的地方。'], ['我寫後端，', '讓資料走到', '該去的地方。']],
  intro: '我是~Yu-Cheng~Chien，|網路上叫~yuchan，|高雄科技大學|資工系四年級。|我做語言模型|背後的檢索、|能跟模型|對話的|電話，|也把零散的|健康資料|整理到|能用。',
  plan: {
    label: '我的作品平面圖', exit: '出口',
    help: '在走廊上|點一下|就會起火，|R-17~會自己|找別條路|出去。|房間裡放的是|我的作品，|點了|就能|過去看。',
    burn: '放一把火', clear: '全部滅火', again: '再走一次',
    ready: '離出口~{n}~步。',
    walking: '正在往出口走，|還有~{n}~步。',
    out: 'R-17~平安離開了。',
    blocked: '每條路|都被火擋住了，|先滅掉一處吧。',
  },
  rooms: { rag: '混合檢索', voice: '語音通話', health: '健康資料', fire: '火災偵測', game: '像素遊戲', cat: '貓咪實驗室', food: '食伴 AI', about: '關於我', contact: '聯絡' },
  work: '房間裡有什麼',
  fire: {
    h: ['火災偵測與', '疏散指引'],
    p: [
      '四支攝影機|看著|校園裡|同一層|地下室。|YOLO~模型|負責|找火焰|和煙，|規則引擎|再把畫面|和溫度|放在一起|判斷，|最後用|廣度優先|搜尋|挑出|還能走的路。',
      '這一頁|最上面的|平面圖，|用的就是|同一種|搜尋。',
      '這是|研究原型，|不是|經過認證的|警報器。',
    ],
    tools: 'Python、FastAPI、YOLO11、OpenCV、scikit-fuzzy',
    slider: '比較攝影機畫面與模型標記的結果',
    left: '攝影機', right: '模型',
    cap: '左右拖曳|可以對照。|這是模擬的|測試畫面，|不是真的火場。',
  },
  closed: {
    h: ['不能公開原始碼，', '但可以說說做法'],
    items: [
      ['rag', '給語言模型用的|混合檢索', '關鍵字|搜尋|和向量|搜尋|會漏掉的|東西|不一樣，|所以我|兩種都跑，|合併之後|重新排序，|再交給|模型讀。|每個租戶的|資料|各自|分開；|重排序|服務|掛掉的時候，|搜尋|還是會|有結果。', 'TypeScript、PostgreSQL、pgvector、BGE~reranker'],
      ['voice', '電話另一端|是模型', 'Twilio~把|通話聲音|用~WebSocket 送到|Node.js~伺服器，|伺服器|轉給|即時語音|模型，|再把回應|送回|通話裡。|大部分的|功夫|花在|對話狀態、|斷線處理|和延遲。', 'Node.js、WebSocket、Twilio、Realtime~API'],
      ['health', '整理台灣的|健康服務據點', '據點資料|來自|很多地方，|彼此|常常|對不上。|我負責|合併、|去除重複、|統一地址|和電話|格式，|再對齊座標|供系統|匯入。|缺少座標的|會另外|標記|出來，|不會|用猜的|補上。', 'Back4App、Parse、CSV、JSON、GeoPoint'],
    ],
  },
  game: {
    h: ['廢土回收商'],
    p: [
      '用~Godot~做的|單機像素遊戲。|主角就是|平面圖上的|騎士~R-17。|他從村莊|出發，|走過|六個區域，|戰鬥、|回收物資，|查出當年|為什麼|停水。',
      '撿到的東西|要活著|帶回村莊|才算數。|目前還在開發中。',
    ],
    tools: 'Godot~4.6、GDScript',
    pick: '選一個區域',
    regions: [['highway', '廢鐵公路'], ['marsh', '毒沼'], ['crystal', '紫晶裂隙'], ['factory', '舊工廠'], ['city', '都心'], ['vault', '地下設施']],
    alt: '《廢土回收商》遊戲畫面：',
  },
  cat: {
    h: ['Cat Future Lab'],
    p: [
      '用打字|就能操作的|網站。|模型只能|從固定|清單裡|提出動作，|程式|檢查過後，|由你決定|接受、|拒絕|或是復原。',
      '你可以直接|在這一頁試試看。|這裡用幾條|簡單的規則|代替模型。',
    ],
    tools: 'JavaScript、Node.js、Three.js',
    label: '叫這個網頁做點事', placeholder: '把燈關掉', send: '提出',
    tries: ['把燈關掉', '放一把火', '字大一點', '帶我去看遊戲'],
    triesLabel: '範例',
    idle: '你按下接受之前，|什麼都不會變。',
    accept: '接受', reject: '拒絕', undo: '復原',
    say: { lights_off: '要把燈關掉嗎？', lights_on: '要把燈打開嗎？', fire: '要在平面圖上放一把火嗎？', clear: '要把火全部滅掉嗎？', bigger: '要把字放大嗎？', smaller: '要把字調回原本大小嗎？', go: '要前往「{t}」嗎？' },
    done: '完成。', rejected: '已拒絕，什麼都沒變。', undone: '已復原。',
    unknown: '這個動作|不在允許的清單裡，|所以什麼都沒變。|試試上面的範例。',
  },
  food: {
    h: ['食伴 AI'],
    p: ['拍下餐點|或食品標示，|Android~App~會整理成|可以修改的|飲食紀錄。|訪客每天|可以分析|五次，|資料|只留在|手機裡；|登入之後|會同步到|雲端，|每天|五十次。|次數由|伺服器|把關。'],
    tools: 'Flutter、Firebase、Vercel、Gemini',
    alt: '食伴 AI 的圖示：一個微笑的盤子，同時也是放大鏡',
  },
  more: {
    h: 'GitHub 上還有',
    items: [['ledger', 'Smart Diet Ledger', '把一餐的花費|和營養|記在一起。|用~Flutter~和~SQLite。'], ['shop', 'Student Shopping', '用~Django~做的|小型購物網站，|支援語意搜尋商品。']],
  },
  source: '看原始碼', madeWith: '使用技術',
  about: {
    h: '關於我',
    p: [
      '我就讀國立|高雄科技大學|資訊工程系，|現在四年級。',
      '比起畫面，|我更常待在後端：|資料從哪裡來、|服務之間|怎麼溝通、|其中一個壞掉時|該怎麼辦。|模型是其中|的一部分。',
      '最近在讀|機器學習|和深度學習，|也在研究|怎麼判斷|搜尋結果|到底好不好。|其他時間|就留給~R-17~和|他的廢土。',
    ],
    facts: [
      ['平常使用', 'TypeScript、Node.js、Python、PostgreSQL'],
      ['檢索與模型', 'pgvector、Embedding、BGE~reranker、Gemini、YOLO'],
      ['資料與服務', 'Back4App、Firebase、Twilio、Vercel'],
      ['正在學', '機器學習、深度學習、檢索評估'],
    ],
  },
  contact: {
    h: '你找到出口了',
    p: '如果你|也在做|後端、|檢索|或語音|相關的|東西，|歡迎|寫信給我。',
    copy: '複製信箱', copied: '已複製', failed: '請直接選取信箱複製',
  },
  foot: { credit: '騎士、截圖|和攝影機|畫面，|都來自|我自己的|專案。', top: '回到頁首' },
};
