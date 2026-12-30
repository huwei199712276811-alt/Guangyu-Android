function fuse54(guard,anchor,ev,p,w,h){let corrected=0,conflicts=0;const N=p.width*p.height;
 const depth=p.channels.indexOf('relativeNear'),obj=p.channels.indexOf('object');
 let objectCorrections=0,depthCorrections=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,j=Math.min(p.height-1,Math.floor((y+.5)*p.height/h))*p.width+Math.min(p.width-1,Math.floor((x+.5)*p.width/w));const person=p.raw[j],plant=p.raw[N+j],object=obj<0?0:p.raw[obj*N+j],isObject=object>plant,score=Math.max(plant,object);
 if(score<220||person>40||guard[i]>=224)continue;
 const a=ev.voteA?ev.voteA[i]:ev.weightA[i]>.12?ev.bgA[i]/ev.weightA[i]:0,b=ev.voteB?ev.voteB[i]:ev.weightB[i]>.12?ev.bgB[i]/ev.weightB[i]:0;
 if(anchor[i]>=177){conflicts++;if(depth<0||score<245||person>15||Math.min(a,b)<.75)continue;
 // Require a nearby independently classified person behind this vegetation. Relative depth is auxiliary only.
 const px=j%p.width,py=Math.floor(j/p.width);let support=0;
 for(const [dx,dy] of [[-4,0],[4,0],[0,-4],[0,4],[-8,0],[8,0],[0,-8],[0,8]]){const X=px+dx,Y=py+dy;if(X<0||Y<0||X>=p.width||Y>=p.height)continue;const k=Y*p.width+X;if(p.raw[k]>=210&&p.raw[N+k]<40&&p.raw[depth*N+j]-p.raw[depth*N+k]>=24)support++;}
 if(support<2)continue;const next=Math.max(guard[i],160);if(next>guard[i]){guard[i]=next;corrected++;depthCorrections++;if(isObject)objectCorrections++;}continue;}
 if(isObject?(Math.min(a,b)<.55||Math.max(a,b)<.7):Math.max(a,b)<.55)continue;const next=Math.max(guard[i],Math.min(223,Math.round(score*(isObject?.76:.87))));if(next>guard[i]){guard[i]=next;corrected++;if(isObject)objectCorrections++}}
 return {corrected,conflicts,objectCorrections,depthCorrections};
}
