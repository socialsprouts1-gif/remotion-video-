P = lambda s: [tuple(w.split("|")) for w in s.split()]
LINES = [
  [P("Bhai,|भाई, aaj|आज hai|है WhatsApp|व्हाट्सऐप automation|ऑटोमेशन seekhne|सीखने ka|का Day|डे 9.|नाइन।"),
   P("Bonus|बोनस episode.|एपिसोड।")],
  [P("Sabse|सबसे zyada|ज़्यादा sawaal|सवाल aaya:|आया: \"yeh|ये sab|सब banta|बनता kaise|कैसे hai?\"|है?"),
   P("Toh|तो aaj|आज tools|टूल्स dekhte|देखते hain.|हैं।")],
  [P("Ek.|एक। WhatsApp|व्हाट्सऐप Business|बिज़नेस API.|ए_पी_आई।"),
   P("Normal|नॉर्मल WhatsApp|व्हाट्सऐप app|ऐप se|से automation|ऑटोमेशन nahi|नहीं hota.|होता।"),
   P("Official|ऑफ़िशियल API|ए_पी_आई chahiye,|चाहिए, warna|वरना number|नंबर ban|बैन ho|हो sakta|सकता hai.|है।")],
  [P("Do.|दो। n8n.|एन_एट_एन।"),
   P("Yeh|ये dimaag|दिमाग़ hai,|है, jo|जो saare|सारे steps|स्टेप्स ko|को jodta|जोड़ता hai.|है।")],
  [P("Teen.|तीन। AI|ए_आई model,|मॉडल, smart|स्मार्ट replies|रिप्लाईज़ ke|के liye.|लिए।")],
  [P("Chaar.|चार। Google|गूगल Sheets,|शीट्स, aapka|आपका simple|सिंपल CRM.|सी_आर_एम।")],
  [P("Paanch.|पाँच। Razorpay|रेज़रपे jaisa|जैसा payment|पेमेंट gateway,|गेटवे, payment|पेमेंट links|लिंक्स ke|के liye.|लिए।")],
  [P("Bas.|बस। Yeh|ये paanch|पाँच tools,|टूल्स, aur|और aapka|आपका poora|पूरा system|सिस्टम ready.|रेडी।")],
  [P("Khud|ख़ुद setup|सेटअप nahi|नहीं karna?|करना?"),
   P("Comment|कमेंट karo|करो \"SETUP\",|सेटअप, hum|हम aapke|आपके liye|लिए bana|बना denge.|देंगे।")],
  [P("Video|वीडियो save|सेव karo,|करो, share|शेयर karo,|करो, aur|और follow|फ़ॉलो karo|करो Neuraxine!|न्यूरैक्सिन!")],
]
