import { LocalizedText } from '../../shared/i18n/localized';

/** A line about an Azhwar or Acharya for the opening card; by: whose words, or where from, when it is a quotation. */
export interface Thought { text: LocalizedText; by?: LocalizedText }

/** Word for word from the stories (stories.en.ts, stories.ta.ts), by the key of the one it is about. */
export const THOUGHTS: Record<string, Thought> = {
  'az-poigai': { text: { en: "Mudhal Thiruvandhaadhi stands as a foundational work expressing Para Bhakti and deeply influenced the later Azhwars and Acharyas.", ta: "பரபக்தியை வெளிப்படுத்தும் அடிப்படை நூலாக முதல் திருவந்தாதி விளங்குகிறது; பின்வந்த ஆழ்வார்களிடமும் ஆசார்யர்களிடமும் ஆழ்ந்த தாக்கத்தை ஏற்படுத்தியது." } },
  'az-bootham': { text: { en: "He expressed the Para Gnanam through his devotional songs in Irandam Thiruanthathi.", ta: "இரண்டாம் திருவந்தாதியின் பாசுரங்கள் மூலம் பரஞானத்தை வெளிப்படுத்தினார்." } },
  'az-pei': { text: { en: "Revealed the truth of the Lord's consort, Goddess Lakshmi.", ta: "பெருமாளின் பிராட்டியான மகாலட்சுமியின் தத்துவத்தை வெளிப்படுத்தினார்." } },
  'az-thirumazhisai': { text: { en: "Affirmed the truth of the Almighty and the need to remain focused on Him without distractions.", ta: "இறைவனின் உண்மையையும், கவனம் சிதறாமல் அவரிடமே மனத்தை நிறுத்த வேண்டும் என்பதையும் வலியுறுத்தினார்." } },
  'az-nammazhwar': { text: { en: "Propagated the principle of surrender as the means and end of attaining liberation.", ta: "முக்தியை அடையும் வழியும் பயனும் சரணாகதியே என்னும் கொள்கையைப் பரப்பினார்." } },
  'az-madurakavigal': { text: { en: "He expressed the Acharya Bhakti in his songs.", ta: "தம் பாசுரங்களில் ஆசார்ய பக்தியை வெளிப்படுத்தினார்." } },
  'az-kulasekara': { text: { en: "Taught by example the value of Vairagya (ability to renounce worldly objects even when in the midst of them).", ta: "உலகப் பொருள்களின் நடுவே இருந்தும் அவற்றைத் துறக்கும் வைராக்கியத்தின் மேன்மையைத் தம் வாழ்வாலேயே உணர்த்தினார்." } },
  'az-periazhwar': { text: { en: "Sensitized us to the Lord’s infinite mercy and compassion through his devotional songs.", ta: "தம் பக்திப் பாசுரங்களால் பெருமாளின் எல்லையற்ற கருணையையும் இரக்கத்தையும் நமக்கு உணர்த்தினார்." } },
  'az-andal': { text: { en: "Andal’s devotion and bhakti was supreme love for Lord Vishnu.", ta: "ஆண்டாளின் பக்தி, திருமால் மீது கொண்ட உன்னதமான காதல்." } },
  'az-thondaradipodi': { text: { en: "Stressed the path of worshipping God’s devotees and taught the lesson of humility.", ta: "பெருமாளின் அடியார்களை வணங்கும் நெறியை வலியுறுத்தி, பணிவின் பாடத்தைக் கற்பித்தார்." } },
  'az-thirupaan': { text: { en: "He said that he would never like to see anything after seeing the Beauty of the Lord.", ta: "பெருமாளின் அழகைக் கண்ட கண்கள் மற்றொன்றைக் காணா என்றார்." } },
  'az-thirumangai': { text: { en: "He had the unique distinction of having visited more than 86 holy places (Sri Vaishna Divya Desams) and sung praising the deities therein.", ta: "86-க்கும் மேற்பட்ட திவ்ய தேசங்களுக்கு நேரில் சென்று, அங்கு எழுந்தருளியுள்ள பெருமாள்களைப் பாடிய தனிச்சிறப்பு அவருக்குரியது." } },
  'ac-nammazhwar': { text: { en: "Nammazhwar broke his lifelong silence and responded: \"It will eat that and it will rest there!\"", ta: "நம்மாழ்வார் தம் வாழ்நாள் மௌனத்தைக் கலைத்து, \"அத்தைத் தின்று அங்கே கிடக்கும்!\" என்று விடையளித்தார்." } },
  'ac-alavandhar': { text: { en: "Utterly destitute as I am and having none else for resort, I take refuge under your feet.", ta: "ஏதுமற்றவனாய், வேறு புகலற்றவனாய், உன் திருவடிகளின் கீழ் சரணடைகிறேன்." }, by: { en: "His Sthotra Ratnam", ta: "அவரது ஸ்தோத்ர ரத்னம்" } },
  'ac-ramanujar': { text: { en: "The Holy Feet of My Master, Swami Ramanuja, are my sole refuge! For He is an Ocean of Mercy!", ta: "என் ஆசார்யரான ஸ்வாமி இராமானுஜரின் திருவடிகளே எனக்கு ஒரே புகல்! அவர் கருணைக் கடல்!" }, by: { en: "Koorathazhwan, on his Acharya", ta: "கூரத்தாழ்வான், தம் ஆசார்யரைப் பற்றி" } },
  'ac-mudaliandan': { text: { en: "He, though a bodily relation, is yet a kin to my soul.", ta: "அவர் உடலால் உறவினர்; ஆயினும் என் ஆன்மாவுக்கும் உறவானவர்" }, by: { en: "Swami Ramanujar, on Mudaliandan", ta: "ஸ்வாமி இராமானுஜர், முதலியாண்டானைப் பற்றி" } },
  'ac-pillai-lokacharya': { text: { en: "While Swami was about to leave this world and reach Achaaryan's Lotus feet, he started touching the ants and other such insects near him.", ta: "ஸ்வாமி இவ்வுலகை விட்டு ஆசார்யரின் திருவடிகளை அடையும் வேளையில், தம் அருகிலிருந்த எறும்புகளையும் பிற சிறு உயிர்களையும் தொடத் தொடங்கினார்." } },
  'ac-manavala-mamuni': { text: { en: "It is believed that Manavala Mamuni was accepted by the Lord of Srirangam, Sri Ranganatha, as his own acharya at Srirangam.", ta: "ஸ்ரீரங்கத்தில் ஸ்ரீ ரங்கநாதப் பெருமாளே மணவாள மாமுனிகளைத் தம் ஆசார்யராக ஏற்றார் என்பர்." } },
};
