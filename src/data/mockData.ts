export interface Result2D {
  id: string;
  date: string; // ISO yyyy-mm-dd
  session: 'morning' | 'evening';
  number: string;
  set: string;
  value: string;
}

export interface Result3D {
  id: string;
  date: string; // ISO yyyy-mm-dd
  number: string;
}

export interface DreamEntry {
  id: number;
  keyword: string;
  keywordEn: string;
  description: string;
  num2d: string[];
  num3d: string[];
}

export interface PairCategory {
  id: string;
  label: string;
  labelEn: string;
  numbers: string[];
}

const today = new Date();
const iso = (d: Date) => d.toISOString().slice(0, 10);
const daysAgo = (n: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return d;
};

export const todayISO = iso(today);

// Deterministic "today" results so the Note Checker matches reliably
export const today2DMorning: Result2D = {
  id: 'today-m',
  date: todayISO,
  session: 'morning',
  number: '56',
  set: '၁၂၃',
  value: '၂၄၅.၀',
};

export const today2DEvening: Result2D = {
  id: 'today-e',
  date: todayISO,
  session: 'evening',
  number: '34',
  set: '၁၂၄',
  value: '၂၄၆.၅',
};

export const today3D: Result3D = {
  id: 'today-3d',
  date: todayISO,
  number: '567',
};

const morning2D: Array<[string, string, string]> = [
  ['56', '၁၂၃', '၂၄၅.၀'],
  ['07', '၈၇၆', '၁၂၃.၄'],
  ['92', '၃၄၅', '၆၇၈.၉'],
  ['45', '၆၅၄', '၃၂၁.၀'],
  ['18', '၂၁၀', '၈၇၆.၂'],
  ['73', '၅၆၇', '၄၃၂.၈'],
  ['09', '၈၉၀', '၉၈၇.၆'],
  ['64', '၄၃၂', '၂၃၄.၁'],
  ['27', '၇၈၉', '၅၆၇.၃'],
  ['81', '၁၀၉', '၇၈၉.၀'],
  ['38', '၂၃၄', '၄၅၆.၇'],
  ['50', '၆၇၈', '၈၉၀.၂'],
  ['16', '၉၀၁', '၁၂၃.၉'],
  ['95', '၃၂၁', '၆၅၄.၄'],
  ['42', '၄၅၆', '၃၂၁.၇'],
];

const evening2D: Array<[string, string, string]> = [
  ['34', '၁၂၄', '၂၄၆.၅'],
  ['88', '၉၈၇', '၁၁၁.၂'],
  ['13', '၂၃၂', '၂၂၂.၈'],
  ['67', '၃၄၃', '၃၃၃.၄'],
  ['20', '၄၅၄', '၄၄၄.၀'],
  ['59', '၅၆၅', '၅၅၅.၆'],
  ['71', '၆၇၆', '၆၆၆.၂'],
  ['06', '၇၈၇', '၇၇၇.၈'],
  ['44', '၈၉၈', '၈၈၈.၃'],
  ['29', '၉၀၉', '၉၉၉.၉'],
  ['93', '၁၂၁', '၁၂၁.၁'],
  ['52', '၂၃၂', '၂၃၂.၂'],
  ['85', '၃၄၃', '၃၄၃.၃'],
  ['10', '၄၅၄', '၄၅၄.၄'],
  ['78', '၅၆၅', '၅၆၅.၅'],
];

function build2DHistory(): Result2D[] {
  const rows: Result2D[] = [];
  for (let i = 1; i <= 15; i++) {
    const date = iso(daysAgo(i));
    const m = morning2D[(i - 1) % morning2D.length];
    const e = evening2D[(i - 1) % evening2D.length];
    rows.push({ id: `m${i}`, date, session: 'morning', number: m[0], set: m[1], value: m[2] });
    rows.push({ id: `e${i}`, date, session: 'evening', number: e[0], set: e[1], value: e[2] });
  }
  return rows;
}

export const history2D: Result2D[] = [today2DEvening, today2DMorning, ...build2DHistory()];

const d3: Array<[string]> = [['567'], ['123'], ['890'], ['456'], ['234'], ['901'], ['678'], ['345'], ['789'], ['012'], ['564'], ['837'], ['219'], ['642'], ['398']];

function build3DHistory(): Result3D[] {
  // 3D draws every 2 days
  const rows: Result3D[] = [
    { id: 't3', date: todayISO, number: today3D.number },
  ];
  for (let i = 1; i <= 14; i++) {
    const date = iso(daysAgo(i * 2));
    rows.push({ id: `d${i}`, date, number: d3[i % d3.length][0] });
  }
  return rows;
}

export const history3D: Result3D[] = build3DHistory();

