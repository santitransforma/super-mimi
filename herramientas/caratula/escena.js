C.escena=async as=>{const alto=as<1;await C.arma(107,[
 {id:'mimi',v:'moto',t:4,s:.9,d:.35,g:-.62,vol:-.35,mira:-.05,cab:[.06,.36,.0],ladea:.07,levanta:.10},
 {id:'santi',v:'moto',s:-2.4,d:-2.95,g:.26,vol:-.45},
 {id:'papa',v:'carro',s:-3.3,d:5.0,g:-.42,vol:.2},
 {id:'sara',v:'patines',s:-2.2,d:3.05,g:-.3,vol:.35},
 {id:'kata',v:'patines',s:-3.6,d:-1.25,g:.12,vol:-.35},
 {id:'maycol',v:'moto',s:-6.6,d:3.95,g:-.25,vol:.35},
 {id:'pipo',v:'carro',s:-4.3,d:-4.75,g:.38,vol:-.2},
 {id:'kira',v:'patines',s:-7.4,d:-3.1,g:.1,vol:.2}]);
C.cam(5.6,-.15,1.22,-2.2,.66,1.50,40,as);C.c.rotateZ(-.04);C.c.updateMatrixWorld();C.M.r.toneMappingExposure=.88;C.luz(.82,-.50,.74,3.05,'#FFE4C0',1.15,'#A9D4FF',20,-3);C.amb(.48);
C.capa(C.ks[0],[-.17,1.40,-.17],[.17,1.40,-.17],[-.62,-.85,.55],1.6,[.25,.15,1.0],'#7A2BE0');
await C.logo();C.ponLogo(-.56,.56,.385,[-.08,.20,.05]);C.ls.intensity=1.75;C.lq.intensity=.55;C.LG.traverse(o=>{if(o.material)o.material.envMapIntensity=.45;});
C.estrellas([[1.6,.25,2.55,.13,-.5,.3],[-3.4,5.0,3.45,.24,.45,-.25],[-6,2.5,4.5,.30,-.3,.15]]);
C.e.updateMatrixWorld();return 1;};1
