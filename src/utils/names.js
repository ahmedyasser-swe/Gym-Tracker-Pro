// Display-only name dictionary.
//
// The name a person typed is never rewritten anywhere. When the app is in
// Arabic, a first name that matches this list is shown in Arabic; in English it
// is shown in its Latin form. Anything not on the list is shown exactly as it
// was typed, in both languages. Grow this list as new names come up.

const NAMES = [
  ['أحمد', ['Ahmed', 'Ahmad']],
  ['محمد', ['Mohamed', 'Muhammad', 'Mohammed', 'Mohamad', 'Muhammed']],
  ['مصطفى', ['Mostafa', 'Mustafa', 'Moustafa']],
  ['يوسف', ['Youssef', 'Yusuf', 'Yousef', 'Yousif']],
  ['إبراهيم', ['Ibrahim', 'Ebrahim']],
  ['محمود', ['Mahmoud', 'Mahmud']],
  ['علي', ['Ali']],
  ['عمر', ['Omar', 'Umar']],
  ['حسن', ['Hassan', 'Hasan']],
  ['حسين', ['Hussein', 'Husain', 'Hossain']],
  ['خالد', ['Khaled', 'Khalid']],
  ['كريم', ['Karim', 'Kareem']],
  ['طارق', ['Tarek', 'Tariq', 'Tarik']],
  ['شريف', ['Sherif', 'Sharif']],
  ['عمرو', ['Amr']],
  ['هاني', ['Hany', 'Hani']],
  ['وليد', ['Waleed', 'Walid']],
  ['عادل', ['Adel', 'Adil']],
  ['أشرف', ['Ashraf']],
  ['أيمن', ['Ayman']],
  ['إيهاب', ['Ehab', 'Ihab']],
  ['فادي', ['Fady', 'Fadi']],
  ['حسام', ['Hossam', 'Husam']],
  ['إسلام', ['Islam']],
  ['مجدي', ['Magdy', 'Magdi']],
  ['مروان', ['Marwan']],
  ['نادر', ['Nader', 'Nadir']],
  ['رامي', ['Rami', 'Ramy']],
  ['سامح', ['Sameh']],
  ['تامر', ['Tamer', 'Tamir']],
  ['وائل', ['Wael', 'Wail']],
  ['زياد', ['Ziad', 'Zeyad', 'Zyad']],
  ['ياسر', ['Yasser', 'Yaser']],
  ['عماد', ['Emad', 'Imad']],
  ['جمال', ['Gamal', 'Jamal']],
  ['حمزة', ['Hamza']],
  ['هشام', ['Hesham', 'Hisham']],
  ['أسامة', ['Osama', 'Usama']],
  ['راشد', ['Rashed', 'Rashid']],
  ['صلاح', ['Salah']],
  ['سمير', ['Samir']],
  ['شادي', ['Shady']],
  ['ياسين', ['Yassin', 'Yasen']],
  ['أمير', ['Amir']],
  ['أنس', ['Anas']],
  ['باسم', ['Bassem', 'Basim']],
  ['فارس', ['Fares', 'Faris']],
  ['حازم', ['Hazem']],
  ['مؤمن', ['Momen', "Mo'men"]],
  ['علاء', ['Alaa']],
  ['فاطمة', ['Fatima', 'Fatma', 'Fatema']],
  ['آية', ['Aya', 'Ayah']],
  ['نور', ['Nour', 'Noor']],
  ['سلمى', ['Salma']],
  ['منى', ['Mona', 'Muna']],
  ['هدى', ['Hoda', 'Huda']],
  ['ياسمين', ['Yasmine', 'Yasmin']],
  ['داليا', ['Dalia', 'Dalya']],
  ['رانيا', ['Rania', 'Ranya']],
  ['هبة', ['Heba', 'Hiba']],
  ['شيماء', ['Shaimaa', 'Shaima', 'Shimaa']],
  ['مروة', ['Marwa']],
  ['دعاء', ['Doaa', 'Duaa']],
  ['أسماء', ['Asmaa', 'Asma']],
  ['نسمة', ['Nesma', 'Nisma']],
  ['ريم', ['Reem', 'Rim']],
  ['غادة', ['Ghada']],
  ['عبير', ['Abeer', 'Abir']],
  ['أميرة', ['Amira']],
  ['دينا', ['Dina']],
  ['ندى', ['Nada']],
  ['رنا', ['Rana']],
  ['سناء', ['Sana', 'Sanaa']],
  ['سارة', ['Sara', 'Sarah']],
  ['مريم', ['Mariam', 'Maryam', 'Mariem']],
  ['هالة', ['Hala']],
  ['ليلى', ['Laila', 'Layla', 'Leila']],
  ['منة', ['Menna', 'Mennah']],
  ['يارا', ['Yara']],
  ['نهى', ['Noha', 'Nuha']],
  ['إيمان', ['Eman', 'Iman']],
  ['رشا', ['Rasha']],
  ['حنان', ['Hanan']],
  ['سمر', ['Samar']],
]

const key = (value) => value.toLowerCase().replace(/[^a-z]/g, '')

const LATIN_TO_ARABIC = new Map()
const ARABIC_TO_LATIN = new Map()
for (const [arabic, latinForms] of NAMES) {
  ARABIC_TO_LATIN.set(arabic, latinForms[0])
  for (const form of latinForms) LATIN_TO_ARABIC.set(key(form), arabic)
}

/**
 * The name to display, in the language the app is in. Only the first name is
 * translated; a surname or anything else after it is carried through untouched.
 */
export function displayName(name, lang = 'en') {
  const text = String(name || '').trim()
  if (!text) return ''
  const parts = text.split(/\s+/)
  const first = parts[0]
  const translated = lang === 'ar'
    ? LATIN_TO_ARABIC.get(key(first))
    : ARABIC_TO_LATIN.get(first)
  return [translated || first, ...parts.slice(1)].join(' ')
}
