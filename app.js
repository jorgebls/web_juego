// ⚡ Lógica JS básica, sin librerías
const $ = (sel) => document.querySelector(sel);

const state = {
  maxHP: 100,
  p1: { name: 'Jugador 1', hp: 100 },
  p2: { name: 'Jugador 2', hp: 100 },
  turn: 1,            // 1 o 2
  started: false,
  over: false,
};

// Elementos
const name1 = $('#name1');
const name2 = $('#name2');
const hp1 = $('#hp1');
const hp2 = $('#hp2');
const hp1num = $('#hp1num');
const hp2num = $('#hp2num');
const atk1 = $('#atk1');
const atk2 = $('#atk2');
const pl1 = $('#pl1');
const pl2 = $('#pl2');

const inp1 = $('#p1');
const inp2 = $('#p2');
const startBtn = $('#start');
const resetBtn = $('#reset');

const loglines = $('#loglines');

const overlay = $('#overlay');
const winnerTxt = $('#winnerTxt');
const playAgain = $('#playAgain');
const hardReset = $('#hardReset');

// Naves y cielo
const sky = $('#sky');
const ship1 = $('#ship1');
const ship2 = $('#ship2');

function clamp(n, min, max){ return Math.max(min, Math.min(max, n)); }

function damageRoll(){
  // Daño aleatorio "justo": 8 a 18
  return Math.floor(Math.random() * (18 - 8 + 1)) + 8;
}

function writeLog(text){
  const p = document.createElement('p');
  p.innerText = text; loglines.prepend(p);
}

function updateUI(){
  name1.textContent = state.p1.name; name2.textContent = state.p2.name;
  const p1pct = clamp((state.p1.hp / state.maxHP) * 100, 0, 100);
  const p2pct = clamp((state.p2.hp / state.maxHP) * 100, 0, 100);
  hp1.style.width = p1pct + '%';
  hp2.style.width = p2pct + '%';
  hp1num.textContent = Math.max(0, Math.ceil(state.p1.hp));
  hp2num.textContent = Math.max(0, Math.ceil(state.p2.hp));

  // Indicar turno visual
  pl1.classList.toggle('turno', state.turn === 1 && state.started && !state.over);
  pl2.classList.toggle('turno', state.turn === 2 && state.started && !state.over);

  // Habilitar/deshabilitar botones de ataque
  atk1.disabled = !(state.started && state.turn === 1 && !state.over);
  atk2.disabled = !(state.started && state.turn === 2 && !state.over);

  // Bloquear inputs cuando la partida empezó
  inp1.disabled = state.started;
  inp2.disabled = state.started;
}

function startGame(){
  state.p1.name = (inp1.value || 'Jugador 1').trim();
  state.p2.name = (inp2.value || 'Jugador 2').trim();
  state.p1.hp = state.maxHP; state.p2.hp = state.maxHP;
  state.turn = Math.random() < 0.5 ? 1 : 2; // Turno aleatorio inicial
  state.started = true; state.over = false;
  loglines.innerHTML = '';
  writeLog(`Comienza la batalla. Inicia ${state.turn===1?state.p1.name:state.p2.name}.`);
  updateUI();
}

function endGame(winnerName){
  state.over = true; updateUI();
  winnerTxt.textContent = `🏆 ${winnerName} es el ganador`;
  overlay.classList.add('show');
}

function fireLaser(from){
  if(!sky) return;
  const fromEl = from === 1 ? ship1 : ship2;
  const toEl   = from === 1 ? ship2 : ship1;

  const skyRect = sky.getBoundingClientRect();
  const a = fromEl.getBoundingClientRect();
  const b = toEl.getBoundingClientRect();

  const startX = (a.left + a.width/2) - skyRect.left;
  const startY = (a.top + a.height/2) - skyRect.top;
  const endX   = (b.left + b.width/2) - skyRect.left;
  const endY   = (b.top + b.height/2) - skyRect.top;

  const laser = document.createElement('div');
  laser.className = 'laser';
  laser.style.left = `${startX}px`;
  laser.style.top  = `${startY}px`;
  sky.appendChild(laser);

  // Forzar un reflow para que la transición aplique
  // eslint-disable-next-line no-unused-expressions
  laser.offsetHeight;

  laser.style.left = `${endX}px`;
  laser.style.top  = `${endY}px`;

  laser.addEventListener('transitionend', () => {
    toEl.classList.add('hit');
    setTimeout(()=> toEl.classList.remove('hit'), 350);
    laser.remove();
  }, { once:true });
}

function attack(attacker){
  if(!state.started || state.over) return;
  const defender = attacker === 1 ? 2 : 1;
  if(state.turn !== attacker) return; // No es tu turno

  const atkName = attacker === 1 ? state.p1.name : state.p2.name;
  const defName = defender === 1 ? state.p1.name : state.p2.name;

  // Disparo visual
  fireLaser(attacker);

  const dmg = damageRoll();
  if(defender === 1){ state.p1.hp -= dmg; hp1.classList.add('hit'); setTimeout(()=>hp1.classList.remove('hit'), 300); }
  else { state.p2.hp -= dmg; hp2.classList.add('hit'); setTimeout(()=>hp2.classList.remove('hit'), 300); }

  writeLog(`${atkName} ataca a ${defName} por ${dmg} de daño.`);

  // ¿Derrotado?
  if((defender === 1 ? state.p1.hp : state.p2.hp) <= 0){
    if(defender === 1) state.p1.hp = 0; else state.p2.hp = 0;
    updateUI();
    endGame(atkName);
    return;
  }

  // Cambiar turno
  state.turn = defender; updateUI();
  writeLog(`Turno de ${state.turn===1?state.p1.name:state.p2.name}.`);
}

function softReset(){
  // Reinicia HP y turno, conserva nombres
  state.p1.hp = state.maxHP; state.p2.hp = state.maxHP; state.turn = 1; state.over = false; state.started = true;
  overlay.classList.remove('show');
  loglines.innerHTML = '';
  writeLog(`Nueva ronda. Inicia ${state.p1.name}.`);
  updateUI();
}

function hardResetAll(){
  state.p1 = {name: 'Jugador 1', hp: state.maxHP};
  state.p2 = {name: 'Jugador 2', hp: state.maxHP};
  state.turn = 1; state.over = false; state.started = false;
  overlay.classList.remove('show');
  loglines.innerHTML = '';
  inp1.value = ''; inp2.value = '';
  updateUI();
}

// Eventos
startBtn.addEventListener('click', startGame);
resetBtn.addEventListener('click', hardResetAll);
atk1.addEventListener('click', ()=>attack(1));
atk2.addEventListener('click', ()=>attack(2));
playAgain.addEventListener('click', softReset);
hardReset.addEventListener('click', hardResetAll);

// Accesos rápidos: barra espaciadora para atacar en tu turno
document.addEventListener('keydown', (e)=>{
  if(e.code === 'Space'){
    e.preventDefault();
    if(state.turn === 1) attack(1); else attack(2);
  }
});

// Estado inicial
updateUI();
