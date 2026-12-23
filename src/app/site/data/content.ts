/* Site content, copied 1:1 from docs/prototypes/review.html. Content will be replaced later (events, schedule, photos from the backend). */

export type EventType = 't' | 'u' | 's' | 'm' | 'o';
export interface SiteEvent {
 id: string; dd: number; dy: string; type: EventType; name: string; place: string; star?: string; th?: string; ex?: number;
 /** Real events (from the backend) also carry these. */
 mon?: string; start?: Date; end?: Date; startYmd?: string; endYmd?: string; when?: string;
 details?: string; invite?: string; photos?: string; maps?: string;
}
export interface BankAccount { tab: string; desc: string; rows: (string | number)[][]; note: string }

export const TH: Record<string, { n: string; s: string; t: string }> = {
 "22": {
  "n": "Kumara Sreesailachaarya Swami",
  "s": "Chithiraiyil Chithirai",
  "t": "shreemadh vadhoola kulavaaridhi poorna chandhram |\nvaadhoola dheshika gurooththama puthra rathnam |\nthath paadha yugma sharanam thadhupaasithaaram |\nshreeshaila dheshikam aham sharanam prapdhye ||\n\ndhaasharathyaarya thanayam thathpaadha kamalaashrayam |\nshreeshailaarya gurum vandhe dhayaadhi guna saagaram ||"
 },
 "23": {
  "n": "Kumara Ramanujacharya Swami",
  "s": "Karthikai Pooram",
  "t": "shreemadh vadhoola kulavaaridhi poorna chandhram |\nvaadhoola vengkata gorooththama puthra rathnam |\nshreeshaila dheshika krpaaptha samastha bodham |\nraamaanujarya guruvarya maham prapadhye ||\n\nshree vengkataarya thanayam thath paadha kamalaashrayam |\nvaadhoolaanvaya poornendhum raamaanuja gurum bhaje ||"
 },
 "24": {
  "n": "Kumara Bhakthisaracharya Swami",
  "s": "Margazhi Magam",
  "t": "shreemadh vadhoola kulavenkata soori pouthram |\nvaadhoola ramanuja desika gorooththama puthra rathnam |\ntat paada yugma sharanam thathupaasithaaram |\nshree bhakthisara guruvaryamaham prapadhye ||\n\nshree vengkataarya thanayam thath paadha kamalaashrayam |\nvaadhoolaanvaya poornendhum raamaanuja gurum bhaje ||"
 },
 "22A": {
  "n": "Kumara Ventakaachariya Swami",
  "s": "Karthikaiyil Karthikai",
  "t": "dhaasharathyaarya thanayam shreeshailaarya padhaashrayam |\nshreevengkata gurum vandhe sheelaadhi guna saagaram ||"
 }
};

export const DAILY: string[] = [
 "22",
 "22A",
 "23",
 "24"
];

export const EV: SiteEvent[] = [
 {
  "id": "e1",
  "dd": 2,
  "dy": "Sat",
  "type": "t",
  "name": "Kumara Bhakthisaracharya Swami thirunakshatram",
  "place": "Thirumaligai, Singaperumal Koil",
  "star": "Margazhi Magam",
  "th": "24"
 },
 {
  "id": "e2",
  "dd": 9,
  "dy": "Sat",
  "type": "u",
  "name": "Vaikunta Ekadasi",
  "place": "Sri Pathalathri Narasimhar Koil, Singaperumal Koil"
 },
 {
  "id": "e3",
  "dd": 14,
  "dy": "Thu",
  "type": "u",
  "name": "Thai Pongal purappadu",
  "place": "Sannadhi Street, Singaperumal Koil"
 },
 {
  "id": "e4",
  "dd": 16,
  "dy": "Sat",
  "type": "s",
  "name": "Swamy at Melkote",
  "place": "Melkote Thirumaligai · 16 to 19 Jan",
  "ex": 1
 },
 {
  "id": "e5",
  "dd": 23,
  "dy": "Sat",
  "type": "m",
  "name": "Monthly Samashrayanam",
  "place": "Thirumaligai, Singaperumal Koil"
 }
];

export const TYPE: Record<EventType, string> = {
 "t": "Thirunakshatram",
 "u": "Utsavam",
 "s": "Swamy's travels",
 "m": "Samashrayanam",
 "o": "Other"
};

export const HOMES: [string, string, string, string][] = [
 [
  "Singaperumal Koil",
  "Associated with Swami Annavilappan and the Pataladhri Narasimhaswamy Temple.",
  "4/345, Sannadhi Street, Singaperumal Koil, Chengalpattu District, Tamil Nadu 603 204",
  "perumal_03.jpg"
 ],
 [
  "Srirangam",
  "The primary seat of the Mudaliandan lineage near Sri Ranganathaswamy Temple.",
  "73, East Chithra St, Srirangam, Trichy, Tamil Nadu 620 006",
  "perumal_01.jpg"
 ],
 [
  "Kancheepuram",
  "A historic branch in the sacred city where Mudaliandan served Ramanuja.",
  "51, Sannadhi Street, Kancheepuram, Tamil Nadu 631 501",
  "perumal_02.jpg"
 ],
 [
  "Melkote",
  "The thirumaligai in Melkote established during Ramanuja's exile.",
  "Thirunarayanapuram, Karnataka 571 431",
  "perumal_04.jpg"
 ],
 [
  "Kooram",
  "A sacred village connecting the lineages of Mudaliandan and Koorathazhwan.",
  "Sannadhi Street, Kooram, Tamil Nadu 631 558",
  "perumal_05.jpg"
 ],
 [
  "Srivilliputhur",
  "The divine birthplace of Sri Andal, sanctified further by its connection to the Sri Vaishnava lineage.",
  "Vaazhai Kulam Street, Srivilliputhur, Tamil Nadu 626 125",
  "perumal_06.jpg"
 ],
 [
  "Velachery",
  "A sacred centre of the Sri Vaishnava sampradaya in Chennai.",
  "Sannadhi Street, Velachery, Chennai",
  "perumal_07.jpg"
 ]
];

export const BANK: BankAccount[] = [
 {
  "tab": "Sri Dasarathy Trust",
  "desc": "All funds in this account are used by Sri Dasarathy Trust.",
  "rows": [
   [
    "Bank",
    "City Union Bank"
   ],
   [
    "Account name",
    "SRI DASARATHY TRUST",
    1
   ],
   [
    "Account no.",
    "510909010019290",
    1
   ],
   [
    "IFSC",
    "CIUB0000271",
    1
   ],
   [
    "Type",
    "Current"
   ],
   [
    "Branch",
    "Singaperumal Koil"
   ]
  ],
  "note": "Money orders, cheques or cash accepted. International transfers not accepted."
 },
 {
  "tab": "Acharya Sambhavanai",
  "desc": "Used only for our Varthamana Acharyan, for those who wish to offer Sambhavanai directly to him.",
  "rows": [
   [
    "Bank",
    "City Union Bank"
   ],
   [
    "Account name",
    "Bhakthiipraven",
    1
   ],
   [
    "Account no.",
    "500101010444648",
    1
   ],
   [
    "IFSC",
    "CIUB0000271",
    1
   ],
   [
    "Type",
    "Savings"
   ],
   [
    "Branch",
    "Singaperumal Koil"
   ]
  ],
  "note": "Can be used for RTGS and NEFT transfers."
 }
];

