/* Minimal AI snake game using the A* pathfinder from astar.js */
(function(){
  const canvas=document.getElementById('game');
  const ctx=canvas.getContext('2d');
  const size=20; const cols=canvas.width/size; const rows=canvas.height/size;
  let snake=[], dir=[1,0], food=null, score=0, running=false, showPath=true;

  function reset(){
    snake=[[5,5],[4,5],[3,5]]; dir=[1,0]; placeFood(); score=0; updateScore();
  }

  function placeFood(){
    while(true){
      const x=Math.floor(Math.random()*cols), y=Math.floor(Math.random()*rows);
      if(!snake.some(s=>s[0]===x && s[1]===y)){ food=[x,y]; break; }
    }
  }

  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    // food
    ctx.fillStyle='red'; ctx.fillRect(food[0]*size, food[1]*size, size, size);
    // snake
    ctx.fillStyle='lime'; snake.forEach(s=>ctx.fillRect(s[0]*size, s[1]*size, size, size));
  }

  function updateScore(){ document.getElementById('score').innerText='Score: '+score; }

  function step(){
    if(!running) return;
    // request path from server-side AI
    try{
      const resp = fetch('/api/next_move/', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({snake:snake, food:food, cols:cols, rows:rows})});
      // handle asynchronously
      resp.then(r=>r.json()).then(j=>{
        const path = j.path;
        if(path && path.length>1){
          const next=path[1]; dir=[next[0]-snake[0][0], next[1]-snake[0][1]];
        }
      }).catch(e=>{
        // fallback: keep previous dir
        console.log('AI request failed', e);
      });
    }catch(e){ console.log('AI request error', e); }
    const nx=snake[0][0]+dir[0], ny=snake[0][1]+dir[1];
    // collision
    if(nx<0||ny<0||nx>=cols||ny>=rows || snake.some(s=>s[0]===nx && s[1]===ny)){
      running=false; submitScore(); alert('Game over. Score: '+score); return;
    }
    snake.unshift([nx,ny]);
    if(nx===food[0] && ny===food[1]){ score+=10; placeFood(); updateScore(); }
    else snake.pop();
    draw();
    if(showPath && path){ ctx.strokeStyle='yellow'; ctx.beginPath(); path.forEach((p,i)=>{ const x=p[0]*size+size/2, y=p[1]*size+size/2; if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); }); ctx.stroke(); }
  }

  function submitScore(){
    fetch('/api/submit_score/', {method:'POST', headers:{'X-CSRFToken': getCookie('csrftoken')}, body: new URLSearchParams({score:score})})
      .then(r=>r.json()).then(j=>console.log('score submitted', j)).catch(e=>console.log('submit failed', e));
  }

  function getCookie(name){
    const v=document.cookie.match('(^|;) ?'+name+'=([^;]*)(;|$)'); return v?v[2]:null;
  }

  document.getElementById('start').addEventListener('click', ()=>{ if(!running){ reset(); running=true; } });
  document.getElementById('showPath').addEventListener('change', (e)=>{ showPath=e.target.checked; });

  // load highscores
  function loadHighscores(){
    fetch('/api/highscores/').then(r=>r.json()).then(j=>{
      const ol=document.getElementById('highscores'); ol.innerHTML=''; j.highscores.forEach(s=>{ const li=document.createElement('li'); li.innerText=s.user+': '+s.score; ol.appendChild(li); });
    });
  }

  loadHighscores(); setInterval(loadHighscores, 5000);
  setInterval(step, 120);
  reset(); draw();
})();
