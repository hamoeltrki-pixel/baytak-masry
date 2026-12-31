const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DEFAULT_DATA_FILE = path.join(__dirname, "data", "db.json");
const DATA_FILE = process.env.DATA_FILE
  ? path.resolve(process.env.DATA_FILE)
  : DEFAULT_DATA_FILE;

const MENU_ITEMS = [
  // فطار
  {
    id: "foul-eskandarani",
    name: "فول إسكندراني بالخلطة",
    category: "فطار",
    price: 45,
    description: "فول مدمس على هادي مع زيت زيتون، طحينة، كمون، وطماطم وفلفل متبل، يتقدّم مع عيش بلدي سخن.",
    image: "assets/foul-taameya.jpg",
    popular: false,
    badge: "فطار بيتي",
  },
  {
    id: "taameya-sesame",
    name: "طعمية مصرية بالسمسم",
    category: "فطار",
    price: 40,
    description: "أقراص طعمية خضرا طازة مقرمشة من بره وهشة من جوه بالسمسم والكزبرة، مع سلطة طحينة ومخلل.",
    image: "assets/taameya.jpg",
    popular: false,
    badge: "مقرمشة وطازة",
  },
  {
    id: "feteer-meshaltet",
    name: "فطير مشلتت بالسمن البلدي",
    category: "فطار",
    price: 165,
    description: "فطير مورّق بالسمن البلدي مخبوز في الفرن على أصوله، بيتقدّم مع قشطة، عسل أسود، وعسل أبيض.",
    image: "assets/feteer.jpg",
    popular: false,
    badge: "سمن بلدي",
  },
  {
    id: "shakshuka-baladi",
    name: "شكشوكة بيتي في الطاسة",
    category: "فطار",
    price: 65,
    description: "بيض طازة مستوي في صلصة طماطم متسبّكة بالبصل والفلفل والأعشاب، سخن من الطاسة على سفرتك.",
    image: "assets/shakshuka.jpg",
    popular: false,
    badge: "سخنة ولذيذة",
  },

  // غدا
  {
    id: "koshary-masry",
    name: "كشري مصري على أصوله",
    category: "غدا",
    price: 75,
    description: "طبقات رز وعدس بجبة ومكرونة وحمص مع صلصة طماطم متسبّكة، دقة توم بالخل، وبصل مقرمش دهبي.",
    image: "assets/koshary.jpg",
    popular: true,
    badge: "الأكثر طلباً",
  },
  {
    id: "molokhia-tagine",
    name: "طاجن ملوخية بالطشة",
    category: "غدا",
    price: 120,
    description: "ملوخية خضرا مفرومة ناعم في طاجن فخار بالطشة الذهبية للتوم والكزبرة، بتتقدّم مع رز بالشعرية.",
    image: "assets/molokhia.jpg",
    popular: true,
    badge: "توقيع الشيف",
  },
  {
    id: "mahshi-moshakkal",
    name: "صينية محشي مشكّل",
    category: "غدا",
    price: 155,
    description: "تشكيلة محشي ورق عنب وكوسة وفلفل بخلطة الرز والخضرة المتبّلة بزيت الزيتون والتوابل البيتي.",
    image: "assets/mahshi.jpg",
    popular: true,
    badge: "الأكثر طلباً",
  },
  {
    id: "fattah-moza",
    name: "فتة لحمة بالخل والتوم",
    category: "غدا",
    price: 265,
    description: "عيش بلدي محمّص ورز أبيض مفلفل وقطع لحمة دايبة، مغطّاة بصلصة الطماطم بالخل والتوم الشهية.",
    image: "assets/fattah.jpg",
    popular: false,
    badge: "أكلة العزومات",
  },
  {
    id: "hawawshi-baladi",
    name: "حواوشي بلدي بالفرن",
    category: "غدا",
    price: 110,
    description: "رغيف بلدي محشي لحمة مفرومة متبّلة بالبهارات المصرية والفلفل، مخبوز لحد ما يقرمش مع طحينة.",
    image: "assets/hawawshi.jpg",
    popular: false,
    badge: "مقرمش",
  },
  {
    id: "farakh-baladi",
    name: "نصف فرخة محمّرة ورز بالشعرية",
    category: "غدا",
    price: 185,
    description: "نصف فرخة بلدي متبّلة ومحمّرة بالسمن البلدي، بتتقدّم مع رز بالشعرية مفلفل وعيش بلدي.",
    image: "assets/roast-chicken.jpg",
    popular: false,
    badge: "وجبة كاملة",
  },

  // حلويات
  {
    id: "roz-bel-laban",
    name: "رز بلبن بالقشطة والمكسرات",
    category: "حلويات",
    price: 55,
    description: "رز بلبن كريمي غني مطبوخ على نار هادية بالفانيليا والمستكة، ومتزيّن بالزبيب والقرفة والمكسرات.",
    image: "assets/roz-bel-laban.jpg",
    popular: false,
    badge: "بيتي ١٠٠٪",
  },
  {
    id: "om-ali-tagine",
    name: "طاجن أم علي بالمكسرات",
    category: "حلويات",
    price: 85,
    description: "رقاق هش متشرب حليب سخن وقشطة بلدي ومكسرات محمصة وزبيب، متحمّر في الفرن الفخاري.",
    image: "assets/om-ali.jpg",
    popular: false,
    badge: "يتقدّم سخن",
  },
  {
    id: "basbousa-samn",
    name: "بسبوسة بالسمن البلدي واللوز",
    category: "حلويات",
    price: 70,
    description: "بسبوسة مرملة بالسمن البلدي وشربات خفيف مظبوط، متزيّنة برقائق اللوز المحمّص.",
    image: "assets/basbousa.jpg",
    popular: false,
    badge: "تحلية أصيلة",
  },

  // مشروبات
  {
    id: "karkadeh-aswani",
    name: "كركديه أسواني مثلج",
    category: "مشروبات",
    price: 35,
    description: "مشروب كركديه طبيعي مركز من زهور أسوان الفاخرة مع لمسة ليمون منعشة وثلج.",
    image: "assets/karkadeh.jpg",
    popular: false,
    badge: "منعش",
  },
  {
    id: "shay-nanaa",
    name: "شاي بالنعناع والليمون",
    category: "مشروبات",
    price: 25,
    description: "كوباية شاي مصري أصيل مظبوطة مع شريحة ليمون طازة أو ورق نعناع أخضر.",
    image: "assets/mint-tea.jpg",
    popular: false,
    badge: "مظبوط",
  },
];

function ensureDir() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function createInitialData() {
  return {
    meta: {
      version: 1,
      createdAt: new Date().toISOString(),
    },
    orders: [],
    reservations: [],
    messages: [],
  };
}

function loadDb() {
  ensureDir();
  if (!fs.existsSync(DATA_FILE)) {
    const initial = createInitialData();
    saveDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return {
      meta: parsed.meta || { version: 1 },
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      reservations: Array.isArray(parsed.reservations) ? parsed.reservations : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    };
  } catch (err) {
    console.error("Failed to read DB file, recreating backup:", err.message);
    const backup = `${DATA_FILE}.bak-${Date.now()}`;
    try {
      fs.copyFileSync(DATA_FILE, backup);
    } catch (_) {}
    const fresh = createInitialData();
    saveDb(fresh);
    return fresh;
  }
}

function saveDb(data) {
  ensureDir();
  const tmpFile = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpFile, DATA_FILE);
}

function makeId(prefix) {
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  return `${prefix}-${stamp}${rand}`;
}

module.exports = {
  DATA_FILE,
  MENU_ITEMS,
  loadDb,
  saveDb,
  makeId,
};