export const HT: [string, string, string, string][] = [
 [
  "24",
  "Kumara Bhakthisaracharya Swami",
  "Margazhi Magam",
  "shreemadh vadhoola kulavenkata soori pouthram |\nvaadhoola ramanuja desika gorooththama puthra rathnam |\ntat paada yugma sharanam thathupaasithaaram |\nshree bhakthisara guruvaryamaham prapadhye ||\n\nshree vengkataarya thanayam thath paadha kamalaashrayam |\nvaadhoolaanvaya poornendhum raamaanuja gurum bhaje ||"
 ],
 [
  "23",
  "Kumara Ramanujacharya Swami",
  "Karthikai Pooram",
  "shreemadh vadhoola kulavaaridhi poorna chandhram |\nvaadhoola vengkata gorooththama puthra rathnam |\nshreeshaila dheshika krpaaptha samastha bodham |\nraamaanujarya guruvarya maham prapadhye ||\n\nshree vengkataarya thanayam thath paadha kamalaashrayam |\nvaadhoolaanvaya poornendhum raamaanuja gurum bhaje ||"
 ],
 [
  "22(A)",
  "Kumara Ventakaachariya Swami",
  "Karthikaiyil Karthikai",
  "dhaasharathyaarya thanayam shreeshailaarya padhaashrayam |\nshreevengkata gurum vandhe sheelaadhi guna saagaram ||"
 ],
 [
  "22",
  "Kumara Sreesailachaarya Swami",
  "Chithiraiyil Chithirai",
  "shreemadh vadhoola kulavaaridhi poorna chandhram |\nvaadhoola dheshika gurooththama puthra rathnam |\nthath paadha yugma sharanam thadhupaasithaaram |\nshreeshaila dheshikam aham sharanam prapdhye ||\n\ndhaasharathyaarya thanayam thathpaadha kamalaashrayam |\nshreeshailaarya gurum vandhe dhayaadhi guna saagaram ||"
 ],
 [
  "21(B)",
  "",
  "Maargazhi Pooram",
  "shreemadh vadhoola kula vaaridhI poorna chandhram |\nshreeshaila dheshika gurooththama puthra rathnam |\nshreeman nrsimha guruvarya padhaabja bhrnggam |\nvaadhoola dheshikam aham sharanam prapadhye ||"
 ],
 [
  "21(A)",
  "",
  "",
  "shreemadh vadhoola kula vaaridhI poorna chandhram |\nshreeshaila dheshika sutham shrita thathpadhaabjam |\nthasmaathvaaptha nigamaantha rahasya thathvam |\nshreeman nrsimha gurushikharam aashryaamaha ||"
 ],
 [
  "21",
  "Annan Shree Rangachaar Swami",
  "",
  "shreemadh vadhoola kula vaaridhI poorna chandhram |\nshreemadh varapradha gurooththama puthra rathnam |\nshreeshaila dheshika krpaptha samastha bodham |\nshree ranga dheshika maham sharanam prapadhye ||"
 ],
 [
  "20",
  "Shree Sailaachaar Swami",
  "Vaikasi Avittam",
  "shree vengkataarya thanayam sheeladhi guna saagaram |\nvaadhoolaarnava poornendhum shreeshailaaryam aham bhaje ||"
 ],
 [
  "19(A)",
  "",
  "Kanni Avittam",
  "vaadhoola vengkata gurooththama puthra rathnam |\nshreeshaila lakshmana muneendhra dhayaikapaathram |\nvedhaantha yugma visheedhikarana praveenam |\nshree vengkataarya guru shekhara maash rayaamaha ||"
 ],
 [
  "19",
  "Kumara Venkatachaaryar Swami",
  "",
  "shreemadh vadhoola kula vaaridhI poorna chandhram |\nshree shreenivaasa yathi paadha sarojabrnggam |\nshreevengkataarya thanayam vinayojjvalantham |\nshree vengkataarya gurushekharamaashrayaamaha ||"
 ],
 [
  "18",
  "Srinivasa Varadhachaarya Swami",
  "Thai Aayilyam",
  "shrEmadh vadhoola kula pradhEpa mahitha shree vengkataryAthmaja |\nshree samvAsarapradhArya thanaya shree vengkatArya aathmajam |\nthathpAdha pravanam ramAnidhi munaes samprAptha bodhodhayam |\nshri samvAsa varapradhAryam anagham sevenisham shreenidhim ||"
 ],
 [
  "18(G)",
  "Appoornappangaar Swami",
  "",
  "We don't have this acharyan's Thanian.\nPlease request Sishya's & Abhimani to share."
 ],
 [
  "17",
  "Kumara Venkataachaarya Swami",
  "Ippasi Sadhayam",
  "shreemadh vadhoola kula dheshika vamshajaatham |\nshree shreenivaasavaradhaarya gurossuputhram |\nshreevaasaramyavarayogi krpaaththabodham |\nshree vengkataarya gurushekharamaashrayaamaha ||"
 ],
 [
  "16",
  "PranathAr Thiharachaar Swami",
  "Panguni Aswini",
  "shreemadh vadhoola vengkata soori pouthram |\nshree shreenivaasa varadhaarya gurosthanoojam |\nthathpaadha yugma sharanam thadhupaasithaaram |\nshreeman nathaarthihara dheshikam aashrayaam ||"
 ],
 [
  "15",
  "Srinivasa Varadhaachaar Swami",
  "Ippasi Anusham",
  "vaadhoola vengkataachaarya thanayam thathpaadhaashrayam |\nthadhvaapthadhiyam vandhe shreevaasa varadham gurum ||"
 ],
 [
  "14",
  "Onraana Kumara Venkataachaarya Swami",
  "",
  "shreemadh vadhoola kula vaaridhi poorna chandhram |\nshree vaasa soori thanayam thadhavaaptha bodham |\nshre vengkataarya padha pangkaja raaja hamsam |\nshree vengkataaryam anavadhya gunam bhajaami ||"
 ],
 [
  "13",
  "Srinivasachaarya Swami",
  "Avani Thiruvonam",
  "vaadhoola vengkataaryasoonum thathpaadha samaashrayam |\nshreenivaasa gurum vandhe vedhaantha dhvaya dheshikam ||"
 ],
 [
  "12",
  "Kumara Annavillappan (Venkatachaarya Swami)",
  "Thai Aayilyam",
  "vaadhoola shreenivaasaarya thanayam vinayojjvalam |\nvaradhaarya krpa paathram vandhe vengkata dheshikam ||"
 ],
 [
  "11",
  "Appangaar (Srinivasachaarya Swami)",
  "Aadi Uthiraadam",
  "vaathsalyaadhi gunaavaasam vaadhoola kula bhooshanam |\nvengkataarya krpaa paathram shreenivaasa gurum bhaje ||"
 ],
 [
  "10",
  "Annavilappan (Venkatachaarya)",
  "Maasi Kettai",
  "vaadhoolavaradhaachaarya krpa poorna manoratham |\nshree vengkata gurum vandhe sheelaadhi guna saagaram ||"
 ],
 [
  "9",
  "Appachiaranna",
  "Aavani Hastham",
  "shreemadh vaanamahaashaila raamaanuja munipriyam |\nvaadhoola varadhaachaaryam vandhe vaathsalya saagaram ||"
 ],
 [
  "8",
  "Chithannar",
  "",
  "raamaanuja gurossoonum nigamaanthaika bhooshanam |\nvaradhaaryamaham vandhe vaadhoola kula bhooshanam ||"
 ],
 [
  "7(B)",
  "",
  "",
  "varadhaachaarya thanayam vaadhoola kula bhooshanam |\nraamaanuja gurum vandhe vedhaantha dhvaya dheshikam ||"
 ],
 [
  "6(A)",
  "",
  "Chithirai Hastham",
  "shree gopureesha thanayam varadhaachaaryaptha bodhakam |\nvaadhoola varadhaachaaryam vandhe vedhaantha dheshikam ||"
 ],
 [
  "5",
  "Thiru Gopurathu Naayanaar",
  "Aadi Pooram",
  "vandhe shree gopuraadheesham vaadhoola kula bhooshanam |\nraamaanujaarya sathputhram gnyaana vairaagya sampadham ||"
 ],
 [
  "4",
  "Periya Varadhaacharya Swami (Periyaayi)",
  "",
  ""
 ],
 [
  "3",
  "Thunnupugazh Kandadai Thozhappar",
  "Aadi Pooram",
  "raamaanujaarya sathputhram vaaranaadheesha sheshikam |\nlokaachaarya krpaa paathram vandhe gunaganaarrnavam ||"
 ],
 [
  "2",
  "Kandadai Andaan",
  "Maasi Punarpoosam",
  "vaadhoolaanvaya vaartheendhum shreemad dhaasharathe sutham |\nvedhaan thadhvaya nishnaandham vandhe raamaanujam gurum ||\n\nAnother thanian given for Kanthaadaiyaandaan as follows:\n\nsvaava thaaras thalorch chaabhooth shree rangesa yatheeshwaraha |\nyanmuthe tham gunaavaasam raamaanuja gurum bhaje ||"
 ],
 [
  "1",
  "Mudaliandan (Dasarathi)",
  "Chithirai Punarpoosam",
  "1) paadhuke yathiraajasya kathayanthi yadhakhyayaa |\nthasya dhaasharatheh paadhau shirasaa dhaarayaamyaham ||\n\n2) ajahadh bhaagineyathvam paadhukaathvam thridhandathaam |\nsampraaptham yathiraajasya vandhe dhaasharathim gurum ||\n\n3) shrE vaishnavAnAm dhAsathvam svAmithvam prabuthAm svayam |\nvaadhoola kuladhaureyam vandhe dhaasharathim gurum ||\n\n4) shree vaishnava siro bushaa sree ramanuja paduka |"
 ]
];