// Frequency from the full 2D sample set (today + 15 days x 2 sessions)
export const hotNumbers: Array<{ number: string; count: number }> = [
  { number: '56', count: 4 },
  { number: '34', count: 3 },
  { number: '07', count: 3 },
  { number: '92', count: 2 },
  { number: '45', count: 2 },
];

export const coldNumbers: Array<{ number: string; count: number }> = [
  { number: '11', count: 0 },
  { number: '22', count: 0 },
  { number: '99', count: 1 },
  { number: '30', count: 1 },
  { number: '66', count: 1 },
];

export const pairCategories: PairCategory[] = [
  {
    id: 'apu',
    label: 'အပူး',
    labelEn: 'Twins',
    numbers: ['00', '11', '22', '33', '44', '55', '66', '77', '88', '99'],
  },
  {
    id: 'power',
    label: 'ပါဝါ',
    labelEn: 'Power',
    numbers: ['01', '12', '23', '34', '45', '56', '67', '78', '89', '90'],
  },
  {
    id: 'nekhat',
    label: 'နက္ခတ်',
    labelEn: 'Planet',
    numbers: ['04', '13', '22', '31', '40', '59', '68', '77', '86', '95'],
  },
  {
    id: 'brother',
    label: 'ညီအစ်ကို',
    labelEn: 'Brothers',
    numbers: ['10', '21', '32', '43', '54', '65', '76', '87', '98', '09'],
  },
  {
    id: 'break',
    label: 'ဘရိတ်',
    labelEn: 'Break',
    numbers: ['05', '16', '27', '38', '49', '50', '61', '72', '83', '94'],
  },
];

