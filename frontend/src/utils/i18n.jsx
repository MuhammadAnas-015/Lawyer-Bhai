import { createContext, useContext } from "react";

// ─────────────────────────────────────────────────────────────
//  Translation dictionary — every UI string in EN + UR
// ─────────────────────────────────────────────────────────────
export const STRINGS = {
  "answer.summary": { en: "In plain language", ur: "آسان الفاظ میں" },
  "answer.depends": { en: "What to confirm", ur: "کن تفصیلات کی تصدیق کریں" },
  "answer.reviewNote": { en: "These details can change which rules apply.", ur: "ان تفصیلات سے پتہ چلتا ہے کہ کون سے قواعد لاگو ہو سکتے ہیں۔" },
  "answer.province": { en: "Province or territory", ur: "صوبہ یا علاقہ" },
  "answer.dates": { en: "Relevant dates", ur: "متعلقہ تاریخیں" },
  "answer.documents": { en: "Agreement or notice", ur: "معاہدہ یا نوٹس" },
  "answer.next": { en: "Next step", ur: "اگلا قدم" },
  "answer.nextDescription": { en: "Ask for a checklist based on this reply.", ur: "اس جواب کی بنیاد پر چیک لسٹ مانگیں۔" },
  "answer.prepare": { en: "Prepare a checklist", ur: "چیک لسٹ تیار کریں" },
  "answer.context": { en: "Question from this reply:", ur: "اس جواب سے متعلق سوال:" },
  "answer.prompt": { en: "Turn this discussion into a short checklist. Identify the facts or documents I need to confirm and give one practical next step. Cite a source only if it supports that step.", ur: "اس گفتگو کو مختصر چیک لسٹ میں بدلیں۔ بتائیں کن حقائق یا دستاویزات کی تصدیق ضروری ہے، اور ایک عملی اگلا قدم بتائیں۔ حوالے صرف اس صورت میں دیں جب وہ اس قدم کی تائید کریں۔" },
  "answer.promptRoman": { en: "Is discussion ki short checklist bana do. Batao kin details ya documents ko verify karna hai aur aik practical agla qadam batao. Source sirf tab do jab woh us qadam ko support karta ho.", ur: "اس گفتگو کی مختصر چیک لسٹ بنائیں۔" },
  "answer.viewSources": { en: "View sources", ur: "حوالے دیکھیں" },
  "answer.sources": { en: "Sources for this reply", ur: "اس جواب کے حوالے" },
  "answer.sourceNote": { en: "These references came from the search. Check the current text and whether it applies to your situation.", ur: "یہ حوالے تلاش سے ملے ہیں۔ موجودہ متن اور اپنے معاملے پر اس کے اطلاق کی تصدیق کریں۔" },
  "answer.closeSources": { en: "Close sources", ur: "حوالے بند کریں" },
  "answer.catalogMatch": { en: "Catalog match", ur: "کیٹلاگ کا حوالہ" },
  "answer.officialCatalog": { en: "Official catalog record", ur: "سرکاری کیٹلاگ کا ریکارڈ" },
  "answer.effective": { en: "Effective from", ur: "مؤثر از" },
  "answer.revision": { en: "Revision", ur: "نظرثانی" },
  "answer.openSource": { en: "Open source", ur: "ماخذ کھولیں" },
  "answer.noSourceLink": { en: "The catalog did not provide a direct link for this reference.", ur: "کیٹلاگ میں اس حوالے کا براہ راست لنک دستیاب نہیں ہے۔" },
  "answer.noSources": { en: "No source references were returned for this reply.", ur: "اس جواب کے لیے کوئی حوالہ دستیاب نہیں ہوا۔" },
  "answer.empty": { en: "A usable reply was unavailable. Please rephrase your question.", ur: "قابل استعمال جواب دستیاب نہیں ہوا۔ اپنا سوال دوسرے انداز میں پوچھیں۔" },

  "workspace.new": { en: "New chat", ur: "نئی گفتگو" },
  "workspace.history": { en: "Chat history", ur: "گفتگو کی تاریخ" },
  "workspace.loading": { en: "Loading chats…", ur: "گفتگو لوڈ ہو رہی ہے…" },
  "workspace.retryHistory": { en: "Could not load chats. Retry", ur: "گفتگو لوڈ نہیں ہوئی۔ دوبارہ کوشش کریں" },
  "workspace.empty": { en: "Your saved chats will appear here.", ur: "محفوظ گفتگو یہاں نظر آئے گی۔" },
  "workspace.more": { en: "Show older chats", ur: "پرانی گفتگو دیکھیں" },
  "workspace.rename": { en: "Rename chat", ur: "نام تبدیل کریں" },
  "workspace.delete": { en: "Delete chat", ur: "گفتگو حذف کریں" },
  "workspace.transcript": { en: "Conversation", ur: "گفتگو" },
  "workspace.welcome": { en: "What would you like to discuss?", ur: "آپ کس مسئلے پر بات کرنا چاہتے ہیں؟" },
  "workspace.lease": { en: "Help me understand a rent agreement", ur: "کرایہ نامہ سمجھنے میں میری مدد کریں" },
  "workspace.work": { en: "I have a question about my job contract", ur: "ملازمت کے معاہدے کے بارے میں میرا سوال ہے" },
  "workspace.notice": { en: "What should I check in a legal notice?", ur: "قانونی نوٹس میں کیا دیکھنا چاہیے؟" },
  "workspace.thinking": { en: "Preparing a reply…", ur: "جواب تیار ہو رہا ہے…" },
  "workspace.missing": { en: "This chat is no longer available.", ur: "یہ گفتگو اب دستیاب نہیں ہے۔" },
  "workspace.openError": { en: "Could not open this chat. Try again.", ur: "گفتگو نہیں کھل سکی۔ دوبارہ کوشش کریں۔" },
  "workspace.conflict": { en: "This chat changed on another device. Review the latest history and retry.", ur: "یہ گفتگو کسی دوسرے آلے پر بدلی گئی ہے۔ تازہ گفتگو دیکھ کر دوبارہ کوشش کریں۔" },
  "workspace.saveError": { en: "The reply could not be saved. Your draft is still here.", ur: "جواب محفوظ نہیں ہو سکا۔ آپ کا مسودہ موجود ہے۔" },
  "workspace.replyError": { en: "Could not get a reply. Your draft is still here.", ur: "جواب نہیں مل سکا۔ آپ کا مسودہ موجود ہے۔" },
  "workspace.changeError": { en: "Could not update the chat. Try again.", ur: "گفتگو تبدیل نہیں ہو سکی۔ دوبارہ کوشش کریں۔" },
  "workspace.title": { en: "Conversation title", ur: "گفتگو کا عنوان" },
  "workspace.deleteWarning": { en: "Delete this conversation and its messages?", ur: "یہ گفتگو اور اس کے پیغامات حذف کریں؟" },
  "workspace.cancel": { en: "Cancel", ur: "منسوخ کریں" },
  "workspace.save": { en: "Save", ur: "محفوظ کریں" },

  // ── Sidebar ──
  "nav.home":        { en: "Home",        ur: "ہوم" },
  "nav.chat":        { en: "Chat", ur: "گفتگو" },
  "nav.documents":   { en: "Documents",   ur: "دستاویزات" },
  "nav.lawBook":     { en: "Law Book",    ur: "قانون کی کتاب" },
  "nav.myCases":     { en: "My Cases",    ur: "میرے کیسز" },

  // ── TopBar dropdown ──
  "menu.profile":   { en: "My Profile", ur: "میری پروفائل" },
  "menu.settings":  { en: "Settings",   ur: "ترتیبات" },
  "menu.signout":   { en: "Sign Out",   ur: "سائن آؤٹ" },

  // ── Home ──
  "home.greeting":   { en: "Assalam-o-Alaikum", ur: "السلام علیکم" },
  "home.subtitle":   { en: "Discuss a legal issue or upload a document to review.", ur: "اپنا قانونی مسئلہ بیان کریں یا جائزے کے لیے دستاویز اپلوڈ کریں۔" },
  "home.docTitle":   { en: "Upload a Document", ur: "دستاویز اپلوڈ کریں" },
  "home.docDesc":    { en: "Upload a contract or document — AI will explain risks, clauses & summary", ur: "کنٹریکٹ یا دستاویز اپلوڈ کریں — AI رسک، شقیں اور خلاصہ بتائے گا" },
  "home.chatTitle":  { en: "Continue with Chat", ur: "گفتگو جاری رکھیں" },
  "home.chatDesc":   { en: "Describe your situation and ask follow-up questions.", ur: "اپنی صورتحال بیان کریں اور مزید سوال پوچھیں۔" },

  // ── Legal Guide ──
  "lg.title":       { en: "Legal Guide — Advice", ur: "قانونی رہنمائی — مشورہ" },
  "lg.subtitle":    { en: "Describe your case or problem — AI matches Pakistani laws and gives advice", ur: "اپنا کیس یا مسئلہ بیان کریں — AI پاکستانی قوانین سے ملا کر مشورہ دے گا" },
  "lg.inputLabel":  { en: "Write Your Problem", ur: "اپنا مسئلہ لکھیں" },
  "lg.placeholder": { en: "Example: My landlord wants to raise rent 30% without notice…", ur: "مثال: میرا مکان مالک بغیر نوٹس کے کرایہ 30% بڑھانا چاہتا ہے…" },
  "lg.searchBtn":   { en: "Find Laws", ur: "قانون ڈھونڈیں" },
  "lg.searching":   { en: "Searching…", ur: "تلاش جاری…" },
  "lg.processing":  { en: "Searching for matches in Pakistani laws…", ur: "پاکستانی قوانین میں میچ تلاش کیا جا رہا ہے…" },
  "lg.winChance":   { en: "Case Strength", ur: "کیس کی مضبوطی" },
  "lg.confidence":  { en: "Confidence", ur: "اعتماد" },
  "lg.aiAdvice":    { en: "AI Advice", ur: "AI مشورہ" },
  "lg.demoMode":    { en: "Backend offline — demo mode", ur: "بیک اینڈ آف لائن — ڈیمو موڈ" },
  "lg.matchedLaws": { en: "Relevant Laws (Matched)", ur: "متعلقہ قوانین" },
  "lg.highMatch":   { en: "High Match", ur: "زیادہ میچ" },
  "lg.possible":    { en: "Possible", ur: "ممکنہ" },

  // ── Documents ──
  "docs.title":     { en: "Document Analysis", ur: "دستاویز کا تجزیہ" },
  "docs.upload":    { en: "Upload Document", ur: "دستاویز اپلوڈ کریں" },
  "docs.uploadDesc":{ en: "Drop a PDF or image — OCR + AI will analyze it", ur: "PDF یا تصویر ڈراپ کریں — OCR + AI تجزیہ کرے گا" },
  "docs.readError": { en: "The document could not be read. Try another file or try again.", ur: "دستاویز پڑھی نہیں جا سکی۔ دوسری فائل منتخب کریں یا دوبارہ کوشش کریں۔" },
  "docs.selectFile":{ en: "Select File", ur: "فائل منتخب کریں" },
  "docs.processing":{ en: "Processing document — OCR + AI analysis…", ur: "دستاویز پر کام جاری — OCR + AI تجزیہ…" },
  "docs.newDoc":    { en: "New Document", ur: "نئی دستاویز" },
  "docs.extracted": { en: "Extracted Text (OCR)", ur: "نکالا گیا متن (OCR)" },
  "docs.strength":  { en: "Document Strength", ur: "دستاویز کی مضبوطی" },

  // ── Law Book ──
  "lb.title":    { en: "Law Book", ur: "قانون کی کتاب" },
  "lb.subtitle": { en: "Pakistan's core laws — search or pick a category", ur: "پاکستان کے بنیادی قوانین — تلاش کریں یا زمرہ منتخب کریں" },
  "lb.search":   { en: "Search a law…", ur: "قانون تلاش کریں…" },
  "cat.all":      { en: "All", ur: "تمام" },
  "cat.criminal": { en: "Criminal", ur: "فوجداری" },
  "cat.civil":    { en: "Civil", ur: "دیوانی" },
  "cat.constitutional": { en: "Constitutional", ur: "آئینی" },
  "cat.family":   { en: "Family", ur: "خاندانی" },
  "cat.property": { en: "Property", ur: "جائیداد" },
  "cat.labor":    { en: "Labor", ur: "محنت" },

  // ── My Cases ──
  "cases.title":    { en: "My Cases", ur: "میرے کیسز" },
  "cases.subtitle": { en: "Track your legal cases", ur: "اپنے قانونی کیسز کو ٹریک کریں" },
  "cases.new":      { en: "+ New Case", ur: "+ نیا کیس" },
  "cases.loading":  { en: "Loading cases…", ur: "کیسز لوڈ ہو رہے ہیں…" },
  "cases.empty":    { en: "No cases yet", ur: "ابھی کوئی کیس نہیں" },
  "cases.emptyHint":{ en: 'Add your first case with "+ New Case"', ur: '"+ نیا کیس" سے اپنا پہلا کیس شامل کریں' },
  "cases.modalTitle":{ en: "New Case", ur: "نیا کیس" },
  "cases.fTitle":   { en: "Case Title *", ur: "کیس کا عنوان *" },
  "cases.fTitlePh": { en: "Example: Landlord rent dispute", ur: "مثال: مکان مالک کرایہ تنازعہ" },
  "cases.fDesc":    { en: "Details (optional)", ur: "تفصیل (اختیاری)" },
  "cases.fDescPh":  { en: "About the case…", ur: "کیس کے بارے میں…" },
  "cases.fCategory":{ en: "Category", ur: "زمرہ" },
  "cases.fStatus":  { en: "Status", ur: "حالت" },
  "cases.add":      { en: "Add Case", ur: "کیس شامل کریں" },
  "cases.saving":   { en: "Saving…", ur: "محفوظ ہو رہا…" },
  "cases.delete":   { en: "Delete", ur: "حذف کریں" },
  "cases.complete": { en: "complete", ur: "مکمل" },
  "status.active":  { en: "Active", ur: "فعال" },
  "status.pending": { en: "Pending", ur: "زیر التواء" },
  "status.closed":  { en: "Closed", ur: "بند" },

  // ── Find Vakeel ──
  "fv.title":    { en: "Find Vakeel", ur: "وکیل ڈھونڈیں" },
  "fv.subtitle": { en: "Find an experienced lawyer for your case", ur: "اپنے کیس کے لیے تجربہ کار وکیل تلاش کریں" },
  "fv.experience": { en: "experience", ur: "تجربہ" },
  "fv.cases":    { en: "cases", ur: "کیسز" },
  "fv.contact":  { en: "Contact", ur: "رابطہ" },
  "fv.corporate":{ en: "Corporate", ur: "کارپوریٹ" },
  "fv.employment": { en: "Employment", ur: "روزگار" },

  // ── Profile ──
  "profile.verified":  { en: "Verified Member", ur: "تصدیق شدہ ممبر" },
  "profile.documents": { en: "Documents", ur: "دستاویزات" },
  "profile.totalCases":{ en: "Total Cases", ur: "کل کیسز" },
  "profile.activeCases":{ en: "Active Cases", ur: "فعال کیسز" },
  "profile.accountInfo":{ en: "Account Information", ur: "اکاؤنٹ کی معلومات" },
  "profile.edit":      { en: "Edit", ur: "ترمیم" },
  "profile.fullName":  { en: "Full Name", ur: "پورا نام" },
  "profile.email":     { en: "Email Address", ur: "ای میل ایڈریس" },
  "profile.phone":     { en: "Phone Number", ur: "فون نمبر" },
  "profile.city":      { en: "City", ur: "شہر" },
  "profile.memberSince":{ en: "Member Since", ur: "ممبر بنے" },
  "profile.save":      { en: "Save Changes", ur: "تبدیلیاں محفوظ کریں" },
  "profile.cancel":    { en: "Cancel", ur: "منسوخ" },

  // ── Settings ──
  "set.title":    { en: "Settings", ur: "ترتیبات" },
  "set.subtitle": { en: "Manage your app and account settings", ur: "اپنی ایپ اور اکاؤنٹ کی ترتیبات منظم کریں" },
  "set.language": { en: "Language / Zaban", ur: "زبان / Language" },
  "set.notifications": { en: "Notifications", ur: "اطلاعات" },
  "set.emailNotif":{ en: "Email Notifications", ur: "ای میل اطلاعات" },
  "set.emailNotifDesc": { en: "Case updates and reminders via email", ur: "کیس اپڈیٹس اور ریمائنڈرز ای میل پر" },
  "set.productUpdates": { en: "Product Updates", ur: "پروڈکٹ اپڈیٹس" },
  "set.productUpdatesDesc": { en: "New features and news", ur: "نئے فیچرز اور خبریں" },
  "set.changePw": { en: "Change Password", ur: "پاس ورڈ تبدیل کریں" },
  "set.newPw":    { en: "New password (6+ characters)", ur: "نیا پاس ورڈ (6+ حروف)" },
  "set.confirmPw":{ en: "Re-type password", ur: "پاس ورڈ دوبارہ لکھیں" },
  "set.updatePw": { en: "Update Password", ur: "پاس ورڈ اپڈیٹ کریں" },
  "set.updating": { en: "Updating…", ur: "اپڈیٹ ہو رہا…" },
  "set.account":  { en: "Account", ur: "اکاؤنٹ" },
  "set.signedInAs": { en: "Signed in as", ur: "سائن ان بطور" },
  "set.pwShort":  { en: "Password must be at least 6 characters.", ur: "پاس ورڈ کم از کم 6 حروف کا ہو۔" },
  "set.pwMismatch": { en: "Passwords do not match.", ur: "دونوں پاس ورڈ میچ نہیں کرتے۔" },
  "set.pwChanged": { en: "Password changed!", ur: "پاس ورڈ تبدیل ہو گیا!" },

  // ── Floating Chat (LawyerGPT) ──
  "chat.title":   { en: "Lawyer Bhai Chat", ur: "لائر بھائی سے گفتگو" },
  "chat.intro":   { en: "Describe what happened. Include the province and relevant dates if you know them.", ur: "بتائیں کیا ہوا۔ اگر معلوم ہو تو صوبہ اور متعلقہ تاریخیں بھی لکھیں۔" },
  "chat.send":    { en: "Send message", ur: "پیغام بھیجیں" },
  "chat.error":   { en: "Could not send the message. Please try again.", ur: "پیغام نہیں بھیجا جا سکا۔ دوبارہ کوشش کریں۔" },
  "chat.name":   { en: "Lawyer Bhai AI", ur: "لائر بھائی AI" },
  "chat.status": { en: "Online — Pakistani Law Expert", ur: "آن لائن — پاکستانی قانون ماہر" },
  "chat.greeting": { en: "Assalam-o-Alaikum! I am Lawyer Bhai AI. Ask any legal question — I'll help! 👋", ur: "السلام علیکم! میں لائر بھائی AI ہوں۔ کوئی بھی قانونی سوال پوچھیں — میں مدد کروں گا! 👋" },
  "chat.placeholder": { en: "Type your legal question…", ur: "اپنا قانونی سوال لکھیں…" },

  // ── Auth ──
  "auth.welcome":  { en: "Welcome Back", ur: "خوش آمدید" },
  "auth.create":   { en: "Create Account", ur: "اکاؤنٹ بنائیں" },
  "auth.tagline":  { en: "Pakistan's most trusted AI legal assistant", ur: "پاکستان کا سب سے قابل اعتماد AI قانونی معاون" },
  "auth.google":   { en: "Continue with Google", ur: "گوگل سے جاری رکھیں" },
  "auth.or":       { en: "or", ur: "یا" },
  "auth.login":    { en: "Login", ur: "لاگ ان" },
  "auth.signup":   { en: "Sign Up", ur: "سائن اپ" },
  "auth.fullName": { en: "Full Name", ur: "پورا نام" },
  "auth.namePh":   { en: "Your Name", ur: "آپ کا نام" },
  "auth.email":    { en: "Email", ur: "ای میل" },
  "auth.password": { en: "Password", ur: "پاس ورڈ" },
  "auth.remember": { en: "Remember me", ur: "مجھے یاد رکھیں" },
  "auth.loginBtn": { en: "Login", ur: "لاگ ان" },
  "auth.createBtn":{ en: "Create Account", ur: "اکاؤنٹ بنائیں" },
  "auth.forgot":   { en: "Forgot your password?", ur: "پاس ورڈ بھول گئے؟" },
};