export const PT: [string, string, string, string][] = [
 [
  "Periya Perumal",
  "Sri Ranganathar - Namperumal",
  "Avani Rohini",
  "srI sthanAbharaNam thEja: srIrangEsayam AsrayE |\nchinthAmaNi mivOthvAntham uthsangE ananthabhOgina: ||"
 ],
 [
  "Periya Pirattiyaar",
  "Sri Ranganayaki Thayar",
  "Panguni Uthiram",
  "nama: sriranga nAyakyai yath brO vibhrama bhEthatha: |\nIsEsithavya vaishamya nimnOnnatham itham jagath ||"
 ],
 [
  "Sri Senai Mudhaliyar",
  "Viswaksenar",
  "Ippasi Pooradam",
  "srIrangachandhramasam indhirayA viharthum |\nvinyasya visvachidha chinnayanAdhikAram |\nyO nirvahathya nisamanguLi mudhrayaiva |\nsEnAnyam anya vimukAs thamasi sriyAma ||"
 ],
 [
  "Swami Nammazhwar",
  "Sri Satagopan",
  "Vaikasi Visakam",
  "mAthA pithA yuvadhayas thanayA vibhUthi: |\nsarvam ya dhEva niyamEna madh anvayAnAm |\nAdhyasyana: kulapathEr vakuLAbhirAmam |\nsrimath thadhangri yugaLam praNamAmi mUrdhnA ||"
 ],
 [
  "Sriman Nathamunigal",
  "Sadamarsana Kula Tilakar",
  "Aani Anusham",
  "nama: achinthya adhbudha aklishta jnAna vairAgya rAsayE |\nnAthAya munayE agAdha bhagavadh bhakthi sindhavE ||"
 ],
 [
  "Kurugai Kavalappan",
  "Sriman Nathamuni's Paduka",
  "Thai Visakam",
  "nAthamauni padhAsaktham gyAnayOgAthi sampadham |\nkurugAthipa yOghIndhram namAmi sirasA sadhA ||"
 ],
 [
  "Uyyakondar",
  "Sri PundariKatchar",
  "Chithirai Karthigai",
  "nama: pankaja nEthrAya nAtha: sri pAdha pankajE |\nnyastha sarva bharAya asmath kula nAthAya dhImathE ||"
 ],
 [
  "Sri Manalkaal Nambi",
  "Rama Misrar",
  "Maasi Magam",
  "ayathnathO yAmunam Athma dhAsam alarkka pathrArppaNa nishkrayENa |\nya: krIthvAnAsthitha yauvarAjyam namAmitham rAmamEya sathvam ||"
 ],
 [
  "Sri Yamunacharya",
  "Aalavandhar",
  "Aadi Uthiradam",
  "yath padhAmbhOruhadhyAna vidhvasthAsEsha kalmasha: |\nvasthuthAmupayA dhOham yAmunEyam namAmitham ||"
 ],
 [
  "Sri Periya Nambi",
  "Maha Purnar",
  "Margazhi Kettai",
  "kamalApathi kalyANa guNAmrutha nishEvayA |\npUrNa kAmAya sathatham pUrNAya mahathE nama: ||"
 ],
 [
  "Sri Thiruvaranga perumal arayar",
  "",
  "Vaikasi Kettai",
  "srIrAmamisra padha pankaja sancharIkam |\nsrIyAmunArya vara puthram aham guNAdyam ||"
 ],
 [
  "Sri Thirukosthiyur Nambi",
  "Thirukkurugai Piraan",
  "Vaikasi Rohini",
  "srIvallabha padhAmbhOja dhIbhakthyamrutha sAgaram |\nsrImadhgOshtIpurIpUrNam dhEsikEndhram bhajAmahE ||"
 ],
 [
  "Sri Periya Thirumalai Nambi",
  "Srisaila Purnar",
  "Vaikasi Swathi",
  "srImallakshmaNa yOgIndhra srIrAmAyaNa dhEsikam |\nsrIsailapUrNam vrushabha svAthi sanjAthamAsrayE ||"
 ],
 [
  "Sri Thirumalai Andan",
  "Maladhaarar",
  "Masi Magam",
  "rAmAnuja munIndhrAya dhrAmidI samhithArththadham |\nmAlAdhara gurum vandhE vAvadhUkam vipaschitham ||"
 ],
 [
  "Sri Thirukatchi Nambi",
  "Kanchi Purnar",
  "Masi Mrigaseersham",
  "dhEvarAja dhayApAthram srI kAnchi pUrNam uththamam |\nrAmAnuja munEr mAnyam vandhEham sajjanAsrayam ||"
 ],
 [
  "Sri Maraneri Nambi",
  "Kanchi Purnar",
  "Aani Aayilyam",
  "yAmunAchArya sachchishyam rangasthalanivAsinam |\ngyAnabhakthyAdhijaladhim mARanErigurum bhajE ||"
 ],
 [
  "Swami Ramanujar",
  "Emperumanar",
  "Chithirai Thiruvadhirai",
  "yo nithyam achyutha padhaambuja yugma rukma |\nvyaamohathas thadhitharaaNi thrNaayamene |\nasmadhguror bhagavathoasya dhayaikasinDHoh |\nraamaanujasya charaNau sharaNam prapaDHye ||"
 ],
 [
  "Sri Koorathazhwan",
  "Azhwan",
  "Thai Hastham",
  "shreevathsa chihna mishrebhyo nama uktheemaDHeemahe |\nyadhukthasyas thrayeekaNTeyaanthi manggala soothrathaam ||"
 ],
 [
  "Sri Mudaliandan",
  "Dasarathi",
  "Chithirai Punarpoosam",
  "paadhuke yathiraajasya kaTHayanthi yadhakhyayaa |\nthasya dhaasharaTHeh paadhau shirasaa DHaarayaamyaham ||"
 ],
 [
  "Sri Embar",
  "Govindar",
  "Thai Punarpoosam",
  "raamaanuja padhacCHaaya govindhaahvaanipaayanee |\nthadhaayaththa svaroopaa saa jeeyaanmadhvishramasTHalee ||"
 ],
 [
  "Sri Arulalaperumal Emperumanar",
  "Yagna Moorthi",
  "Karthigai Bharani",
  "rAmAnujArya sachchishyam vEdhasAsthrArtha sampadham |\nchathurthAsrama sampannam dhEvarAja munim bhajE ||"
 ],
 [
  "Sri Koil Komandur Ilayavalli Aachan",
  "Baladhanvi Guru",
  "Chithirai Ayilyam",
  "srI kausikAnvaya mahAmbhuthi pUrNachandhram |\nsrI bhAshyakAra jananI sahajA thanujam |\nsrIsailapUrNa padha pankaja saktha chiththam |\nsrIbAladhanvi guruvaryam aham bhajAmi ||"
 ],
 [
  "Sri Kidambi Aachan",
  "Pranathaarhitharar",
  "Chithirai Hastham",
  "rAmAnuja padhAmbhOjayugaLI yasya dhImatha: |\nprApyam cha prApakam vaNdhE pranNathArththiharam gurum ||"
 ],
 [
  "Sri Vaduga Nambi",
  "Andhra Purnar",
  "Chithirai Aswini",
  "rAmAnujArya sachchishyam sALagrAma nivAsinam |\npanchamOpAya sampannam sALagrAmAryam AsrayE ||"
 ],
 [
  "Sri Pillai Urangavilli Dasar",
  "Dhanurdasa",
  "Masi Ayilyam",
  "jAgarUga dhanushpANim pANau katgasamanvidham |\nrAmAnujasparsavEdhim rAdhdhAnthArththa prakAsakam |\nbhAginEyadhvayayutham bhAshyakAra bharamvaham |\nrangEsamangaLakaram dhanurdhAsam aham bhajE ||"
 ],
 [
  "Sri Thirukkurugai Piran Pillai",
  "Kurukesar",
  "Ippasi Puradam / Avani Mrigasheersham",
  "dhrAvidAgama sAragyam rAmAnuja padhAsritham |\nruchiram sarvagyam kurugEsAryam namAmi sirasAnhavam ||"
 ],
 [
  "Sri Engalazhwan",
  "Nadathur Azhwan",
  "Chithirai Rohini",
  "srIvishNuchiththa padha pankaja samsrayAya chEthO mama spruhayathE kimatha: parENa |\nnOchEn mamApi yathisEkarabhArathInAm bhAva: katham bhavithumarhathi vAgvidhEya: ||"
 ],
 [
  "Sri Ananthazhwan",
  "Ananthacharyaar",
  "Chithirai Chithirai",
  "akilAthma guNAvAsam agyAna thimirApaham |\nAsrithAnAm susaraNam vandhE ananthArya dhEsikam ||"
 ],
 [
  "Sri Thiruvarangathu amudhanar",
  "Periya Koil Nambi",
  "Panguni Hastham",
  "mInE hasthasamudhbhUtham srIrangAmrutham AsrayE |\nkavim prapannagAyathryA: kUrEsa padha samsritham ||"
 ],
 [
  "Sri Parasara Bhattar",
  "",
  "Vaikasi Anusham",
  "shree paraashara bhattaaryah shreeranggesha purohithah |\nshreevthsaanggasuthah shreemaan shreyase me asthu bhooyase ||"
 ],
 [
  "Sri Veda vyasa Bhattar",
  "Sri Rama Pillai",
  "Vaikasi Anusham",
  "pauthram srIrAmamisrasya srIvathsAngasya nandhanam |\nrAmasUrim bhajE bhattaparAsAravarAnujam ||"
 ],
 [
  "Sri Nanjeeyar",
  "Vedanti",
  "Panguni Uthiram",
  "namo vedhaantha veDHyaaya jaganmanggaLa hethave |\nyasya vaagamrthasaara pooreetham bhuvanathrayam ||"
 ],
 [
  "Sri Nampillai",
  "Thirukkalikandri Dasar",
  "Karthigaiyil Karthigai",
  "veedhaanta veDHyaamrtha vaariraashehe |\nvedhaarTHa saaraamrtha pooramagrayam |\naadhaaya varSHanthamaham prapaDHye |\nkaaruNyapoorNam kali vairi dhaasam ||"
 ],
 [
  "Sri Vadakku Thiruveedhi Pillai",
  "Sri Krishna Padhar",
  "Aani Swathi",
  "sri krishna pAdha pAdhAbjE namAmi sirasA sadhA |\nyath prasAdha prabhAvEna sarva sidhdhirabhUnmama ||"
 ],
 [
  "Pillai Lokacharya",
  "",
  "Ippasi Thiruvonam",
  "lokaachaarya gurave krSHNapaadhasya soonave |\nsamsaarabhogi sandhaSHta jeeva jeevathave namaha ||"
 ],
 [
  "Sri Koorakulotham Dasar",
  "Kura Kulothama Nayan",
  "Ippasi Thiruvadhirai",
  "lOkAchArya krupApAthram kauNdinya kula bhUshaNam |\nsamasthAthma guNAvAsam vandhE kUra kulOthamam ||"
 ],
 [
  "Sri Vedantachaaryar",
  "Vedanta Desikar",
  "Purattasi Thiruvonam",
  "srImAn vEnkatanAthArya: kavithArkkika kEsarI |\nvEdhAnthAchAryavaryO mE sannidhaththAm sadhA hrudhi ||"
 ],
 [
  "Sri Thiruvaimozhi Pillai",
  "Srisailar",
  "Vaikasi Visakam",
  "nama srIsailanAthAya kunthI nagara janmanE |\nprasAdhalabdha parama prApya kainkaryasAlinE ||"
 ],
 [
  "Swami Manavala Mamuni",
  "Varavara Muni",
  "Ippasi Thirumoolam",
  "shree shailesha dhaya paathram DHeebhakthyaadhi guNaarNavam |\nyatheendhra pravaNam vandhe ramya jaamaatharam munim ||"
 ],
 [
  "Sri Ponnadikkal Jeeyar",
  "Azhagiya Varadhar",
  "Purattasi Punarpoosam",
  "ramya jAmAthru yOghIndhra pAdharEkhA mayam sadhA |\nthathA yaththAthma saththAdhim rAmAnuja munim bhajE ||"
 ]
];

