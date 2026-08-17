const KEY="gym-tracker-v1";
const DAYS=["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];
const DEFAULT={
 "Lunes":[["Press banca",4,10,70],["Press inclinado",3,10,24],["Aperturas",3,12,15],["Curl con barra",3,10,30],["Curl martillo",3,12,14]],
 "Martes":[["Sentadilla",4,8,80],["Prensa",3,10,120],["Extensión de cuádriceps",3,12,40],["Femoral",3,12,35]],
 "Miércoles":[],
 "Jueves":[["Dominadas",4,8,0],["Remo con barra",4,10,50],["Jalón al pecho",3,10,55],["Tríceps polea",3,12,30]],
 "Viernes":[["Press militar",4,8,35],["Elevaciones laterales",3,12,10],["Pájaros",3,12,10]],
 "Sábado":[],
 "Domingo":[]
};

let data=JSON.parse(localStorage.getItem(KEY)||"null")||{routine:structuredClone(DEFAULT),history:{}};
let selectedDay=new Date().getDay(); selectedDay=selectedDay===0?6:selectedDay-1;

const $=s=>document.querySelector(s);
function save(){localStorage.setItem(KEY,JSON.stringify(data))}
function renderDays(){
  $("#dayPicker").innerHTML=DAYS.map((d,i)=>`<button class="day ${i===selectedDay?"active":""}" onclick="selectDay(${i})">${d.slice(0,3)}<small>${data.routine[d].length} ejercicios</small></button>`).join("");
}
function key(ex){return ex[0]}
function lastWeight(name){
  const h=data.history[name]||[];
  return h.length?h[h.length-1].weight:null;
}
function renderWorkout(){
  const day=DAYS[selectedDay]; $("#dayTitle").textContent=day;
  const list=data.routine[day];
  if(!list.length){$("#workout").innerHTML='<div class="empty">Día de descanso. Podés agregar ejercicios desde ⚙️.</div>';return}
  $("#workout").innerHTML=list.map((ex,i)=>{
    const last=lastWeight(ex[0]);
    return `<article class="exercise">
      <div class="exercise-head"><div><h3>${ex[0]}</h3><div class="prescription">${ex[1]} series × ${ex[2]} repeticiones</div></div></div>
      <div class="last">Última vez: <b>${last===null?"Sin registro":last+" kg"}</b></div>
      <div class="inputs">
        <div class="field"><label>PESO HOY (kg)</label><input type="number" step="0.5" min="0" id="weight-${i}" value="${last===null?ex[3]:last}"></div>
        <div class="field"><label>REPETICIONES</label><input type="number" min="1" id="reps-${i}" value="${ex[2]}"></div>
      </div>
    </article>`}).join("");
}
function selectDay(i){selectedDay=i;renderDays();renderWorkout()}
function saveWorkout(){
 const day=DAYS[selectedDay], list=data.routine[day];
 if(!list.length){show("No hay ejercicios para guardar.");return}
 const date=new Date().toISOString();
 list.forEach((ex,i)=>{
   const weight=Number($(`#weight-${i}`).value)||0, reps=Number($(`#reps-${i}`).value)||ex[2];
   data.history[ex[0]]??=[];
   data.history[ex[0]].push({date,weight,reps,day});
   ex[2]=reps; ex[3]=weight;
 });
 save();renderDays();renderWorkout();show("✓ Entrenamiento guardado");
}
function show(t){$("#message").textContent=t;setTimeout(()=>$("#message").textContent="",2200)}

function openSettings(){
 renderEditor(); $("#settings").showModal();
}
function renderEditor(){
 $("#routineEditor").innerHTML=DAYS.map((day,di)=>`
 <div class="edit-day"><h3>${day}</h3>
 ${data.routine[day].map((ex,i)=>`<div class="edit-row">
 <input data-day="${day}" data-i="${i}" data-k="0" value="${ex[0]}">
 <input type="number" data-day="${day}" data-i="${i}" data-k="1" value="${ex[1]}" min="1">
 <input type="number" data-day="${day}" data-i="${i}" data-k="2" value="${ex[2]}" min="1">
 <button class="remove" onclick="removeExercise('${day}',${i})">✕</button>
 </div>`).join("")}
 </div>`).join("");
}
function syncEditor(){
 document.querySelectorAll("#routineEditor input").forEach(inp=>{
   const day=inp.dataset.day,i=Number(inp.dataset.i),k=Number(inp.dataset.k);
   data.routine[day][i][k]=k===0?inp.value:Number(inp.value);
 });
 save();
}
function removeExercise(day,i){syncEditor();data.routine[day].splice(i,1);save();renderEditor();renderDays();renderWorkout()}
function addExercise(){
 syncEditor(); const day=DAYS[selectedDay];
 data.routine[day].push(["Nuevo ejercicio",3,10,0]); save();renderEditor();renderDays();renderWorkout();
}
function resetData(){if(confirm("¿Restablecer la rutina de ejemplo? Se conservará el historial.")){data.routine=structuredClone(DEFAULT);save();renderEditor();renderDays();renderWorkout()}}

window.selectDay=selectDay;window.removeExercise=removeExercise;
$("#saveBtn").onclick=saveWorkout;
$("#settingsBtn").onclick=openSettings;
$("#closeSettings").onclick=()=>{syncEditor();$("#settings").close();renderDays();renderWorkout()};
$("#addDayBtn").onclick=addExercise;
$("#resetBtn").onclick=resetData;
renderDays();renderWorkout();