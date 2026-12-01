P = lambda s: [tuple(w.split("|")) for w in s.split()]
LINES = [
  [P("Bhai,|भाई, aaj|आज hai|है WhatsApp|व्हाट्सऐप automation|ऑटोमेशन seekhne|सीखने ka|का Day|डे 8.|एट।")],
  [P("Saat|सात din|दिन mein|में humne|हमने saat|सात automations|ऑटोमेशन्स banaye.|बनाए।"),
   P("Aaj|आज sabko|सबको ek|एक system|सिस्टम mein|में jodenge.|जोड़ेंगे।")],
  [P("Dekho|देखो ek|एक customer|कस्टमर ka|का poora|पूरा safar.|सफ़र।")],
  [P("Customer|कस्टमर ne|ने \"Hi\"|हाय likha,|लिखा, welcome|वेलकम message|मैसेज gaya,|गया, aur|और lead|लीड save.|सेव।")],
  [P("Sawaal|सवाल poocha,|पूछा, toh|तो AI|ए_आई ne|ने jawab|जवाब diya.|दिया।")],
  [P("Slot|स्लॉट book|बुक hua,|हुआ, reminder|रिमाइंडर gaya,|गया, aur|और payment|पेमेंट link|लिंक se|से pay.|पे।")],
  [P("Service|सर्विस ke|के baad,|बाद, review|रिव्यू ka|का link,|लिंक, aur|और agle|अगले offer|ऑफ़र pe|पे broadcast.|ब्रॉडकास्ट।"),
   P("Jo|जो customer|कस्टमर ruk|रुक gaya,|गया, usko|उसको follow-up.|फ़ॉलो_अप।")],
  [P("Aur|और aapne|आपने ek|एक bhi|भी message|मैसेज khud|ख़ुद nahi|नहीं bheja.|भेजा।")],
  [P("Yahi|यही hai|है asli|असली WhatsApp|व्हाट्सऐप automation.|ऑटोमेशन।"),
   P("Aapka|आपका business|बिज़नेस, chaubees|चौबीस ghante|घंटे chalu.|चालू।")],
  [P("Poora|पूरा system|सिस्टम setup|सेटअप guide|गाइड chahiye?|चाहिए?"),
   P("Comment|कमेंट karo|करो \"GUIDE\",|गाइड, main|मैं DM|डी_एम mein|में bhej|भेज dunga.|दूंगा।")],
  [P("Video|वीडियो save|सेव karo,|करो, share|शेयर karo,|करो, aur|और follow|फ़ॉलो karo|करो Neuraxine!|न्यूरैक्सिन!")],
]
