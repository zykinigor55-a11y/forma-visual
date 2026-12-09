// Reuses FORMA ELECTRIC V1 AtlasDesign-inspired parametric geometry. Preliminary placement only.
 const palette=[["Белый","#f2f2ef","01","9003",0.32,0],["Лотос","#e8e9e7","13","9003",0.67,0],["Бежевый","#d5d0c0","02","1013",0.38,0],["Жемчуг","#d8dce0","04","9003",0.36,0.18],["Песочный","#bfb4a0","12","7032",0.64,0],["Шампань","#aaa39a","05","7032",0.4,0.32],["Алюминий","#a5b0b9","03","7047",0.38,0.46],["Сталь","#797f83","09","7004",0.4,0.48],["Мокко","#625953","06","7039",0.46,0.12],["Грифель","#52616d","07","7015",0.65,0],["Базальт","#414448","16","7021",0.7,0],["Карбон","#24272a","10","9005",0.8,0],["Аквамарин","#204b70","11","5003",0.65,0],["Изумруд","#245966","08","5008",0.45,0.12]].map(([name,hex,code,ral,roughness,metalness])=>({name,hex,code,ral,roughness,metalness}));
 const colors=Object.fromEntries(palette.map(p=>[p.name,p.hex]));
 const legacy={'#eeeae3':'#f2f2ef','#17191b':'#24272a','#42464a':'#414448','#b4a58f':'#d5d0c0'};
 const colorDef=hex=>palette.find(p=>p.hex===(legacy[hex]||hex))||{hex:hex||'#414448',roughness:.45,metalness:0};
 const width=n=>.083+.071*(n-1), keys=t=>t==='double'?2:t==='switch'?1:0;

