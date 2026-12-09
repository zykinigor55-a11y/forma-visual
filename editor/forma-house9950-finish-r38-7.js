import {buildAquarelle} from './forma-rug-aquarelle-r1.js?v=1';
export function installRug(T,root,RoundedBoxGeometry,mobile=false){root.getObjectByName('Ковёр · шерсть 3040 × 2760')?.removeFromParent();const g=buildAquarelle(T,RoundedBoxGeometry,{mobile,width:2.3,depth:1.6});g.position.set(7.76,0,3.12);root.add(g);return g;}
// Archive-derived dimensional rebuild, not original GLB.
export function installRound(T,root,RoundedBoxGeometry){
 root.getObjectByName('Подвес · столовая')?.removeFromParent();const g=new T.Group();g.name='Подвес · столовая';g.position.set(5.1,2.74,2.15);root.add(g);
 const bronze=new T.MeshStandardMaterial({color:new T.Color().setRGB(.615686,.47451,.301961),metalness:.88,roughness:.32}),wire=new T.MeshStandardMaterial({color:0x756553,metalness:.55,roughness:.5}),opal=new T.MeshStandardMaterial({color:0xece6da,roughness:.65,emissive:0xffe6ca,emissiveIntensity:0});
 function mesh(geo,mat,x=0,y=0,z=0){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.receiveShadow=true;g.add(o);return o}
 function rod(a,b,r){const v=new T.Vector3(...a),q=new T.Vector3(...b),dir=q.clone().sub(v),c=v.clone().add(q).multiplyScalar(.5);const o=mesh(new T.CylinderGeometry(r,r,dir.length(),12),wire,c.x,c.y,c.z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());}
 const canopy=mesh(new RoundedBoxGeometry(.274,.047,.061,3,.002),bronze,.032,-.0235,-.013);canopy.rotation.y=.49;
 const y=-.681;mesh(new T.LatheGeometry([[.1985,y-.04],[.2,y-.039],[.2,y+.039],[.1985,y+.04],[.1975,y+.038],[.1975,y-.039],[.1985,y-.04]].map(p=>new T.Vector2(...p)),96),bronze);
 mesh(new T.CylinderGeometry(.1975,.1975,.001,96),opal,0,-.668,0);
 for(const sign of [-1,1]){const x=sign*.126,z=-sign*.067;rod([x,-.043,z],[x,-.641,z],.0013);mesh(new T.CylinderGeometry(.003,.003,.012,16),bronze,x,-.637,z);}
 const curve=new T.CatmullRomCurve3([[.13,-.045,-.07],[.15,-.20,-.088],[.12,-.39,-.07],[.14,-.65,-.08]].map(p=>new T.Vector3(...p)));mesh(new T.TubeGeometry(curve,48,.002,8,false),wire);
 const l=new T.PointLight(0xffddb4,0,2.3,2);l.position.y=-.73;g.add(l);g.userData.setHeight=h=>g.position.y=h;g.userData.modelId='FORMA-ROUND-D400-H80-BRONZE-rebuilt';return g;
}
