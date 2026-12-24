/* Tamil site content, loaded only when Tamil is chosen (ContentService). Same shape and keys as content.en.ts.
 * "[TA] " marks text not yet translated (D13). Verse text (slokas, thaniyans, Vaazhi Thirunaamam) is copied unchanged (D8),
 * as are ids, image names, dates, bank values and the Tamil names of the Azhwars. A field left out falls back to English (D14). */
import type { ContentDraft } from './content';

export const CONTENT_TA: ContentDraft = {
 "TH": {
  "22": {
   "name": "[TA] Kumara Sreesailachaarya Swami",
   "star": "[TA] Chithiraiyil Chithirai",
   "text": "shreemadh vadhoola kulavaaridhi poorna chandhram |\nvaadhoola dheshika gurooththama puthra rathnam |\nthath paadha yugma sharanam thadhupaasithaaram |\nshreeshaila dheshikam aham sharanam prapdhye ||\n\ndhaasharathyaarya thanayam thathpaadha kamalaashrayam |\nshreeshailaarya gurum vandhe dhayaadhi guna saagaram ||"
  },
  "23": {
   "name": "[TA] Kumara Ramanujacharya Swami",
   "star": "[TA] Karthikai Pooram",
   "text": "shreemadh vadhoola kulavaaridhi poorna chandhram |\nvaadhoola vengkata gorooththama puthra rathnam |\nshreeshaila dheshika krpaaptha samastha bodham |\nraamaanujarya guruvarya maham prapadhye ||\n\nshree vengkataarya thanayam thath paadha kamalaashrayam |\nvaadhoolaanvaya poornendhum raamaanuja gurum bhaje ||"
  },
  "24": {
   "name": "[TA] Kumara Bhakthisaracharya Swami",
   "star": "[TA] Margazhi Magam",
   "text": "shreemadh vadhoola kulavenkata soori pouthram |\nvaadhoola ramanuja desika gorooththama puthra rathnam |\ntat paada yugma sharanam thathupaasithaaram |\nshree bhakthisara guruvaryamaham prapadhye ||\n\nshree vengkataarya thanayam thath paadha kamalaashrayam |\nvaadhoolaanvaya poornendhum raamaanuja gurum bhaje ||"
  },
  "22A": {
   "name": "[TA] Kumara Ventakaachariya Swami",
   "star": "[TA] Karthikaiyil Karthikai",
   "text": "dhaasharathyaarya thanayam shreeshailaarya padhaashrayam |\nshreevengkata gurum vandhe sheelaadhi guna saagaram ||"
  }
 },
 "EV": [
  {
   "id": "e1",
   "dd": 2,
   "dy": "Sat",
   "type": "t",
   "name": "[TA] Kumara Bhakthisaracharya Swami thirunakshatram",
   "place": "[TA] Thirumaligai, Singaperumal Koil",
   "star": "[TA] Margazhi Magam",
   "th": "24"
  },
  {
   "id": "e2",
   "dd": 9,
   "dy": "Sat",
   "type": "u",
   "name": "[TA] Vaikunta Ekadasi",
   "place": "[TA] Sri Pathalathri Narasimhar Koil, Singaperumal Koil"
  },
  {
   "id": "e3",
   "dd": 14,
   "dy": "Thu",
   "type": "u",
   "name": "[TA] Thai Pongal purappadu",
   "place": "[TA] Sannadhi Street, Singaperumal Koil"
  },
  {
   "id": "e4",
   "dd": 16,
   "dy": "Sat",
   "type": "s",
   "name": "[TA] Swamy at Melkote",
   "place": "[TA] Melkote Thirumaligai · 16 to 19 Jan",
   "ex": 1
  },
  {
   "id": "e5",
   "dd": 23,
   "dy": "Sat",
   "type": "m",
   "name": "[TA] Monthly Samashrayanam",
   "place": "[TA] Thirumaligai, Singaperumal Koil"
  }
 ],
 "TYPE": {
  "t": "திருநக்ஷத்திரம்",
  "u": "உத்ஸவம்",
  "s": "ஸ்வாமியின் யாத்திரை",
  "m": "ஸமாச்ரயணம்",
  "o": "மற்றவை"
 },
 "HOMES": [
  {
   "name": "[TA] Singaperumal Koil",
   "about": "[TA] Associated with Swami Annavilappan and the Pataladhri Narasimhaswamy Temple.",
   "address": "[TA] 4/345, Sannadhi Street, Singaperumal Koil, Chengalpattu District, Tamil Nadu 603 204",
   "img": "homes/singaperumal-koil.jpg",
   "story": "[TA] The Singaperumal Koil Thirumaligai is a key spiritual hub, deeply connected to Swami Annavilappan, a prominent descendant of the Mudaliandan lineage, and is presently the residence of Varthamana Swamy and his family.",
   "maps": "https://maps.app.goo.gl/YZoHMh8D6cBska9j8"
  },
  {
   "name": "[TA] Srirangam",
   "about": "[TA] The primary seat of the Mudaliandan lineage near Sri Ranganathaswamy Temple.",
   "address": "[TA] 73, East Chithra St, Srirangam, Trichy, Tamil Nadu 620 006",
   "img": "homes/srirangam.jpg",
   "story": "[TA] Srirangam Thirumaligai is the foremost center of the Mudaliandan parampara. As the \"Priya Bhagineya\" of Swami Ramanuja, Mudaliandan was entrusted with the administration of the Srirangam temple. This Thirumaligai continues to be a vibrant center for daily services, administrative duties, and spiritual guidance for thousands of devotees.",
   "maps": "https://maps.app.goo.gl/MVo9mChTvAGAP73X7"
  },
  {
   "name": "[TA] Kancheepuram",
   "about": "[TA] A historic branch in the sacred city where Mudaliandan served Ramanuja.",
   "address": "[TA] 51, Sannadhi Street, Kancheepuram, Tamil Nadu 631 501",
   "img": "homes/kancheepuram.jpg",
   "story": "[TA] At the sacred feet of Kanchipuram Varadhar, this Thirumaligai located on Sannadhi Street stands as a humble abode preserving the devotional legacy of Swami Mudaliandan.",
   "maps": "https://maps.app.goo.gl/gHuVSWPkjaHtbSz66"
  },
  {
   "name": "[TA] Melkote",
   "about": "[TA] The thirumaligai in Melkote established during Ramanuja's exile.",
   "address": "[TA] Thirunarayanapuram, Karnataka 571 431",
   "img": "homes/melkote.jpg",
   "story": "[TA] Melkote, also known as Tirunarayanapuram, became a major Vaisishnavite center when Swami Ramanuja stayed here for 12 years. Mudaliandan played a pivotal role in establishing the panchacharyas and the local administration.",
   "maps": "https://maps.app.goo.gl/MPBUMgFhFJg1Efp86"
  },
  {
   "name": "[TA] Kooram",
   "about": "[TA] A sacred village connecting the lineages of Mudaliandan and Koorathazhwan.",
   "address": "[TA] Sannadhi Street, Kooram (10 km from Kancheepuram), Tamil Nadu 631 558",
   "img": "homes/kooram.jpg",
   "story": "[TA] Kooram, the birthplace of Koorathazhwan, is closely tied to the legacy of Mudaliandan and Ramanuja. The Thirumaligai here, located on Sannidhi Street, reflects the shared heritage of these great Acharyas and continues to be a quiet place of prayer and remembrance.",
   "maps": "https://maps.app.goo.gl/y8BNUzUwufEiEvhJ6"
  },
  {
   "name": "[TA] Srivilliputhur",
   "about": "[TA] The divine birthplace of Sri Andal, sanctified further by its connection to the Sri Vaishnava lineage.",
   "address": "[TA] Next to Theerthavaari Mandapam, Vaazhai Kulam Street, Srivilliputhur, Tamil Nadu 626 125",
   "img": "perumal_06.jpg",
   "story": "[TA] Srivilliputhur, the divine birthplace of Sri Andal, is sanctified further by its connection to the illustrious Sri Vaishnava lineage. Mudaliandan Swamy Thirumaligai at Srivilliputhur is located on Vaazhai Kula Theru, near the temple pond and close to the sacred precincts of Andal’s shrine.",
   "maps": "https://maps.app.goo.gl/oBWBTygiRQ57YK548"
  },
  {
   "name": "[TA] Velachery",
   "about": "[TA] A sacred centre of the Sri Vaishnava sampradaya in Chennai.",
   "address": "[TA] Sannadhi Street, Velachery, Chennai",
   "img": "perumal_07.jpg",
   "story": "[TA] Velachery Thirumaaligai stands as a sacred center of Sri Vaishnava sampradaya in Chennai, preserving the spiritual lineage and teachings of our revered Aacharyas. It is located in Tansi Nagar, Velachery, Chennai.",
   "maps": "https://maps.app.goo.gl/VesaKVPtqfpFbvLJ7"
  }
 ],
 "BANK": [
  {
   "tab": "[TA] Sri Dasarathy Trust",
   "desc": "[TA] All funds in this account are used by Sri Dasarathy Trust.",
   "rows": [
    {
     "label": "[TA] Bank",
     "value": "City Union Bank"
    },
    {
     "label": "[TA] Account name",
     "value": "SRI DASARATHY TRUST",
     "copy": true
    },
    {
     "label": "[TA] Account no.",
     "value": "510909010019290",
     "copy": true
    },
    {
     "label": "[TA] IFSC",
     "value": "CIUB0000271",
     "copy": true
    },
    {
     "label": "[TA] Type",
     "value": "Current"
    },
    {
     "label": "[TA] Branch",
     "value": "Singaperumal Koil"
    }
   ],
   "note": "[TA] Money orders, cheques or cash accepted. International transfers not accepted."
  },
  {
   "tab": "[TA] Acharya Sambhavanai",
   "desc": "[TA] The money received in this Account will be used only for our Varthamana Acharyan. If any Sishya or Abhimani didn't get an opportunity to get blessings from Acharyan but would like to offer Acharya Sambavanai, contributions can be made directly to our Varthamana Acharyan.",
   "rows": [
    {
     "label": "[TA] Bank",
     "value": "City Union Bank"
    },
    {
     "label": "[TA] Account name",
     "value": "Bhakthiipraven",
     "copy": true
    },
    {
     "label": "[TA] Account no.",
     "value": "500101010444648",
     "copy": true
    },
    {
     "label": "[TA] IFSC",
     "value": "CIUB0000271",
     "copy": true
    },
    {
     "label": "[TA] Type",
     "value": "Savings"
    },
    {
     "label": "[TA] Branch",
     "value": "Singaperumal Koil"
    }
   ],
   "note": "[TA] Can be used for RTGS and NEFT transfers."
  }
 ],
 "HT": [
  {
   "no": "24",
   "name": "[TA] Kumara Bhakthisaracharya Swami",
   "star": "[TA] Margazhi Magam",
   "text": "shreemadh vadhoola kulavenkata soori pouthram |\nvaadhoola ramanuja desika gorooththama puthra rathnam |\ntat paada yugma sharanam thathupaasithaaram |\nshree bhakthisara guruvaryamaham prapadhye ||\n\nshree vengkataarya thanayam thath paadha kamalaashrayam |\nvaadhoolaanvaya poornendhum raamaanuja gurum bhaje ||"
  },
  {
   "no": "23",
   "name": "[TA] Kumara Ramanujacharya Swami",
   "star": "[TA] Karthikai Pooram",
   "text": "shreemadh vadhoola kulavaaridhi poorna chandhram |\nvaadhoola vengkata gorooththama puthra rathnam |\nshreeshaila dheshika krpaaptha samastha bodham |\nraamaanujarya guruvarya maham prapadhye ||\n\nshree vengkataarya thanayam thath paadha kamalaashrayam |\nvaadhoolaanvaya poornendhum raamaanuja gurum bhaje ||"
  },
  {
   "no": "22(A)",
   "name": "[TA] Kumara Ventakaachariya Swami",
   "star": "[TA] Karthikaiyil Karthikai",
   "text": "dhaasharathyaarya thanayam shreeshailaarya padhaashrayam |\nshreevengkata gurum vandhe sheelaadhi guna saagaram ||"
  },
  {
   "no": "22",
   "name": "[TA] Kumara Sreesailachaarya Swami",
   "star": "[TA] Chithiraiyil Chithirai",
   "text": "shreemadh vadhoola kulavaaridhi poorna chandhram |\nvaadhoola dheshika gurooththama puthra rathnam |\nthath paadha yugma sharanam thadhupaasithaaram |\nshreeshaila dheshikam aham sharanam prapdhye ||\n\ndhaasharathyaarya thanayam thathpaadha kamalaashrayam |\nshreeshailaarya gurum vandhe dhayaadhi guna saagaram ||"
  },
  {
   "no": "21(B)",
   "name": "",
   "star": "[TA] Maargazhi Pooram",
   "text": "shreemadh vadhoola kula vaaridhI poorna chandhram |\nshreeshaila dheshika gurooththama puthra rathnam |\nshreeman nrsimha guruvarya padhaabja bhrnggam |\nvaadhoola dheshikam aham sharanam prapadhye ||"
  },
  {
   "no": "21(A)",
   "name": "",
   "star": "",
   "text": "shreemadh vadhoola kula vaaridhI poorna chandhram |\nshreeshaila dheshika sutham shrita thathpadhaabjam |\nthasmaathvaaptha nigamaantha rahasya thathvam |\nshreeman nrsimha gurushikharam aashryaamaha ||"
  },
  {
   "no": "21",
   "name": "[TA] Annan Shree Rangachaar Swami",
   "star": "",
   "text": "shreemadh vadhoola kula vaaridhI poorna chandhram |\nshreemadh varapradha gurooththama puthra rathnam |\nshreeshaila dheshika krpaptha samastha bodham |\nshree ranga dheshika maham sharanam prapadhye ||"
  },
  {
   "no": "20",
   "name": "[TA] Shree Sailaachaar Swami",
   "star": "[TA] Vaikasi Avittam",
   "text": "shree vengkataarya thanayam sheeladhi guna saagaram |\nvaadhoolaarnava poornendhum shreeshailaaryam aham bhaje ||"
  },
  {
   "no": "19(A)",
   "name": "",
   "star": "[TA] Kanni Avittam",
   "text": "vaadhoola vengkata gurooththama puthra rathnam |\nshreeshaila lakshmana muneendhra dhayaikapaathram |\nvedhaantha yugma visheedhikarana praveenam |\nshree vengkataarya guru shekhara maash rayaamaha ||"
  },
  {
   "no": "19",
   "name": "[TA] Kumara Venkatachaaryar Swami",
   "star": "",
   "text": "shreemadh vadhoola kula vaaridhI poorna chandhram |\nshree shreenivaasa yathi paadha sarojabrnggam |\nshreevengkataarya thanayam vinayojjvalantham |\nshree vengkataarya gurushekharamaashrayaamaha ||"
  },
  {
   "no": "18",
   "name": "[TA] Srinivasa Varadhachaarya Swami",
   "star": "[TA] Thai Aayilyam",
   "text": "shrEmadh vadhoola kula pradhEpa mahitha shree vengkataryAthmaja |\nshree samvAsarapradhArya thanaya shree vengkatArya aathmajam |\nthathpAdha pravanam ramAnidhi munaes samprAptha bodhodhayam |\nshri samvAsa varapradhAryam anagham sevenisham shreenidhim ||"
  },
  {
   "no": "18(G)",
   "name": "[TA] Appoornappangaar Swami",
   "star": "",
   "text": "[TA] We don't have this acharyan's Thanian.\nPlease request Sishya's & Abhimani to share."
  },
  {
   "no": "17",
   "name": "[TA] Kumara Venkataachaarya Swami",
   "star": "[TA] Ippasi Sadhayam",
   "text": "shreemadh vadhoola kula dheshika vamshajaatham |\nshree shreenivaasavaradhaarya gurossuputhram |\nshreevaasaramyavarayogi krpaaththabodham |\nshree vengkataarya gurushekharamaashrayaamaha ||"
  },
  {
   "no": "16",
   "name": "[TA] PranathAr Thiharachaar Swami",
   "star": "[TA] Panguni Aswini",
   "text": "shreemadh vadhoola vengkata soori pouthram |\nshree shreenivaasa varadhaarya gurosthanoojam |\nthathpaadha yugma sharanam thadhupaasithaaram |\nshreeman nathaarthihara dheshikam aashrayaam ||"
  },
  {
   "no": "15",
   "name": "[TA] Srinivasa Varadhaachaar Swami",
   "star": "[TA] Ippasi Anusham",
   "text": "vaadhoola vengkataachaarya thanayam thathpaadhaashrayam |\nthadhvaapthadhiyam vandhe shreevaasa varadham gurum ||"
  },
  {
   "no": "14",
   "name": "[TA] Onraana Kumara Venkataachaarya Swami",
   "star": "",
   "text": "shreemadh vadhoola kula vaaridhi poorna chandhram |\nshree vaasa soori thanayam thadhavaaptha bodham |\nshre vengkataarya padha pangkaja raaja hamsam |\nshree vengkataaryam anavadhya gunam bhajaami ||"
  },
  {
   "no": "13",
   "name": "[TA] Srinivasachaarya Swami",
   "star": "[TA] Avani Thiruvonam",
   "text": "vaadhoola vengkataaryasoonum thathpaadha samaashrayam |\nshreenivaasa gurum vandhe vedhaantha dhvaya dheshikam ||"
  },
  {
   "no": "12",
   "name": "[TA] Kumara Annavillappan (Venkatachaarya Swami)",
   "star": "[TA] Thai Aayilyam",
   "text": "vaadhoola shreenivaasaarya thanayam vinayojjvalam |\nvaradhaarya krpa paathram vandhe vengkata dheshikam ||"
  },
  {
   "no": "11",
   "name": "[TA] Appangaar (Srinivasachaarya Swami)",
   "star": "[TA] Aadi Uthiraadam",
   "text": "vaathsalyaadhi gunaavaasam vaadhoola kula bhooshanam |\nvengkataarya krpaa paathram shreenivaasa gurum bhaje ||"
  },
  {
   "no": "10",
   "name": "[TA] Annavilappan (Venkatachaarya)",
   "star": "[TA] Maasi Kettai",
   "text": "vaadhoolavaradhaachaarya krpa poorna manoratham |\nshree vengkata gurum vandhe sheelaadhi guna saagaram ||"
  },
  {
   "no": "9",
   "name": "[TA] Appachiaranna",
   "star": "[TA] Aavani Hastham",
   "text": "shreemadh vaanamahaashaila raamaanuja munipriyam |\nvaadhoola varadhaachaaryam vandhe vaathsalya saagaram ||"
  },
  {
   "no": "8",
   "name": "[TA] Chithannar",
   "star": "",
   "text": "raamaanuja gurossoonum nigamaanthaika bhooshanam |\nvaradhaaryamaham vandhe vaadhoola kula bhooshanam ||"
  },
  {
   "no": "7(B)",
   "name": "",
   "star": "",
   "text": "varadhaachaarya thanayam vaadhoola kula bhooshanam |\nraamaanuja gurum vandhe vedhaantha dhvaya dheshikam ||"
  },
  {
   "no": "6(A)",
   "name": "",
   "star": "[TA] Chithirai Hastham",
   "text": "shree gopureesha thanayam varadhaachaaryaptha bodhakam |\nvaadhoola varadhaachaaryam vandhe vedhaantha dheshikam ||"
  },
  {
   "no": "5",
   "name": "[TA] Thiru Gopurathu Naayanaar",
   "star": "[TA] Aadi Pooram",
   "text": "vandhe shree gopuraadheesham vaadhoola kula bhooshanam |\nraamaanujaarya sathputhram gnyaana vairaagya sampadham ||"
  },
  {
   "no": "4",
   "name": "[TA] Periya Varadhaacharya Swami (Periyaayi)",
   "star": "",
   "text": ""
  },
  {
   "no": "3",
   "name": "[TA] Thunnupugazh Kandadai Thozhappar",
   "star": "[TA] Aadi Pooram",
   "text": "raamaanujaarya sathputhram vaaranaadheesha sheshikam |\nlokaachaarya krpaa paathram vandhe gunaganaarrnavam ||"
  },
  {
   "no": "2",
   "name": "[TA] Kandadai Andaan",
   "star": "[TA] Maasi Punarpoosam",
   "text": "vaadhoolaanvaya vaartheendhum shreemad dhaasharathe sutham |\nvedhaan thadhvaya nishnaandham vandhe raamaanujam gurum ||\n\nAnother thanian given for Kanthaadaiyaandaan as follows:\n\nsvaava thaaras thalorch chaabhooth shree rangesa yatheeshwaraha |\nyanmuthe tham gunaavaasam raamaanuja gurum bhaje ||"
  },
  {
   "no": "1",
   "name": "[TA] Mudaliandan (Dasarathi)",
   "star": "[TA] Chithirai Punarpoosam",
   "text": "1) paadhuke yathiraajasya kathayanthi yadhakhyayaa |\nthasya dhaasharatheh paadhau shirasaa dhaarayaamyaham ||\n\n2) ajahadh bhaagineyathvam paadhukaathvam thridhandathaam |\nsampraaptham yathiraajasya vandhe dhaasharathim gurum ||\n\n3) shrE vaishnavAnAm dhAsathvam svAmithvam prabuthAm svayam |\nvaadhoola kuladhaureyam vandhe dhaasharathim gurum ||\n\n4) shree vaishnava siro bushaa sree ramanuja paduka |"
  }
 ],
 "PT": [
  {
   "name": "[TA] Periya Perumal",
   "alias": "[TA] Sri Ranganathar - Namperumal",
   "star": "[TA] Avani Rohini",
   "text": "srI sthanAbharaNam thEja: srIrangEsayam AsrayE |\nchinthAmaNi mivOthvAntham uthsangE ananthabhOgina: ||"
  },
  {
   "name": "[TA] Periya Pirattiyaar",
   "alias": "[TA] Sri Ranganayaki Thayar",
   "star": "[TA] Panguni Uthiram",
   "text": "nama: sriranga nAyakyai yath brO vibhrama bhEthatha: |\nIsEsithavya vaishamya nimnOnnatham itham jagath ||"
  },
  {
   "name": "[TA] Sri Senai Mudhaliyar",
   "alias": "[TA] Viswaksenar",
   "star": "[TA] Ippasi Pooradam",
   "text": "srIrangachandhramasam indhirayA viharthum |\nvinyasya visvachidha chinnayanAdhikAram |\nyO nirvahathya nisamanguLi mudhrayaiva |\nsEnAnyam anya vimukAs thamasi sriyAma ||"
  },
  {
   "name": "[TA] Swami Nammazhwar",
   "alias": "[TA] Sri Satagopan",
   "star": "[TA] Vaikasi Visakam",
   "text": "mAthA pithA yuvadhayas thanayA vibhUthi: |\nsarvam ya dhEva niyamEna madh anvayAnAm |\nAdhyasyana: kulapathEr vakuLAbhirAmam |\nsrimath thadhangri yugaLam praNamAmi mUrdhnA ||"
  },
  {
   "name": "[TA] Sriman Nathamunigal",
   "alias": "[TA] Sadamarsana Kula Tilakar",
   "star": "[TA] Aani Anusham",
   "text": "nama: achinthya adhbudha aklishta jnAna vairAgya rAsayE |\nnAthAya munayE agAdha bhagavadh bhakthi sindhavE ||"
  },
  {
   "name": "[TA] Kurugai Kavalappan",
   "alias": "[TA] Sriman Nathamuni's Paduka",
   "star": "[TA] Thai Visakam",
   "text": "nAthamauni padhAsaktham gyAnayOgAthi sampadham |\nkurugAthipa yOghIndhram namAmi sirasA sadhA ||"
  },
  {
   "name": "[TA] Uyyakondar",
   "alias": "[TA] Sri PundariKatchar",
   "star": "[TA] Chithirai Karthigai",
   "text": "nama: pankaja nEthrAya nAtha: sri pAdha pankajE |\nnyastha sarva bharAya asmath kula nAthAya dhImathE ||"
  },
  {
   "name": "[TA] Sri Manalkaal Nambi",
   "alias": "[TA] Rama Misrar",
   "star": "[TA] Maasi Magam",
   "text": "ayathnathO yAmunam Athma dhAsam alarkka pathrArppaNa nishkrayENa |\nya: krIthvAnAsthitha yauvarAjyam namAmitham rAmamEya sathvam ||"
  },
  {
   "name": "[TA] Sri Yamunacharya",
   "alias": "[TA] Aalavandhar",
   "star": "[TA] Aadi Uthiradam",
   "text": "yath padhAmbhOruhadhyAna vidhvasthAsEsha kalmasha: |\nvasthuthAmupayA dhOham yAmunEyam namAmitham ||"
  },
  {
   "name": "[TA] Sri Periya Nambi",
   "alias": "[TA] Maha Purnar",
   "star": "[TA] Margazhi Kettai",
   "text": "kamalApathi kalyANa guNAmrutha nishEvayA |\npUrNa kAmAya sathatham pUrNAya mahathE nama: ||"
  },
  {
   "name": "[TA] Sri Thiruvaranga perumal arayar",
   "alias": "",
   "star": "[TA] Vaikasi Kettai",
   "text": "srIrAmamisra padha pankaja sancharIkam |\nsrIyAmunArya vara puthram aham guNAdyam ||"
  },
  {
   "name": "[TA] Sri Thirukosthiyur Nambi",
   "alias": "[TA] Thirukkurugai Piraan",
   "star": "[TA] Vaikasi Rohini",
   "text": "srIvallabha padhAmbhOja dhIbhakthyamrutha sAgaram |\nsrImadhgOshtIpurIpUrNam dhEsikEndhram bhajAmahE ||"
  },
  {
   "name": "[TA] Sri Periya Thirumalai Nambi",
   "alias": "[TA] Srisaila Purnar",
   "star": "[TA] Vaikasi Swathi",
   "text": "srImallakshmaNa yOgIndhra srIrAmAyaNa dhEsikam |\nsrIsailapUrNam vrushabha svAthi sanjAthamAsrayE ||"
  },
  {
   "name": "[TA] Sri Thirumalai Andan",
   "alias": "[TA] Maladhaarar",
   "star": "[TA] Masi Magam",
   "text": "rAmAnuja munIndhrAya dhrAmidI samhithArththadham |\nmAlAdhara gurum vandhE vAvadhUkam vipaschitham ||"
  },
  {
   "name": "[TA] Sri Thirukatchi Nambi",
   "alias": "[TA] Kanchi Purnar",
   "star": "[TA] Masi Mrigaseersham",
   "text": "dhEvarAja dhayApAthram srI kAnchi pUrNam uththamam |\nrAmAnuja munEr mAnyam vandhEham sajjanAsrayam ||"
  },
  {
   "name": "[TA] Sri Maraneri Nambi",
   "alias": "[TA] Kanchi Purnar",
   "star": "[TA] Aani Aayilyam",
   "text": "yAmunAchArya sachchishyam rangasthalanivAsinam |\ngyAnabhakthyAdhijaladhim mARanErigurum bhajE ||"
  },
  {
   "name": "[TA] Swami Ramanujar",
   "alias": "[TA] Emperumanar",
   "star": "[TA] Chithirai Thiruvadhirai",
   "text": "yo nithyam achyutha padhaambuja yugma rukma |\nvyaamohathas thadhitharaaNi thrNaayamene |\nasmadhguror bhagavathoasya dhayaikasinDHoh |\nraamaanujasya charaNau sharaNam prapaDHye ||"
  },
  {
   "name": "[TA] Sri Koorathazhwan",
   "alias": "[TA] Azhwan",
   "star": "[TA] Thai Hastham",
   "text": "shreevathsa chihna mishrebhyo nama uktheemaDHeemahe |\nyadhukthasyas thrayeekaNTeyaanthi manggala soothrathaam ||"
  },
  {
   "name": "[TA] Sri Mudaliandan",
   "alias": "[TA] Dasarathi",
   "star": "[TA] Chithirai Punarpoosam",
   "text": "paadhuke yathiraajasya kaTHayanthi yadhakhyayaa |\nthasya dhaasharaTHeh paadhau shirasaa DHaarayaamyaham ||"
  },
  {
   "name": "[TA] Sri Embar",
   "alias": "[TA] Govindar",
   "star": "[TA] Thai Punarpoosam",
   "text": "raamaanuja padhacCHaaya govindhaahvaanipaayanee |\nthadhaayaththa svaroopaa saa jeeyaanmadhvishramasTHalee ||"
  },
  {
   "name": "[TA] Sri Arulalaperumal Emperumanar",
   "alias": "[TA] Yagna Moorthi",
   "star": "[TA] Karthigai Bharani",
   "text": "rAmAnujArya sachchishyam vEdhasAsthrArtha sampadham |\nchathurthAsrama sampannam dhEvarAja munim bhajE ||"
  },
  {
   "name": "[TA] Sri Koil Komandur Ilayavalli Aachan",
   "alias": "[TA] Baladhanvi Guru",
   "star": "[TA] Chithirai Ayilyam",
   "text": "srI kausikAnvaya mahAmbhuthi pUrNachandhram |\nsrI bhAshyakAra jananI sahajA thanujam |\nsrIsailapUrNa padha pankaja saktha chiththam |\nsrIbAladhanvi guruvaryam aham bhajAmi ||"
  },
  {
   "name": "[TA] Sri Kidambi Aachan",
   "alias": "[TA] Pranathaarhitharar",
   "star": "[TA] Chithirai Hastham",
   "text": "rAmAnuja padhAmbhOjayugaLI yasya dhImatha: |\nprApyam cha prApakam vaNdhE pranNathArththiharam gurum ||"
  },
  {
   "name": "[TA] Sri Vaduga Nambi",
   "alias": "[TA] Andhra Purnar",
   "star": "[TA] Chithirai Aswini",
   "text": "rAmAnujArya sachchishyam sALagrAma nivAsinam |\npanchamOpAya sampannam sALagrAmAryam AsrayE ||"
  },
  {
   "name": "[TA] Sri Pillai Urangavilli Dasar",
   "alias": "[TA] Dhanurdasa",
   "star": "[TA] Masi Ayilyam",
   "text": "jAgarUga dhanushpANim pANau katgasamanvidham |\nrAmAnujasparsavEdhim rAdhdhAnthArththa prakAsakam |\nbhAginEyadhvayayutham bhAshyakAra bharamvaham |\nrangEsamangaLakaram dhanurdhAsam aham bhajE ||"
  },
  {
   "name": "[TA] Sri Thirukkurugai Piran Pillai",
   "alias": "[TA] Kurukesar",
   "star": "[TA] Ippasi Puradam / Avani Mrigasheersham",
   "text": "dhrAvidAgama sAragyam rAmAnuja padhAsritham |\nruchiram sarvagyam kurugEsAryam namAmi sirasAnhavam ||"
  },
  {
   "name": "[TA] Sri Engalazhwan",
   "alias": "[TA] Nadathur Azhwan",
   "star": "[TA] Chithirai Rohini",
   "text": "srIvishNuchiththa padha pankaja samsrayAya chEthO mama spruhayathE kimatha: parENa |\nnOchEn mamApi yathisEkarabhArathInAm bhAva: katham bhavithumarhathi vAgvidhEya: ||"
  },
  {
   "name": "[TA] Sri Ananthazhwan",
   "alias": "[TA] Ananthacharyaar",
   "star": "[TA] Chithirai Chithirai",
   "text": "akilAthma guNAvAsam agyAna thimirApaham |\nAsrithAnAm susaraNam vandhE ananthArya dhEsikam ||"
  },
  {
   "name": "[TA] Sri Thiruvarangathu amudhanar",
   "alias": "[TA] Periya Koil Nambi",
   "star": "[TA] Panguni Hastham",
   "text": "mInE hasthasamudhbhUtham srIrangAmrutham AsrayE |\nkavim prapannagAyathryA: kUrEsa padha samsritham ||"
  },
  {
   "name": "[TA] Sri Parasara Bhattar",
   "alias": "",
   "star": "[TA] Vaikasi Anusham",
   "text": "shree paraashara bhattaaryah shreeranggesha purohithah |\nshreevthsaanggasuthah shreemaan shreyase me asthu bhooyase ||"
  },
  {
   "name": "[TA] Sri Veda vyasa Bhattar",
   "alias": "[TA] Sri Rama Pillai",
   "star": "[TA] Vaikasi Anusham",
   "text": "pauthram srIrAmamisrasya srIvathsAngasya nandhanam |\nrAmasUrim bhajE bhattaparAsAravarAnujam ||"
  },
  {
   "name": "[TA] Sri Nanjeeyar",
   "alias": "[TA] Vedanti",
   "star": "[TA] Panguni Uthiram",
   "text": "namo vedhaantha veDHyaaya jaganmanggaLa hethave |\nyasya vaagamrthasaara pooreetham bhuvanathrayam ||"
  },
  {
   "name": "[TA] Sri Nampillai",
   "alias": "[TA] Thirukkalikandri Dasar",
   "star": "[TA] Karthigaiyil Karthigai",
   "text": "veedhaanta veDHyaamrtha vaariraashehe |\nvedhaarTHa saaraamrtha pooramagrayam |\naadhaaya varSHanthamaham prapaDHye |\nkaaruNyapoorNam kali vairi dhaasam ||"
  },
  {
   "name": "[TA] Sri Vadakku Thiruveedhi Pillai",
   "alias": "[TA] Sri Krishna Padhar",
   "star": "[TA] Aani Swathi",
   "text": "sri krishna pAdha pAdhAbjE namAmi sirasA sadhA |\nyath prasAdha prabhAvEna sarva sidhdhirabhUnmama ||"
  },
  {
   "name": "[TA] Pillai Lokacharya",
   "alias": "",
   "star": "[TA] Ippasi Thiruvonam",
   "text": "lokaachaarya gurave krSHNapaadhasya soonave |\nsamsaarabhogi sandhaSHta jeeva jeevathave namaha ||"
  },
  {
   "name": "[TA] Sri Koorakulotham Dasar",
   "alias": "[TA] Kura Kulothama Nayan",
   "star": "[TA] Ippasi Thiruvadhirai",
   "text": "lOkAchArya krupApAthram kauNdinya kula bhUshaNam |\nsamasthAthma guNAvAsam vandhE kUra kulOthamam ||"
  },
  {
   "name": "[TA] Sri Vedantachaaryar",
   "alias": "[TA] Vedanta Desikar",
   "star": "[TA] Purattasi Thiruvonam",
   "text": "srImAn vEnkatanAthArya: kavithArkkika kEsarI |\nvEdhAnthAchAryavaryO mE sannidhaththAm sadhA hrudhi ||"
  },
  {
   "name": "[TA] Sri Thiruvaimozhi Pillai",
   "alias": "[TA] Srisailar",
   "star": "[TA] Vaikasi Visakam",
   "text": "nama srIsailanAthAya kunthI nagara janmanE |\nprasAdhalabdha parama prApya kainkaryasAlinE ||"
  },
  {
   "name": "[TA] Swami Manavala Mamuni",
   "alias": "[TA] Varavara Muni",
   "star": "[TA] Ippasi Thirumoolam",
   "text": "shree shailesha dhaya paathram DHeebhakthyaadhi guNaarNavam |\nyatheendhra pravaNam vandhe ramya jaamaatharam munim ||"
  },
  {
   "name": "[TA] Sri Ponnadikkal Jeeyar",
   "alias": "[TA] Azhagiya Varadhar",
   "star": "[TA] Purattasi Punarpoosam",
   "text": "ramya jAmAthru yOghIndhra pAdharEkhA mayam sadhA |\nthathA yaththAthma saththAdhim rAmAnuja munim bhajE ||"
  }
 ],
 "VT": [
  {
   "name": "[TA] Periya Perumal",
   "alias": "[TA] Sri Ranganathar - Namperumal",
   "star": "[TA] Avani Rohini",
   "text": "thirumagaLum maNmagaLum siRakka vandhOn vAzhiyE |\nseyyavidaith thAy magaLAr sEvippOn vAzhiyE |\niru visumbil vIRRirukkum imaiyavar kOn vAzhiyE |\nidar kadiyap pARkadalai eydhinAn vAzhiyE |\nariya thayaradhan maganAy avathariththAn vAzhiyE | anthariyAmiththuvamum AyinAn vAzhiyE |\nperugi varum ponni naduppin thuyinRAn vAzhiyE |\nperiya perumAL engkaL pirAn adigaL vAzhiyE ||"
  },
  {
   "name": "[TA] Periya Piratti",
   "alias": "[TA] Sri Ranganayaki Thayar",
   "star": "[TA] Panguni Uthiram",
   "text": "pangkayap pUvil piRandha pAvai nallAL vAzhiyE |\npangkuniyil uththara nAL pAr udhiththAL vAzhiyE |\nmangkaiyargaL thilagam ena vandha selvi vAzhiyE |\nmAl arangkar maNi mArbai mannumavaL vAzhiyE |\nengkaL ezhiR sEnai mannarkku idham uraiththAL vAzhiyE |\nirupaththanjchu utporuL mAl iyambumavaL vAzhiyE |\nsengkamalach seyyarangkam sezhikka vandhAL vAzhiyE |\nsIrangka nAyagiyAr thiruvadigaL vAzhiyE ||"
  },
  {
   "name": "[TA] Sri Senai Mudhaliyar",
   "alias": "[TA] Viswaksenar",
   "star": "[TA] Ippasi Pooradam",
   "text": "Ongku thulAp pUrAdaththudhich selvan vAzhiyE |\noNdodiyAL sUthravathi uRai mArban vAzhiyE |\nIngkulagil sadakOpaRku idham uraiththAn vAzhiyE |\nezhiR pirambin sengkOlai Endhumavan vAzhiyE |\npAngkudan muppaththu mUvar paNiyumavan vAzhiyE |\npangkayath thAL thiruvadiyaip paRRinAn vAzhiyE |\nthEngku pugazh arangkaraiyE sindhai seyvOn vAzhiyE |\nsEnaiyar kOn sengkamalath thiruvadigaL vAzhiyE ||"
  },
  {
   "name": "[TA] Swami Nammazhwar",
   "alias": "[TA] Sri Satagopan",
   "star": "[TA] Vaikasi Visakam",
   "text": "mEdhiniyil vaikAsi visAgaththOn vAzhiyE |\nvEdhaththaich senthamizhAl viriththuraiththAn vAzhiyE |\nAdhi guruvAyp puviyil avathariththOn vAzhiyE |\nanavaradham sEnaiyar kOn adi thozhuvOn vAzhiyE |\nnAdhanukku nAlAyiram uraiththAn vAzhiyE |\nnanmadhurakavi vaNangkum nAvIRan vAzhiyE |\nmAdhavan poRpAthugaiyAy vaLarndharuLvOn vAzhiyE |\nmagizh mARan sadakOpan vaiyagaththil vAzhiyE ||"
  },
  {
   "name": "[TA] Sriman Nathamunigal",
   "alias": "[TA] Sadamarsana Kula Tilakar",
   "star": "[TA] Aani Anusham",
   "text": "Ani thanil anudaththil avathariththAn vAzhiyE |\nALavandhArkku upadhEsam aruLi vaiththAn vAzhiyE |\nbAnu theRkil kaNdavan sol pala uraiththAn vAzhiyE |\nparAngkusanAr sol pirabandham parindhu kaRRAn vAzhiyE |\ngAnamuRath thALaththil kaNdisaiththAn vAzhiyE |\nkaruNaiyinAl upadhEsak kadhi aLiththAn vAzhiyE |\nnAnilaththil guru varaiyai nAttinAn vAzhiyE |\nnalam thigazhum nAdhamuni naRpadhangkaL vAzhiyE ||"
  },
  {
   "name": "[TA] Uyyakondar",
   "alias": "[TA] Sri PundariKatchar",
   "star": "[TA] Chithirai Karthigai",
   "text": "vAla veyyOn thanai venRa vadivazhagan vAzhiyE |\nmAl maNakkAl nambi thozhum malappadhaththOn vAzhiyE |\nsIla migu nAdhamuni sIr uraippOn vAzhiyE |\nchiththiraiyil kArththigai nAL siRakka vandhOn vAzhiyE |\nnAliraNdum aiyaindhum namakkuraiththAn vAzhiyE |\nnAlettin utporuLai nadaththinAn vAzhiyE |\nmAl arangka maNavALar vaLam uraippOn vAzhiyE |\nvaiyam uyyak koNdavar thAL vaiyagaththil vAzhiyE ||"
  },
  {
   "name": "[TA] Sri Manalkaal Nambi",
   "alias": "[TA] Rama Misrar",
   "star": "[TA] Maasi Magam",
   "text": "thEsam uyyak koNdavar thAL senni vaippOn vAzhiyE |\nthennarangkar sIr aruLaich sErndhiruppOn vAzhiyE |\nthAsaradhi thirunAmam thazhaikka vandhOn vAzhiyE |\nthamizh nAdhamuni ugappaith thApiththAn vAzhiyE |\nnEsamudan Ariyanai niyamiththAn vAzhiyE |\nnIL nilaththil padhinmar kalai niRuththinAn vAzhiyE |\nmAsi magam thanil viLangka vandhuthiththAn vAzhiyE |\nmAl maNakkAl nambi padham vaiyagaththil vAzhiyE ||"
  },
  {
   "name": "[TA] Sri Yamunacharya",
   "alias": "[TA] Aalavandhar",
   "star": "[TA] Aadi Uthiradam",
   "text": "machchaNiyum madhiL arangkam vAzhviththAn vAzhiyE |\nmaRai nAngum Or uruvil magizhndhu kaRRAn vAzhiyE |\npachchai itta rAmar padham pagarumavan vAzhiyE |\npAdiyaththOn IdERap pArvai seydhOn vAzhiyE |\nkachchi nagar mAyan iru kazhal paNindhOn vazhiyE |\nkadaga uththarAdaththuk kAludhiththOn vAzhiyE |\nachchamaRa mana magizhchchi aNaindhittAn vAzhiyE |\nALavandhAr thALiNaigaL anavaradham vAzhiyE ||"
  },
  {
   "name": "[TA] Sri Periya Nambi",
   "alias": "[TA] Maha Purnar",
   "star": "[TA] Margazhi Kettai",
   "text": "ampuviyil padhinmar kalai AyndhuraippOn vAzhiyE |\nALavandhAr thALiNaiyai adaindhuyndhOn vAzhiyE |\numbar thozhum arangkEsarkku ugappudaiyOn vAzhiyE |\nOngku dhanuk kEttai thannil udhiththa pirAn vAzhiyE |\nvambavizhthAr varadhar urai vAzhi seydhAn vAzhiyE |\nmARanEr nambikku vAzhvaLiththAn vAzhiyE |\nemperumAnAr munivarkku idham uraiththAn vAzhiyE |\nezhil periya nambi charaN inidhUzhi vAzhiyE ||"
  },
  {
   "name": "[TA] Sri Thiruvaranga Perumal Arayar",
   "alias": "",
   "star": "[TA] Vaikasi Kettai",
   "text": "Nathamuni kulanthigazha nangudhithoan vAzhiyE |\nNatramizhin maraikisaiyai navindruraipoan vAzhiyE |\nkadhalaranga kesarirugazhal panipoan vAzhiyE |\nkanavara nayavisaiyal kalipippoan vAzhiyE |\nedhamil vanangachiyanai ethisaipoan vAzhiyE |\nyathipadhiyai parisagavetru vandhoan vAzhiyE |\ntheedhil yamunai thuraivan sevadiyoan vAzhiyE |\nthiruvaranga perumal arayar thiruvadigal vAzhiyE ||"
  },
  {
   "name": "[TA] Sri Thirukosthiyur Nambi",
   "alias": "[TA] Thirukkurugai Piraan",
   "star": "[TA] Vaikasi Rohini",
   "text": "manniya seer Alavandaar malarpadhaththOn vAzhiyE |\nvakhAsirohiNinAL vandhudhiththOn vAzhiyE |\nenniLa vanjikkini duraiththAn vAzhiyE |\nemberumAnA rennum pEriyabhumavan vAzhiyE |\ntannaNiyAm kAsipa kOththirathudiththOn vAzhiyE |\nthirukkurukaippirA nennumpEr thigazhavandhOn vAzhiyE |\nmunnararum perumbhoodur munikkuraiththOn vAzhiyE |\nmozhindha thirukkOtti nambi moodhulagil vAzhiyE ||"
  },
  {
   "name": "[TA] Sri Periya Thirumalai Nambi",
   "alias": "[TA] Srisaila Purnar",
   "star": "[TA] Vaikasi Swathi",
   "text": "vaikasi sOdhinAL vandhudhiththAn vAzhiyE |\nvaN thiruvEnkatamudaiyA n varapuththiran vAzhiyE |\nayyan sri alavandaar adithozhuvOn vAzhiyE |\nanavaradham malaikuniyarkku adimai seivOn vAzhiyE |\nmeyyanirAmAnusAriya n virumbumavan vAzhiyE |\nmikka thirumalaiyAr kellAm mElAvAn vAzhiyE |\nseyyathamizh vEdaththin sirappaRindhOn vAzhiyE |\nthirumalainambigal ubhaya thiruvadigal vAzhiyE ||"
  },
  {
   "name": "[TA] Swami Ramanujar",
   "alias": "[TA] Emperumanar",
   "star": "[TA] Chithirai Thiruvadhirai",
   "text": "aththigiri aruLALar adi paNindhOn vAzhiyE |\narutkachchi nambi urai ARu peRROn vAzhiyE |\npaththiyudan pAdiyaththaip pagarndhittAn vAzhiyE |\npadhinmar kalai utporuLaip parindhu kaRRAn vAzhiyE |\nsuththa magizh mARan adi thozhuthuyndhOn vAzhiyE |\nthol periya nambi charaN thOnRinAn vAzhiyE |\nchiththiraiyil Adhirai nAL siRakka vandhOn vAzhiyE |\nsIr perumbUdhUr munivan thiruvadigaL vAzhiyE ||"
  },
  {
   "name": "[TA] Sri Mudaliandan",
   "alias": "[TA] Dasarathi",
   "star": "[TA] Chithirai Punarpoosam",
   "text": "aththigiri aruLALar adi panindhOm vAzhiyE |\narutpachchai varaNaththil avathariththAn vAzhiyE |\nchiththiraiyil punarpUsam siRakka vandhOn vAzhiyE |\nsIpAdiyam eedu mudhal seer peruvOn vAzhiyE |\nuththamamAm vAdhoolam uyara vandhOn vAzhiyE |\nOor thirundhach sIrpAdham OonRinAn vAzhiyE |\nmuththiraiyum sengkOlum mudi peRuvOn vAzhiyE |\nmudaliyANdAn poRpAdhangkaL OozhithoRum vAzhiyE ||"
  },
  {
   "name": "[TA] Sri Vedantachaaryar",
   "alias": "[TA] Vedanta Desikar",
   "star": "[TA] Purattasi Thiruvonam",
   "text": "Vanja Para Samayam Mattra Vandhon Vazhiye |\nMannu Pughaz Bhoothooran Manamuhappon Vazhiye |\nKanja Thirumangai Ughakka Vandhon Vazhiye |\nKaliyanurai Kudi Konda Karuththudayon Vazhiye |\nSenjol Tamil Maraigal Thelindhu Uraippon Vazhiye |\nThirumalai Mal Thirumaniyay Sirakka Vandhon Vazhiye |\nThanja Parakadhiyay Thantharulvon Vazhiye |\nThan Tamil Thoopul Thiruvenkadavan Vazhiye ||"
  },
  {
   "name": "[TA] Swami Manavala Mamuni",
   "alias": "[TA] Varavara Muni",
   "star": "[TA] Ippasi Thirumoolam",
   "text": "ippuviyil arangkEsarkku IdaLiththAn vAzhiyE |\nezhil thiruvAymozhip piLLai iNai adiyOn vAzhiyE |\naippasiyil thirumUlaththu avathariththAn vAzhiyE |\naravarasap perunjsOdhi ananthan enRum vAzhiyE |\neppuviyum srIsailam Eththa vandhOn vAzhiyE |\nErArum ethirAsar ena udhiththAn vAzhiyE |\nmuppuri nUl maNivadamum mukkOl thariththAn vAzhiyE |\nmUdhariya maNavALa mAmunivan vAzhiyE ||"
  }
 ],
 "AZ": [
  {
   "name": "[TA] Poigai Azhwar",
   "tamilName": "பொய்கை ஆழ்வார்",
   "key": "poigai",
   "place": "[TA] Kancheepuram",
   "star": "[TA] Iyppasi Thiruvonam (Sravana)",
   "amsam": "[TA] Panchajanya (Conch)",
   "about": "[TA] Poigai Azhwar is one of the revered Mudhal Azhwars and a pioneer of the Sri Vaishnava Bhakti movement.",
   "thaniyan": "Kaidai Ser Poompozhil Soozh Kachi Nagar\nVanduditha Poigai Piraan Kavignar Per eru\nVaiyathu Adiyaarkal Vaazha Arum Tamizh\nNootrantaadhi Paadi Vilanga seidhan Parindu"
  },
  {
   "name": "[TA] Bhootathazhwar",
   "tamilName": "பூதாத் ஆழ்வார்",
   "key": "bootham",
   "place": "[TA] Thirukkadal Malai (Mahabalipuram)",
   "star": "[TA] Iyppasi Avittam",
   "amsam": "[TA] Kaumodakee,Gadhai (Mace)",
   "about": "[TA] He expressed the Para Gnanam through his devotional songs in Irandam Thiruanthathi..",
   "thaniyan": "En Piravi Theera Irainjinen Innamudhaa\nAnbe Thagali Alithaanai Nun PugazhSer\nSeedathaar Muthukkal Serum Kadal Mallai\nBudathaar Ponnan Kazhal"
  },
  {
   "name": "[TA] Pey Azhwar",
   "tamilName": "பேயாழ்வார்",
   "key": "pei",
   "place": "[TA] Mylapore (Chennai)",
   "star": "[TA] Iyppasi Sadhayam",
   "amsam": "[TA] Nandaka (Sword)",
   "about": "[TA] Moondraam Thiruanthaathi. He expressed the Parama Bhakti by his songs.",
   "thaniyan": "Seeraru Mada Tirukkovilur Athanul\nKaraar Karu Mukhilaik Kaanap Pukku\nOraat Thiruk Kanden\nEnru Uraitha Seeraan Kazhale Uraik\nKandaai Nenje! Ugandhu"
  },
  {
   "name": "[TA] Thirumazhisai Azhwar",
   "tamilName": "திருமழிசை ஆழ்வார்",
   "key": "thirumazhisai",
   "place": "[TA] Thirumazhisai (Near Chennai)",
   "star": "[TA] Thai Makham",
   "amsam": "[TA] Sudharshan Chakra (Discus)",
   "about": "[TA] Naanmugan Thiruanthaathi, Thiruchandavirutham.",
   "thaniyan": "NaaraayaNan padaitthaan naanmuganai* naanmuganukku\nyEraar sivan piRandhaan ennum chol*- seeraar\nmozhi seppi vaazhalaam nenjamE!* moi poo\nmazhisaip piraan adiyE vaazhtthu."
  },
  {
   "name": "[TA] NammAzhwar",
   "tamilName": "நம்மாழ்வார்",
   "key": "nammazhwar",
   "place": "[TA] Thiru Kurugur (Alwarthirunagiri)",
   "star": "[TA] Vaikaasi Visakham",
   "amsam": "[TA] Senai Mudhaliyaar (Viswaksenar)",
   "about": "[TA] Thiruvirutham, thiruvaasiriyam, Thiruvaaimozhi and periya thiruanthaathi.",
   "thaniyan": "maatha pithaa yuvathayas thanayaa vibhuthi:\nsarvam yadhEva niyamEna mathanva-yaanaam,\naathyasya na: kulabhthEr vagu-Laabhi-raamam\nsreemath thathanGgari-yugalam praNa-maami moortha-naa."
  },
  {
   "name": "[TA] Madhurakavi Azhwar",
   "tamilName": "மதுரகவி ஆழ்வார்",
   "key": "madurakavigal",
   "place": "[TA] Tirukovilur (Azhwar thirunagari)",
   "star": "[TA] Chithirai Chithirai",
   "amsam": "[TA] Vainatheya (Garuda)",
   "about": "[TA] Kanninunsiruthambu. He expressed the Acharya Bhakti in his songs.",
   "thaniyan": "aviditavishayAntara shaThArE rupanishad AmupagAnam AtrabhOga:\napi cha guNavashAttadEkashEshI madhurakavihrudayE mamAvirastu\n\nvERonRum nAn aRiyEn vEdham thamizh seydha *\nmARan sadakOpan vaNkurugUr - ERu * engkaL\nvAzhvAm enREththum madhurakaviyAr * emmai\nALvAr avarE araN"
  },
  {
   "name": "[TA] Kulasekara Azhwar",
   "tamilName": "குலசேகர ஆழ்வார்",
   "key": "kulasekara",
   "place": "[TA] Thiruvanchikkulam, Kerala",
   "star": "[TA] Maasi Punarvasu",
   "amsam": "[TA] Kaustubam (Gem Necklace)",
   "about": "[TA] Perumal Thirumozhi. Taught by example the value of Vairagya (ability to renounce worldly objects even when in the midst of them).",
   "thaniyan": "innamudham UttugEn ingkE vA paingkiLiyE! *\nthennarangkam pAda valla sIrp perumAL * - ponnanj\nsilai sEr nudhaliyar vEL sEralar kOn * engkaL\nkulasEkaran enRE kURu"
  },
  {
   "name": "[TA] Peri Azhwar",
   "tamilName": "பெரியாழ்வார்",
   "key": "periazhwar",
   "place": "[TA] Sri Villiputhur",
   "star": "[TA] Aani Swathi",
   "amsam": "[TA] Garuda (Eagle)",
   "about": "[TA] Periyazhwar Thirumozhi. Sensitized us to the Lord’s infinite mercy and compassion through his devotional songs.",
   "thaniyan": "gurumukhamanadhItya prAha vEdAnashEShAn\nnarapathiparikluptam shulkamAdAtukAma: |\nshvaShuramamaravandyam ranganAthasya sAkshAt\ndvijakulatilakam tam vishNuchittam namAmi ||"
  },
  {
   "name": "[TA] Sri Andal",
   "tamilName": "ஸ்ரீ ஆண்டாள்",
   "key": "andal",
   "place": "[TA] Sri Villiputhur",
   "star": "[TA] Aadi Pooram",
   "amsam": "[TA] Bhooma Devi. Mother Earth",
   "about": "[TA] Thiruppaavai and Naachiyaar Thirumozhi. Andal’s devotion and bhakti was supreme love for Lord Vishnu.",
   "thaniyan": "annavayal pudhuvai ANdAL * arangkaRkup\npannu thiruppAvaip palpadhiyam * - innisaiyAl\npAdik koduththAL naRpAmAlai * pUmAlai\nsUdik koduththALaich sollu"
  },
  {
   "name": "[TA] Thondaradipodi Azhwar",
   "tamilName": "தொண்டரடிப்பொடி ஆழ்வார்",
   "key": "thondaradipodi",
   "place": "[TA] ThiruMandangudi",
   "star": "[TA] Maargazhi Kettai",
   "amsam": "[TA] Vanamaalai (Garland)",
   "about": "[TA] Thirumaalai text shows the parathvam of the supreme and Thirupalliezuchi songs are prayed daily at the Vishwaroopam time.",
   "thaniyan": "Mattrondrum Venda Maname Madhilarangar\nKattrinum meitha kazhalinai keezh- uttra\nThirumaalai paadum seer Thondaradipodi\nEmperumaanai Eppozhuthum pesu\""
  },
  {
   "name": "[TA] Thiruppan Azhwar",
   "tamilName": "திருப்பாண் ஆழ்வார்",
   "key": "thirupaan",
   "place": "[TA] Uraiyur, Trichy",
   "star": "[TA] Karthikai Rohini",
   "amsam": "[TA] Srivatsa",
   "about": "[TA] Amalanaathipiran. He enjoyed the beauty of Lord Sri Ranganathan.",
   "thaniyan": "ApAdachUDamanubhUya harim shayAnam\nmadhyE kavEraduhitur muditAntarAtmA |\nadrushtrutAm nayanayOr vishayAntarANAm\nyO nishchikAya manavai munivAhanam tam ||"
  },
  {
   "name": "[TA] Thirumangai Azhwar",
   "tamilName": "திருமங்கை ஆழ்வார்",
   "key": "thirumangai",
   "place": "[TA] Thirukurayalur, Thiruvaali",
   "star": "[TA] Karthikai Karthikai",
   "amsam": "[TA] Saranga (Bow)",
   "about": "[TA] Periya Thirumozhi, thiruvezhukkootrirukai, Siriya thirumadal, periya thirumadal, thirukkurunthaandagam and Thirunedunthaandagam.",
   "thaniyan": "kalayaami kalidhvamsam kavim lOkadhivaakaram\nyaSya kObi: prakaaSaabir aavidhyam niHatham thama:\n\nvaazhi parakaalan vaazhi kaliganRi,\nvaazhi kuRaiyaloor vaazhvEnNdhan -- vaazhiyarO\nmaayOnai vaaLvaliyaal manNdhirangkoL mangkaiyarkOn\nthooyOn sudarmaana vEl."
  }
 ],
 "GA": [
  {
   "name": "[TA] Swami Nammazhwar",
   "lived": "Beginning of Kaliyuga",
   "place": "[TA] Thiruvenparisaaram (also known as Thiruvenparisaaram), Nagerkoil, Tamil Nadu",
   "star": "[TA] Vaikasi Visakam",
   "amsam": "[TA] Senai Mudhaliar (Viswaksenar)",
   "about": "[TA] Nammazhwar, one of the twelve Azhwars, is well known for his many hymns on devotion to Vishnu. Legend gives him the date 3102 B.C. (i.e., the beginning of the kali yuga). He was born in the asterism Visakham in the month of Vaikasi, in…",
   "key": "ac-nammazhwar"
  },
  {
   "name": "[TA] Swami Alavandhar",
   "lived": "916 AD to 1042 AD",
   "place": "[TA] Kaattumannargudi",
   "star": "[TA] Aadi Utthiradam",
   "amsam": "",
   "about": "[TA] Swami Alavandar is amongst the most important acharyas of Sri Vaishnava tradition. He was the foremost to identify that Swami Ramanuja was the future of Sri Vaishnava Sampradayam and ordered all his disciples to give due respect to Swami…",
   "key": "ac-alavandhar"
  },
  {
   "name": "[TA] Swami Ramanujar",
   "lived": "1017 (Pingala Year) – 1137 (Pingala Year)",
   "place": "[TA] Sri Perumbudur",
   "star": "[TA] Chithirai Thiruvadhirai",
   "amsam": "[TA] Adhi seshan and also Combination of Lord Vishnu's five weapons - Conch, Discus, Mace, Sword, Bow",
   "about": "[TA] Ramanujar is seen by SriVaishnavam as the third most important teacher (Acharya) of their tradition (after Nathamuni and Yamunacharya), and by Hindus in general as the leading expounder of Vishishtadvaita, one of the classical…",
   "key": "ac-ramanujar"
  },
  {
   "name": "[TA] Sri Koorathazhwan",
   "lived": "1010 (Saumya Year) - 1132 (Virodhikruthi Year)",
   "place": "[TA] Kooram (Near Kancheepuram)",
   "star": "[TA] Thai Hastham",
   "amsam": "[TA] Sri Vathsam (Mole on Lord Vishnu's Chest)",
   "about": "[TA] Koorathazhwan was born as Kuresan in a small hamlet \"Kooram\" near Kancheepuram, in the year of 1009 A.D (Sowmya year, Thai month, Hastham star), in a affluent family. He, belonged to the clan of \"Haritha\", were popular landlords during…",
   "key": "ac-koorathazhwan"
  },
  {
   "name": "[TA] Sri Mudaliandan (Daasarathi)",
   "lived": "1027 (Prabhava year) - 1132 (Virodhikruthi Year)",
   "place": "[TA] Pachai Varana Puram (now Nazareth Pettai, near Poonamalle)",
   "star": "[TA] Chithirai Punarpoosam",
   "amsam": "[TA] Lord Rama",
   "about": "[TA] It is interesting to note that Daasarathi (Mudaliandan) is considered as being an Avathara of the Lord Himself. It seems that Lord Rama was so pleased with Adiseshan\\",
   "key": "ac-mudaliandan"
  },
  {
   "name": "[TA] Sri Embar",
   "lived": "1021 (Durmathi Year) - 1141 (Durmathi Year)",
   "place": "[TA] Madhuramangalam",
   "star": "[TA] Thai Punarpoosam",
   "amsam": "[TA] Vainatheya (Garuda)",
   "about": "",
   "key": "ac-embar"
  },
  {
   "name": "[TA] Sri Kandadai Aandan",
   "lived": "1104 (Svabhānu Year) - 1209",
   "place": "[TA] Srirangam",
   "star": "[TA] Maasi Punarpoosam",
   "amsam": "[TA] Sathruguna (Lord Rama's brother)",
   "about": "[TA] Kandadai Andan pleased Ramanuja and sought his permission to install an idol replica of Ramanuja at his birth place (Sriperumbudur) for the benefit of all for worshipping him. Ramanuja granted his request. At once Andan brought a sculptor…",
   "key": "ac-kandadai-aandan"
  },
  {
   "name": "[TA] Sri Kandadai Thozhappar",
   "lived": "11th Century",
   "place": "[TA] Kancheepuram",
   "star": "[TA] Aadi Pooram",
   "amsam": "[TA] Sri Aandal",
   "about": "",
   "key": "ac-kandadai-thozhappar"
  },
  {
   "name": "[TA] Sri Pillai Lokacharya",
   "lived": "1205 - 1311",
   "place": "[TA] Srirangam",
   "star": "[TA] Aippasi Thiruvonam",
   "amsam": "[TA] Kanchi Devaraja (Varadaraja) Perumal",
   "about": "[TA] The name Ulag-Ariya (or Lokacharya) first became associated with Sri Nampillai when Sri Kanthadai Thozhappar celebrated him as the acharya for the world (\"Kanthadai Thozhappar tham ugappal enna ulagariyano enru uraikka\"). Nampillai\\",
   "key": "ac-pillai-lokacharya"
  },
  {
   "name": "[TA] Swami Manavala Mamuni",
   "lived": "1370 - 1443",
   "place": "[TA] Azhwarthirunagiri (Near Thirunelveli)",
   "star": "[TA] Aippasi Moolam",
   "amsam": "[TA] Adi Seshan",
   "about": "[TA] Manavala Mamunigal is one of the most well known and significant acharyas of Swami Ramanuja\\",
   "key": "ac-manavala-mamuni"
  },
  {
   "name": "[TA] Sri Annavillappan",
   "lived": "14th Century",
   "place": "[TA] Kancheepuram",
   "star": "[TA] Maasi Kettai",
   "amsam": "",
   "about": "",
   "key": "ac-annavilappan"
  }
 ],
 "YEAR": [
  "சித்திரை 2026",
  "வைகாசி",
  "ஆனி",
  "ஆடி",
  "ஆவணி",
  "புரட்டாசி",
  "ஐப்பசி",
  "கார்த்திகை",
  "மார்கழி",
  "தை",
  "மாசி",
  "பங்குனி",
  "சித்திரை 2027"
 ],
 "GIVE": {
  "name": "[TA] Sri Lakshmi Narasimhan Swami",
  "phone": "89252 56626",
  "email": "acharya@mudaliandan.com",
  "ask": "[TA] Please contact for receipt and further details.",
  "post": "[TA] Cheque or DD in favour of SRI DASARATHY TRUST, 4/345, Sannadhi Street, Singaperumal Koil, Chengalpattu District, Tamil Nadu – 603 204. Money Orders are also accepted."
 },
 "SWAMY": {
  "kainkaryam": "[TA] He presides over all the utsavams held for Shri Prahaladha Varadhan of Padaladri Narasimha Swamy Temple."
 },
 "PADUKA": {
  "text": "padhuke yathi rajasya kathayanthi yadhakh yaya |\nthasya daasarathe: paadav Sirasa dhaarayaam yaham ||",
  "meaning": "[TA] Yathiraja Paduka (Swami Ramanujar's Lotus Feet) are his identity, and hence we bow to the divine feet of Sri Mudaliandan."
 }
};
