P = lambda s: [tuple(w.split("|")) for w in s.split()]
LINES = [
  [P("Bhai,|भाई, aaj|आज hai|है WhatsApp|व्हाट्सऐप automation|ऑटोमेशन seekhne|सीखने ka|का Day|डे 7.|सेवन।")],
  [P("Aaj|आज Google|गूगल reviews|रिव्यूज़ ko|को autopilot|ऑटोपायलट pe|पे daalenge.|डालेंगे।")],
  [P("Sach|सच baat?|बात? Khush|ख़ुश customer|कस्टमर review|रिव्यू dena|देना bhool|भूल jaata|जाता hai.|है।"),
   P("Aur|और naraz|नाराज़ customer|कस्टमर turant|तुरंत likh|लिख deta|देता hai.|है।")],
  [P("Ab|अब payment|पेमेंट ke|के do|दो ghante|घंटे baad,|बाद, system|सिस्टम khud|ख़ुद thank|थैंक you|यू aur|और Google|गूगल review|रिव्यू link|लिंक bhejega.|भेजेगा।")],
  [P("Ek|एक tap,|टैप, aur|और customer|कस्टमर seedha|सीधा review|रिव्यू likh|लिख sakta|सकता hai.|है।")],
  [P("Teen|तीन din|दिन mein|में review|रिव्यू nahi|नहीं aaya?|आया? Toh|तो ek|एक gentle|जेंटल reminder.|रिमाइंडर।")],
  [P("Aur|और koi|कोई naraz|नाराज़ customer|कस्टमर reply|रिप्लाई kare?|करे? Toh|तो aapko|आपको turant|तुरंत alert,|अलर्ट,"),
   P("taaki|ताकि aap|आप khud|ख़ुद baat|बात karke|करके problem|प्रॉब्लम solve|सॉल्व karo.|करो।")],
  [P("Matlab|मतलब reviews|रिव्यूज़ badhenge,|बढ़ेंगे, aur|और rating|रेटिंग upar|ऊपर jaayegi.|जाएगी।")],
  [P("Kal,|कल, Day|डे 8|एट mein,|में, hum|हम saare|सारे automations|ऑटोमेशन्स ko|को ek|एक system|सिस्टम mein|में jodenge.|जोड़ेंगे।")],
  [P("Day|डे 7|सेवन ka|का free|फ़्री guide|गाइड chahiye?|चाहिए?"),
   P("Comment|कमेंट karo|करो \"GUIDE\",|गाइड, main|मैं DM|डी_एम mein|में bhej|भेज dunga.|दूंगा।")],
  [P("Video|वीडियो save|सेव karo,|करो, aur|और follow|फ़ॉलो kar|कर lo,|लो, varna|वरना Day|डे 8|एट miss|मिस ho|हो jayega!|जाएगा!")],
]
