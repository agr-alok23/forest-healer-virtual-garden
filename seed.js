const db = require("./db");

const plants = [
  {
    id: "neem",
    name: "Neem",
    scientific_name: "Azadirachta indica",
    emoji: "🌳",
    region: "Native to the Indian subcontinent; widely grown in tropical South Asia and Africa.",
    uses: "Leaves, bark, and seeds have a long history in traditional household practices. Neem also provides shade and is used in some oral-care products.",
    tags: "neem,nimba,margosa,tree,shade,oral care",
    cultural_note: "Neem is often called the village pharmacy in South Asia and is valued in many local traditions.",
    ecological_role: "A hardy shade tree that provides habitat and food for insects and birds in its growing region.",
    growing_tip: "Plant in a warm, sunny place with well-drained soil; allow room for its mature canopy.",
    caution: "Neem products are not interchangeable. Neem oil and concentrated preparations can be harmful if swallowed; ask a qualified professional before use."
  },
  {
    id: "aloe-vera",
    name: "Aloe Vera",
    scientific_name: "Aloe vera (Aloe barbadensis miller)",
    emoji: "🪴",
    region: "Believed to originate in the Arabian Peninsula; cultivated in warm regions worldwide.",
    uses: "The clear inner leaf gel is used in cosmetics and personal-care products. Aloe is also a familiar ornamental houseplant.",
    tags: "aloe,aloe vera,succulent,gel,skin care,houseplant",
    cultural_note: "Aloe has been grown around homes in many regions and appears in long-standing beauty and household traditions.",
    ecological_role: "Its flowers can provide nectar for pollinators, and its water-storing leaves help it persist in dry climates.",
    growing_tip: "Give it bright light, a pot with drainage, and time for the soil to dry between waterings.",
    caution: "The yellow latex beneath the leaf skin is different from the inner gel and may cause adverse effects if swallowed."
  },
  {
    id: "tulsi",
    name: "Tulsi",
    scientific_name: "Ocimum tenuiflorum",
    emoji: "🌿",
    region: "Native to the Indian subcontinent; now cultivated in tropical and subtropical regions.",
    uses: "Fragrant leaves are used in cooking and traditional herbal infusions. The plant is also grown in home gardens.",
    tags: "tulsi,holy basil,holy,aromatic,tea,herb,ayurveda",
    cultural_note: "Tulsi, or holy basil, has an important place in many Hindu households and South Asian cultural practices.",
    ecological_role: "Its small flowers attract bees and other pollinators when allowed to bloom.",
    growing_tip: "Grow in a warm, sunny spot with regular water and well-drained soil; pinch growing tips for a bushier plant.",
    caution: "Traditional use does not establish that a plant is safe for everyone. Ask a healthcare professional about personal use, especially during pregnancy or with medicines."
  },
  {
    id: "turmeric",
    name: "Turmeric",
    scientific_name: "Curcuma longa",
    emoji: "🟠",
    region: "Native to tropical South Asia and cultivated across South and Southeast Asia.",
    uses: "Its golden rhizome is a widely used culinary spice and has a long history in food, dyes, and traditional practices.",
    tags: "turmeric,haldi,spice,rhizome,cooking,golden",
    cultural_note: "Turmeric is part of many South Asian cuisines, ceremonies, and household traditions.",
    ecological_role: "A leafy tropical plant that contributes ground cover and habitat in cultivated gardens.",
    growing_tip: "Plant a healthy rhizome in warm conditions, rich moist soil, and partial shade; it needs a long growing season.",
    caution: "Food use differs from concentrated supplements. High-dose products may interact with medicines; seek professional advice."
  },
  {
    id: "ginger",
    name: "Ginger",
    scientific_name: "Zingiber officinale",
    emoji: "🫚",
    region: "Originated in maritime Southeast Asia; cultivated throughout warm regions.",
    uses: "The aromatic rhizome is a common culinary ingredient and has a long history in traditional food and drink.",
    tags: "ginger,adrak,rhizome,spice,cooking,tea",
    cultural_note: "Ginger is used in cuisines and household traditions across Asia, Africa, the Caribbean, and beyond.",
    ecological_role: "Its leafy growth offers ground cover in warm, humid garden environments.",
    growing_tip: "Grow a fresh rhizome in loose, rich soil in a warm spot with filtered light and steady moisture.",
    caution: "Large amounts or supplements may not suit everyone and can interact with some medicines; ask a healthcare professional."
  },
  {
    id: "ashwagandha",
    name: "Ashwagandha",
    scientific_name: "Withania somnifera",
    emoji: "🌱",
    region: "Native to parts of India, North Africa, and the Middle East.",
    uses: "The roots and leaves have a history of use in Ayurveda. The plant is also studied in modern research, which is ongoing.",
    tags: "ashwagandha,withania,ayurveda,shrub,traditional",
    cultural_note: "Ashwagandha is recorded in classical Ayurvedic traditions; the name is often translated as 'smell of a horse'.",
    ecological_role: "A drought-tolerant shrub that can grow in dry environments and supports local insect life.",
    growing_tip: "Choose a sunny position with well-drained soil and avoid overwatering once established.",
    caution: "It may cause side effects and interact with medicines; it is not appropriate for everyone, including during pregnancy. Consult a qualified healthcare professional."
  },
  {
    id: "giloy",
    name: "Giloy",
    scientific_name: "Tinospora cordifolia",
    emoji: "🌿",
    region: "Native to tropical parts of the Indian subcontinent.",
    uses: "The stems have a history of use in Ayurveda and other regional traditions. Scientific understanding of benefits and risks continues to develop.",
    tags: "giloy,guduchi,heart-leaved moonseed,ayurveda,climber,traditional",
    cultural_note: "Giloy, also known as guduchi, is mentioned in Ayurvedic texts and is commonly grown as a climbing plant.",
    ecological_role: "A climbing vine that uses nearby trees and structures for support and contributes to tropical vegetation.",
    growing_tip: "Provide a sturdy support, warmth, and well-drained soil; check local guidance before planting outdoors.",
    caution: "Giloy products have been linked to liver injury in some reports. Do not use it to treat illness; discuss any use with a healthcare professional."
  },
  {
    id: "amla",
    name: "Amla",
    scientific_name: "Phyllanthus emblica",
    emoji: "🟢",
    region: "Native to tropical South and Southeast Asia.",
    uses: "The tart fruit is eaten fresh, dried, or preserved and is used in regional food traditions.",
    tags: "amla,amla berry,indian gooseberry,fruit,food,tree",
    cultural_note: "Amla appears in South Asian cuisine and traditional health systems, including Ayurveda.",
    ecological_role: "Its fruit can feed wildlife, and the tree provides shade and habitat in its native range.",
    growing_tip: "Plant in full sun with room to grow; young trees benefit from regular watering as they establish.",
    caution: "Amla foods and concentrated products are different. Ask a healthcare professional about supplements or use alongside medicines."
  },
  {
    id: "moringa",
    name: "Moringa",
    scientific_name: "Moringa oleifera",
    emoji: "🌳",
    region: "Native to the southern foothills of the Himalayas; now grown across tropical regions.",
    uses: "Leaves and pods are used as food in many cuisines. The tree is also valued for shade and its fast growth.",
    tags: "moringa,drumstick tree,food,leaves,pods,tree",
    cultural_note: "Moringa leaves and pods are part of everyday cooking in South Asia, Africa, and other tropical regions.",
    ecological_role: "A fast-growing tree that provides shade, flowers for pollinators, and edible plant parts.",
    growing_tip: "Choose a sunny, warm site with well-drained soil; prune to keep the tree at a manageable height.",
    caution: "Use food parts as food, not as a substitute for care. Concentrated supplements can differ in safety and quality."
  },
  {
    id: "brahmi",
    name: "Brahmi",
    scientific_name: "Bacopa monnieri",
    emoji: "🍀",
    region: "Native to wetlands across South and Southeast Asia and other tropical regions.",
    uses: "Bacopa has a history of use in Ayurveda and is also grown as an ornamental groundcover in damp places.",
    tags: "brahmi,bacopa,water hyssop,wetland,ayurveda,groundcover",
    cultural_note: "The name Brahmi is used for Bacopa monnieri in many Ayurvedic contexts; common plant names can vary by region.",
    ecological_role: "A low-growing wetland plant that can help cover damp soil and provide habitat for small invertebrates.",
    growing_tip: "Grow in consistently moist soil or shallow water with good light; protect it from drying out.",
    caution: "Research and products vary. Ask a healthcare professional before taking supplements, especially with other medicines."
  },
  {
    id: "fenugreek",
    name: "Fenugreek",
    scientific_name: "Trigonella foenum-graecum",
    emoji: "🌾",
    region: "Native to the Mediterranean region and western Asia; widely cultivated in South Asia.",
    uses: "Its leaves and seeds are used as food and seasoning in cuisines around the world.",
    tags: "fenugreek,methi,seed,leaves,spice,food",
    cultural_note: "Known as methi in South Asia, fenugreek is a familiar ingredient in many home-cooked dishes.",
    ecological_role: "As a legume, it can form associations with soil bacteria that help make nitrogen available in the soil.",
    growing_tip: "Sow seeds in a sunny spot with well-drained soil; leaves can be harvested while young.",
    caution: "Fenugreek may affect blood sugar and can cause allergic reactions in some people. Ask a healthcare professional about supplements or interactions."
  },
  {
    id: "peppermint",
    name: "Peppermint",
    scientific_name: "Mentha × piperita",
    emoji: "🍃",
    region: "A cultivated hybrid mint first recorded in Europe; now grown worldwide.",
    uses: "Its aromatic leaves are used in foods, drinks, and fragrance. Peppermint essential oil is a concentrated product.",
    tags: "peppermint,mint,mentha,aromatic,tea,culinary",
    cultural_note: "Peppermint is widely enjoyed in teas, sweets, and household gardens across many cultures.",
    ecological_role: "Its flowers attract bees and other pollinators; the spreading roots can form dense patches.",
    growing_tip: "Grow in a container to control its spreading roots; provide moisture and sun or partial shade.",
    caution: "Peppermint essential oil is much more concentrated than the leaf and may not be suitable for everyone, including young children. Ask a healthcare professional."
  },
  {
    id: "lemongrass",
    name: "Lemongrass",
    scientific_name: "Cymbopogon citratus",
    emoji: "🌾",
    region: "Native to tropical parts of Asia and widely cultivated in warm regions.",
    uses: "Its lemon-scented leaves are used in regional cooking, teas, and fragrance.",
    tags: "lemongrass,lemon grass,cymbopogon,tea,culinary,aromatic",
    cultural_note: "Lemongrass is a familiar ingredient in South and Southeast Asian cuisines and household gardens.",
    ecological_role: "Dense grass clumps provide ground cover and shelter for small garden wildlife.",
    growing_tip: "Plant in full sun and well-drained soil; divide established clumps and give them room to spread.",
    caution: "Lemongrass essential oil is concentrated and may irritate skin. Culinary use is different from medicinal use; ask a professional about pregnancy or medicines."
  },
  {
    id: "cinnamon",
    name: "Cinnamon",
    scientific_name: "Cinnamomum verum",
    emoji: "🪵",
    region: "Native to Sri Lanka and parts of southern India; cultivated in tropical regions.",
    uses: "The dried inner bark is used as a fragrant spice in foods and drinks.",
    tags: "cinnamon,true cinnamon,dalchini,bark,spice,culinary",
    cultural_note: "Cinnamon has a long history in trade and appears in food traditions across South Asia, the Middle East, and Europe.",
    ecological_role: "An evergreen tree that contributes canopy, flowers, and habitat in tropical agroforestry systems.",
    growing_tip: "Grow in a warm, humid climate with fertile, well-drained soil and room for a small tree.",
    caution: "Cinnamon species differ. Concentrated supplements and some cinnamon products can interact with medicines; do not use them to treat illness."
  },
  {
    id: "clove",
    name: "Clove",
    scientific_name: "Syzygium aromaticum",
    emoji: "🌺",
    region: "Native to the Maluku Islands of Indonesia; now cultivated in tropical regions.",
    uses: "The dried flower buds are used as a strong-flavoured culinary spice and in fragrance.",
    tags: "clove,laung,flower bud,spice,culinary,aromatic",
    cultural_note: "Clove has been an important spice in Indian Ocean trade and remains common in many South Asian dishes.",
    ecological_role: "Its evergreen canopy provides habitat; flowers can support pollinators in suitable climates.",
    growing_tip: "A tropical tree needing warmth, humidity, rich soil, and protection from cold or drying winds.",
    caution: "Clove oil is highly concentrated and can harm skin or cause poisoning if swallowed. Keep it away from children and seek professional advice before use."
  },
  {
    id: "cardamom",
    name: "Cardamom",
    scientific_name: "Elettaria cardamomum",
    emoji: "🫛",
    region: "Native to the Western Ghats of southern India; cultivated in humid tropical regions.",
    uses: "The aromatic seeds are used as a spice in foods, drinks, and sweets.",
    tags: "cardamom,elaichi,green cardamom,spice,seed,culinary",
    cultural_note: "Cardamom is widely used in South Asian cooking, festive sweets, and traditional hospitality.",
    ecological_role: "A shade-loving understory crop that grows within diverse, humid forest and farm landscapes.",
    growing_tip: "Provide warm, humid conditions, partial shade, rich soil, and consistent moisture without waterlogging.",
    caution: "Culinary use is different from concentrated extracts. Ask a healthcare professional before taking supplements, especially with medicines."
  },
  {
    id: "shatavari",
    name: "Shatavari",
    scientific_name: "Asparagus racemosus",
    emoji: "🌿",
    region: "Native to the Indian subcontinent and other parts of tropical Asia.",
    uses: "The roots are described in Ayurvedic literature and are used in some traditional preparations.",
    tags: "shatavari,asparagus racemosus,ayurveda,root,climber",
    cultural_note: "Shatavari is an established plant in Ayurveda; traditional descriptions are not proof of clinical benefit.",
    ecological_role: "A climbing perennial with flowers and berries that can contribute to habitat and food for wildlife.",
    growing_tip: "Grow in warm conditions with well-drained soil and partial sun; provide support for its climbing stems.",
    caution: "Safety and product quality vary. Do not self-treat; seek qualified advice, particularly during pregnancy or when taking medicines."
  },
  {
    id: "arjuna",
    name: "Arjuna",
    scientific_name: "Terminalia arjuna",
    emoji: "🌳",
    region: "Native to the Indian subcontinent, often found along rivers and streams.",
    uses: "The bark has a history of use in Ayurveda and other regional traditions.",
    tags: "arjuna,terminalia,river tree,bark,ayurveda,tree",
    cultural_note: "Arjuna is mentioned in Ayurveda and valued as a large shade tree in parts of South Asia.",
    ecological_role: "Its riverbank habitat and broad canopy help shelter wildlife and stabilize soil near waterways.",
    growing_tip: "Plant in a spacious site with sun and access to moisture; allow for its large mature size.",
    caution: "Traditional use does not establish safety or effectiveness. Avoid self-treatment, especially with heart or blood-pressure medicines."
  },
  {
    id: "bael",
    name: "Bael",
    scientific_name: "Aegle marmelos",
    emoji: "🍈",
    region: "Native to the Indian subcontinent and cultivated in tropical and subtropical regions.",
    uses: "The fruit is used in foods and drinks; leaves and other parts have roles in regional traditions.",
    tags: "bael,bilva,bengal quince,fruit,tree,ayurveda",
    cultural_note: "Bael leaves have religious significance in some Hindu traditions, and the fruit is used in regional cuisine.",
    ecological_role: "Flowers can attract insects, while its fruits and canopy contribute food and shelter for wildlife.",
    growing_tip: "A hardy tree for warm climates; choose a sunny location with well-drained soil and room to mature.",
    caution: "Unripe fruit and concentrated preparations may not suit everyone. Ask a qualified professional about medicinal use or interactions."
  },
  {
    id: "bhringraj",
    name: "Bhringraj",
    scientific_name: "Eclipta prostrata",
    emoji: "🌼",
    region: "Native to tropical and subtropical regions; now widespread in moist habitats.",
    uses: "The plant appears in Ayurvedic and regional hair-care traditions, including topical preparations.",
    tags: "bhringraj,bhringaraj,eclipta,false daisy,ayurveda,topical",
    cultural_note: "Bhringraj is known in Ayurveda and South Asian household hair-care traditions.",
    ecological_role: "A small herb of moist ground whose flowers can provide resources for insects.",
    growing_tip: "Grow in warm conditions with moist soil and sun or partial shade; it can self-seed in suitable areas.",
    caution: "Topical preparations may irritate skin. Avoid eyes and do not ingest products unless advised by a qualified professional."
  }
];

