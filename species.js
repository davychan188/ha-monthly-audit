/* 樹種名單來自 Field Tree Schedule（davychan188/field-tree-schedule）內的香港 TMO 清單，
 * 共 187 個學名（連中文常用名同別名）。學名同 field-tree-schedule-tree-species-v65.xlsx 一致。
 * 本 app 記錄同畫面以中文常用名為準；搜尋可用中文、別名或學名。名單冇嘅可以手寫自訂。
 */
const SPECIES = [
  {
    "sci": "Neodypsis decaryi",
    "zh": [
      "三角葵"
    ]
  },
  {
    "sci": "Callistemon viminalis",
    "zh": [
      "串錢柳"
    ]
  },
  {
    "sci": "Yulania × soulangeana",
    "zh": [
      "二喬木蘭"
    ]
  },
  {
    "sci": "Litsea monopetala",
    "zh": [
      "假柿樹"
    ]
  },
  {
    "sci": "Archontophoenix alexandrae",
    "zh": [
      "假檳榔"
    ]
  },
  {
    "sci": "Ficus rumphii",
    "zh": [
      "假菩提樹",
      "心葉榕"
    ]
  },
  {
    "sci": "Sterculia lanceolata",
    "zh": [
      "假蘋婆"
    ]
  },
  {
    "sci": "Platycladus orientalis",
    "zh": [
      "側柏"
    ]
  },
  {
    "sci": "Schefflera actinophylla",
    "zh": [
      "傘樹"
    ]
  },
  {
    "sci": "Alangium chinense",
    "zh": [
      "八角楓"
    ]
  },
  {
    "sci": "Erythrina variegata",
    "zh": [
      "刺桐"
    ]
  },
  {
    "sci": "Phoenix loureiroi",
    "zh": [
      "刺葵"
    ]
  },
  {
    "sci": "Dalbergia assamica",
    "zh": [
      "南嶺黃檀"
    ]
  },
  {
    "sci": "Choerospondias axillaris",
    "zh": [
      "南酸棗"
    ]
  },
  {
    "sci": "Ficus elastica",
    "zh": [
      "印度橡樹"
    ]
  },
  {
    "sci": "Acacia confusa",
    "zh": [
      "台灣相思"
    ]
  },
  {
    "sci": "Michelia figo",
    "zh": [
      "含笑"
    ]
  },
  {
    "sci": "Ravenea rivularis",
    "zh": [
      "國王椰子"
    ]
  },
  {
    "sci": "Juniperus chinensis",
    "zh": [
      "圓柏"
    ]
  },
  {
    "sci": "Aquilaria sinensis",
    "zh": [
      "土沉香"
    ]
  },
  {
    "sci": "Bridelia tomentosa",
    "zh": [
      "土蜜樹"
    ]
  },
  {
    "sci": "Salix babylonica",
    "zh": [
      "垂柳"
    ]
  },
  {
    "sci": "Ficus benjamina",
    "zh": [
      "垂葉榕"
    ]
  },
  {
    "sci": "Roystonea regia",
    "zh": [
      "大王椰子",
      "王棕"
    ]
  },
  {
    "sci": "Lagerstroemia speciosa",
    "zh": [
      "大花紫薇"
    ]
  },
  {
    "sci": "Albizia lebbeck",
    "zh": [
      "大葉合歡"
    ]
  },
  {
    "sci": "Eucalyptus robusta",
    "zh": [
      "大葉桉"
    ]
  },
  {
    "sci": "Ficus virens var. sublanceolata",
    "zh": [
      "大葉榕"
    ]
  },
  {
    "sci": "Acacia mangium",
    "zh": [
      "大葉相思"
    ]
  },
  {
    "sci": "Nerium oleander",
    "zh": [
      "夾竹桃"
    ]
  },
  {
    "sci": "Bauhinia variegata",
    "zh": [
      "宮粉羊蹄甲"
    ]
  },
  {
    "sci": "Ficus hispida",
    "zh": [
      "對葉榕"
    ]
  },
  {
    "sci": "Terminalia mantaly",
    "zh": [
      "小葉欖仁"
    ]
  },
  {
    "sci": "Eucalyptus urophylla",
    "zh": [
      "尾葉桉"
    ]
  },
  {
    "sci": "Ligustrum sinense",
    "zh": [
      "山指甲"
    ]
  },
  {
    "sci": "Ligustrum lucidum",
    "zh": [
      "女貞",
      "大葉女貞"
    ]
  },
  {
    "sci": "Elaeocarpus sylvestris",
    "zh": [
      "山杜英"
    ]
  },
  {
    "sci": "Syzygium levinei",
    "zh": [
      "山蒲桃"
    ]
  },
  {
    "sci": "Spondias lakonensis",
    "zh": [
      "嶺南酸棗"
    ]
  },
  {
    "sci": "Ailanthus fordii",
    "zh": [
      "常綠臭椿",
      "福氏臭椿"
    ]
  },
  {
    "sci": "Dypsis lutescens",
    "zh": [
      "散尾葵"
    ]
  },
  {
    "sci": "Ficus tinctoria subsp. gibbosa",
    "zh": [
      "斜葉榕"
    ]
  },
  {
    "sci": "Ravenala madagascariensis",
    "zh": [
      "旅人蕉"
    ]
  },
  {
    "sci": "Phoenix roebelenii",
    "zh": [
      "日本葵",
      "軟葉刺葵"
    ]
  },
  {
    "sci": "Bombax ceiba",
    "zh": [
      "木棉"
    ]
  },
  {
    "sci": "Vernicia montana",
    "zh": [
      "木油樹"
    ]
  },
  {
    "sci": "Carica papaya",
    "zh": [
      "木瓜"
    ]
  },
  {
    "sci": "Schima superba",
    "zh": [
      "木荷"
    ]
  },
  {
    "sci": "Casuarina equisetifolia",
    "zh": [
      "木麻黃"
    ]
  },
  {
    "sci": "Celtis sinensis",
    "zh": [
      "朴",
      "朴樹"
    ]
  },
  {
    "sci": "Mangifera indica",
    "zh": [
      "杧果"
    ],
    "aliases": [
      "芒果",
      "mango"
    ]
  },
  {
    "sci": "Eriobotrya japonica",
    "zh": [
      "枇杷"
    ]
  },
  {
    "sci": "Citrus maxima",
    "zh": [
      "柚"
    ]
  },
  {
    "sci": "Eucalyptus saligna",
    "zh": [
      "柳葉桉"
    ]
  },
  {
    "sci": "Prunus persica",
    "zh": [
      "桃"
    ]
  },
  {
    "sci": "Eucalyptus spp.",
    "zh": [
      "桉屬"
    ]
  },
  {
    "sci": "Morus alba",
    "zh": [
      "桑"
    ]
  },
  {
    "sci": "Reevesia thyrsoidea",
    "zh": [
      "梭羅樹"
    ]
  },
  {
    "sci": "Hyophorbe verschaffeltii",
    "zh": [
      "棍棒椰子"
    ]
  },
  {
    "sci": "Trachycarpus fortunei",
    "zh": [
      "棕櫚"
    ]
  },
  {
    "sci": "Averrhoa carambola",
    "zh": [
      "楊桃"
    ]
  },
  {
    "sci": "Liquidambar formosana",
    "zh": [
      "楓香"
    ]
  },
  {
    "sci": "Brachychiton acerifolius",
    "zh": [
      "槭葉蘋婆"
    ]
  },
  {
    "sci": "Michelia chapensis",
    "zh": [
      "樂昌含笑"
    ]
  },
  {
    "sci": "Cinnamomum camphora",
    "zh": [
      "樟",
      "樟樹"
    ]
  },
  {
    "sci": "Crateva unilocularis",
    "zh": [
      "樹頭菜",
      "魚木"
    ]
  },
  {
    "sci": "Olea europaea",
    "zh": [
      "橄欖"
    ]
  },
  {
    "sci": "Areca catechu",
    "zh": [
      "檳榔"
    ]
  },
  {
    "sci": "Eucalyptus citriodora",
    "zh": [
      "檸檬桉"
    ],
    "aliases": [
      "Corymbia citriodora"
    ]
  },
  {
    "sci": "Terminalia catappa",
    "zh": [
      "欖仁",
      "欖仁樹"
    ]
  },
  {
    "sci": "Elaeocarpus rugosus",
    "zh": [
      "毛果杜英"
    ]
  },
  {
    "sci": "Eucalyptus torelliana",
    "zh": [
      "毛葉桉"
    ],
    "aliases": [
      "Corymbia torelliana"
    ]
  },
  {
    "sci": "Elaeocarpus hainanensis",
    "zh": [
      "水石榕"
    ]
  },
  {
    "sci": "Cleistocalyx nervosum",
    "zh": [
      "水翁"
    ]
  },
  {
    "sci": "Pongamia pinnata",
    "zh": [
      "水黃皮"
    ]
  },
  {
    "sci": "Elaeis guineensis",
    "zh": [
      "油棕"
    ]
  },
  {
    "sci": "Bauhinia × blakeana",
    "zh": [
      "洋紫荊"
    ],
    "aliases": [
      "洋紫荆",
      "香港市花"
    ]
  },
  {
    "sci": "Ormosia pinnata",
    "zh": [
      "海南紅豆"
    ]
  },
  {
    "sci": "Syzygium cumini",
    "zh": [
      "海南蒲桃"
    ]
  },
  {
    "sci": "Cerbera manghas",
    "zh": [
      "海芒果"
    ]
  },
  {
    "sci": "Machilus spp.",
    "zh": [
      "潤楠屬"
    ]
  },
  {
    "sci": "Litsea glutinosa",
    "zh": [
      "潺槁樹"
    ]
  },
  {
    "sci": "Pinus elliottii",
    "zh": [
      "濕地松"
    ]
  },
  {
    "sci": "Spathodea campanulata",
    "zh": [
      "火焰木"
    ]
  },
  {
    "sci": "Sapium sebiferum",
    "zh": [
      "烏桕"
    ]
  },
  {
    "sci": "Wodyetia bifurcata",
    "zh": [
      "狐尾椰子"
    ]
  },
  {
    "sci": "Ficus pandurata",
    "zh": [
      "琴葉榕"
    ]
  },
  {
    "sci": "Ficus annulata",
    "zh": [
      "環紋榕"
    ]
  },
  {
    "sci": "Psidium guajava",
    "zh": [
      "番石榴"
    ]
  },
  {
    "sci": "Araucaria heterophylla",
    "zh": [
      "異葉南洋杉"
    ]
  },
  {
    "sci": "Araucaria columnaris",
    "zh": [
      "柱葉南洋杉"
    ],
    "aliases": [
      "小葉南洋杉"
    ]
  },
  {
    "sci": "Melaleuca cajuputi",
    "zh": [
      "白千層"
    ],
    "aliases": [
      "Melaleuca cajuputi subsp. Cumingiana"
    ]
  },
  {
    "sci": "Mallotus paniculatus",
    "zh": [
      "白楸"
    ]
  },
  {
    "sci": "Bauhinia variegata var. candida",
    "zh": [
      "白花羊蹄甲"
    ]
  },
  {
    "sci": "Michelia × alba",
    "zh": [
      "白蘭"
    ],
    "aliases": [
      "Magnolia x alba",
      "Magnolia × alba"
    ]
  },
  {
    "sci": "Syagrus romanzoffiana",
    "zh": [
      "皇后葵"
    ]
  },
  {
    "sci": "Machilus breviflora",
    "zh": [
      "短序潤楠"
    ]
  },
  {
    "sci": "Caryota mitis",
    "zh": [
      "短穗魚尾葵"
    ]
  },
  {
    "sci": "Aleurites moluccana",
    "zh": [
      "石栗"
    ],
    "aliases": [
      "Aleurites moluccanus"
    ]
  },
  {
    "sci": "Cordia dichotoma",
    "zh": [
      "破布木"
    ]
  },
  {
    "sci": "Garcinia spicata",
    "zh": [
      "福木"
    ]
  },
  {
    "sci": "Bischofia trifoliata",
    "zh": [
      "秋楓"
    ]
  },
  {
    "sci": "Nageia nagi",
    "zh": [
      "竹柏"
    ]
  },
  {
    "sci": "Ficus subpisocarpa",
    "zh": [
      "筆管榕"
    ]
  },
  {
    "sci": "Alstonia scholaris",
    "zh": [
      "糖膠樹"
    ]
  },
  {
    "sci": "Callistemon rigidus",
    "zh": [
      "紅千層"
    ]
  },
  {
    "sci": "Artocarpus nitidus subsp. lingnanensis",
    "zh": [
      "紅桂木"
    ]
  },
  {
    "sci": "Prunus mume cv. Alphandii",
    "zh": [
      "紅梅"
    ]
  },
  {
    "sci": "Lophostemon confertus",
    "zh": [
      "紅膠木"
    ]
  },
  {
    "sci": "Bauhinia purpurea",
    "zh": [
      "紅花羊蹄甲"
    ]
  },
  {
    "sci": "Grevillea banksii",
    "zh": [
      "紅花銀樺"
    ]
  },
  {
    "sci": "Tabebuia rosea",
    "zh": [
      "紅花風鈴木"
    ]
  },
  {
    "sci": "Pterocarpus indicus",
    "zh": [
      "紫檀"
    ]
  },
  {
    "sci": "Lagerstroemia indica",
    "zh": [
      "紫薇"
    ]
  },
  {
    "sci": "Eucalyptus tereticornis",
    "zh": [
      "細葉桉"
    ]
  },
  {
    "sci": "Ficus microcarpa",
    "zh": [
      "細葉榕"
    ]
  },
  {
    "sci": "Chorisia speciosa",
    "zh": [
      "絲木棉"
    ]
  },
  {
    "sci": "Thespesia populnea",
    "zh": [
      "繖楊"
    ]
  },
  {
    "sci": "Podocarpus macrophyllus",
    "zh": [
      "羅漢松"
    ]
  },
  {
    "sci": "Bauhinia spp.",
    "zh": [
      "羊蹄甲屬"
    ]
  },
  {
    "sci": "Acacia auriculiformis",
    "zh": [
      "耳果相思"
    ]
  },
  {
    "sci": "Ficus racemosa",
    "zh": [
      "聚果榕"
    ]
  },
  {
    "sci": "Cassia fistula",
    "zh": [
      "臘腸樹",
      "豬腸豆"
    ]
  },
  {
    "sci": "Erythrina indica cv. Picta",
    "zh": [
      "花葉刺桐"
    ]
  },
  {
    "sci": "Ficus elastica cv. Variegata",
    "zh": [
      "花葉印度橡樹"
    ]
  },
  {
    "sci": "Ficus benjamina cv. Variegata",
    "zh": [
      "花葉垂榕"
    ]
  },
  {
    "sci": "Melia azedarach",
    "zh": [
      "苦楝"
    ]
  },
  {
    "sci": "Tetradium glabrifolium",
    "zh": [
      "楝葉吳茱萸"
    ],
    "aliases": [
      "Evodia glabrifolia"
    ]
  },
  {
    "sci": "Litchi chinensis",
    "zh": [
      "荔枝"
    ],
    "aliases": [
      "荔支"
    ]
  },
  {
    "sci": "Magnolia grandiflora",
    "zh": [
      "荷花玉蘭"
    ]
  },
  {
    "sci": "Artocarpus heterophyllus",
    "zh": [
      "菠蘿蜜"
    ]
  },
  {
    "sci": "Ficus religiosa",
    "zh": [
      "菩提樹"
    ]
  },
  {
    "sci": "Machilus chinensis",
    "zh": [
      "華潤楠"
    ]
  },
  {
    "sci": "Washingtonia robusta",
    "zh": [
      "華盛頓葵"
    ]
  },
  {
    "sci": "Garcinia subelliptica",
    "zh": [
      "菲島福木"
    ]
  },
  {
    "sci": "Taxodium distichum",
    "zh": [
      "落羽杉"
    ]
  },
  {
    "sci": "Syzygium jambos",
    "zh": [
      "蒲桃"
    ]
  },
  {
    "sci": "Livistona chinensis",
    "zh": [
      "蒲葵"
    ]
  },
  {
    "sci": "Jacaranda mimosifolia",
    "zh": [
      "藍花楹"
    ]
  },
  {
    "sci": "Cycas revoluta",
    "zh": [
      "蘇鐵"
    ]
  },
  {
    "sci": "Sterculia nobilis",
    "zh": [
      "蘋婆"
    ]
  },
  {
    "sci": "Cleidiocarpon cavaleriei",
    "zh": [
      "蝴蝶果"
    ]
  },
  {
    "sci": "Macaranga tanarius",
    "zh": [
      "血桐"
    ]
  },
  {
    "sci": "Castanopsis fissa",
    "zh": [
      "裂斗錐栗"
    ]
  },
  {
    "sci": "Koelreuteria bipinnata",
    "zh": [
      "複羽葉欒樹"
    ]
  },
  {
    "sci": "Hyophorbe lagenicaulis",
    "zh": [
      "酒瓶椰子"
    ]
  },
  {
    "sci": "Beaucarnea recurvata",
    "zh": [
      "酒瓶蘭"
    ]
  },
  {
    "sci": "Xanthostemon chrysanthus",
    "zh": [
      "金蒲桃"
    ]
  },
  {
    "sci": "Crateva trifoliata",
    "zh": [
      "鈍葉魚木"
    ]
  },
  {
    "sci": "Leucaena leucocephala",
    "zh": [
      "銀合歡"
    ]
  },
  {
    "sci": "Aporusa dioica",
    "zh": [
      "銀柴"
    ]
  },
  {
    "sci": "Grevillea robusta",
    "zh": [
      "銀樺"
    ]
  },
  {
    "sci": "Phoenix sylvestris",
    "zh": [
      "銀海棗"
    ]
  },
  {
    "sci": "Peltophorum tonkinense",
    "zh": [
      "銀珠"
    ]
  },
  {
    "sci": "Terminalia mantaly cv. 'Tricolour'",
    "zh": [
      "錦葉欖仁"
    ]
  },
  {
    "sci": "Ilex rotunda",
    "zh": [
      "鐵冬青"
    ]
  },
  {
    "sci": "Senna siamea",
    "zh": [
      "鐵刀木"
    ]
  },
  {
    "sci": "Polyalthia longifolia",
    "zh": [
      "長葉暗羅"
    ]
  },
  {
    "sci": "Ficus longifolia",
    "zh": [
      "長葉榕"
    ]
  },
  {
    "sci": "Hamelia patens",
    "zh": [
      "長隔木"
    ]
  },
  {
    "sci": "Terminalia arjuna",
    "zh": [
      "阿江欖仁"
    ]
  },
  {
    "sci": "Cinnamomum burmannii",
    "zh": [
      "陰香"
    ]
  },
  {
    "sci": "Peltophorum pterocarpum",
    "zh": [
      "雙翼豆"
    ]
  },
  {
    "sci": "Plumeria rubra",
    "zh": [
      "雞蛋花"
    ]
  },
  {
    "sci": "Elaeocarpus yunnanensis",
    "zh": [
      "雲南杜英"
    ]
  },
  {
    "sci": "Chamaecyparis pisifera cv. Squarrosa",
    "zh": [
      "雲松"
    ]
  },
  {
    "sci": "Ficus variegata",
    "zh": [
      "青果榕"
    ]
  },
  {
    "sci": "Khaya senegalensis",
    "zh": [
      "非洲桃花心木",
      "非洲楝"
    ]
  },
  {
    "sci": "Phyllanthus emblica",
    "zh": [
      "餘甘子"
    ]
  },
  {
    "sci": "Toona sinensis",
    "zh": [
      "香椿"
    ]
  },
  {
    "sci": "Pinus massoniana",
    "zh": [
      "馬尾松"
    ]
  },
  {
    "sci": "Pachira aquatica",
    "zh": [
      "馬拉巴栗"
    ]
  },
  {
    "sci": "Ficus altissima",
    "zh": [
      "高山榕"
    ]
  },
  {
    "sci": "Caryota maxima",
    "zh": [
      "魚尾葵"
    ]
  },
  {
    "sci": "Delonix regia",
    "zh": [
      "鳳凰木"
    ]
  },
  {
    "sci": "Schefflera heptaphylla",
    "zh": [
      "鴨腳木"
    ]
  },
  {
    "sci": "Artocarpus altilis",
    "zh": [
      "麵包樹"
    ]
  },
  {
    "sci": "Chukrasia tabularis",
    "zh": [
      "麻楝"
    ]
  },
  {
    "sci": "Senna surattensis",
    "zh": [
      "黃槐"
    ]
  },
  {
    "sci": "Hibiscus tiliaceus",
    "zh": [
      "黃槿"
    ]
  },
  {
    "sci": "Clausena lansium",
    "zh": [
      "黃皮"
    ]
  },
  {
    "sci": "Erythrina indica var. picta",
    "zh": [
      "黃脈刺桐"
    ]
  },
  {
    "sci": "Thevetia peruviana",
    "zh": [
      "黃花夾竹桃"
    ]
  },
  {
    "sci": "Michelia champaca",
    "zh": [
      "黃蘭"
    ],
    "aliases": [
      "Magnolia champaca"
    ]
  },
  {
    "sci": "Tabebuia chrysantha",
    "zh": [
      "黃鐘木"
    ]
  },
  {
    "sci": "Juniperus chinensis var. kaizuka",
    "zh": [
      "龍柏"
    ],
    "aliases": [
      "Juniperus chinensis 'Kaizuca'",
      "Juniperus chinensis 'Kaizuka'"
    ]
  },
  {
    "sci": "Dimocarpus longan",
    "zh": [
      "龍眼"
    ],
    "aliases": [
      "龍眼樹"
    ]
  }
];
