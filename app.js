const $ = (id) => document.getElementById(id);
const today = new Date().toISOString().slice(0,10);
const defaultState = {goal:2700,proteinGoal:130,carbsGoal:350,fatsGoal:80,meals:{},weights:[]};
let state;
try { state = {...defaultState,...JSON.parse(localStorage.getItem("neroCalState")||"{}")}; } catch { state={...defaultState}; }
const foods=[
{name:"بيض كامل",cal:155,p:13,c:1.1,f:11,portion:"100غ"},
{name:"خبز أبيض",cal:265,p:9,c:49,f:3.2,portion:"100غ"},
{name:"خبز كامل",cal:247,p:13,c:41,f:4.2,portion:"100غ"},
{name:"أرز مطبوخ",cal:130,p:2.7,c:28,f:.3,portion:"100غ"},
{name:"مقرونة مطبوخة",cal:157,p:5.8,c:31,f:.9,portion:"100غ"},
{name:"صدر دجاج مطبوخ",cal:165,p:31,c:0,f:3.6,portion:"100غ"},
{name:"بطاطا مسلوقة",cal:87,p:1.9,c:20,f:.1,portion:"100غ"},
{name:"موز",cal:89,p:1.1,c:23,f:.3,portion:"100غ"},
{name:"حليب كامل",cal:61,p:3.2,c:4.8,f:3.3,portion:"100مل"},
{name:"ياغورت طبيعي",cal:61,p:3.5,c:4.7,f:3.3,portion:"100غ"},
{name:"فول سوداني",cal:567,p:25.8,c:16.1,f:49.2,portion:"100غ"},
{name:"زيت الزيتون",cal:884,p:0,c:0,f:100,portion:"100غ"},
{name:"تفاح",cal:52,p:.3,c:14,f:.2,portion:"100غ"},
{name:"تمر",cal:282,p:2.5,c:75,f:.4,portion:"100غ"},
{name:"عدس مطبوخ",cal:116,p:9,c:20,f:.4,portion:"100غ"},
{name:"تونة مصفاة",cal:116,p:26,c:0,f:.8,portion:"100غ"}
];
function save(){localStorage.setItem("neroCalState",JSON.stringify(state));}
function dayMeals(){return state.meals[today]||[];}
function num(v){return Math.max(0,Number(v)||0);}
function totals(){return dayMeals().reduce((a,m)=>({cal:a.cal+m.cal,p:a.p+m.p,c:a.c+m.c,f:a.f+m.f}),{cal:0,p:0,c:0,f:0});}
function setBar(id,value,goal){$(id).style.width=Math.min(100,goal?value/goal*100:0)+"%";}
function render(){
 const t=totals(),goal=num(state.goal)||2700;
 $("consumed").textContent=Math.round(t.cal);$("remaining").textContent=Math.round(goal-t.cal);$("goal-small").textContent=goal;
 $("calorie-bar").style.width=Math.min(100,t.cal/goal*100)+"%";
 $("protein").textContent=Math.round(t.p);$("carbs").textContent=Math.round(t.c);$("fats").textContent=Math.round(t.f);
 $("protein-goal").textContent=state.proteinGoal;$("carbs-goal").textContent=state.carbsGoal;$("fats-goal").textContent=state.fatsGoal;
 setBar("protein-bar",t.p,state.proteinGoal);setBar("carbs-bar",t.c,state.carbsGoal);setBar("fats-bar",t.f,state.fatsGoal);
 $("goal-input").value=goal;renderMeals();renderWeights();
}
function renderMeals(){
 const list=$("meal-list"),meals=dayMeals();
 if(!meals.length){list.innerHTML='<div class="empty-state">ما سجلت حتى وجبة اليوم. ابدأ بإضافة أول وجبة.</div>';return;}
 list.innerHTML=meals.map((m,i)=>'<div class="meal-row"><div class="meal-symbol">◉</div><div class="meal-info"><b>'+escapeHTML(m.name)+'</b><small>'+escapeHTML(m.quantity||"حصة غير محددة")+' · بروتين '+m.p+'غ</small></div><div class="meal-kcal">'+Math.round(m.cal)+' kcal</div><button class="delete-meal" data-delete="'+i+'" aria-label="حذف الوجبة">×</button></div>').join("");
 list.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>{state.meals[today].splice(Number(b.dataset.delete),1);save();render();toast("تم حذف الوجبة");}));
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2200);}
function fillFood(f){$("meal-name").value=f.name;$("meal-cal").value=f.cal;$("meal-protein").value=f.p;$("meal-carbs").value=f.c;$("meal-fats").value=f.f;$("meal-quantity").value=f.portion;$("meal-name").focus();}
function renderFood(filter=""){
 const box=$("food-database"),items=foods.filter(f=>f.name.includes(filter.trim()));
 box.innerHTML=items.map((f,i)=>'<button class="food-item" data-food="'+foods.indexOf(f)+'"><span><b>'+f.name+'</b><small>لكل '+f.portion+' · P '+f.p+'g</small></span><strong>'+f.cal+' kcal</strong></button>').join("")||'<div class="empty-state">ما لقيناش هذا الغذاء في القائمة.</div>';
 box.querySelectorAll("[data-food]").forEach(b=>b.addEventListener("click",()=>{fillFood(foods[Number(b.dataset.food)]);toast("تعبّات القيم، راجع الكمية قبل التسجيل");}));
}
function renderSuggestions(){const box=$("food-suggestions");box.innerHTML=foods.slice(0,5).map((f,i)=>'<button type="button" data-suggest="'+i+'">'+f.name+'</button>').join("");box.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>fillFood(foods[Number(b.dataset.suggest)])));}
function renderWeights(){
 const sorted=[...state.weights].sort((a,b)=>a.date.localeCompare(b.date));
 const chart=$("weight-chart"),history=$("weight-history");
 if(!sorted.length){chart.innerHTML='<div class="empty-state">سجل أول قياس باش يظهر تقدمك هنا.</div>';history.innerHTML="";return;}
 const shown=sorted.slice(-8),min=Math.min(...shown.map(x=>x.value)),max=Math.max(...shown.map(x=>x.value)),range=max-min||1;
 chart.innerHTML=shown.map(x=>'<div class="chart-column"><span>'+x.value.toFixed(1)+'</span><i style="height:'+Math.max(12,((x.value-min)/range*90)+30)+'px"></i><small>'+x.date.slice(5)+'</small></div>').join("");
 history.innerHTML=[...sorted].reverse().slice(0,6).map(x=>'<div class="weight-entry"><span>'+x.date+'</span><b>'+x.value.toFixed(1)+' kg</b></div>').join("");
}
function showView(name){
 document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));
 document.querySelectorAll(".nav-link").forEach(v=>v.classList.toggle("active",v.dataset.view===name));
 const titles={dashboard:"الرئيسية",food:"إضافة وجبة",progress:"التقدم والوزن",assistant:"المساعد الذكي"};$("page-title").textContent=titles[name]||"الرئيسية";
 window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.go)));
