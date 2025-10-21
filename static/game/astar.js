/* Simple A* implementation on a grid (browser-friendly) */
function Node(x,y,g,h,parent){this.x=x;this.y=y;this.g=g;this.h=h;this.f=g+h;this.parent=parent}
function neighbors(node,cols,rows){
  const res=[];
  [[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{
    const nx=node.x+d[0], ny=node.y+d[1];
    if(nx>=0 && ny>=0 && nx<cols && ny<rows) res.push([nx,ny]);
  });
  return res;
}
function heuristic(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y)}
function findPath(start,goal,blocked,cols,rows){
  const open=[]; const closed={};
  open.push(new Node(start[0],start[1],0,heuristic({x:start[0],y:start[1]},{x:goal[0],y:goal[1]}),null));
  while(open.length){
    open.sort((a,b)=>a.f-b.f);
    const current=open.shift();
    const key=current.x+','+current.y;
    closed[key]=true;
    if(current.x===goal[0] && current.y===goal[1]){
      const path=[]; let n=current; while(n){path.push([n.x,n.y]); n=n.parent;} path.reverse(); return path;
    }
    neighbors(current,cols,rows).forEach(nb=>{
      const k=nb[0]+','+nb[1]; if(closed[k]) return;
      // blocked cells
      if(blocked.has(k)) return;
      const g=current.g+1; const h=Math.abs(nb[0]-goal[0])+Math.abs(nb[1]-goal[1]);
      const existing=open.find(o=>o.x===nb[0]&&o.y===nb[1]);
      if(existing){ if(g<existing.g){existing.g=g; existing.f=g+h; existing.parent=current;} }
      else open.push(new Node(nb[0],nb[1],g,h,current));
    });
  }
  return null;
}

window.findPath = findPath;
