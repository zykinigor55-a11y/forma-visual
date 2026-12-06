/* FORMA OUTDOOR 01 V6 — original collection, native metre-scale GLB assets. */
const rows=[
  [
    "01_sofa_2",
    "Диван двухместный",
    2.02,
    1,
    0.792
  ],
  [
    "02_sofa_3",
    "Диван трёхместный",
    3.04,
    1,
    0.792
  ],
  [
    "03_sofa_4",
    "Диван четырёхместный",
    4.06,
    1,
    0.792
  ],
  [
    "04_sofa_corner",
    "Угловой диван",
    3.04,
    3.04,
    0.792
  ],
  [
    "05_sofa_u",
    "П-образный диван",
    3.04,
    3.04,
    0.792
  ],
  [
    "06_sofa_table",
    "Диван со встроенным столиком",
    4.06,
    1,
    0.792
  ],
  [
    "07_armchair_round",
    "Круглое кресло",
    0.972,
    0.946,
    0.736
  ],
  [
    "08_armchair_teak",
    "Кресло из тика",
    1,
    1,
    0.792
  ],
  [
    "09_sunlounger_raised",
    "Шезлонг · высокий наклон",
    0.77,
    2.08,
    0.884
  ],
  [
    "10_sunlounger_low",
    "Шезлонг · низкий наклон",
    0.77,
    2.08,
    0.618
  ],
  [
    "11_daybed_double",
    "Двухместный лежак",
    1.62,
    2.08,
    0.884
  ],
  [
    "12_pouf_square",
    "Пуф квадратный",
    0.72,
    0.72,
    0.388
  ],
  [
    "13_pouf_round",
    "Пуф круглый",
    0.806,
    0.806,
    0.39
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
    0.16,
    0.32
  ],
  [
    "21_lantern_large",
    "Фонарь большой",
    0.22,
    0.22,
    0.489
  ],
  [
    "22_tray",
    "Поднос",
    0.422,
    0.292,
    0.112
  ],
  [
    "23_pillow_square",
    "Подушка квадратная",
    0.43,
    0.43,
    0.156
  ],
  [
    "24_pillow_lumbar",
    "Подушка поясничная",
    0.54,
    0.28,
    0.136
  ],
  [
    "25_throw",
    "Плед",
    0.739,
    1.307,
    0.088
  ],
  [
    "26_towel",
    "Полотенце",
    0.489,
    0.957,
    0.047
  ],
  [
    "27_book",
    "Книга",
    0.25,
    0.18,
    0.03
  ],
  [
    "28_cup_saucer",
    "Чашка с блюдцем",
    0.16,
    0.16,
    0.075
  ],
  [
    "29_wine_glass",
    "Бокал",
    0.076,
    0.076,
    0.195
  ],
  [
    "30_vase",
    "Ваза",
    0.18,
    0.18,
    0.241
  ],
  [
    "31_bowl",
    "Чаша",
    0.28,
    0.28,
    0.076
  ]
];
export const OUTDOOR_GROUPS=Object.freeze({sofas:'Диваны',loungers:'Кресла, лежаки и пуфы',tables:'Столы',decor:'Декор',legacy:'Другие модели'});
export const OUTDOOR_TEAK=Object.freeze(rows.map(([file,name,x,z,y],i)=>Object.freeze({id:'forma-teak-01-'+file,source:file,name,group:'furniture',outdoorGroup:i<6?'sofas':i<13?'loungers':i<19?'tables':'decor',width:Math.max(x,z),dimensions:[x,z,y],collection:'TEAK 01',license:'FORMA original',modelPath:'./assets/forma-outdoor/teak-01-v6/models/'+file+'.glb'})));
const map=new Map(OUTDOOR_TEAK.map(o=>[o.id,o]));
export const outdoorById=id=>map.get(id)||null;
export const outdoorModelPath=id=>outdoorById(id)?.modelPath||null;
