(() => {
  const boardEl = document.getElementById('board');
  const cells = Array.from(document.querySelectorAll('.cell'));
  const statusEl = document.getElementById('status');
  const playerEl = document.getElementById('player');
  const resetBtn = document.getElementById('reset');
  const aiBtn = document.getElementById('ai');

  let board = Array(9).fill(null);
  let current = 'X';
  let over = false;
  let vsAI = false;
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  function render(){
    cells.forEach((c,i)=>{
      c.textContent = board[i]||'';
      c.classList.toggle('x', board[i]==='X');
      c.classList.toggle('o', board[i]==='O');
      c.classList.toggle('disabled', !!board[i] || over);
    });
    playerEl.textContent = over ? '-' : current;
  }

  function checkWin(){
    for(const combo of wins){
      const [a,b,c] = combo;
      if(board[a] && board[a]===board[b] && board[a]===board[c]){
        return {winner: board[a], combo};
      }
    }
    if(board.every(Boolean)) return {winner: 'Tie'};
    return null;
  }

  function announce(result){
    if(!result) return;
    if(result.winner === 'Tie'){
      statusEl.textContent = "It's a tie!";
    } else {
      statusEl.textContent = `Winner: ${result.winner}`;
      result.combo.forEach(i => cells[i].classList.add('win'));
    }
    over = true;
    render();
  }

  function aiMove(){
    // simple: pick random available
    const avail = board.map((v,i)=>v?null:i).filter(v=>v!==null);
    if(!avail.length) return;
    const i = avail[Math.floor(Math.random()*avail.length)];
    makeMove(i);
  }

  function makeMove(i){
    if(over || board[i]) return;
    board[i] = current;
    const res = checkWin();
    render();
    if(res){ announce(res); return; }
    current = current === 'X' ? 'O' : 'X';
    render();
    if(vsAI && current === 'O' && !over){
      setTimeout(aiMove, 300);
    }
  }

  boardEl.addEventListener('click', e => {
    const cell = e.target.closest('.cell');
    if(!cell) return;
    const i = Number(cell.dataset.i);
    makeMove(i);
  });

  // keyboard support
  cells.forEach(c=>{
    c.addEventListener('keydown', e=>{
      if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); }
    });
  });

  resetBtn.addEventListener('click', ()=> {
    board.fill(null);
    cells.forEach(c=>c.classList.remove('win'));
    current = 'X'; over = false; render();
    statusEl.textContent = 'Turn:';
  });

  aiBtn.addEventListener('click', ()=> {
    vsAI = !vsAI;
    aiBtn.textContent = vsAI ? 'Play: vs Human' : 'Play vs CPU';
    resetBtn.click();
  });

  render();
})();