$("meal-form").addEventListener("submit",e=>{
 e.preventDefault();const name=$("meal-name").value.trim(),cal=num($("meal-cal").value);
 if(!name||!Number.isFinite(cal)){toast("دخل اسم الطعام والسعرات");return;}
 if(!state.meals[today])state.meals[today]=[];
 state.meals[today].push({name,cal,p:num($("meal-protein").value),c:num($("meal-carbs").value),f:num($("meal-fats").value),quantity:$("meal-quantity").value.trim()});
 save();e.target.reset();$("meal-protein").value=0;$("meal-carbs").value=0;$("meal-fats").value=0;render();toast("تسجلت الوجبة بنجاح");
});
$("save-goal").addEventListener("click",()=>{const v=Number($("goal-input").value);if(!Number.isFinite(v)||v<800||v>7000){toast("اختار هدف بين 800 و7000 سعرة");return;}state.goal=Math.round(v);save();render();toast("تم تحديث الهدف اليومي");});
$("food-search").addEventListener("input",e=>renderFood(e.target.value));
$("weight-date").value=today;
$("weight-form").addEventListener("submit",e=>{e.preventDefault();const value=Number($("weight-input").value),date=$("weight-date").value;if(!value||value<20||value>400||!date){toast("راجع الوزن والتاريخ");return;}state.weights=state.weights.filter(x=>x.date!==date);state.weights.push({value,date});save();renderWeights();e.target.reset();$("weight-date").value=today;toast("تم حفظ قياس الوزن");});
$("today-label").textContent=new Intl.DateTimeFormat("ar-DZ",{weekday:"long",day:"numeric",month:"long"}).format(new Date());
$("daily-tip").textContent="حاول توزع البروتين على وجباتك خلال اليوم، وما تعتمدش على وجبة واحدة باش تكمل احتياجك.";
renderFood();renderSuggestions();render();