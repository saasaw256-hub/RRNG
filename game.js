(() => {
"use strict";
let CHARACTERS = [
{name:"Monkey D. Luffy",rarity:"Common",base:2,icon:"🍖"},{name:"Roronoa Zoro",rarity:"Common",base:3,icon:"⚔️"},{name:"Nami",rarity:"Common",base:3,icon:"🍊"},{name:"Usopp",rarity:"Common",base:2,icon:"🎯"},{name:"Sanji",rarity:"Common",base:3,icon:"🍳"},{name:"Tony Tony Chopper",rarity:"Common",base:2,icon:"🦌"},
{name:"Nico Robin",rarity:"Rare",base:8,icon:"📚"},{name:"Franky",rarity:"Rare",base:9,icon:"🤖"},{name:"Brook",rarity:"Rare",base:8,icon:"🎻"},{name:"Jinbe",rarity:"Rare",base:10,icon:"🌊"},
{name:"Portgas D. Ace",rarity:"Epic",base:24,icon:"🔥"},{name:"Trafalgar Law",rarity:"Epic",base:28,icon:"🩺"},{name:"Boa Hancock",rarity:"Epic",base:26,icon:"🐍"},
{name:"Shanks",rarity:"Legendary",base:85,icon:"🍶"},{name:"Dracule Mihawk",rarity:"Legendary",base:95,icon:"🦅"},{name:"Gol D. Roger",rarity:"Legendary",base:125,icon:"👑"},
{name:"Silvers Rayleigh",rarity:"Secret",base:450,icon:"✨"},{name:"Rocks D. Xebec",rarity:"Secret",base:600,icon:"🌑"},
{name:"Joy Boy",rarity:"Mythical",base:2200,icon:"☀️"},{name:"Nika",rarity:"Mythical",base:3000,icon:"🌟"}
];
// The full catalogue is loaded from the public One Piece API. The built-in
// list remains available if the API is offline or GitHub Pages is opened offline.
const BUILTIN_CHARACTERS = CHARACTERS.slice();
let catalogueStatus = "Loading the full TV anime + movie character catalogue…";
const API_BASE = "https://www.onepieceapi.com/api/characters";
const normaliseName = value => String(value || "").trim().replace(/\s+/g," ").toLowerCase();
function displayName(value) {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object") return String(value.en || value.romaji || value.jp || "").trim();
  return "";
}
function characterTier(record) {
  const bounties = Array.isArray(record.bounties) ? record.bounties : [];
  const bounty = Math.max(0,...bounties.map(x => Number(x.amount)||0));
  if (bounty >= 1500000000) return {rarity:"Mythical",base:3000};
  if (bounty >= 500000000) return {rarity:"Secret",base:450};
  if (bounty >= 100000000) return {rarity:"Legendary",base:125};
  if (bounty >= 10000000) return {rarity:"Epic",base:28};
  if (bounty > 0) return {rarity:"Rare",base:9};
  return {rarity:"Common",base:3};
}
function mapApiCharacter(record) {
  const name = displayName(record.name);
  if (!name) return null;
  const tier = characterTier(record);
  const source = record.canon === true ? "TV anime (canon)" :
    record.source === "movie" ? "Movie" :
    record.source === "anime" ? "TV anime (anime-only)" : "";
  return {name, rarity:tier.rarity, base:tier.base, icon:"🏴‍☠️", source};
}
async function fetchCharacterPages(params) {
  const results = [];
  const limit = 100;
  for (let page = 1; page <= 40; page++) {
    const url = new URL(API_BASE);
    url.searchParams.set("page",String(page));
    url.searchParams.set("limit",String(limit));
    Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,String(v)));
    const response = await fetch(url.toString(), {headers:{Accept:"application/json"}});
    if (!response.ok) throw new Error("Character catalogue request failed ("+response.status+")");
    const payload = await response.json();
    const rows = Array.isArray(payload) ? payload : Array.isArray(payload.data) ? payload.data : [];
    results.push(...rows);
    if (rows.length < limit) break;
  }
  return results;
}
async function loadFullCatalogue() {
  try {
    // Canon characters appear in the TV anime; add anime-only and movie-only
    // characters explicitly, without pulling in games, novels or stage shows.
    const groups = await Promise.all([
      fetchCharacterPages({canon:"true"}),
      fetchCharacterPages({source:"anime"}),
      fetchCharacterPages({source:"movie"})
    ]);
    // Canon characters without an anime episode debut are not yet TV-anime
    // appearances, so keep them out unless they are also in a movie source.
    const tvCanon = groups[0].filter(record => record.first_episode !== null && record.first_episode !== undefined);
    const merged = new Map();
    [...tvCanon,...groups[1],...groups[2]].forEach(record=>{
      const item=mapApiCharacter(record);
      if(item && !merged.has(normaliseName(item.name))) merged.set(normaliseName(item.name),item);
    });
    BUILTIN_CHARACTERS.forEach(item=>{
      if(!merged.has(normaliseName(item.name))) merged.set(normaliseName(item.name),{...item,source:"TV anime"});
    });
    if(!merged.size) throw new Error("The catalogue returned no named characters");
    CHARACTERS = [...merged.values()].sort((a,b)=>a.name.localeCompare(b.name));
    catalogueStatus = `Catalogue loaded: ${CHARACTERS.length.toLocaleString("en-GB")} named TV anime + movie characters.`;
  } catch (error) {
    CHARACTERS = BUILTIN_CHARACTERS;
    catalogueStatus = `Could not reach the online catalogue. Using the built-in starter list (${CHARACTERS.length} characters). Open the game online and refresh to try again.`;
    console.warn("One Piece character catalogue:",error);
  }
  renderIndex();
  $("catalogueStatus").textContent = catalogueStatus;
  $("catalogueCount").textContent = `${CHARACTERS.length.toLocaleString("en-GB")} characters in catalogue`;
}
const BOSSES=[{id:"buggy",name:"Buggy the Clown",icon:"🤡",power:20,reward:500},{id:"crocodile",name:"Crocodile",icon:"🐊",power:150,reward:5000},{id:"kaido",name:"Kaido",icon:"🐉",power:900,reward:45000}];
const $=id=>document.getElementById(id), fmt=n=>Math.floor(n).toLocaleString("en-GB");
const dayKey=()=>new Date().toLocaleDateString("en-CA");
const fresh=()=>({money:1000,inventory:[],activeIds:[],luckLevel:0,slotLevel:0,businessLevel:0,nextId:1,lastSeen:Date.now(),rebirths:0,questDay:dayKey(),questProgress:{rolls:0,battles:0,earned:0},questClaimed:[],dailyClaimDay:"",dailyStreak:0,bossWins:[]});
let state;
try{const saved=JSON.parse(localStorage.getItem("grandLineIdleSave"));state=saved&&Array.isArray(saved.inventory)?{...fresh(),...saved}:fresh()}catch{state=fresh()}
state.questProgress={rolls:0,battles:0,earned:0,...state.questProgress};state.questClaimed=state.questClaimed||[];state.bossWins=state.bossWins||[];
const save=()=>{state.lastSeen=Date.now();localStorage.setItem("grandLineIdleSave",JSON.stringify(state))};
const slots=()=>3+state.slotLevel, luck=()=>1+state.luckLevel*.15, mult=()=> (1+state.businessLevel*.5)*(1+state.rebirths*.25);
const income=()=>state.inventory.filter(c=>state.activeIds.includes(c.id)).reduce((s,c)=>s+c.base*mult(),0);
const costs={roll:()=>Math.floor(100*Math.pow(1.16,state.inventory.length)),luck:()=>Math.floor(500*Math.pow(2.15,state.luckLevel)),slot:()=>Math.floor(1000*Math.pow(2.35,state.slotLevel)),business:()=>Math.floor(750*Math.pow(1.9,state.businessLevel))};
const questDefs=[{id:"rolls",title:"Recruit 3 crewmates",desc:"Roll 3 times today.",goal:3,reward:1200},{id:"battles",title:"Win 1 boss battle",desc:"Defeat any boss once.",goal:1,reward:1800},{id:"earned",title:"Earn 5,000 Berries",desc:"Generate 5,000 Berries from your crew.",goal:5000,reward:2500}];
function setUpgrade(id,cost){$(id).textContent=`Upgrade · ${fmt(cost)} ฿`;$ (id).disabled=state.money<cost}
function render(){
$("money").textContent=fmt(state.money);$("income").textContent=fmt(income());$("luck").textContent=luck().toFixed(2)+"×";$("crewCount").textContent=`${state.activeIds.length} / ${slots()}`;$("ownedCount").textContent=fmt(state.inventory.length);$("catalogueCount").textContent=`${CHARACTERS.length.toLocaleString("en-GB")} characters in catalogue`;
$("rollCost").textContent=`${fmt(costs.roll())} ฿`;$("rollButton").disabled=state.money<costs.roll();
$("luckLevel").textContent=`Level ${state.luckLevel}`;$("slotLevel").textContent=`Level ${state.slotLevel} · ${slots()} total slots`;$("businessLevel").textContent=`Level ${state.businessLevel} · ${(1+state.businessLevel*.5).toFixed(1)}× income`;
setUpgrade("luckUpgrade",costs.luck());setUpgrade("slotUpgrade",costs.slot());setUpgrade("businessUpgrade",costs.business());
renderCollection();renderIndex();renderQuests();renderBosses();renderDaily();renderRebirth();
}
function renderCollection(){
const q=$("searchInput").value.trim().toLowerCase(),r=$("filterSelect").value,s=$("sortSelect").value;
let list=state.inventory.filter(c=>c.name.toLowerCase().includes(q)&&(r==="all"||c.rarity===r));
if(s==="income")list.sort((a,b)=>b.base-a.base);if(s==="name")list.sort((a,b)=>a.name.localeCompare(b.name));if(s==="newest")list.sort((a,b)=>b.id-a.id);
$("collection").innerHTML="";$("emptyMessage").classList.toggle("hidden",list.length!==0);
list.forEach(c=>{const active=state.activeIds.includes(c.id),card=document.createElement("article");card.className=`character-card${active?" active":""}`;
card.style.setProperty("--portrait-a",colorFor(c.rarity));card.style.setProperty("--portrait-b","#111b2b");
const top=document.createElement("div");top.className="character-top";const av=document.createElement("div");av.className="avatar";av.textContent=c.icon;const tag=document.createElement("span");tag.className=`rarity ${c.rarity}`;tag.textContent=c.rarity;top.append(av,tag);
const name=document.createElement("h3");name.textContent=c.name;const origin=document.createElement("small");origin.className="character-origin";origin.textContent=c.source||"TV anime";const earn=document.createElement("p");earn.className="earn";earn.textContent=`฿${fmt(c.base*mult())} / second`;
const btn=document.createElement("button");btn.textContent=active?"✓ Earning money · Remove":state.activeIds.length>=slots()?"Crew full · Remove someone":"＋ Add to earning crew";btn.disabled=!active&&state.activeIds.length>=slots();btn.onclick=()=>toggle(c.id);card.append(top,name,origin,earn,btn);$("collection").append(card)});
}
function colorFor(r){return {Common:"#47627d",Rare:"#145e8c",Epic:"#653c91",Legendary:"#9a6a24",Secret:"#853c68",Mythical:"#176c64"}[r]||"#25364c"}
function renderIndex(){
const found=new Set(state.inventory.map(c=>c.name));$("indexGrid").innerHTML="";$("discoveryCount").textContent=`${found.size.toLocaleString("en-GB")} / ${CHARACTERS.length.toLocaleString("en-GB")} discovered`;
CHARACTERS.forEach(c=>{const known=found.has(c.name),item=document.createElement("div");item.className="index-item"+(known?"":" unknown");const icon=document.createElement("span");icon.className="mini-avatar";icon.textContent=known?c.icon:"❔";const text=document.createElement("div"),name=document.createElement("strong"),rar=document.createElement("small");name.textContent=known?c.name:"Undiscovered";rar.className=`rarity ${c.rarity}`;rar.textContent=known?`${c.rarity} · ${c.source||"TV anime"}`:c.rarity;text.append(name,rar);item.append(icon,text);$("indexGrid").append(item)});
}
function renderDaily(){
const claimed=state.dailyClaimDay===dayKey();$("dailyClaim").disabled=claimed;$("dailyClaim").textContent=claimed?"✓ Claimed today":`Claim ${fmt(500+state.dailyStreak*250)} ฿`;$("streakText").textContent=`Streak: ${state.dailyStreak} day${state.dailyStreak===1?"":"s"}`;
}
function renderQuests(){
$("questDate").textContent=dayKey();$("questList").innerHTML="";
questDefs.forEach(q=>{const progress=Math.min(q.goal,state.questProgress[q.id]||0),done=progress>=q.goal,claimed=state.questClaimed.includes(q.id),card=document.createElement("article");card.className="quest";
const title=document.createElement("strong");title.textContent=q.title;const desc=document.createElement("p");desc.textContent=`${q.desc} Reward: ฿${fmt(q.reward)}`;const bar=document.createElement("div");bar.className="progress";const fill=document.createElement("span");fill.style.width=(progress/q.goal*100)+"%";bar.append(fill);const line=document.createElement("small");line.textContent=`${fmt(progress)} / ${fmt(q.goal)}`;line.style.color="#f1c36d";const btn=document.createElement("button");btn.textContent=claimed?"Claimed":done?"Claim reward":"In progress";btn.disabled=!done||claimed;btn.onclick=()=>{state.money+=q.reward;state.questClaimed.push(q.id);save();render()};card.append(title,desc,bar,line,document.createElement("br"),btn);$("questList").append(card)});
}
function renderBosses(){
$("bossGrid").innerHTML="";const power=income()*10+state.activeIds.length*5;
BOSSES.forEach(b=>{const card=document.createElement("article");card.className="boss-card";const icon=document.createElement("div");icon.className="boss-icon";icon.textContent=b.icon;const h=document.createElement("h3");h.textContent=b.name;const p=document.createElement("p");p.textContent=`Power required: ${fmt(b.power)} · Reward: ฿${fmt(b.reward)}`;const btn=document.createElement("button");btn.textContent=state.bossWins.includes(b.id)?"Battle again":"Challenge boss";btn.disabled=state.activeIds.length===0;btn.onclick=()=>battle(b);card.append(icon,h,p,btn);$("bossGrid").append(card)});
}
function renderRebirth(){const requirement=1000000*Math.pow(3,state.rebirths);$("rebirthBonus").textContent=`Current permanent bonus: ${(1+state.rebirths*.25).toFixed(2)}×`;$("rebirthRequirement").textContent=`Requirement: ${fmt(requirement)} ฿`;$("rebirthButton").disabled=state.money<requirement;$("rebirthButton").textContent=`Rebirth · ${fmt(requirement)} ฿`}
function toggle(id){if(state.activeIds.includes(id))state.activeIds=state.activeIds.filter(x=>x!==id);else if(state.activeIds.length<slots())state.activeIds.push(id);save();render()}
function roll(){
const price=costs.roll();if(state.money<price)return;state.money-=price;
const weights=[55,27,13,5,1.2*luck(),.18*luck()];const total=weights.reduce((a,b)=>a+b,0);let pick=Math.random()*total,rarity="Common";const tiers=["Common","Rare","Epic","Legendary","Secret","Mythical"];
for(let i=0;i<weights.length;i++){pick-=weights[i];if(pick<=0){rarity=tiers[i];break}}
const pool=CHARACTERS.filter(c=>c.rarity===rarity),chosen=pool[Math.floor(Math.random()*pool.length)];state.inventory.push({...chosen,id:state.nextId++});state.questProgress.rolls++;
$("rollMessage").textContent=`✨ Recruited ${chosen.name} (${rarity})!`;save();render();
}
function upgrade(type){const price=costs[type]();if(state.money<price)return;state.money-=price;if(type==="luck")state.luckLevel++;if(type==="slot")state.slotLevel++;if(type==="business")state.businessLevel++;save();render()}
function battle(b){
const power=income()*10+state.activeIds.length*5,rollPower=power*(.75+Math.random()*.5);
if(rollPower>=b.power){state.money+=b.reward;state.questProgress.battles++;state.bossWins.push(b.id);$("battleMessage").textContent=`🏆 Victory! Your crew defeated ${b.name} and earned ฿${fmt(b.reward)}.`}
else $("battleMessage").textContent=`The crew wasn't strong enough to defeat ${b.name}. Upgrade your earning crew and try again.`;
save();render();
}
function claimDaily(){
const today=dayKey();if(state.dailyClaimDay===today)return;
const yesterday=new Date(Date.now()-86400000).toLocaleDateString("en-CA");state.dailyStreak=state.dailyClaimDay===yesterday?state.dailyStreak+1:1;
const reward=500+(state.dailyStreak-1)*250;state.money+=reward;state.dailyClaimDay=today;$("battleMessage").textContent=`🎁 Daily treasure claimed: ฿${fmt(reward)}!`;save();render();
}
function rebirth(){
const requirement=1000000*Math.pow(3,state.rebirths);if(state.money<requirement)return;
state.rebirths++;state.money=0;state.activeIds=[];state.luckLevel=0;state.slotLevel=0;state.businessLevel=0;
$("rollMessage").textContent=`🌠 Rebirth complete! Your permanent income bonus is now ${(1+state.rebirths*.25).toFixed(2)}×.`;save();render();
}
function newDayReset(){if(state.questDay!==dayKey()){state.questDay=dayKey();state.questProgress={rolls:0,battles:0,earned:0};state.questClaimed=[]}}
$("rollButton").onclick=roll;$("luckUpgrade").onclick=()=>upgrade("luck");$("slotUpgrade").onclick=()=>upgrade("slot");$("businessUpgrade").onclick=()=>upgrade("business");$("dailyClaim").onclick=claimDaily;$("rebirthButton").onclick=rebirth;
["searchInput","filterSelect","sortSelect"].forEach(id=>$(id).addEventListener("input",renderCollection));
newDayReset();const away=Math.min(8*3600,Math.max(0,(Date.now()-(state.lastSeen||Date.now()))/1000));state.money+=income()*away;save();render();
loadFullCatalogue();
setInterval(()=>{newDayReset();const earned=income();state.money+=earned;state.questProgress.earned=(state.questProgress.earned||0)+earned;render();save()},1000);
})();