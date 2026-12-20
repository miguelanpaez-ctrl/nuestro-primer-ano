(function (globalScope) {
  "use strict";

  var ns = (globalScope.RosaLove = globalScope.RosaLove || {});

  var LANGUAGES = [
    // 1..46: Core & explicitly specified world languages
    { lang: "Spanish", langEs: "Español", text: "Te amo" },
    { lang: "English", langEs: "Inglés", text: "I love you" },
    { lang: "French", langEs: "Francés", text: "Je t'aime" },
    { lang: "German", langEs: "Alemán", text: "Ich liebe dich" },
    { lang: "Italian", langEs: "Italiano", text: "Ti amo" },
    { lang: "Portuguese", langEs: "Portugués", text: "Eu te amo" },
    { lang: "Japanese", langEs: "Japonés", text: "愛してる" },
    { lang: "Korean", langEs: "Coreano", text: "사랑합니다" },
    { lang: "Mandarin Chinese", langEs: "Chino mandarín", text: "我爱你" },
    { lang: "Hindi", langEs: "Hindi", text: "मैं तुमसे प्यार करता हूँ" },
    { lang: "Arabic", langEs: "Árabe", text: "أحبك" },
    { lang: "Russian", langEs: "Ruso", text: "Я тебя люблю" },
    { lang: "Turkish", langEs: "Turco", text: "Seni seviyorum" },
    { lang: "Serbian", langEs: "Serbio", text: "Волим те" },
    { lang: "Catalan", langEs: "Catalán", text: "T'estimo" },
    { lang: "Esperanto", langEs: "Esperanto", text: "Mi amas vin" },
    { lang: "Cebuano", langEs: "Cebuano", text: "Gihigugma tika" },
    { lang: "Swahili", langEs: "Suajili", text: "Nakupenda" },
    { lang: "Shona", langEs: "Shona", text: "Ndinokuda" },
    { lang: "Guarani", langEs: "Guaraní", text: "Rohayhu" },
    { lang: "Quechua", langEs: "Quechua", text: "Munakuyki" },
    { lang: "Hawaiian", langEs: "Hawaiano", text: "Aloha au iā 'oe" },
    { lang: "Maori", langEs: "Maorí", text: "Kei te aroha au ki a koe" },
    { lang: "Samoan", langEs: "Samoano", text: "Ou te alofa ia te oe" },
    { lang: "Tongan", langEs: "Tongano", text: "'Oku ou 'ofa atu" },
    { lang: "Fijian", langEs: "Fiyiano", text: "Au domoni iko" },
    { lang: "Haitian Creole", langEs: "Criollo haitiano", text: "Mwen renmen ou" },
    { lang: "Uzbek", langEs: "Uzbeko", text: "Men seni sevaman" },
    { lang: "Kurdish", langEs: "Kurdo", text: "Ez ji te hez dikim" },
    { lang: "West Frisian", langEs: "Frisón occidental", text: "Ik hâld fan dy" },
    { lang: "Scottish Gaelic", langEs: "Gaélico escocés", text: "Tha gaol agam ort" },
    { lang: "Faroese", langEs: "Feroés", text: "Eg elski teg" },
    { lang: "Welsh", langEs: "Galés", text: "Rwy'n dy garu di" },
    { lang: "Irish", langEs: "Irlandés", text: "Tá grá agam duit" },
    { lang: "Icelandic", langEs: "Islandés", text: "Ég elska þig" },
    { lang: "Finnish", langEs: "Finés", text: "Minä rakastan sinua" },
    { lang: "Danish", langEs: "Danés", text: "Jeg elsker dig" },
    { lang: "Swedish", langEs: "Sueco", text: "Jag älskar dig" },
    { lang: "Norwegian", langEs: "Noruego", text: "Jeg elsker deg" },
    { lang: "Dutch", langEs: "Neerlandés", text: "Ik hou van jou" },
    { lang: "Polish", langEs: "Polaco", text: "Kocham cię" },
    { lang: "Zulu", langEs: "Zulú", text: "Ngiyakuthanda" },
    { lang: "Vietnamese", langEs: "Vietnamita", text: "Anh yêu em" },
    { lang: "Tagalog", langEs: "Tagalo", text: "Mahal kita" },
    { lang: "Malay", langEs: "Malayo", text: "Saya cintakan awak" },
    { lang: "Kazakh", langEs: "Kazajo", text: "Мен сені сүйемін" },

    // 47..117: 71 additional verified world languages (total 117)
    { lang: "Greek", langEs: "Griego", text: "Σ' αγαπώ" },
    { lang: "Romanian", langEs: "Rumano", text: "Te iubesc" },
    { lang: "Hungarian", langEs: "Húngaro", text: "Szeretlek" },
    { lang: "Czech", langEs: "Checo", text: "Miluji tě" },
    { lang: "Slovak", langEs: "Eslovaco", text: "Ľúbim ťa" },
    { lang: "Croatian", langEs: "Croata", text: "Volim te" },
    { lang: "Slovenian", langEs: "Esloveno", text: "Ljubim te" },
    { lang: "Bulgarian", langEs: "Búlgaro", text: "Обичам те" },
    { lang: "Ukrainian", langEs: "Ucraniano", text: "Я тебе кохаю" },
    { lang: "Belarusian", langEs: "Bielorruso", text: "Я цябе кахаю" },
    { lang: "Macedonian", langEs: "Macedonio", text: "Те сакам" },
    { lang: "Albanian", langEs: "Albanés", text: "Të dua" },
    { lang: "Lithuanian", langEs: "Lituano", text: "Aš tave myliu" },
    { lang: "Latvian", langEs: "Letón", text: "Es tevi mīlu" },
    { lang: "Estonian", langEs: "Estonio", text: "Ma armastan sind" },
    { lang: "Basque", langEs: "Euskera", text: "Maite zaitut" },
    { lang: "Galician", langEs: "Gallego", text: "Ámote" },
    { lang: "Corsican", langEs: "Corso", text: "Ti tengu caru" },
    { lang: "Maltese", langEs: "Maltés", text: "Inħobbok" },
    { lang: "Luxembourgish", langEs: "Luxemburgués", text: "Ech hunn dech gär" },
    { lang: "Latin", langEs: "Latín", text: "Ego te amo" },
    { lang: "Cantonese", langEs: "Chino cantonés", text: "我愛你" },
    { lang: "Thai", langEs: "Tailandés", text: "ฉันรักคุณ" },
    { lang: "Lao", langEs: "Lao", text: "ຂ້ອຍຮັກເຈົ້າ" },
    { lang: "Burmese", langEs: "Birmano", text: "ချစ်တယ်" },
    { lang: "Khmer", langEs: "Jemer", text: "ខ្ញុំស្រឡាញ់អ្នក" },
    { lang: "Indonesian", langEs: "Indonesio", text: "Aku cinta kamu" },
    { lang: "Javanese", langEs: "Javanés", text: "Aku tresna marang sliramu" },
    { lang: "Sundanese", langEs: "Sondanés", text: "Abdi bogoh ka anjeun" },
    { lang: "Bengali", langEs: "Bengalí", text: "আমি তোমায় ভালোবাসি" },
    { lang: "Punjabi", langEs: "Panyabí", text: "ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ" },
    { lang: "Gujarati", langEs: "Guyaratí", text: "હું તને પ્રેમ કરું છું" },
    { lang: "Marathi", langEs: "Maratí", text: "मी तुझ्यावर प्रेम करतो" },
    { lang: "Tamil", langEs: "Tamil", text: "நான் உன்னை காதலிக்கிறேன்" },
    { lang: "Telugu", langEs: "Telugu", text: "నేను నిన్ను ప్రేమిస్తున్నాను" },
    { lang: "Kannada", langEs: "Canarés", text: "ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ" },
    { lang: "Malayalam", langEs: "Malabar", text: "ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു" },
    { lang: "Sinhala", langEs: "Cingalés", text: "මම ඔයාට ආදරෙයි" },
    { lang: "Nepali", langEs: "Nepalí", text: "म तिमीलाई माया गर्छु" },
    { lang: "Urdu", langEs: "Urdu", text: "میں تم سے پیار کرتا ہوں" },
    { lang: "Persian", langEs: "Persa", text: "دوستت دارم" },
    { lang: "Pashto", langEs: "Pastún", text: "زه له تا سره مینه لرم" },
    { lang: "Hebrew", langEs: "Hebreo", text: "אני אוהב אותך" },
    { lang: "Armenian", langEs: "Armenio", text: "Ես քեզ սիրում եմ" },
    { lang: "Georgian", langEs: "Georgiano", text: "მიყვარხარ" },
    { lang: "Azerbaijani", langEs: "Azerí", text: "Mən səni sevirəm" },
    { lang: "Turkmen", langEs: "Turcomano", text: "Men seni söýýärin" },
    { lang: "Kyrgyz", langEs: "Kirguís", text: "Мен сени сүйөм" },
    { lang: "Tajik", langEs: "Tayiko", text: "Ман туро дӯст медорам" },
    { lang: "Mongolian", langEs: "Mongol", text: "Би чамд хайртай" },
    { lang: "Amharic", langEs: "Amhárico", text: "እወድሻለሁ" },
    { lang: "Somali", langEs: "Somalí", text: "Waan ku jeclahay" },
    { lang: "Oromo", langEs: "Oromo", text: "Sin jaalladha" },
    { lang: "Hausa", langEs: "Hausa", text: "Ina son ka" },
    { lang: "Yoruba", langEs: "Yoruba", text: "Mo ni ife re" },
    { lang: "Igbo", langEs: "Igbo", text: "A hụrụ m gị n'anya" },
    { lang: "Xhosa", langEs: "Xhosa", text: "Ndiyakuthanda" },
    { lang: "Sesotho", langEs: "Sesoto", text: "Ke a o rata" },
    { lang: "Setswana", langEs: "Setsuana", text: "Ke a go rata" },
    { lang: "Chichewa", langEs: "Chichewa", text: "Ndimakukonda" },
    { lang: "Kinyarwanda", langEs: "Kiñaruanda", text: "Ndagukunda" },
    { lang: "Luganda", langEs: "Luganda", text: "Nkwagala" },
    { lang: "Malagasy", langEs: "Malgache", text: "Tiako ianao" },
    { lang: "Afrikaans", langEs: "Afrikáans", text: "Ek het jou lief" },
    { lang: "Nahuatl", langEs: "Náhuatl", text: "Nimitztlazotla" },
    { lang: "Yucatec Maya", langEs: "Maya yucateco", text: "In yaakumech" },
    { lang: "Aymara", langEs: "Aimara", text: "Munasmawa" },
    { lang: "Mapudungun", langEs: "Mapudungun", text: "Piwkeyeyu" },
    { lang: "Cherokee", langEs: "Cheroqui", text: "ᎬᎨᏳᎢ" },
    { lang: "Greenlandic", langEs: "Groenlandés", text: "Asavakkit" },
    { lang: "Yiddish", langEs: "Yidis", text: "איך האָב דיך ליב" }
  ];

  var TOTAL_SENTENCES = 22186;

  // Varied indices for the close-up quote phase (prominently featuring Spanish "Te amo")
  var QUOTE_INDICES = [
    0,  // Spanish - Te amo
    1,  // English - I love you
    2,  // French - Je t'aime
    6,  // Japanese - 愛してる
    7,  // Korean - 사랑합니다
    8,  // Mandarin - 我爱你
    4,  // Italian - Ti amo
    5,  // Portuguese - Eu te amo
    10, // Arabic - أحبك
    11, // Russian - Я тебя люблю
    9,  // Hindi - मैं तुमसे प्यार करता हूँ
    3,  // German - Ich liebe dich
    46, // Greek - Σ' αγαπώ
    12, // Turkish - Seni seviyorum
    17, // Swahili - Nakupenda
    20, // Quechua - Munakuyki
    19, // Guarani - Rohayhu
    21, // Hawaiian - Aloha au iā 'oe
    68, // Thai - ฉันรักคุณ
    88, // Hebrew - אני אוהב אותך
    86, // Persian - دوستت دارم
    90, // Georgian - მიყვარხარ
    89, // Armenian - Ես քեզ սիրում եմ
    33  // Irish - Tá grá agam duit
  ];

  ns.LANGUAGES = LANGUAGES;
  ns.TOTAL_SENTENCES = TOTAL_SENTENCES;
  ns.QUOTE_INDICES = QUOTE_INDICES;
})(typeof window !== "undefined" ? window : globalThis);
