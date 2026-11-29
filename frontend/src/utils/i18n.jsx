import { createContext, useContext } from "react";

// ─────────────────────────────────────────────────────────────
//  Translation dictionary — every UI string in EN + UR
// ─────────────────────────────────────────────────────────────
export const STRINGS = {
  "nav.builder": { en: "Builder", ur: "مسودہ ساز" },
  "attach.button": { en: "Attach files", ur: "فائلیں منسلک کریں" },
  "attach.files": { en: "Attachments", ur: "منسلک فائلیں" },
  "attach.remove": { en: "Remove", ur: "ہٹائیں" },
  "attach.defaultQuestion": { en: "Summarize the attached documents and flag any important or unclear points.", ur: "منسلک دستاویزات کا خلاصہ کریں اور اہم یا غیر واضح نکات بتائیں۔" },
  "attach.privacy": { en: "Sending shares the extracted text with the AI and saves it in this chat. Images and scans are sent for OCR. Remove details you want to keep private.", ur: "بھیجنے پر نکالا گیا متن اے آئی کے ساتھ شیئر اور اس گفتگو میں محفوظ ہوگا۔ تصاویر اور اسکین متن نکالنے کے لیے بھیجے جائیں گے۔ نجی تفصیلات پہلے ہٹا دیں۔" },
  "attach.unsupported": { en: "Use PDF, DOCX, PPTX, XLSX, a supported image, or a text file.", ur: "PDF، DOCX، PPTX، XLSX، معاون تصویر یا ٹیکسٹ فائل استعمال کریں۔" },
  "attach.empty": { en: "This file is empty.", ur: "یہ فائل خالی ہے۔" },
  "attach.large": { en: "Choose a file up to 10 MB.", ur: "دس میگا بائٹ تک کی فائل منتخب کریں۔" },
  "attach.limit": { en: "Attach up to four files at a time.", ur: "ایک بار میں چار فائلیں منسلک کریں۔" },
  "attach.readError": { en: "A file could not be read. Check it or attach a text copy and try again.", ur: "فائل پڑھی نہیں جا سکی۔ اسے چیک کریں یا ٹیکسٹ کاپی دوبارہ منسلک کریں۔" },
  "attach.partial": { en: "Only part of the document was extracted.", ur: "دستاویز کا صرف کچھ حصہ نکالا گیا۔" },
  "attach.analysisUnavailable": { en: "I saved the extracted file text in this chat. AI analysis is temporarily unavailable. You can open the file above to read the text or try another question later.", ur: "نکالا گیا متن اس گفتگو میں محفوظ ہے۔ اے آئی تجزیہ ابھی دستیاب نہیں۔ متن پڑھنے کے لیے اوپر فائل کھولیں یا بعد میں دوبارہ سوال کریں۔" },
  "builder.title": { en: "Smart Document Builder", ur: "سمارٹ دستاویز ساز" },
  "builder.intro": { en: "Choose a template, add your details, then edit and download the draft.", ur: "سانچہ منتخب کریں، اپنی تفصیلات شامل کریں، پھر مسودہ ایڈٹ اور ڈاؤن لوڈ کریں۔" },
  "builder.templates": { en: "Templates", ur: "سانچے" },
  "builder.all": { en: "All", ur: "تمام" },
  "builder.property": { en: "Property", ur: "جائیداد" },
  "builder.work": { en: "Work and business", ur: "کام اور کاروبار" },
  "builder.family": { en: "Family records", ur: "خاندانی ریکارڈ" },
  "builder.personal": { en: "Personal", ur: "ذاتی" },
  "builder.prompt": { en: "Instructions for the AI", ur: "اے آئی کے لیے ہدایات" },
  "builder.familyNote": { en: "Use this for a request or summary. Official records are issued by the relevant authority.", ur: "اسے درخواست یا خلاصے کے لیے استعمال کریں۔ سرکاری ریکارڈ متعلقہ ادارہ جاری کرتا ہے۔" },
  "builder.note": { en: "Review the facts and fill any placeholders before using the draft.", ur: "استعمال سے پہلے حقائق چیک کریں اور خالی جگہیں پُر کریں۔" },
  "builder.generating": { en: "Generating draft…", ur: "مسودہ تیار ہو رہا ہے…" },
  "builder.editor": { en: "Draft editor", ur: "مسودہ ایڈیٹر" },
  "builder.filename": { en: "Document title", ur: "دستاویز کا عنوان" },
  "builder.download": { en: "Download Word", ur: "ورڈ ڈاؤن لوڈ" },
  "builder.draft": { en: "Draft text", ur: "مسودے کا متن" },
  "builder.aiError": { en: "AI drafting is temporarily unavailable. Your current draft is ready to edit and download.", ur: "اے آئی مسودہ سازی ابھی دستیاب نہیں۔ موجودہ مسودہ ایڈٹ اور ڈاؤن لوڈ کر سکتے ہیں۔" },
  "builder.downloadError": { en: "Could not download the file. Try again.", ur: "فائل ڈاؤن لوڈ نہیں ہوئی۔ دوبارہ کوشش کریں۔" },
  "builder.previewDraft": { en: "Preview draft", ur: "مسودہ دیکھیں" },
  "builder.editText": { en: "Edit text", ur: "متن ایڈٹ کریں" },
  "builder.headingHelp": { en: "Keep ## at the start of a line to format it as a section heading.", ur: "عنوان والی لائن کے شروع میں ## رکھیں۔" },
  "builder.draftLabel": { en: "Draft", ur: "مسودہ" },
  "builder.sample": { en: "Sample", ur: "نمونہ" },
  "builder.stampNote": { en: "Prepare a rental agreement draft for review and signing.", ur: "جائزے اور دستخط کے لیے کرایہ نامے کا مسودہ تیار کریں۔" },
  "builder.selectionHint": { en: "Describe what you need and review the draft here.", ur: "اپنی ضرورت بتائیں اور مسودہ یہیں دیکھیں۔" },
  "builder.draftingChat": { en: "Drafting assistant", ur: "مسودہ معاون" },
  "builder.firstMessage": { en: "Tell me what the document should say. Include any names, dates and terms you already know.", ur: "بتائیں کہ دستاویز میں کیا لکھنا ہے۔ معلوم نام، تاریخیں اور شرائط شامل کریں۔" },
  "builder.chatPlaceholder": { en: "Describe your document or ask for a change…", ur: "دستاویز کی تفصیل یا مطلوبہ تبدیلی لکھیں…" },
  "builder.fieldPlaceholder": { en: "Type the requested detail…", ur: "پوچھی گئی تفصیل لکھیں…" },
  "builder.guidedIntro": { en: "AI drafting is unavailable right now. I can still build the template with your answers, one detail at a time.", ur: "اے آئی مسودہ سازی ابھی دستیاب نہیں۔ آپ کے جوابات سے ایک ایک تفصیل لے کر مسودہ تیار کیا جا سکتا ہے۔" },
  "builder.addField": { en: "Please enter", ur: "یہ تفصیل لکھیں" },
  "builder.skipField": { en: "Skip detail", ur: "یہ تفصیل چھوڑیں" },
  "builder.finishDraft": { en: "Finish draft", ur: "مسودہ تیار کریں" },
  "builder.blankDraft": { en: "Open blank draft", ur: "خالی مسودہ کھولیں" },
  "builder.openDraft": { en: "Open draft", ur: "مسودہ کھولیں" },
  "builder.backToChat": { en: "Back to chat", ur: "گفتگو پر واپس" },
  "builder.downloadPdf": { en: "Download PDF", ur: "پی ڈی ایف ڈاؤن لوڈ" },
  "builder.exporting": { en: "Preparing PDF…", ur: "پی ڈی ایف تیار ہو رہی ہے…" },
  "builder.send": { en: "Send message", ur: "پیغام بھیجیں" },
  "answer.province": { en: "Province or territory", ur: "صوبہ یا علاقہ" },
  "answer.sourcesShort": { en: "Sources", ur: "حوالے" },
  "answer.sources": { en: "Sources for this reply", ur: "اس جواب کے حوالے" },
  "answer.sourceNote": { en: "These references came from the search. Check the current text and whether it applies to your situation.", ur: "یہ حوالے تلاش سے ملے ہیں۔ موجودہ متن اور اپنے معاملے پر اس کے اطلاق کی تصدیق کریں۔" },
  "answer.closeSources": { en: "Close sources", ur: "حوالے بند کریں" },
  "answer.catalogMatch": { en: "Catalog match", ur: "کیٹلاگ کا حوالہ" },
  "answer.officialCatalog": { en: "Official catalog record", ur: "سرکاری کیٹلاگ کا ریکارڈ" },
  "answer.effective": { en: "Effective from", ur: "مؤثر از" },
  "answer.revision": { en: "Revision", ur: "نظرثانی" },
  "answer.openSource": { en: "Open source", ur: "ماخذ کھولیں" },
  "answer.noSourceLink": { en: "The catalog did not provide a direct link for this reference.", ur: "کیٹلاگ میں اس حوالے کا براہ راست لنک دستیاب نہیں ہے۔" },
  "answer.empty": { en: "A usable reply was unavailable. Please rephrase your question.", ur: "قابل استعمال جواب دستیاب نہیں ہوا۔ اپنا سوال دوسرے انداز میں پوچھیں۔" },

  "workspace.new": { en: "New chat", ur: "نئی گفتگو" },
  "workspace.closeHistory": { en: "Close chat history", ur: "گفتگو کی تاریخ بند کریں" },
  "workspace.history": { en: "Chat history", ur: "گفتگو کی تاریخ" },
  "workspace.loading": { en: "Loading chats…", ur: "گفتگو لوڈ ہو رہی ہے…" },
  "workspace.retryHistory": { en: "Could not load chats. Retry", ur: "گفتگو لوڈ نہیں ہوئی۔ دوبارہ کوشش کریں" },
  "workspace.empty": { en: "Your saved chats will appear here.", ur: "محفوظ گفتگو یہاں نظر آئے گی۔" },
  "workspace.more": { en: "Show older chats", ur: "پرانی گفتگو دیکھیں" },
  "workspace.rename": { en: "Rename chat", ur: "نام تبدیل کریں" },
  "workspace.delete": { en: "Delete chat", ur: "گفتگو حذف کریں" },
  "workspace.transcript": { en: "Conversation", ur: "گفتگو" },
  "workspace.welcome": { en: "What would you like to discuss?", ur: "آپ کس مسئلے پر بات کرنا چاہتے ہیں؟" },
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
  "home.docTitle":   { en: "Smart Document Builder", ur: "سمارٹ دستاویز ساز" },
  "home.docDesc":    { en: "Choose a template, edit your draft, and download it.", ur: "سانچہ منتخب کریں، مسودہ ایڈٹ کریں اور ڈاؤن لوڈ کریں۔" },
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
