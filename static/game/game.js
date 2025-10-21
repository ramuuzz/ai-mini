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

  let path = null;
  
  function step(){
    if(!running) return;
    
    // Always calculate optimal path for visualization
    const blocked = new Set(snake.map(s => s[0]+','+s[1]));
    path = window.findPath(snake[0], food, blocked, cols, rows);
    
    if(aiControlled){
      // AI mode: follow the calculated path
      if(path && path.length > 1){
        const next = path[1];  // Second point in path (first is current position)
        dir = [next[0]-snake[0][0], next[1]-snake[0][1]];
      }
    } else {
      // User control mode - apply user's direction if it won't cause immediate collision
      const nx = snake[0][0] + userDir[0], ny = snake[0][1] + userDir[1];
      const wouldCollide = nx < 0 || ny < 0 || nx >= cols || ny >= rows || 
                          snake.some(s => s[0] === nx && s[1] === ny);
      if(!wouldCollide){
        dir = userDir;
      }
      // Path stays visible as a guide
    }

    const nx=snake[0][0]+dir[0], ny=snake[0][1]+dir[1];
    // collision
    if(nx<0||ny<0||nx>=cols||ny>=rows || snake.some(s=>s[0]===nx && s[1]===ny)){
      running=false; submitScore(); alert('Game over. Score: '+score); return;
    }
    snake.unshift([nx,ny]);
    if(nx===food[0] && ny===food[1]){ 
      score+=10;
      placeFood();
      updateScore();
    }
    else snake.pop();
    draw();
    
    // Draw path if available
    if(showPath && path){ 
      // Draw optimal path (more transparent in user mode)
      ctx.strokeStyle = aiControlled ? 'yellow' : 'rgba(255, 255, 0, 0.4)';
      ctx.lineWidth = aiControlled ? 1 : 2;
      ctx.beginPath(); 
      path.forEach((p,i)=>{ 
        const x=p[0]*size+size/2, y=p[1]*size+size/2; 
        if(i===0) ctx.moveTo(x,y); 
        else ctx.lineTo(x,y); 
      }); 
      ctx.stroke(); 
      
      // In user mode, highlight the next optimal position
      if(!aiControlled && path.length > 1){
        const next = path[1];
        ctx.fillStyle = 'rgba(255, 255, 0, 0.2)';
        ctx.fillRect(next[0]*size, next[1]*size, size, size);
      }
    }
  }

  function submitScore(){
    fetch('/api/submit_score/', {method:'POST', headers:{'X-CSRFToken': getCookie('csrftoken')}, body: new URLSearchParams({score:score})})
      .then(r=>r.json()).then(j=>console.log('score submitted', j)).catch(e=>console.log('submit failed', e));
  }

  function getCookie(name){
    const v=document.cookie.match('(^|;) ?'+name+'=([^;]*)(;|$)'); return v?v[2]:null;
  }

  // Game controls
  let aiControlled = true;
  let userDir = [1,0];  // User's chosen direction

  document.getElementById('start').addEventListener('click', ()=>{ if(!running){ reset(); running=true; } });
  document.getElementById('showPath').addEventListener('change', (e)=>{ showPath=e.target.checked; });
  document.getElementById('aiToggle').addEventListener('change', (e)=>{ 
    aiControlled = e.target.checked;
    document.getElementById('controls').style.display = aiControlled ? 'none' : 'block';
  });

  // Keyboard controls for user mode
  document.addEventListener('keydown', (e) => {
    if(!aiControlled){
      switch(e.key){
        case 'ArrowLeft':  if(dir[0] !== 1)  userDir = [-1,0]; break;
        case 'ArrowRight': if(dir[0] !== -1) userDir = [1,0];  break;
        case 'ArrowUp':    if(dir[1] !== 1)  userDir = [0,-1]; break;
        case 'ArrowDown':  if(dir[1] !== -1) userDir = [0,1];  break;
      }
    }
  });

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
