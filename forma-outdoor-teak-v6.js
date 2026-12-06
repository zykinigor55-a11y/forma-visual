/* FORMA OUTDOOR 01 V9 — original collection, native metre-scale GLB assets. */
const rows=[
  [
    "01_sofa_2",
    "Диван двухместный",
    2.02,
    1,
    0.7925
  ],
  [
    "02_sofa_3",
    "Диван трёхместный",
    3.04,
    1,
    0.7925
  ],
  [
    "03_sofa_4",
    "Диван четырёхместный",
    4.06,
    1,
    0.7925
  ],
  [
    "04_sofa_corner",
    "Угловой диван",
    3.04,
    3.04,
    0.7925
  ],
  [
    "05_sofa_u",
    "П-образный диван",
    3.04,
    3.04,
    0.7925
  ],
  [
    "06_sofa_table",
    "Диван со встроенным столиком",
    4.06,
    1,
    0.7925
  ],
  [
    "07_armchair_round",
    "Круглое кресло",
    0.96788,
    0.94384,
    0.77195
  ],
  [
    "08_armchair_teak",
    "Кресло из тика",
    1,
    1,
    0.7925
  ],
  [
    "09_sunlounger_raised",
    "Шезлонг · высокий наклон",
    0.77,
    2.08,
    0.88403
  ],
  [
    "10_sunlounger_low",
    "Шезлонг · низкий наклон",
    0.77,
    2.08,
    0.61773
  ],
  [
    "11_daybed_double",
    "Двухместный лежак",
    1.62,
    2.08,
    0.88404
  ],
  [
    "12_pouf_square",
    "Пуф квадратный",
    0.72,
    0.72,
    0.3878
  ],
  [
    "13_pouf_round",
    "Пуф круглый",
    0.804,
    0.804,
    0.376
  ],
  [
    "14_coffee_square",
    "Столик квадратный",
    0.92,
    0.92,
    0.34
  ],
  [
    "15_coffee_long",
    "Столик длинный",
    1.75,
    0.72,
    0.33
  ],
  [
    "16_side_table",
    "Столик приставной",
    0.48,
    0.48,
    0.48
  ],
  [
    "17_dining_180",
    "Обеденный стол 180",
    1.8,
    0.95,
    0.75
  ],
  [
    "18_dining_240",
    "Обеденный стол 240",
    2.4,
    1.05,
    0.75
  ],
  [
    "19_dining_300",
    "Обеденный стол 300",
    3,
    1.1,
    0.75
  ],
  [
    "20_lantern_small",
    "Фонарь малый",
    0.16,
    0.162,
    0.31957
  ],
  [
    "21_lantern_large",
    "Фонарь большой",
    0.22,
    0.222,
    0.48872
  ],
  [
    "22_tray",
    "Поднос",
    0.424,
    0.292,
    0.11179
  ],
  [
    "23_pillow_square",
    "Подушка квадратная",
    0.41921,
    0.41921,
    0.15
  ],
  [
    "24_pillow_lumbar",
    "Подушка поясничная",
    0.52553,
    0.27423,
    0.13
  ],
  [
    "25_throw",
    "Плед",
    0.7506,
    1.32467,
    0.05548
  ],
  [
    "26_towel",
    "Полотенце",
    0.5006,
    0.97467,
    0.02197
  ],
  [
    "27_book",
    "Книга",
    0.25,
    0.18,
    0.0299
  ],
  [
    "28_cup_saucer",
    "Чашка с блюдцем",
    0.16,
    0.16,
    0.077
  ],
  [
    "29_wine_glass",
    "Бокал",
    0.076,
    0.076,
    0.193
  ],
  [
    "30_vase",
    "Ваза",
    0.18,
    0.18,
    0.238
  ],
  [
    "31_bowl",
    "Чаша",
    0.28,
    0.28,
    0.075
  ]
];
export const OUTDOOR_GROUPS=Object.freeze({sofas:'Диваны',loungers:'Кресла, лежаки и пуфы',tables:'Столы',decor:'Декор',legacy:'Другие модели'});
export const OUTDOOR_TEAK=Object.freeze(rows.map(([file,name,x,z,y],i)=>Object.freeze({id:'forma-teak-01-'+file,source:file,name,group:'furniture',outdoorGroup:i<6?'sofas':i<13?'loungers':i<19?'tables':'decor',width:Math.max(x,z),dimensions:[x,z,y],collection:'TEAK 01',license:'FORMA original',modelPath:'./assets/forma-outdoor-teak-01/models/lod0/'+file+'.glb'})));
const map=new Map(OUTDOOR_TEAK.map(o=>[o.id,o]));
export const outdoorById=id=>map.get(id)||null;
export const outdoorModelPath=id=>outdoorById(id)?.modelPath||null;
