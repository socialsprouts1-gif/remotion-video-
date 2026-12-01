P = lambda s: [tuple(w.split("|")) for w in s.split()]
LINES = [
  [P("Bhai,|भाई, aaj|आज hai|है WhatsApp|व्हाट्सऐप automation|ऑटोमेशन seekhne|सीखने ka|का Day|डे 6.|सिक्स।")],
  [P("Aaj|आज seekhenge|सीखेंगे WhatsApp|व्हाट्सऐप pe|पे payment|पेमेंट lena.|लेना।")],
  [P("Abhi|अभी kya|क्या hota|होता hai?|है? Customer|कस्टमर bolta|बोलता hai,|है, \"UPI|यू_पी_आई number|नंबर bhejo\".|भेजो।"),
   P("Phir|फिर screenshot|स्क्रीनशॉट maango,|माँगो, aur|और match|मैच karo.|करो।")],
  [P("Ab|अब booking|बुकिंग confirm|कन्फ़र्म hote|होते hi,|ही, system|सिस्टम khud|ख़ुद payment|पेमेंट link|लिंक bhejega.|भेजेगा।")],
  [P("Customer|कस्टमर UPI|यू_पी_आई se|से ek|एक tap|टैप mein|में pay|पे karega.|करेगा।")],
  [P("Payment|पेमेंट hote|होते hi,|ही, receipt|रसीद WhatsApp|व्हाट्सऐप par,|पर, aur|और Google|गूगल Sheet|शीट mein|में \"Paid\"|पेड mark.|मार्क।")],
  [P("Aur|और agar|अगर pay|पे nahi|नहीं kiya?|किया? Toh|तो ek|एक din|दिन baad|बाद automatic|ऑटोमैटिक reminder.|रिमाइंडर।")],
  [P("Matlab|मतलब payment|पेमेंट ke|के peeche|पीछे bhaagna|भागना band.|बंद।")],
  [P("Kal,|कल, Day|डे 7|सेवन mein,|में, hum|हम Google|गूगल reviews|रिव्यूज़ automate|ऑटोमेट karenge.|करेंगे।")],
  [P("Day|डे 6|सिक्स ka|का free|फ़्री guide|गाइड chahiye?|चाहिए?"),
   P("Comment|कमेंट karo|करो \"GUIDE\",|गाइड, main|मैं DM|डी_एम mein|में bhej|भेज dunga.|दूंगा।")],
  [P("Video|वीडियो save|सेव karo,|करो, aur|और follow|फ़ॉलो kar|कर lo,|लो, varna|वरना Day|डे 7|सेवन miss|मिस ho|हो jayega!|जाएगा!")],
]