export const VT: [string, string, string, string][] = [
 [
  "Periya Perumal",
  "Sri Ranganathar - Namperumal",
  "Avani Rohini",
  "thirumagaLum maNmagaLum siRakka vandhOn vAzhiyE |\nseyyavidaith thAy magaLAr sEvippOn vAzhiyE |\niru visumbil vIRRirukkum imaiyavar kOn vAzhiyE |\nidar kadiyap pARkadalai eydhinAn vAzhiyE |\nariya thayaradhan maganAy avathariththAn vAzhiyE | anthariyAmiththuvamum AyinAn vAzhiyE |\nperugi varum ponni naduppin thuyinRAn vAzhiyE |\nperiya perumAL engkaL pirAn adigaL vAzhiyE ||"
 ],
 [
  "Periya Piratti",
  "Sri Ranganayaki Thayar",
  "Panguni Uthiram",
  "pangkayap pUvil piRandha pAvai nallAL vAzhiyE |\npangkuniyil uththara nAL pAr udhiththAL vAzhiyE |\nmangkaiyargaL thilagam ena vandha selvi vAzhiyE |\nmAl arangkar maNi mArbai mannumavaL vAzhiyE |\nengkaL ezhiR sEnai mannarkku idham uraiththAL vAzhiyE |\nirupaththanjchu utporuL mAl iyambumavaL vAzhiyE |\nsengkamalach seyyarangkam sezhikka vandhAL vAzhiyE |\nsIrangka nAyagiyAr thiruvadigaL vAzhiyE ||"
 ],
 [
  "Sri Senai Mudhaliyar",
  "Viswaksenar",
  "Ippasi Pooradam",
  "Ongku thulAp pUrAdaththudhich selvan vAzhiyE |\noNdodiyAL sUthravathi uRai mArban vAzhiyE |\nIngkulagil sadakOpaRku idham uraiththAn vAzhiyE |\nezhiR pirambin sengkOlai Endhumavan vAzhiyE |\npAngkudan muppaththu mUvar paNiyumavan vAzhiyE |\npangkayath thAL thiruvadiyaip paRRinAn vAzhiyE |\nthEngku pugazh arangkaraiyE sindhai seyvOn vAzhiyE |\nsEnaiyar kOn sengkamalath thiruvadigaL vAzhiyE ||"
 ],
 [
  "Swami Nammazhwar",
  "Sri Satagopan",
  "Vaikasi Visakam",
  "mEdhiniyil vaikAsi visAgaththOn vAzhiyE |\nvEdhaththaich senthamizhAl viriththuraiththAn vAzhiyE |\nAdhi guruvAyp puviyil avathariththOn vAzhiyE |\nanavaradham sEnaiyar kOn adi thozhuvOn vAzhiyE |\nnAdhanukku nAlAyiram uraiththAn vAzhiyE |\nnanmadhurakavi vaNangkum nAvIRan vAzhiyE |\nmAdhavan poRpAthugaiyAy vaLarndharuLvOn vAzhiyE |\nmagizh mARan sadakOpan vaiyagaththil vAzhiyE ||"
 ],
 [
  "Sriman Nathamunigal",
  "Sadamarsana Kula Tilakar",
  "Aani Anusham",
  "Ani thanil anudaththil avathariththAn vAzhiyE |\nALavandhArkku upadhEsam aruLi vaiththAn vAzhiyE |\nbAnu theRkil kaNdavan sol pala uraiththAn vAzhiyE |\nparAngkusanAr sol pirabandham parindhu kaRRAn vAzhiyE |\ngAnamuRath thALaththil kaNdisaiththAn vAzhiyE |\nkaruNaiyinAl upadhEsak kadhi aLiththAn vAzhiyE |\nnAnilaththil guru varaiyai nAttinAn vAzhiyE |\nnalam thigazhum nAdhamuni naRpadhangkaL vAzhiyE ||"
 ],
 [
  "Uyyakondar",
  "Sri PundariKatchar",
  "Chithirai Karthigai",
  "vAla veyyOn thanai venRa vadivazhagan vAzhiyE |\nmAl maNakkAl nambi thozhum malappadhaththOn vAzhiyE |\nsIla migu nAdhamuni sIr uraippOn vAzhiyE |\nchiththiraiyil kArththigai nAL siRakka vandhOn vAzhiyE |\nnAliraNdum aiyaindhum namakkuraiththAn vAzhiyE |\nnAlettin utporuLai nadaththinAn vAzhiyE |\nmAl arangka maNavALar vaLam uraippOn vAzhiyE |\nvaiyam uyyak koNdavar thAL vaiyagaththil vAzhiyE ||"
 ],
 [
  "Sri Manalkaal Nambi",
  "Rama Misrar",
  "Maasi Magam",
  "thEsam uyyak koNdavar thAL senni vaippOn vAzhiyE |\nthennarangkar sIr aruLaich sErndhiruppOn vAzhiyE |\nthAsaradhi thirunAmam thazhaikka vandhOn vAzhiyE |\nthamizh nAdhamuni ugappaith thApiththAn vAzhiyE |\nnEsamudan Ariyanai niyamiththAn vAzhiyE |\nnIL nilaththil padhinmar kalai niRuththinAn vAzhiyE |\nmAsi magam thanil viLangka vandhuthiththAn vAzhiyE |\nmAl maNakkAl nambi padham vaiyagaththil vAzhiyE ||"
 ],
 [
  "Sri Yamunacharya",
  "Aalavandhar",
  "Aadi Uthiradam",
  "machchaNiyum madhiL arangkam vAzhviththAn vAzhiyE |\nmaRai nAngum Or uruvil magizhndhu kaRRAn vAzhiyE |\npachchai itta rAmar padham pagarumavan vAzhiyE |\npAdiyaththOn IdERap pArvai seydhOn vAzhiyE |\nkachchi nagar mAyan iru kazhal paNindhOn vazhiyE |\nkadaga uththarAdaththuk kAludhiththOn vAzhiyE |\nachchamaRa mana magizhchchi aNaindhittAn vAzhiyE |\nALavandhAr thALiNaigaL anavaradham vAzhiyE ||"
 ],
 [
  "Sri Periya Nambi",
  "Maha Purnar",
  "Margazhi Kettai",
  "ampuviyil padhinmar kalai AyndhuraippOn vAzhiyE |\nALavandhAr thALiNaiyai adaindhuyndhOn vAzhiyE |\numbar thozhum arangkEsarkku ugappudaiyOn vAzhiyE |\nOngku dhanuk kEttai thannil udhiththa pirAn vAzhiyE |\nvambavizhthAr varadhar urai vAzhi seydhAn vAzhiyE |\nmARanEr nambikku vAzhvaLiththAn vAzhiyE |\nemperumAnAr munivarkku idham uraiththAn vAzhiyE |\nezhil periya nambi charaN inidhUzhi vAzhiyE ||"
 ],
 [
  "Sri Thiruvaranga Perumal Arayar",
  "",
  "Vaikasi Kettai",
  "Nathamuni kulanthigazha nangudhithoan vAzhiyE |\nNatramizhin maraikisaiyai navindruraipoan vAzhiyE |\nkadhalaranga kesarirugazhal panipoan vAzhiyE |\nkanavara nayavisaiyal kalipippoan vAzhiyE |\nedhamil vanangachiyanai ethisaipoan vAzhiyE |\nyathipadhiyai parisagavetru vandhoan vAzhiyE |\ntheedhil yamunai thuraivan sevadiyoan vAzhiyE |\nthiruvaranga perumal arayar thiruvadigal vAzhiyE ||"
 ],
 [
  "Sri Thirukosthiyur Nambi",
  "Thirukkurugai Piraan",
  "Vaikasi Rohini",
  "manniya seer Alavandaar malarpadhaththOn vAzhiyE |\nvakhAsirohiNinAL vandhudhiththOn vAzhiyE |\nenniLa vanjikkini duraiththAn vAzhiyE |\nemberumAnA rennum pEriyabhumavan vAzhiyE |\ntannaNiyAm kAsipa kOththirathudiththOn vAzhiyE |\nthirukkurukaippirA nennumpEr thigazhavandhOn vAzhiyE |\nmunnararum perumbhoodur munikkuraiththOn vAzhiyE |\nmozhindha thirukkOtti nambi moodhulagil vAzhiyE ||"
 ],
 [
  "Sri Periya Thirumalai Nambi",
  "Srisaila Purnar",
  "Vaikasi Swathi",
  "vaikasi sOdhinAL vandhudhiththAn vAzhiyE |\nvaN thiruvEnkatamudaiyA n varapuththiran vAzhiyE |\nayyan sri alavandaar adithozhuvOn vAzhiyE |\nanavaradham malaikuniyarkku adimai seivOn vAzhiyE |\nmeyyanirAmAnusAriya n virumbumavan vAzhiyE |\nmikka thirumalaiyAr kellAm mElAvAn vAzhiyE |\nseyyathamizh vEdaththin sirappaRindhOn vAzhiyE |\nthirumalainambigal ubhaya thiruvadigal vAzhiyE ||"
 ],
 [
  "Swami Ramanujar",
  "Emperumanar",
  "Chithirai Thiruvadhirai",
  "aththigiri aruLALar adi paNindhOn vAzhiyE |\narutkachchi nambi urai ARu peRROn vAzhiyE |\npaththiyudan pAdiyaththaip pagarndhittAn vAzhiyE |\npadhinmar kalai utporuLaip parindhu kaRRAn vAzhiyE |\nsuththa magizh mARan adi thozhuthuyndhOn vAzhiyE |\nthol periya nambi charaN thOnRinAn vAzhiyE |\nchiththiraiyil Adhirai nAL siRakka vandhOn vAzhiyE |\nsIr perumbUdhUr munivan thiruvadigaL vAzhiyE ||"
 ],
 [
  "Sri Mudaliandan",
  "Dasarathi",
  "Chithirai Punarpoosam",
  "aththigiri aruLALar adi panindhOm vAzhiyE |\narutpachchai varaNaththil avathariththAn vAzhiyE |\nchiththiraiyil punarpUsam siRakka vandhOn vAzhiyE |\nsIpAdiyam eedu mudhal seer peruvOn vAzhiyE |\nuththamamAm vAdhoolam uyara vandhOn vAzhiyE |\nOor thirundhach sIrpAdham OonRinAn vAzhiyE |\nmuththiraiyum sengkOlum mudi peRuvOn vAzhiyE |\nmudaliyANdAn poRpAdhangkaL OozhithoRum vAzhiyE ||"
 ],
 [
  "Sri Vedantachaaryar",
  "Vedanta Desikar",
  "Purattasi Thiruvonam",
  "Vanja Para Samayam Mattra Vandhon Vazhiye |\nMannu Pughaz Bhoothooran Manamuhappon Vazhiye |\nKanja Thirumangai Ughakka Vandhon Vazhiye |\nKaliyanurai Kudi Konda Karuththudayon Vazhiye |\nSenjol Tamil Maraigal Thelindhu Uraippon Vazhiye |\nThirumalai Mal Thirumaniyay Sirakka Vandhon Vazhiye |\nThanja Parakadhiyay Thantharulvon Vazhiye |\nThan Tamil Thoopul Thiruvenkadavan Vazhiye ||"
 ],
 [
  "Swami Manavala Mamuni",
  "Varavara Muni",
  "Ippasi Thirumoolam",
  "ippuviyil arangkEsarkku IdaLiththAn vAzhiyE |\nezhil thiruvAymozhip piLLai iNai adiyOn vAzhiyE |\naippasiyil thirumUlaththu avathariththAn vAzhiyE |\naravarasap perunjsOdhi ananthan enRum vAzhiyE |\neppuviyum srIsailam Eththa vandhOn vAzhiyE |\nErArum ethirAsar ena udhiththAn vAzhiyE |\nmuppuri nUl maNivadamum mukkOl thariththAn vAzhiyE |\nmUdhariya maNavALa mAmunivan vAzhiyE ||"
 ]
];