const sourceReferences = [
  "Ministry of AYUSH (https://ayush.gov.in/)",
  "National Medicinal Plants Board (NMPB) (https://nmpb.nic.in/)",
  "WHO, Monographs on Selected Medicinal Plants (https://www.who.int/publications/i/item/9241545178; species coverage varies)"
].join("; ");
plants.forEach((plant) => {
  plant.source = sourceReferences;
});

const insertPlant = db.prepare(`
  INSERT INTO plants (
    id, name, scientific_name, emoji, region, uses, tags,
    cultural_note, ecological_role, growing_tip, caution, source
  ) VALUES (
    @id, @name, @scientific_name, @emoji, @region, @uses, @tags,
    @cultural_note, @ecological_role, @growing_tip, @caution, @source
  )
  ON CONFLICT(id) DO UPDATE SET
    name = excluded.name,
    scientific_name = excluded.scientific_name,
    emoji = excluded.emoji,
    region = excluded.region,
    uses = excluded.uses,
    tags = excluded.tags,
    cultural_note = excluded.cultural_note,
    ecological_role = excluded.ecological_role,
    growing_tip = excluded.growing_tip,
    caution = excluded.caution,
    source = excluded.source
`);

const seedPlants = db.transaction((rows) => {
  for (const plant of rows) insertPlant.run(plant);
});

try {
  seedPlants(plants);
  console.log(`Seeded ${plants.length} medicinal plants.`);
} finally {
  db.close();
}