export const dreamEntries: DreamEntry[] = [
  { id: 1, keyword: 'မြွေ', keywordEn: 'Snake', description: 'မြွေအိပ်မက်မြင်ပါက ရန်သူမှ ကာကွယ်ပေးမည့် လက္ခဏာဖြစ်ပြီး စွန့်စားချောက်ခမ်းမှုနည်းသည်။', num2d: ['08', '44'], num3d: ['804', '448'] },
  { id: 2, keyword: 'ရေ', keywordEn: 'Water', description: 'ရေသန့်ရှင်းစွာမြင်ပါက ဘေးအန္တရာယ် ကင်းဝေးပြီး ကံကောင်းမှု ရရှိမည့် အချက်ပြသည်။', num2d: ['25', '52'], num3d: ['525', '255'] },
  { id: 3, keyword: 'ငါး', keywordEn: 'Fish', description: 'ငါးအိပ်မက်မြင်ပါက စီးပွားရေးတိုးတက်မှုနှင့် အလုပ်အကိုင် အသစ်ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['37', '73'], num3d: ['377', '737'] },
  { id: 4, keyword: 'ခွေး', keywordEn: 'Dog', description: 'ခွေးအိပ်မက်မြင်ပါက သစ္စာရှိမှုနှင့် ကာကွယ်စောင့်ရှောက်မှု ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['21', '12'], num3d: ['212', '121'] },
  { id: 5, keyword: 'မီး', keywordEn: 'Fire', description: 'မီးတောက်လောင်သည်ကိုမြင်ပါက စိတ်ပိုင်းဆိုင်ရာ စိန်ခေါ်မှုများ ဖြစ်ပေါ်နိုင်သည်။', num2d: ['66', '99'], num3d: ['669', '996'] },
  { id: 6, keyword: 'နွား', keywordEn: 'Cow', description: 'နွားအိပ်မက်မြင်ပါက ချမ်းသာကြွယ်ဝမှုနှင့် မိသားစုအသုံးအဆောင် ပြည့်စုံမည့် လက္ခဏာဖြစ်သည်။', num2d: ['40', '04'], num3d: ['404', '044'] },
  { id: 7, keyword: 'ကျား', keywordEn: 'Tiger', description: 'ကျားအိပ်မက်မြင်ပါက ခေါင်းဆောင်မှုနှင့် အားကောင်းမှု ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['16', '61'], num3d: ['616', '166'] },
  { id: 8, keyword: 'ဆင်', keywordEn: 'Elephant', description: 'ဆင်အိပ်မက်မြင်ပါက ချမ်းသာကြွယ်ဝမှုနှင့် ဘုန်းတန်ခိုး ကြီးမားမည့် လက္ခဏာဖြစ်သည်။', num2d: ['88', '89'], num3d: ['889', '988'] },
  { id: 9, keyword: 'နေ', keywordEn: 'Sun', description: 'နေအိပ်မက်မြင်ပါက အောင်မြင်မှုနှင့် ဘေးအန္တရာယ် ကင်းဝေးမည့် လက္ခဏာဖြစ်သည်။', num2d: ['77', '07'], num3d: ['707', '777'] },
  { id: 10, keyword: 'လ', keywordEn: 'Moon', description: 'လအိပ်မက်မြင်ပါက စိတ်ချမ်းသာမှုနှင့် ကံကောင်းမှု ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['52', '25'], num3d: ['525', '255'] },
  { id: 11, keyword: 'တောင်', keywordEn: 'Mountain', description: 'တောင်အိပ်မက်မြင်ပါက ခိုင်မာသော အခြေခံနှင့် တည်ငြိမ်မှု ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['30', '03'], num3d: ['303', '030'] },
  { id: 12, keyword: 'ရွှေ', keywordEn: 'Gold', description: 'ရွှေအိပ်မက်မြင်ပါက ချမ်းသာကြွယ်ဝမှုနှင့် ဘေးအန္တရာယ် ကင်းဝေးမည့် လက္ခဏာဖြစ်သည်။', num2d: ['99', '09'], num3d: ['909', '099'] },
  { id: 13, keyword: 'ငွေ', keywordEn: 'Silver', description: 'ငွေအိပ်မက်မြင်ပါက ငွေကြေးပြဿနာ ဖြေရှင်းရမည့် လက္ခဏာဖြစ်သည်။', num2d: ['22', '12'], num3d: ['221', '122'] },
  { id: 14, keyword: 'တရားထိုင်', keywordEn: 'Meditation', description: 'တရားထိုင်သည်ကိုမြင်ပါက စိတ်ငြိမ်သက်မှုနှင့် ချမ်းသာမှု ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['71', '17'], num3d: ['717', '171'] },
  { id: 15, keyword: 'ဘုန်းကြီး', keywordEn: 'Monk', description: 'ဘုန်းကြီးအိပ်မက်မြင်ပါက ကံကောင်းမှုနှင့် ဘေးအန္တရာယ် ကင်းဝေးမည့် လက္ခဏာဖြစ်သည်။', num2d: ['55', '05'], num3d: ['505', '055'] },
  { id: 16, keyword: 'စာပုံနှိပ်စက်', keywordEn: 'Printing Press', description: 'စာပုံနှိပ်စက်အိပ်မက်မြင်ပါက အလုပ်အကိုင်အသစ် ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['86', '68'], num3d: ['868', '688'] },
  { id: 17, keyword: 'လေယာဉ်', keywordEn: 'Airplane', description: 'လေယာဉ်အိပ်မက်မြင်ပါက ခရီးသွားလာမှုနှင့် အောင်မြင်မှု ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['62', '26'], num3d: ['626', '262'] },
  { id: 18, keyword: 'လမ်း', keywordEn: 'Road', description: 'လမ်းအိပ်မက်မြင်ပါက ခရီးသွားလာမှုနှင့် စွန့်စားမှု ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['45', '54'], num3d: ['454', '545'] },
  { id: 19, keyword: 'ပန်း', keywordEn: 'Flower', description: 'ပန်းအိပ်မက်မြင်ပါက ချမ်းသာမှုနှင့် ချစ်ခြင်းမေတ္တာ ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['36', '63'], num3d: ['363', '636'] },
  { id: 20, keyword: 'သစ်ပင်', keywordEn: 'Tree', description: 'သစ်ပင်အိပ်မက်မြင်ပါက ခိုင်မာသော အခြေခံနှင့် တည်ငြိမ်မှု ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['47', '74'], num3d: ['747', '474'] },
  { id: 21, keyword: 'ကျောက်စာ', keywordEn: 'Stone Inscription', description: 'ကျောက်စာအိပ်မက်မြင်ပါက အသိပညာနှင့် သင်ယူမှု ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['93', '39'], num3d: ['939', '399'] },
  { id: 22, keyword: 'ကွန်ပျူတာ', keywordEn: 'Computer', description: 'ကွန်ပျူတာအိပ်မက်မြင်ပါက အလုပ်အကိုင်အသစ် ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['78', '87'], num3d: ['787', '878'] },
  { id: 23, keyword: 'စက်ရုပ်', keywordEn: 'Robot', description: 'စက်ရုပ်အိပ်မက်မြင်ပါက နည်းပညာအသစ် ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['84', '48'], num3d: ['848', '484'] },
  { id: 24, keyword: 'ကျွဲ', keywordEn: 'Buffalo', description: 'ကျွဲအိပ်မက်မြင်ပါက လုပ်အားပြည့်ဝမှုနှင့် ချမ်းသာမှု ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['26', '62'], num3d: ['262', '626'] },
  { id: 25, keyword: 'ကြက်', keywordEn: 'Chicken', description: 'ကြက်အိပ်မက်မြင်ပါက ချမ်းသာကြွယ်ဝမှုနှင့် ကံကောင်းမှု ရရှိမည့် လက္ခဏာဖြစ်သည်။', num2d: ['11', '01'], num3d: ['110', '011'] },
];