export const AZ: string[][] = [
 [
  "Poigai Azhwar",
  "பொய்கை ஆழ்வார்",
  "poigai",
  "Kancheepuram",
  "Iyppasi Thiruvonam (Sravana)",
  "Panchajanya (Conch)",
  "Poigai Azhwar is one of the revered Mudhal Azhwars and a pioneer of the Sri Vaishnava Bhakti movement.",
  "Kaidai Ser Poompozhil Soozh Kachi Nagar\nVanduditha Poigai Piraan Kavignar Per eru\nVaiyathu Adiyaarkal Vaazha Arum Tamizh\nNootrantaadhi Paadi Vilanga seidhan Parindu"
 ],
 [
  "Bhootathazhwar",
  "பூதாத் ஆழ்வார்",
  "bootham",
  "Thirukkadal Malai (Mahabalipuram)",
  "Iyppasi Avittam",
  "Kaumodakee,Gadhai (Mace)",
  "He expressed the Para Gnanam through his devotional songs in Irandam Thiruanthathi..",
  "En Piravi Theera Irainjinen Innamudhaa\nAnbe Thagali Alithaanai Nun PugazhSer\nSeedathaar Muthukkal Serum Kadal Mallai\nBudathaar Ponnan Kazhal"
 ],
 [
  "Pey Azhwar",
  "பேயாழ்வார்",
  "pei",
  "Mylapore (Chennai)",
  "Iyppasi Sadhayam",
  "Nandaka (Sword)",
  "Moondraam Thiruanthaathi. He expressed the Parama Bhakti by his songs.",
  "Seeraru Mada Tirukkovilur Athanul\nKaraar Karu Mukhilaik Kaanap Pukku\nOraat Thiruk Kanden\nEnru Uraitha Seeraan Kazhale Uraik\nKandaai Nenje! Ugandhu"
 ],
 [
  "Thirumazhisai Azhwar",
  "திருமழிசை ஆழ்வார்",
  "thirumazhisai",
  "Thirumazhisai (Near Chennai)",
  "Thai Makham",
  "Sudharshan Chakra (Discus)",
  "Naanmugan Thiruanthaathi, Thiruchandavirutham.",
  "NaaraayaNan padaitthaan naanmuganai* naanmuganukku\nyEraar sivan piRandhaan ennum chol*- seeraar\nmozhi seppi vaazhalaam nenjamE!* moi poo\nmazhisaip piraan adiyE vaazhtthu."
 ],
 [
  "NammAzhwar",
  "நம்மாழ்வார்",
  "nammazhwar",
  "Thiru Kurugur (Alwarthirunagiri)",
  "Vaikaasi Visakham",
  "Senai Mudhaliyaar (Viswaksenar)",
  "Thiruvirutham, thiruvaasiriyam, Thiruvaaimozhi and periya thiruanthaathi.",
  "maatha pithaa yuvathayas thanayaa vibhuthi:\nsarvam yadhEva niyamEna mathanva-yaanaam,\naathyasya na: kulabhthEr vagu-Laabhi-raamam\nsreemath thathanGgari-yugalam praNa-maami moortha-naa."
 ],
 [
  "Madhurakavi Azhwar",
  "மதுரகவி ஆழ்வார்",
  "madurakavigal",
  "Tirukovilur (Azhwar thirunagari)",
  "Chithirai Chithirai",
  "Vainatheya (Garuda)",
  "Kanninunsiruthambu. He expressed the Acharya Bhakti in his songs.",
  "aviditavishayAntara shaThArE rupanishad AmupagAnam AtrabhOga:\napi cha guNavashAttadEkashEshI madhurakavihrudayE mamAvirastu\n\nvERonRum nAn aRiyEn vEdham thamizh seydha *\nmARan sadakOpan vaNkurugUr - ERu * engkaL\nvAzhvAm enREththum madhurakaviyAr * emmai\nALvAr avarE araN"
 ],
 [
  "Kulasekara Azhwar",
  "குலசேகர ஆழ்வார்",
  "kulasekara",
  "Thiruvanchikkulam, Kerala",
  "Maasi Punarvasu",
  "Kaustubam (Gem Necklace)",
  "Perumal Thirumozhi. Taught by example the value of Vairagya (ability to renounce worldly objects even when in the midst of them).",
  "innamudham UttugEn ingkE vA paingkiLiyE! *\nthennarangkam pAda valla sIrp perumAL * - ponnanj\nsilai sEr nudhaliyar vEL sEralar kOn * engkaL\nkulasEkaran enRE kURu"
 ],
 [
  "Peri Azhwar",
  "பெரியாழ்வார்",
  "periazhwar",
  "Sri Villiputhur",
  "Aani Swathi",
  "Garuda (Eagle)",
  "Periyazhwar Thirumozhi. Sensitized us to the Lord’s infinite mercy and compassion through his devotional songs.",
  "gurumukhamanadhItya prAha vEdAnashEShAn\nnarapathiparikluptam shulkamAdAtukAma: |\nshvaShuramamaravandyam ranganAthasya sAkshAt\ndvijakulatilakam tam vishNuchittam namAmi ||"
 ],
 [
  "Sri Andal",
  "ஸ்ரீ ஆண்டாள்",
  "andal",
  "Sri Villiputhur",
  "Aadi Pooram",
  "Bhooma Devi. Mother Earth",
  "Thiruppaavai and Naachiyaar Thirumozhi. Andal’s devotion and bhakti was supreme love for Lord Vishnu.",
  "annavayal pudhuvai ANdAL * arangkaRkup\npannu thiruppAvaip palpadhiyam * - innisaiyAl\npAdik koduththAL naRpAmAlai * pUmAlai\nsUdik koduththALaich sollu"
 ],
 [
  "Thondaradipodi Azhwar",
  "தொண்டரடிப்பொடி ஆழ்வார்",
  "thondaradipodi",
  "ThiruMandangudi",
  "Maargazhi Kettai",
  "Vanamaalai (Garland)",
  "Thirumaalai text shows the parathvam of the supreme and Thirupalliezuchi songs are prayed daily at the Vishwaroopam time.",
  "Mattrondrum Venda Maname Madhilarangar\nKattrinum meitha kazhalinai keezh- uttra\nThirumaalai paadum seer Thondaradipodi\nEmperumaanai Eppozhuthum pesu\""
 ],
 [
  "Thiruppan Azhwar",
  "திருப்பாண் ஆழ்வார்",
  "thirupaan",
  "Uraiyur, Trichy",
  "Karthikai Rohini",
  "Srivatsa",
  "Amalanaathipiran. He enjoyed the beauty of Lord Sri Ranganathan.",
  "ApAdachUDamanubhUya harim shayAnam\nmadhyE kavEraduhitur muditAntarAtmA |\nadrushtrutAm nayanayOr vishayAntarANAm\nyO nishchikAya manavai munivAhanam tam ||"
 ],
 [
  "Thirumangai Azhwar",
  "திருமங்கை ஆழ்வார்",
  "thirumangai",
  "Thirukurayalur, Thiruvaali",
  "Karthikai Karthikai",
  "Saranga (Bow)",
  "Periya Thirumozhi, thiruvezhukkootrirukai, Siriya thirumadal, periya thirumadal, thirukkurunthaandagam and Thirunedunthaandagam.",
  "kalayaami kalidhvamsam kavim lOkadhivaakaram\nyaSya kObi: prakaaSaabir aavidhyam niHatham thama:\n\nvaazhi parakaalan vaazhi kaliganRi,\nvaazhi kuRaiyaloor vaazhvEnNdhan -- vaazhiyarO\nmaayOnai vaaLvaliyaal manNdhirangkoL mangkaiyarkOn\nthooyOn sudarmaana vEl."
 ]
];