const PI=Math.PI, sockets=n=>Array.from({length:n},()=>({type:'socket',links:[]}));
const key=(...links)=>({type:links.length===2?'double':'switch',links});
function block(id,name,x,z,height,angle,posts,color='#414448'){return {id,name,x,z,height,angle,color,orientation:'h',posts:posts.map((p,i)=>({...p,id:id+'-'+i}))}}
export const ELECTRIC_LAYOUT=[
 block('kitchen-five','Фартук · пять розеток',.488,2.58,1120,PI/2,sockets(5)),
 block('kitchen-switch','Кухня · трек и остров',3.65,3.828,1000,PI,[key(['kitchen'],['island'])]),
 block('entry-switch','Вход · свет входа и холла',5.62,9.473,1000,PI,[key(['entry','entrySpots'],['hall','hallSpots']),key(['terrace'],['stairs'])]),
 block('entry-socket','Прихожая · пылесос и зарядка',3.752,8.06,300,PI/2,[...sockets(2),{type:'usb',links:[]}]),
 block('hall-switch','Холл · треки и лестница',5.968,7.30,1000,-PI/2,[key(['hall','hallSpots'],['stairs']),key(['terrace'],['mirror'])]),
 block('hall-socket','Холл · консоль',4.112,5.63,300,PI/2,sockets(2)),
 block('hall-reserve','Холл · резерв и зарядка',5.968,7.30,300,-PI/2,[...sockets(2),{type:'usb',links:[]}]),
 block('entry-aux-switch','Прихожая · проходное управление',3.752,8.06,1000,PI/2,[key(['entry','entrySpots'],['hall','hallSpots']),key(['mirror'])]),
 block('mirror-reserve','Холл · зеркало и уборка',5.968,6.095,300,-PI/2,sockets(1)),
 block('terrace-switch','Терраса · управление из столовой',5.71,.477,1000,0,[key(['terrace'],['dining'])]),
 block('dining-socket','Столовая · резерв',5.82,.477,300,0,sockets(2)),
 block('living-switch','Гостиная · люстра и ТВ-зона',6.22,5.498,1000,PI,[key(['living'],['tv']),key(['floor'],['curtain','panel','console'])]),
 block('sofa-outlets','Диван · зарядка / торшер',9.473,1.30,300,-PI/2,[...sockets(2),{type:'usb',links:[]}]),
 block('floorlamp-new','Торшер · питание у дивана',9.473,2.48,300,-PI/2,sockets(2)),
 block('floorlamp-outlets','Торшер и пылесос',9.473,4.52,300,-PI/2,sockets(2)),
 block('tv-outlets','ТВ · питание за экраном',7.78,5.498,1550,PI,sockets(3)),
 block('media-outlets','ТВ · питание и техника за тумбой',8.49,5.498,300,PI,sockets(4))
];
export const SERVICE_OUTLETS=[
 {name:'Холодильник',location:'Доступный соседний отсек, не за корпусом; уточнить по паспорту'},
 {name:'Духовка и СВЧ',location:'Сервисный отсек пенала, отдельно от рабочей группы'},
 {name:'Посудомойка',location:'Доступный сухой соседний отсек; не за ПММ'},
 {name:'Варочная панель',location:'Отдельная линия и точка по паспорту техники'},
 {name:'Вытяжка',location:'Верхний шкаф, доступный сервисный отсек'},
 {name:'Остров',location:'Резерв под розетку в боковой панели; согласовать конструкцию и подвод'},
 {name:'ТВ / сеть',location:'Отдельные точки слаботочных кабелей и питания, уточнить состав техники'}
];
export function buildHouseElectric(T,parent){const g=new T.Group();g.name='FORMA ELECTRIC · R38';parent.add(g);build(T,g);return g;}
 function build(T,group){const mat=(color,roughness=.45,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness}),dark=mat('#111214',.78),metal=mat('#b9b8ad',.26,.85);
 function mesh(g,geo,m,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
 function rect(w,h){const s=new T.Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();return s}
 function hole(s,x,y,r){const p=new T.Path();p.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(p)}
 function plate(g,w,h,d,m,x,y,z,holes=[]){const s=rect(w,h);for(const [hx,hy,r] of holes)hole(s,hx,hy,r);const geo=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:32});return mesh(g,geo,m,x,y,z)}
 function box(g,w,h,d,m,x,y,z){return mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z)}
 function ring(g,ro,ri,d,m,x,y,z){const s=new T.Shape();s.absarc(0,0,ro,0,Math.PI*2,false);hole(s,0,0,ri);return mesh(g,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:32}),m,x,y,z)}
 for(const a of ELECTRIC_LAYOUT){const g=new T.Group(),finish=colorDef(a.color),m=mat(finish.hex,finish.roughness,finish.metalness);g.name='Электрика · '+a.name;g.position.set(a.x,a.height/1000,a.z);g.rotation.y=a.angle;const w=a.orientation==='h'?width(a.posts.length):.083,h=a.orientation==='v'?width(a.posts.length):.083;box(g,w,h,.004,m,0,0,.0025);a.posts.forEach((post,i)=>{const offset=(i-(a.posts.length-1)/2)*.071,x=a.orientation==='h'?offset:0,y=a.orientation==='v'?-offset:0;box(g,.066,.066,.002,dark,x,y,.005);if(post.type==='socket'){plate(g,.064,.064,.003,m,x,y,.006,[[0,0,.020]]);ring(g,.020,.018,.006,m,x,y,.001);plate(g,.037,.037,.001,m,x,y,.001,[[-.0095,0,.0025],[.0095,0,.0025]]);box(g,.007,.003,.006,metal,x,y+.018,.006);box(g,.007,.003,.006,metal,x,y-.018,.006)}else if(post.type==='usb'){box(g,.064,.064,.004,m,x,y,.008);box(g,.015,.006,.001,dark,x,y+.009,.0105);box(g,.010,.0035,.001,dark,x,y-.008,.0105)}else if(keys(post.type)){const n=keys(post.type);for(let j=0;j<n;j++){const o=box(g,.062/n-.001,.062,.005,m,x+(j-(n-1)/2)*(.062/n),y,.009);o.userData.feKey={block:a.id,post:post.id,key:j};o.userData.r38SwitchGroups=post.links[j]||[];o.rotation.x=-.045}}else box(g,.064,.064,.004,m,x,y,.008)});group.add(g)}
 }