// Detect language of a free-text message: "ur" | "roman-ur" | "en"
export const detectTextLang = (text) => {
  if (/[؀-ۿ]/.test(text)) return "ur";
  const t = text.toLowerCase();
  const romanUrdu = [
    "mera","meri","mere","mujhe","mujko","aap","apka","apki","apna","apni",
    "hum","hamara","tum","teri","tere","woh","wo","uska","uski","yeh","ye",
    "karna","karo","krna","kro","krdo","krha","krhe","krta","krte","kar",
    "kiya","gaya","raha","rahi","hona","hota","hoti","hoga","hogi",
    "hai","hain","hun","hoon","tha","thi","chahiye","chahta","chahti",
    "lagta","lagti","batao","bata","bolo","dena","lena","rehna","rehta",
    "hua","hui","derha","milna","milta","dekho","suno",
    "kya","kaise","kyun","kahan","kaun","kab","kitna","kitni",
    "lekin","agar","bhi","sirf","sab","koi","phir","abhi","pehle","baad",
    "isliye","matlab","zaroor","bilkul","shayad","aksar",
    "masla","kiraya","talaq","naukri","zameen","makan","shadi","nikah",
    "sawaal","bhai","dhoka","chori","maalik","vakeel","qanoon","fir",
    "haan","nahin","nahi","theek","acha","yaar","yr","bt","bta","pta","lgta",
  ];
  const words = t.split(/\s+/);
  const hits = words.filter((w) => romanUrdu.includes(w)).length;
  return hits >= 2 ? "roman-ur" : "en";
};

const LangContext = createContext({ lang: "en", t: (k) => k });

export const LangProvider = ({ lang, children }) => {
  const t = (key) => {
    const entry = STRINGS[key];
    if (!entry) return key;
    return entry[lang] || entry.en || key;
  };
  return <LangContext.Provider value={{ lang, t }}>{children}</LangContext.Provider>;
};

export const useT = () => useContext(LangContext);