export const GA: string[][] = [
 [
  "Swami Nammazhwar",
  "Beginning of Kaliyuga",
  "Thiruvenparisaaram (also known as Thiruvenparisaaram), Nagerkoil, Tamil Nadu",
  "Vaikasi Visakam",
  "Senai Mudhaliar (Viswaksenar)",
  "Nammazhwar, one of the twelve Azhwars, is well known for his many hymns on devotion to Vishnu. Legend gives him the date 3102 B.C. (i.e., the beginning of the kali yuga). He was born in the asterism Visakham in the month of Vaikasi, in…",
  "ac-nammazhwar"
 ],
 [
  "Swami Alavandhar",
  "916 AD to 1042 AD",
  "Kaattumannargudi",
  "Aadi Utthiradam",
  "",
  "Swami Alavandar is amongst the most important acharyas of Sri Vaishnava tradition. He was the foremost to identify that Swami Ramanuja was the future of Sri Vaishnava Sampradayam and ordered all his disciples to give due respect to Swami…",
  "ac-alavandhar"
 ],
 [
  "Swami Ramanujar",
  "1017 (Pingala Year) – 1137 (Pingala Year)",
  "Sri Perumbudur",
  "Chithirai Thiruvadhirai",
  "Adhi seshan and also Combination of Lord Vishnu's five weapons - Conch, Discus, Mace, Sword, Bow",
  "Ramanujar is seen by SriVaishnavam as the third most important teacher (Acharya) of their tradition (after Nathamuni and Yamunacharya), and by Hindus in general as the leading expounder of Vishishtadvaita, one of the classical…",
  "ac-ramanujar"
 ],
 [
  "Sri Koorathazhwan",
  "1010 (Saumya Year) - 1132 (Virodhikruthi Year)",
  "Kooram (Near Kancheepuram)",
  "Thai Hastham",
  "Sri Vathsam (Mole on Lord Vishnu's Chest)",
  "Koorathazhwan was born as Kuresan in a small hamlet \"Kooram\" near Kancheepuram, in the year of 1009 A.D (Sowmya year, Thai month, Hastham star), in a affluent family. He, belonged to the clan of \"Haritha\", were popular landlords during…",
  "ac-koorathazhwan"
 ],
 [
  "Sri Mudaliandan (Daasarathi)",
  "1027 (Prabhava year) - 1132 (Virodhikruthi Year)",
  "Pachai Varana Puram (now Nazareth Pettai, near Poonamalle)",
  "Chithirai Punarpoosam",
  "Lord Rama",
  "It is interesting to note that Daasarathi (Mudaliandan) is considered as being an Avathara of the Lord Himself. It seems that Lord Rama was so pleased with Adiseshan\\",
  "ac-mudaliandan"
 ],
 [
  "Sri Embar",
  "1021 (Durmathi Year) - 1141 (Durmathi Year)",
  "Madhuramangalam",
  "Thai Punarpoosam",
  "Vainatheya (Garuda)",
  "",
  "ac-embar"
 ],
 [
  "Sri Kandadai Aandan",
  "1104 (Svabhānu Year) - 1209",
  "Srirangam",
  "Maasi Punarpoosam",
  "Sathruguna (Lord Rama's brother)",
  "Kandadai Andan pleased Ramanuja and sought his permission to install an idol replica of Ramanuja at his birth place (Sriperumbudur) for the benefit of all for worshipping him. Ramanuja granted his request. At once Andan brought a sculptor…",
  "ac-kandadai-aandan"
 ],
 [
  "Sri Kandadai Thozhappar",
  "11th Century",
  "Kancheepuram",
  "Aadi Pooram",
  "Sri Aandal",
  "",
  "ac-kandadai-thozhappar"
 ],
 [
  "Sri Pillai Lokacharya",
  "1205 - 1311",
  "Srirangam",
  "Aippasi Thiruvonam",
  "Kanchi Devaraja (Varadaraja) Perumal",
  "The name Ulag-Ariya (or Lokacharya) first became associated with Sri Nampillai when Sri Kanthadai Thozhappar celebrated him as the acharya for the world (\"Kanthadai Thozhappar tham ugappal enna ulagariyano enru uraikka\"). Nampillai\\",
  "ac-pillai-lokacharya"
 ],
 [
  "Swami Manavala Mamuni",
  "1370 - 1443",
  "Azhwarthirunagiri (Near Thirunelveli)",
  "Aippasi Moolam",
  "Adi Seshan",
  "Manavala Mamunigal is one of the most well known and significant acharyas of Swami Ramanuja\\",
  "ac-manavala-mamuni"
 ],
 [
  "Sri Annavillappan",
  "14th Century",
  "Kancheepuram",
  "Maasi Kettai",
  "",
  "",
  "ac-annavilappan"
 ]
];

export const HA: [string, string, string, string][] = HT.slice().reverse();
export const YEAR: string[] = [
 "Chithirai 2026",
 "Vaikasi",
 "Aani",
 "Aadi",
 "Aavani",
 "Purattasi",
 "Aippasi",
 "Karthikai",
 "Margazhi",
 "Thai",
 "Maasi",
 "Panguni",
 "Chithirai 2027"
];

