import { useState, useEffect, useCallback, useRef } from "react";
import { db } from "./firebase";
import { ref, onValue, set, get } from "firebase/database";

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────
const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const DB_KEY = "family-meal-planner";

const DEFAULT_MEALS = [
  { id:1,  name:"Tacos",                       diff:"quick",    note:"",  ingredients:["ground beef","tortillas","taco seasoning","lettuce","tomatoes","shredded cheese","sour cream","salsa"] },
  { id:2,  name:"Breakfast Burritos",           diff:"quick",    note:"",  ingredients:["eggs","tortillas","shredded cheese","salsa","sour cream","bell pepper","onion"] },
  { id:3,  name:"Fish Tacos",                   diff:"quick",    note:"",  ingredients:["white fish fillets","tortillas","cabbage","lime","sour cream","cilantro","garlic"] },
  { id:4,  name:"Potato Taco",                  diff:"quick",    note:"",  ingredients:["potatoes","tortillas","shredded cheese","salsa","sour cream","cilantro"] },
  { id:5,  name:"Pancakes",                     diff:"quick",    note:"",  ingredients:["flour","eggs","milk","butter","baking powder","sugar","vanilla extract"] },
  { id:6,  name:"Chicken Salad",                diff:"quick",    note:"",  ingredients:["chicken breast","lettuce","tomatoes","cucumber","olive oil","lemon"] },
  { id:7,  name:"Apple + Pecan Salad",          diff:"quick",    note:"",  ingredients:["lettuce","apples","pecans","dried cranberries","feta cheese","balsamic vinaigrette"] },
  { id:8,  name:"Man Wraps",                    diff:"quick",    note:"",  ingredients:["tortillas","deli turkey","lettuce","tomatoes","shredded cheese","mayo"] },
  { id:9,  name:"Cafe Rio",                     diff:"quick",    note:"",  ingredients:["rice","black beans","shredded chicken","tortillas","salsa","sour cream","lettuce","shredded cheese"] },
  { id:10, name:"Spaghetti",                    diff:"involved", note:"",  ingredients:["spaghetti noodles","ground beef","canned tomatoes","onion","garlic","Italian seasoning","parmesan"] },
  { id:11, name:"Salmon + Rice",                diff:"involved", note:"",  ingredients:["salmon fillets","rice","lemon","garlic","olive oil","dill","butter"] },
  { id:12, name:"Chicken Burgers",              diff:"involved", note:"",  ingredients:["ground chicken","burger buns","lettuce","tomatoes","onion","mayo","cheddar cheese"] },
  { id:13, name:"Meatballs + Rice",             diff:"involved", note:"",  ingredients:["ground beef","rice","breadcrumbs","eggs","garlic","onion","parmesan","canned tomatoes"] },
  { id:14, name:"Cilantro Lime Chicken",        diff:"quick",    note:"Pre-prepped & frozen, crock pot all day", ingredients:["chicken breast","cilantro","lime","garlic","olive oil","rice","black beans"] },
  { id:15, name:"Greek Chicken Pitas",          diff:"involved", note:"",  ingredients:["chicken breast","pita bread","cucumber","tomatoes","red onion","feta cheese","tzatziki","lemon","garlic"] },
  { id:16, name:"Italian Chicken",              diff:"involved", note:"",  ingredients:["chicken breast","canned tomatoes","garlic","Italian seasoning","olive oil","parmesan","pasta"] },
  { id:17, name:"Chicken + Thai Sauce w/ Rice", diff:"involved", note:"",  ingredients:["chicken breast","rice","peanut butter","soy sauce","lime","garlic","ginger","coconut milk"] },
  { id:18, name:"Korean Beef + Rice",           diff:"involved", note:"",  ingredients:["ground beef","rice","soy sauce","brown sugar","garlic","ginger","sesame oil","green onions"] },
  { id:19, name:"Hawaiian Haystacks",           diff:"involved", note:"",  ingredients:["chicken breast","rice","cream of chicken soup","pineapple","shredded coconut","shredded cheese","green onions","sour cream"] },
  { id:20, name:"Taco Soup",                    diff:"involved", note:"",  ingredients:["ground beef","canned tomatoes","black beans","corn","taco seasoning","chicken broth","onion","shredded cheese","sour cream"] },
  { id:21, name:"Hamburger Soup",               diff:"involved", note:"",  ingredients:["ground beef","potatoes","carrots","celery","onion","canned tomatoes","beef broth","garlic"] },
  { id:22, name:"Sloppy Joes",                  diff:"quick",    note:"",  ingredients:["ground beef","burger buns","tomato paste","onion","bell pepper","brown sugar","worcestershire sauce","garlic"] },
  { id:23, name:"Hamburgers",                   diff:"involved", note:"",  ingredients:["ground beef","burger buns","lettuce","tomatoes","onion","cheddar cheese","mayo","ketchup","mustard"] },
  { id:24, name:"Alison's Chicken",             diff:"involved", note:"",  ingredients:["chicken breast","garlic","olive oil","lemon","rosemary","potatoes","butter"] },
  { id:25, name:"Chicken Enchiladas",           diff:"involved", note:"",  ingredients:["chicken breast","tortillas","enchilada sauce","shredded cheese","sour cream","onion","garlic","cumin"] },
  { id:26, name:"Homemade Pizza",               diff:"involved", note:"",  ingredients:["flour","yeast","mozzarella","canned tomatoes","olive oil","bell pepper","onion","Italian seasoning"] },
  { id:27, name:"Butter Chicken + Naan Bread",  diff:"involved", note:"",  ingredients:["chicken thighs","naan bread","canned tomatoes","heavy cream","onion","garlic","ginger","garam masala","butter","yogurt"] },
];

const DEFAULT_SIDES = [
  { id:101, name:"Mixed Veggies",                  ingredients:["frozen mixed vegetables","butter","salt","pepper"] },
  { id:102, name:"Caesar Salad",                   ingredients:["romaine lettuce","caesar dressing","parmesan","croutons"] },
  { id:103, name:"Steamed Broccoli & Cauliflower", ingredients:["broccoli","cauliflower","butter","salt","pepper"] },
  { id:104, name:"Garden Salad",                   ingredients:["lettuce","tomatoes","cucumber","red onion","olive oil","red wine vinegar"] },
  { id:105, name:"Roasted Broccoli",               ingredients:["broccoli","olive oil","garlic","salt","pepper"] },
  { id:106, name:"Corn on the Cob",                ingredients:["corn on the cob","butter","salt"] },
  { id:107, name:"Steamed Rice",                   ingredients:["rice","butter","salt"] },
  { id:108, name:"Garlic Bread",                   ingredients:["bread","butter","garlic","parsley"] },
  { id:109, name:"Coleslaw",                       ingredients:["cabbage","carrots","mayo","apple cider vinegar","sugar"] },
  { id:110, name:"Sweet Potato Fries",             ingredients:["sweet potatoes","olive oil","salt","paprika"] },
  { id:111, name:"Roasted Asparagus",              ingredients:["asparagus","olive oil","garlic","lemon","salt","pepper"] },
  { id:112, name:"Greek Salad",                    ingredients:["cucumber","tomatoes","red onion","feta cheese","olives","olive oil","oregano"] },
];

const DEFAULT_STATE = {
  meals: DEFAULT_MEALS, sides: DEFAULT_SIDES, plan: {},
  dayTypes: Object.fromEntries(DAYS.map(d => [d,"home"])),
  busyDays: ["Tuesday","Thursday"], checked: {}, generated: false,
  lastEditedBy: null, lastEditedAt: null,
};

const DAY_TYPE_CONFIG = {
  home:   { label:"Home Cooked", icon:"🍳", color:"#34d399", border:"#1a2335",               bg:"#0f1623" },
  eatout: { label:"Eating Out",  icon:"🍽",  color:"#f59e0b", border:"rgba(245,158,11,0.3)",  bg:"rgba(245,158,11,0.05)" },
  pizza:  { label:"Pizza Night", icon:"🍕",  color:"#f87171", border:"rgba(248,113,113,0.3)", bg:"rgba(248,113,113,0.05)" },
};

const NO_SIDE_IDS = new Set([6,7,20,21]);
const PROTEINS = new Set(["ground beef","ground chicken","chicken breast","chicken thighs","shredded chicken","deli turkey","salmon fillets","white fish fillets","eggs"]);
const PRODUCE  = new Set(["lettuce","romaine lettuce","tomatoes","onion","red onion","garlic","bell pepper","cucumber","cilantro","lime","lemon","apples","cabbage","carrots","celery","potatoes","sweet potatoes","green onions","rosemary","ginger","pineapple","dill","dried cranberries","corn","corn on the cob","broccoli","cauliflower","asparagus","parsley"]);
const DAIRY    = new Set(["shredded cheese","cheddar cheese","feta cheese","mozzarella","parmesan","sour cream","butter","heavy cream","cream of chicken soup","yogurt","mayo","tzatziki","milk","cream cheese"]);
const CAT_ICON = { Proteins:"🥩", Produce:"🥦", "Dairy & Refrigerated":"🧀", "Pantry & Dry Goods":"🧂" };
const QUICK_COLOR = "#34d399";
const INVOL_COLOR = "#a78bfa";
const iStyle = { width:"100%", padding:"9px 12px", borderRadius:8, border:"1px solid #2a3347", background:"#0c1018", color:"#e8e4dc", fontSize:14, fontFamily:"inherit", boxSizing:"border-box", outline:"none" };

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
function buildGrocery(plan, dayTypes) {
  const map = {};
  const add = (ing, day, label) => {
    if (!map[ing]) map[ing] = { days:[], meals:[] };
    if (!map[ing].days.includes(day)) map[ing].days.push(day);
    if (!map[ing].meals.includes(label)) map[ing].meals.push(label);
  };
  Object.entries(plan).forEach(([day, entry]) => {
    if (!entry || dayTypes[day] !== "home") return;
    entry.meal?.ingredients?.forEach(i => add(i, day, entry.meal.name));
    entry.side?.ingredients?.forEach(i => add(i, day, entry.side.name + " (side)"));
  });
  const cats = { Proteins:[], Produce:[], "Dairy & Refrigerated":[], "Pantry & Dry Goods":[] };
  Object.entries(map).forEach(([ing, data]) => {
    const item = { name:ing, count:data.days.length, meals:data.meals };
    if (PROTEINS.has(ing))     cats["Proteins"].push(item);
    else if (PRODUCE.has(ing)) cats["Produce"].push(item);
    else if (DAIRY.has(ing))   cats["Dairy & Refrigerated"].push(item);
    else                       cats["Pantry & Dry Goods"].push(item);
  });
  return cats;
}

function generatePlan(busyDays, dayTypes, meals, sides) {
  const quickMeals    = meals.filter(m => m.diff === "quick");
  const involvedMeals = meals.filter(m => m.diff === "involved");
  const plan = {}, usedMealIds = new Set(), usedIngMeal = new Set(), usedIngSide = new Set();
  DAYS.forEach(day => {
    if (dayTypes[day] !== "home") { plan[day] = null; return; }
    const isBusy = busyDays.includes(day);
    let pool = (isBusy ? quickMeals : involvedMeals).filter(m => !usedMealIds.has(m.id));
    if (!pool.length) pool = meals.filter(m => !usedMealIds.has(m.id));
    if (!pool.length) pool = meals;
    const scored = pool.map(m => ({ ...m, score: m.ingredients.filter(i=>usedIngMeal.has(i)).length + Math.random()*0.6 })).sort((a,b)=>b.score-a.score);
    const meal = scored.slice(0,Math.min(4,scored.length))[Math.floor(Math.random()*Math.min(4,scored.length))];
    usedMealIds.add(meal.id);
    meal.ingredients.forEach(i => usedIngMeal.add(i));
    let side = null;
    if (!NO_SIDE_IDS.has(meal.id) && sides.length) {
      const sc = sides.map(s => ({ ...s, score: s.ingredients.filter(i=>usedIngSide.has(i)).length + Math.random()*0.5 })).sort((a,b)=>b.score-a.score);
      side = sc.slice(0,Math.min(3,sc.length))[Math.floor(Math.random()*Math.min(3,sc.length))];
      side.ingredients.forEach(i => usedIngSide.add(i));
    }
    plan[day] = { meal, side };
  });
  return plan;
}

function timeAgo(ts) {
  if (!ts) return "";
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 10) return "just now";
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s/60)}m ago`;
  return `${Math.floor(s/3600)}h ago`;
}

// ─────────────────────────────────────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────
function DiffBadge({ diff }) {
  const isQ = diff === "quick";
  return <span style={{ fontSize:10, fontFamily:"monospace", fontWeight:700, letterSpacing:"0.06em", padding:"2px 8px", borderRadius:10, background:isQ?"rgba(52,211,153,0.12)":"rgba(167,139,250,0.12)", color:isQ?QUICK_COLOR:INVOL_COLOR, border:`1px solid ${isQ?"rgba(52,211,153,0.25)":"rgba(167,139,250,0.25)"}` }}>{isQ?"⚡ QUICK":"🕐 INVOLVED"}</span>;
}
function DiffToggle({ diff, onChange }) {
  const isQ = diff === "quick";
  return <button onClick={onChange} style={{ display:"flex", alignItems:"center", gap:5, padding:"4px 10px", borderRadius:20, cursor:"pointer", fontFamily:"inherit", fontSize:11, fontWeight:700, letterSpacing:"0.06em", border:"none", background:isQ?"rgba(52,211,153,0.15)":"rgba(167,139,250,0.15)", color:isQ?QUICK_COLOR:INVOL_COLOR }}>{isQ?"⚡ Quick":"🕐 Involved"} <span style={{fontSize:10,opacity:0.5}}>↕</span></button>;
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const [meals,        setMeals]        = useState(DEFAULT_MEALS);
  const [sides,        setSides]        = useState(DEFAULT_SIDES);
  const [plan,         setPlan]         = useState({});
  const [dayTypes,     setDayTypes]     = useState(DEFAULT_STATE.dayTypes);
  const [busyDays,     setBusyDays]     = useState(DEFAULT_STATE.busyDays);
  const [checked,      setChecked]      = useState({});
  const [generated,    setGenerated]    = useState(false);
  const [lastEditedBy, setLastEditedBy] = useState(null);
  const [lastEditedAt, setLastEditedAt] = useState(null);
  const [ready,        setReady]        = useState(false);
  const [syncStatus,   setSyncStatus]   = useState("loading");
  const [userName,     setUserName]     = useState(() => localStorage.getItem("mealplanner-username") || null);
  const [nameInput,    setNameInput]    = useState("");
  const [view,         setView]         = useState("planner");
  const [libTab,       setLibTab]       = useState("meals");
  const [dayPickerOpen,setDayPickerOpen]= useState(null);
  const [incomingAlert,setIncomingAlert]= useState(null);
  const [mealPickerDay,setMealPickerDay]= useState(null); // day string or null
  const [mealSearch,   setMealSearch]   = useState("");
  const [editingNote,  setEditingNote]  = useState(null);
  const [noteText,     setNoteText]     = useState("");
  const [showAddMeal,  setShowAddMeal]  = useState(false);
  const [mName, setMName] = useState(""); const [mDiff, setMDiff] = useState("involved");
  const [mNote, setMNote] = useState(""); const [mIngs, setMIngs] = useState(""); const [mErr, setMErr] = useState("");
  const [showAddSide,  setShowAddSide]  = useState(false);
  const [sName, setSName] = useState(""); const [sIngs, setSIngs] = useState(""); const [sErr, setSErr] = useState("");
  const [editingSide,  setEditingSide]  = useState(null);
  const [editSideName, setEditSideName] = useState("");
  const [editSideIngs, setEditSideIngs] = useState("");

  const isWriting = useRef(false);
  const lastSeenAt = useRef(null);

  // ── Apply a snapshot from Firebase to local state ──
  const applySnapshot = useCallback((snap, fromRemote, currentUser) => {
    if (!snap) return;
    if (snap.meals)    setMeals(snap.meals);
    if (snap.sides)    setSides(snap.sides);
    if (snap.plan)     setPlan(snap.plan);
    if (snap.dayTypes) setDayTypes(snap.dayTypes);
    if (snap.busyDays) setBusyDays(snap.busyDays);
    if (snap.checked)  setChecked(snap.checked);
    if (snap.generated !== undefined) setGenerated(snap.generated);
    setLastEditedBy(snap.lastEditedBy || null);
    setLastEditedAt(snap.lastEditedAt || null);
    if (fromRemote && snap.lastEditedBy && snap.lastEditedBy !== currentUser && snap.lastEditedAt !== lastSeenAt.current) {
      setIncomingAlert({ by: snap.lastEditedBy, at: snap.lastEditedAt });
      lastSeenAt.current = snap.lastEditedAt;
    }
  }, []);

  // ── Subscribe to Firebase real-time updates ──
  useEffect(() => {
    const dbRef = ref(db, DB_KEY);
    const unsub = onValue(dbRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        setReady(true);
        setSyncStatus("synced");
        return;
      }
      if (!isWriting.current) {
        applySnapshot(data, ready, userName);
      }
      setReady(true);
      setSyncStatus("synced");
    });
    return () => unsub();
  }, []);  // eslint-disable-line

  // ── Write full state to Firebase ──
  const save = useCallback(async (patch, editorName) => {
    isWriting.current = true;
    setSyncStatus("saving");
    try {
      const snap = await get(ref(db, DB_KEY));
      const existing = snap.val() || {};
      const next = {
        ...DEFAULT_STATE, ...existing,
        meals, sides, plan, dayTypes, busyDays, checked, generated,
        ...patch,
        lastEditedBy: editorName,
        lastEditedAt: Date.now(),
      };
      lastSeenAt.current = next.lastEditedAt;
      await set(ref(db, DB_KEY), next);
      setLastEditedBy(next.lastEditedBy);
      setLastEditedAt(next.lastEditedAt);
      setSyncStatus("synced");
    } catch (e) {
      console.error(e);
      setSyncStatus("error");
    } finally {
      setTimeout(() => { isWriting.current = false; }, 500);
    }
  }, [meals, sides, plan, dayTypes, busyDays, checked, generated]);

  const saveAs = (patch) => save(patch, userName);

  const chooseUser = (name) => {
    const n = name.trim();
    setUserName(n);
    localStorage.setItem("mealplanner-username", n);
  };

  // ── Name picker ──
  if (!userName) {
    return (
      <div style={{ minHeight:"100vh", background:"#0c1018", display:"flex", alignItems:"center", justifyContent:"center", padding:24, fontFamily:"Georgia, serif" }}>
        <div style={{ maxWidth:340, width:"100%", textAlign:"center" }}>
          <div style={{ fontSize:48, marginBottom:16 }}>🍽</div>
          <div style={{ fontSize:22, fontWeight:700, color:"#f9fafb", marginBottom:6 }}>Weekly Table</div>
          <div style={{ fontSize:14, color:"#6b7280", marginBottom:32 }}>Who is using the app?</div>
          <input value={nameInput} onChange={e=>setNameInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&nameInput.trim())chooseUser(nameInput);}} placeholder="Your name (e.g. Alex)" style={{...iStyle, textAlign:"center", fontSize:16, marginBottom:12}} autoFocus/>
          <button onClick={()=>{if(nameInput.trim())chooseUser(nameInput);}} style={{ width:"100%", padding:"12px", borderRadius:10, border:"none", background:"linear-gradient(135deg,#059669,#047857)", color:"#fff", fontSize:15, fontFamily:"inherit", fontWeight:700, cursor:"pointer" }}>
            Open Planner
          </button>
          <p style={{ fontSize:11, color:"#374151", marginTop:16 }}>Your name is saved on this device — you only need to enter it once.</p>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div style={{ minHeight:"100vh", background:"#0c1018", display:"flex", alignItems:"center", justifyContent:"center" }}>
        <div style={{ textAlign:"center", color:"#4b5563", fontFamily:"Georgia, serif" }}>
          <div style={{ fontSize:36, marginBottom:12 }}>🔄</div>
          <div>Loading shared plan...</div>
        </div>
      </div>
    );
  }

  const grocery      = buildGrocery(plan, dayTypes);
  const totalItems   = Object.values(grocery).flat().length;
  const checkedCount = Object.values(checked).filter(Boolean).length;
  const quickCount   = meals.filter(m=>m.diff==="quick").length;
  const involvedCount= meals.filter(m=>m.diff==="involved").length;

  // ── Planner actions ──
  const regen = () => {
    const p = generatePlan(busyDays, dayTypes, meals, sides);
    setPlan(p); setChecked({}); setGenerated(true);
    saveAs({ plan:p, checked:{}, generated:true });
  };

  const setDayType = (day, type) => {
    const nd = { ...dayTypes, [day]:type };
    setDayTypes(nd); setDayPickerOpen(null);
    saveAs({ dayTypes:nd });
  };

  const toggleBusy = (day) => {
    if (dayTypes[day] !== "home") return;
    const nb = busyDays.includes(day) ? busyDays.filter(x=>x!==day) : [...busyDays, day];
    setBusyDays(nb); saveAs({ busyDays:nb });
  };

  const swapMeal = (day) => {
    const isBusy = busyDays.includes(day);
    const usedIds = new Set(Object.entries(plan).filter(([d])=>d!==day).map(([,e])=>e?.meal?.id).filter(Boolean));
    let pool = meals.filter(m=>!usedIds.has(m.id)&&m.id!==plan[day]?.meal?.id);
    if (isBusy) { const q=pool.filter(m=>m.diff==="quick"); if(q.length) pool=q; }
    if (!pool.length) return;
    const newMeal = pool[Math.floor(Math.random()*pool.length)];
    const np = { ...plan, [day]:{ ...plan[day], meal:newMeal } };
    setPlan(np); saveAs({ plan:np });
  };

  const swapSide = (day) => {
    const opts = sides.filter(s=>s.id!==plan[day]?.side?.id);
    if (!opts.length) return;
    const ns = opts[Math.floor(Math.random()*opts.length)];
    const np = { ...plan, [day]:{ ...plan[day], side:ns } };
    setPlan(np); saveAs({ plan:np });
  };

  const pickMeal = (day, meal) => {
    const np = { ...plan, [day]: { ...(plan[day] || {}), meal } };
    setPlan(np); saveAs({ plan:np });
    setMealPickerDay(null); setMealSearch("");
  };

  const removeSideFromDay = (day) => {
    const np = { ...plan, [day]:{ ...plan[day], side:null } };
    setPlan(np); saveAs({ plan:np });
  };

  const toggleChecked = (name) => {
    const nc = { ...checked, [name]:!checked[name] };
    setChecked(nc); saveAs({ checked:nc });
  };

  // ── Library actions ──
  const toggleDiff = (id) => {
    const nm = meals.map(m=>m.id===id?{...m,diff:m.diff==="quick"?"involved":"quick"}:m);
    setMeals(nm); saveAs({ meals:nm });
  };
  const saveNote = (id) => {
    const nm = meals.map(m=>m.id===id?{...m,note:noteText}:m);
    setMeals(nm); saveAs({ meals:nm }); setEditingNote(null); setNoteText("");
  };
  const saveMeal = () => {
    if (!mName.trim()) { setMErr("Enter a meal name."); return; }
    const ings = mIngs.split(",").map(s=>s.trim().toLowerCase()).filter(Boolean);
    if (!ings.length) { setMErr("Add at least one ingredient."); return; }
    const nm = [...meals, { id:Date.now(), name:mName.trim(), diff:mDiff, note:mNote.trim(), ingredients:ings }];
    setMeals(nm); saveAs({ meals:nm });
    setMName(""); setMDiff("involved"); setMNote(""); setMIngs(""); setMErr(""); setShowAddMeal(false);
  };
  const saveSide = () => {
    if (!sName.trim()) { setSErr("Enter a side dish name."); return; }
    const ings = sIngs.split(",").map(s=>s.trim().toLowerCase()).filter(Boolean);
    if (!ings.length) { setSErr("Add at least one ingredient."); return; }
    const ns = [...sides, { id:Date.now(), name:sName.trim(), ingredients:ings }];
    setSides(ns); saveAs({ sides:ns });
    setSName(""); setSIngs(""); setSErr(""); setShowAddSide(false);
  };
  const startEditSide = (side) => { setEditingSide(side.id); setEditSideName(side.name); setEditSideIngs(side.ingredients.join(", ")); setShowAddSide(false); };
  const saveEditSide = (id) => {
    const ings = editSideIngs.split(",").map(s=>s.trim().toLowerCase()).filter(Boolean);
    if (!editSideName.trim()||!ings.length) return;
    const ns = sides.map(s=>s.id===id?{...s,name:editSideName.trim(),ingredients:ings}:s);
    setSides(ns); saveAs({ sides:ns }); setEditingSide(null);
  };
  const deleteSide = (id) => {
    const ns = sides.filter(s=>s.id!==id);
    const np = Object.fromEntries(Object.entries(plan).map(([day,entry])=>[day,entry&&entry.side?.id===id?{...entry,side:null}:entry]));
    setSides(ns); setPlan(np); saveAs({ sides:ns, plan:np });
  };

  return (
    <div style={{ minHeight:"100vh", background:"#0c1018", fontFamily:"Georgia, serif", color:"#e8e4dc" }}
      onClick={()=>dayPickerOpen&&setDayPickerOpen(null)}>

      {/* Incoming change alert */}
      {incomingAlert && (
        <div onClick={()=>setIncomingAlert(null)} style={{ position:"fixed", top:70, left:"50%", transform:"translateX(-50%)", zIndex:999, background:"#1e3a2f", border:"1px solid #34d399", borderRadius:10, padding:"10px 18px", fontSize:13, color:"#34d399", cursor:"pointer", whiteSpace:"nowrap", boxShadow:"0 4px 20px rgba(0,0,0,0.5)" }}>
          🔄 {incomingAlert.by} updated the plan — tap to dismiss
        </div>
      )}

      {/* HEADER */}
      <div style={{ background:"#0f1623", borderBottom:"1px solid #1a2335", padding:"16px 16px 0", position:"sticky", top:0, zIndex:100 }}>
        <div style={{ maxWidth:760, margin:"0 auto" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
            <div>
              <div style={{ fontSize:20, fontWeight:700, color:"#f9fafb" }}>🍽 Weekly Table</div>
              <div style={{ fontSize:11, color:"#374151", fontFamily:"monospace", letterSpacing:"0.08em" }}>
                {quickCount} <span style={{color:QUICK_COLOR}}>QUICK</span> · {involvedCount} <span style={{color:INVOL_COLOR}}>INVOLVED</span> · {sides.length} SIDES
              </div>
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ display:"flex", alignItems:"center", gap:6, justifyContent:"flex-end" }}>
                <div style={{ width:7, height:7, borderRadius:"50%", background:syncStatus==="synced"?"#34d399":syncStatus==="saving"?"#f59e0b":"#f87171", flexShrink:0 }}/>
                <span style={{ fontSize:11, color:"#6b7280", fontFamily:"monospace" }}>{syncStatus==="saving"?"saving…":syncStatus==="error"?"offline":"live"}</span>
                <button onClick={()=>{localStorage.removeItem("mealplanner-username");setUserName(null);}} style={{ fontSize:11, color:"#4b5563", background:"rgba(255,255,255,0.05)", border:"1px solid #2a3347", borderRadius:12, padding:"2px 8px", cursor:"pointer", fontFamily:"inherit" }}>{userName}</button>
              </div>
              {lastEditedBy&&lastEditedAt&&(
                <div style={{ fontSize:10, color:"#374151", marginTop:2 }}>last edit: <span style={{color:"#6b7280"}}>{lastEditedBy}</span> · {timeAgo(lastEditedAt)}</div>
              )}
            </div>
          </div>
          <div style={{ display:"flex", marginTop:10 }}>
            {[["planner","📅 Plan"],["grocery",`🛒 Groceries${checkedCount>0?` (${checkedCount}/${totalItems})`:""}`],["manage","📋 Library"]].map(([k,lbl])=>(
              <button key={k} onClick={()=>setView(k)} style={{ padding:"8px 14px", fontSize:13, fontFamily:"inherit", background:view===k?"#111827":"transparent", color:view===k?"#e8e4dc":"#6b7280", border:"none", borderBottom:view===k?"2px solid #34d399":"2px solid transparent", cursor:"pointer" }}>{lbl}</button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth:760, margin:"0 auto", padding:"20px 16px 56px" }}>

        {/* ══ PLANNER ══ */}
        {view==="planner" && <>
          <div style={{ background:"#0f1623", border:"1px solid #1a2335", borderRadius:12, padding:"14px 18px", marginBottom:14 }}>
            <div style={{ fontSize:11, color:"#6b7280", letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:10, fontFamily:"monospace" }}>Configure each day</div>
            <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
              {DAYS.map(day => {
                const dt=dayTypes[day], dtc=DAY_TYPE_CONFIG[dt], isBusy=busyDays.includes(day), isOpen=dayPickerOpen===day;
                return (
                  <div key={day} style={{ display:"flex", alignItems:"center", gap:8, position:"relative" }}>
                    <button onClick={e=>{e.stopPropagation();toggleBusy(day);}} style={{ padding:"4px 10px", borderRadius:16, fontSize:12, fontFamily:"inherit", cursor:dt==="home"?"pointer":"default", border:`1px solid ${dt==="home"&&isBusy?"#f97316":"#2a3347"}`, background:dt==="home"&&isBusy?"rgba(249,115,22,0.1)":"transparent", color:dt==="home"&&isBusy?"#fb923c":"#4b5563", minWidth:42, flexShrink:0 }}>
                      {dt==="home"&&isBusy?"⚡ ":""}{day.slice(0,3)}
                    </button>
                    <button onClick={e=>{e.stopPropagation();setDayPickerOpen(isOpen?null:day);}} style={{ display:"flex", alignItems:"center", gap:6, padding:"5px 12px", borderRadius:20, fontSize:12, fontFamily:"inherit", cursor:"pointer", border:`1px solid ${dtc.border}`, background:dtc.bg, color:dtc.color, fontWeight:600 }}>
                      {dtc.icon} {dtc.label} <span style={{fontSize:10,opacity:0.5}}>▾</span>
                    </button>
                    {isOpen && (
                      <div onClick={e=>e.stopPropagation()} style={{ position:"absolute", left:0, top:"calc(100% + 4px)", zIndex:200, background:"#1a2335", border:"1px solid #2a3347", borderRadius:10, padding:"6px", display:"flex", flexDirection:"column", gap:4, minWidth:180, boxShadow:"0 8px 24px rgba(0,0,0,0.5)" }}>
                        {Object.entries(DAY_TYPE_CONFIG).map(([type,cfg])=>(
                          <button key={type} onClick={()=>setDayType(day,type)} style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 12px", borderRadius:7, border:"none", cursor:"pointer", fontFamily:"inherit", fontSize:13, background:dt===type?"rgba(255,255,255,0.07)":"transparent", color:dt===type?cfg.color:"#9ca3af", fontWeight:dt===type?700:400, textAlign:"left" }}>
                            <span style={{fontSize:16}}>{cfg.icon}</span>
                            <div><div style={{fontSize:13,fontWeight:600,color:dt===type?cfg.color:"#e8e4dc"}}>{cfg.label}</div><div style={{fontSize:10,color:"#4b5563"}}>{type==="home"?"Cook at home":type==="eatout"?"No groceries needed":"Order in tonight"}</div></div>
                            {dt===type&&<span style={{marginLeft:"auto",color:cfg.color}}>✓</span>}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{fontSize:11,color:"#374151",marginTop:10}}>⚡ = busy night · 🍽 = eating out · 🍕 = pizza night</div>
          </div>

          <button onClick={regen} style={{ width:"100%", padding:"13px", borderRadius:10, border:"none", background:"linear-gradient(135deg,#059669,#047857)", color:"#fff", fontSize:15, fontFamily:"inherit", fontWeight:700, cursor:"pointer", marginBottom:20, boxShadow:"0 4px 18px rgba(5,150,105,0.28)" }}>
            ✨ {generated?"Re-Generate Smart Plan":"Generate This Week's Plan"}
          </button>

          {generated ? (
            <>
              {/* ── Meal Picker Modal ── */}
              {mealPickerDay && (
                <div onClick={()=>{setMealPickerDay(null);setMealSearch("");}} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", zIndex:300, display:"flex", alignItems:"flex-end", justifyContent:"center" }}>
                  <div onClick={e=>e.stopPropagation()} style={{ background:"#111827", borderRadius:"16px 16px 0 0", width:"100%", maxWidth:760, maxHeight:"75vh", display:"flex", flexDirection:"column", boxShadow:"0 -8px 40px rgba(0,0,0,0.6)" }}>
                    {/* Modal header */}
                    <div style={{ padding:"16px 18px 10px", borderBottom:"1px solid #1a2335", flexShrink:0 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                        <div style={{ fontSize:15, fontWeight:700, color:"#f1f5f9" }}>Choose meal for {mealPickerDay}</div>
                        <button onClick={()=>{setMealPickerDay(null);setMealSearch("");}} style={{ background:"transparent", border:"none", color:"#6b7280", fontSize:20, cursor:"pointer", padding:"0 4px" }}>✕</button>
                      </div>
                      <input
                        value={mealSearch}
                        onChange={e=>setMealSearch(e.target.value)}
                        placeholder="Search meals..."
                        autoFocus
                        style={{...iStyle, fontSize:14}}
                      />
                    </div>
                    {/* Meal list */}
                    <div style={{ overflowY:"auto", padding:"8px 12px 24px" }}>
                      {["quick","involved"].map(diff => {
                        const group = meals.filter(m =>
                          m.diff === diff &&
                          m.name.toLowerCase().includes(mealSearch.toLowerCase())
                        );
                        if (!group.length) return null;
                        return (
                          <div key={diff} style={{ marginBottom:16 }}>
                            <div style={{ fontSize:11, fontFamily:"monospace", letterSpacing:"0.1em", color: diff==="quick"?QUICK_COLOR:INVOL_COLOR, textTransform:"uppercase", padding:"8px 4px 6px", borderBottom:"1px solid #1a2335", marginBottom:6 }}>
                              {diff==="quick"?"⚡ Quick":"🕐 Involved"}
                            </div>
                            {group.map(meal => {
                              const isCurrentMeal = plan[mealPickerDay]?.meal?.id === meal.id;
                              return (
                                <button key={meal.id} onClick={()=>pickMeal(mealPickerDay, meal)} style={{
                                  width:"100%", textAlign:"left", padding:"10px 12px", borderRadius:8, marginBottom:4,
                                  border:`1px solid ${isCurrentMeal?"rgba(52,211,153,0.4)":"#1a2335"}`,
                                  background: isCurrentMeal?"rgba(52,211,153,0.08)":"transparent",
                                  cursor:"pointer", fontFamily:"inherit",
                                }}>
                                  <div style={{ fontSize:14, color: isCurrentMeal?"#34d399":"#e8e4dc", fontWeight: isCurrentMeal?700:500 }}>
                                    {meal.name} {isCurrentMeal&&"✓"}
                                  </div>
                                  {meal.note && <div style={{ fontSize:11, color:"#6b7280", marginTop:2, fontStyle:"italic" }}>📌 {meal.note}</div>}
                                  <div style={{ fontSize:11, color:"#374151", marginTop:2 }}>
                                    {meal.ingredients.slice(0,4).join(", ")}{meal.ingredients.length>4?"…":""}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        );
                      })}
                      {meals.filter(m=>m.name.toLowerCase().includes(mealSearch.toLowerCase())).length===0 && (
                        <div style={{ textAlign:"center", padding:"32px 0", color:"#4b5563", fontSize:13 }}>No meals match "{mealSearch}"</div>
                      )}
                    </div>
                  </div>
                </div>
              )}
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {DAYS.map(day => {
                  const dt=dayTypes[day], dtc=DAY_TYPE_CONFIG[dt], entry=plan[day], isBusy=busyDays.includes(day);
                  if (dt!=="home") return (
                    <div key={day} style={{ background:dtc.bg, border:`1px solid ${dtc.border}`, borderLeft:`3px solid ${dtc.color}`, borderRadius:10, padding:"14px 16px", display:"flex", alignItems:"center", gap:12 }}>
                      <div style={{minWidth:58}}><div style={{fontSize:10,fontFamily:"monospace",color:"#4b5563"}}>{day.slice(0,3).toUpperCase()}</div></div>
                      <div><div style={{fontSize:20}}>{dtc.icon}</div><div style={{fontSize:15,fontWeight:700,color:dtc.color}}>{dtc.label}</div><div style={{fontSize:11,color:"#4b5563",marginTop:2}}>No groceries needed</div></div>
                    </div>
                  );
                  if (!entry) return (
                    <div key={day} style={{ background:"#0f1623", border:"1px solid #1a2335", borderLeft:"3px solid #374151", borderRadius:10, padding:"12px 14px", display:"flex", alignItems:"center", gap:12 }}>
                      <div style={{minWidth:58}}><div style={{fontSize:10,fontFamily:"monospace",color:"#374151"}}>{day.slice(0,3).toUpperCase()}</div></div>
                      <div style={{flex:1,color:"#374151",fontSize:13,fontStyle:"italic"}}>No meal assigned</div>
                      <button onClick={()=>{setMealPickerDay(day);setMealSearch("");}} style={{background:"transparent",border:"1px solid #2a3347",borderRadius:6,color:"#6b7280",padding:"4px 10px",fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>Choose</button>
                    </div>
                  );
                  const {meal,side}=entry, isQ=meal.diff==="quick", dc=isQ?QUICK_COLOR:INVOL_COLOR;
                  return (
                    <div key={day} style={{ background:"#0f1623", border:"1px solid #1a2335", borderLeft:`3px solid ${dc}`, borderRadius:10, overflow:"hidden" }}>
                      <div style={{ padding:"12px 14px", display:"flex", alignItems:"flex-start", gap:12 }}>
                        <div style={{minWidth:58,paddingTop:2}}><div style={{fontSize:10,fontFamily:"monospace",color:"#374151"}}>{isBusy&&<span style={{color:"#fb923c"}}>⚡</span>} {day.slice(0,3).toUpperCase()}</div></div>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{fontSize:15,fontWeight:600,color:"#f1f5f9",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{meal.name}</div>
                          <div style={{display:"flex",alignItems:"center",gap:8,marginTop:4,flexWrap:"wrap"}}>
                            <DiffBadge diff={meal.diff}/>
                            {meal.note&&<span style={{fontSize:11,color:"#6b7280",fontStyle:"italic"}}>— {meal.note}</span>}
                          </div>
                        </div>
                        <button onClick={()=>swapMeal(day)} style={{background:"transparent",border:"1px solid #2a3347",borderRadius:6,color:"#6b7280",padding:"4px 9px",fontSize:14,cursor:"pointer",flexShrink:0}} title="Random swap">↻</button>
                        <button onClick={()=>{setMealPickerDay(day);setMealSearch("");}} style={{background:"transparent",border:"1px solid #2a3347",borderRadius:6,color:"#6b7280",padding:"4px 9px",fontSize:12,cursor:"pointer",flexShrink:0,fontFamily:"inherit"}} title="Choose meal">Choose</button>
                      </div>
                      <div style={{borderTop:"1px solid #1a2335",padding:"7px 14px 7px 84px",display:"flex",alignItems:"center",gap:8,background:"rgba(255,255,255,0.013)"}}>
                        <span style={{fontSize:10,color:"#374151",fontFamily:"monospace",flexShrink:0}}>SIDE</span>
                        {side?(<><span style={{fontSize:13,color:"#9ca3af",flex:1}}>🥗 {side.name}</span><button onClick={()=>swapSide(day)} style={{background:"transparent",border:"1px solid #1e2a3a",borderRadius:5,color:"#4b5563",padding:"3px 7px",fontSize:12,cursor:"pointer"}}>↻</button><button onClick={()=>removeSideFromDay(day)} style={{background:"transparent",border:"none",color:"#374151",padding:"3px 5px",fontSize:12,cursor:"pointer"}}>✕</button></>):(
                          <button onClick={()=>swapSide(day)} style={{background:"transparent",border:"1px dashed #2a3347",borderRadius:5,color:"#4b5563",padding:"3px 10px",fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>+ Add side</button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{marginTop:16,background:"rgba(52,211,153,0.04)",border:"1px solid rgba(52,211,153,0.14)",borderRadius:10,padding:"10px 15px",display:"flex",gap:10,alignItems:"center"}}>
                <span>♻️</span><div style={{fontSize:12,color:"#4b5563"}}>Every home meal is unique this week. Groceries only include home-cooked days.</div>
              </div>
            </>
          ) : (
            <div style={{textAlign:"center",padding:"48px 20px",color:"#374151"}}>
              <div style={{fontSize:44,marginBottom:12}}>📅</div>
              <div style={{fontSize:14}}>Press the button to build your week.</div>
              <div style={{fontSize:12,marginTop:6,color:"#2a3347"}}>Changes sync instantly to all family members.</div>
            </div>
          )}
        </>}

        {/* ══ GROCERY ══ */}
        {view==="grocery" && <>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <div><div style={{fontSize:18,fontWeight:700,color:"#f1f5f9"}}>Grocery List</div><div style={{fontSize:12,color:"#4b5563",marginTop:2}}>{totalItems} items · {checkedCount} checked off</div></div>
            {checkedCount>0&&<button onClick={()=>{setChecked({});saveAs({checked:{}});}} style={{background:"transparent",border:"1px solid #2a3347",color:"#6b7280",padding:"5px 12px",borderRadius:6,fontSize:12,fontFamily:"inherit",cursor:"pointer"}}>Clear all</button>}
          </div>
          {totalItems>0&&<div style={{height:4,background:"#1a2335",borderRadius:2,overflow:"hidden",marginBottom:20}}><div style={{height:"100%",width:`${(checkedCount/totalItems)*100}%`,background:"linear-gradient(90deg,#34d399,#059669)",borderRadius:2,transition:"width 0.3s"}}/></div>}
          {totalItems===0&&<div style={{textAlign:"center",padding:"40px 20px",color:"#4b5563"}}><div style={{fontSize:36,marginBottom:10}}>🛒</div><div>Generate a meal plan first.</div><button onClick={()=>setView("planner")} style={{marginTop:14,padding:"9px 20px",background:"#059669",border:"none",borderRadius:8,color:"#fff",fontFamily:"inherit",fontSize:13,cursor:"pointer"}}>Go to Planner</button></div>}
          {Object.entries(grocery).map(([cat,items])=>!items.length?null:(
            <div key={cat} style={{marginBottom:20}}>
              <div style={{fontSize:11,fontFamily:"monospace",letterSpacing:"0.14em",color:"#374151",textTransform:"uppercase",marginBottom:8,paddingBottom:5,borderBottom:"1px solid #1a2335"}}>{CAT_ICON[cat]} {cat}</div>
              <div style={{display:"flex",flexDirection:"column",gap:4}}>
                {items.sort((a,b)=>b.count-a.count).map(item=>{
                  const on=checked[item.name], isSideOnly=item.meals.every(m=>m.endsWith("(side)"));
                  return (<div key={item.name} onClick={()=>toggleChecked(item.name)} style={{display:"flex",alignItems:"center",gap:11,padding:"9px 13px",borderRadius:8,cursor:"pointer",background:on?"rgba(52,211,153,0.04)":"#0f1623",border:`1px solid ${on?"rgba(52,211,153,0.14)":"#1a2335"}`,opacity:on?0.5:1,transition:"all 0.15s"}}>
                    <div style={{width:17,height:17,borderRadius:4,border:`2px solid ${on?"#34d399":"#2a3347"}`,background:on?"#34d399":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:10,color:"#0c1018",fontWeight:800}}>{on?"✓":""}</div>
                    <span style={{flex:1,fontSize:14,color:on?"#4b5563":"#e8e4dc",textDecoration:on?"line-through":"none",textTransform:"capitalize"}}>{item.name}</span>
                    {isSideOnly&&<span style={{fontSize:10,fontFamily:"monospace",color:"#60a5fa",background:"rgba(96,165,250,0.1)",padding:"2px 6px",borderRadius:10,flexShrink:0}}>side</span>}
                    {item.count>1&&<span style={{fontSize:10,fontFamily:"monospace",color:"#34d399",background:"rgba(52,211,153,0.1)",padding:"2px 7px",borderRadius:10,flexShrink:0}}>x{item.count}</span>}
                  </div>);
                })}
              </div>
            </div>
          ))}
        </>}

        {/* ══ LIBRARY ══ */}
        {view==="manage" && <>
          <div style={{fontSize:18,fontWeight:700,color:"#f1f5f9",marginBottom:4}}>Meal Library</div>
          <div style={{fontSize:12,color:"#4b5563",marginBottom:14}}>Tap <span style={{color:QUICK_COLOR}}>⚡ Quick</span> / <span style={{color:INVOL_COLOR}}>🕐 Involved</span> to reclassify any meal.</div>
          <div style={{display:"flex",marginBottom:20,borderBottom:"1px solid #1a2335"}}>
            {[["meals",`🍖 Mains (${meals.length})`],["sides",`🥗 Sides (${sides.length})`]].map(([k,lbl])=>(
              <button key={k} onClick={()=>setLibTab(k)} style={{padding:"8px 16px",fontSize:13,fontFamily:"inherit",background:"transparent",color:libTab===k?"#e8e4dc":"#6b7280",border:"none",borderBottom:libTab===k?"2px solid #fb923c":"2px solid transparent",cursor:"pointer",marginBottom:-1}}>{lbl}</button>
            ))}
          </div>

          {libTab==="meals" && <>
            <div style={{display:"flex",justifyContent:"flex-end",marginBottom:14}}>
              <button onClick={()=>setShowAddMeal(p=>!p)} style={{padding:"8px 16px",borderRadius:8,border:"1px solid #34d399",background:showAddMeal?"rgba(52,211,153,0.1)":"transparent",color:"#34d399",fontFamily:"inherit",fontSize:13,cursor:"pointer",fontWeight:600}}>{showAddMeal?"✕ Cancel":"+ Add Meal"}</button>
            </div>
            {showAddMeal&&(<div style={{background:"#0f1623",border:"1px solid #34d399",borderRadius:12,padding:"18px",marginBottom:20}}>
              <div style={{fontSize:14,fontWeight:600,color:"#34d399",marginBottom:14}}>New Main Meal</div>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                <input value={mName} onChange={e=>setMName(e.target.value)} placeholder="Meal name" style={iStyle}/>
                <select value={mDiff} onChange={e=>setMDiff(e.target.value)} style={iStyle}><option value="quick">Quick — fine on busy nights</option><option value="involved">Involved — needs time / energy</option></select>
                <input value={mNote} onChange={e=>setMNote(e.target.value)} placeholder="Why it's quick, e.g. Crock pot all day" style={iStyle}/>
                <input value={mIngs} onChange={e=>setMIngs(e.target.value)} placeholder="Ingredients: chicken, rice, garlic..." style={iStyle}/>
                <div style={{fontSize:11,color:"#4b5563"}}>Separate ingredients with commas.</div>
                {mErr&&<div style={{fontSize:12,color:"#f87171"}}>{mErr}</div>}
                <button onClick={saveMeal} style={{padding:"10px",borderRadius:8,border:"none",background:"#059669",color:"#fff",fontFamily:"inherit",fontSize:14,fontWeight:700,cursor:"pointer"}}>Save Meal</button>
              </div>
            </div>)}
            {[["quick","⚡ Quick Meals","Can do on busy nights"],["involved","🕐 Involved Meals","Need time or energy"]].map(([diff,heading,sub])=>{
              const group=meals.filter(m=>m.diff===diff); if(!group.length) return null;
              return (<div key={diff} style={{marginBottom:22}}>
                <div style={{marginBottom:8,paddingBottom:6,borderBottom:"1px solid #1a2335"}}><span style={{fontSize:13,fontWeight:700,color:diff==="quick"?QUICK_COLOR:INVOL_COLOR}}>{heading}</span><span style={{fontSize:11,color:"#374151",marginLeft:8}}>{sub} · {group.length} meals</span></div>
                <div style={{display:"flex",flexDirection:"column",gap:6}}>
                  {group.map(meal=>(<div key={meal.id} style={{background:"#0f1623",border:"1px solid #1a2335",borderRadius:10,padding:"11px 14px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{flex:1,minWidth:0}}><div style={{fontSize:14,color:"#e8e4dc",fontWeight:600}}>{meal.name}</div></div>
                      <DiffToggle diff={meal.diff} onChange={()=>toggleDiff(meal.id)}/>
                      {meal.id>27&&<button onClick={()=>{const nm=meals.filter(m=>m.id!==meal.id);setMeals(nm);saveAs({meals:nm});}} style={{background:"transparent",border:"1px solid #2a3347",borderRadius:5,color:"#6b7280",padding:"3px 8px",fontSize:13,cursor:"pointer"}}>✕</button>}
                    </div>
                    <div style={{marginTop:7}}>
                      {editingNote===meal.id?(<div style={{display:"flex",gap:6,alignItems:"center"}}>
                        <input value={noteText} onChange={e=>setNoteText(e.target.value)} placeholder="e.g. Pre-prepped and frozen, crock pot all day" style={{...iStyle,fontSize:12,padding:"5px 9px",flex:1}}/>
                        <button onClick={()=>saveNote(meal.id)} style={{background:"#059669",border:"none",borderRadius:6,color:"#fff",padding:"5px 10px",fontSize:12,cursor:"pointer",fontFamily:"inherit",fontWeight:600,flexShrink:0}}>Save</button>
                        <button onClick={()=>setEditingNote(null)} style={{background:"transparent",border:"1px solid #2a3347",borderRadius:6,color:"#6b7280",padding:"5px 8px",fontSize:12,cursor:"pointer",flexShrink:0}}>✕</button>
                      </div>):meal.note?(<div style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:11,color:"#6b7280",fontStyle:"italic",flex:1}}>📌 {meal.note}</span><button onClick={()=>{setEditingNote(meal.id);setNoteText(meal.note);}} style={{background:"transparent",border:"none",color:"#374151",fontSize:11,cursor:"pointer",padding:"2px 4px"}}>✏️</button></div>):(<button onClick={()=>{setEditingNote(meal.id);setNoteText("");}} style={{background:"transparent",border:"none",color:"#2a3347",fontSize:11,cursor:"pointer",padding:0,fontFamily:"inherit"}}>+ Add note</button>)}
                    </div>
                    <div style={{fontSize:11,color:"#2a3347",marginTop:5}}>{meal.ingredients.slice(0,5).join(", ")}{meal.ingredients.length>5?` +${meal.ingredients.length-5} more`:""}</div>
                  </div>))}
                </div>
              </div>);
            })}
          </>}

          {libTab==="sides" && <>
            <div style={{display:"flex",justifyContent:"flex-end",marginBottom:14}}>
              <button onClick={()=>{setShowAddSide(p=>!p);setEditingSide(null);}} style={{padding:"8px 16px",borderRadius:8,border:"1px solid #fb923c",background:showAddSide?"rgba(251,146,60,0.1)":"transparent",color:"#fb923c",fontFamily:"inherit",fontSize:13,cursor:"pointer",fontWeight:600}}>{showAddSide?"✕ Cancel":"+ Add Side Dish"}</button>
            </div>
            {showAddSide&&(<div style={{background:"#0f1623",border:"1px solid #fb923c",borderRadius:12,padding:"18px",marginBottom:20}}>
              <div style={{fontSize:14,fontWeight:600,color:"#fb923c",marginBottom:14}}>New Side Dish</div>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                <input value={sName} onChange={e=>setSName(e.target.value)} placeholder="Side dish name" style={iStyle}/>
                <input value={sIngs} onChange={e=>setSIngs(e.target.value)} placeholder="Ingredients: broccoli, olive oil, garlic..." style={iStyle}/>
                <div style={{fontSize:11,color:"#4b5563"}}>Separate with commas.</div>
                {sErr&&<div style={{fontSize:12,color:"#f87171"}}>{sErr}</div>}
                <button onClick={saveSide} style={{padding:"10px",borderRadius:8,border:"none",background:"#d97706",color:"#fff",fontFamily:"inherit",fontSize:14,fontWeight:700,cursor:"pointer"}}>Save Side Dish</button>
              </div>
            </div>)}
            <div style={{display:"flex",flexDirection:"column",gap:6}}>
              {sides.map(side=>(<div key={side.id} style={{background:"#0f1623",border:"1px solid #1a2335",borderRadius:10,overflow:"hidden"}}>
                {editingSide===side.id?(<div style={{padding:"12px 14px",display:"flex",flexDirection:"column",gap:8}}>
                  <input value={editSideName} onChange={e=>setEditSideName(e.target.value)} style={{...iStyle,fontSize:13}} placeholder="Side dish name"/>
                  <input value={editSideIngs} onChange={e=>setEditSideIngs(e.target.value)} style={{...iStyle,fontSize:12}} placeholder="Ingredients (comma-separated)"/>
                  <div style={{display:"flex",gap:8}}>
                    <button onClick={()=>saveEditSide(side.id)} style={{flex:1,padding:"8px",borderRadius:7,border:"none",background:"#059669",color:"#fff",fontFamily:"inherit",fontSize:13,fontWeight:700,cursor:"pointer"}}>Save</button>
                    <button onClick={()=>setEditingSide(null)} style={{padding:"8px 14px",borderRadius:7,border:"1px solid #2a3347",background:"transparent",color:"#6b7280",fontFamily:"inherit",fontSize:13,cursor:"pointer"}}>Cancel</button>
                  </div>
                </div>):(<div style={{padding:"10px 14px",display:"flex",alignItems:"center",gap:10}}>
                  <span style={{fontSize:16}}>🥗</span>
                  <div style={{flex:1,minWidth:0}}><div style={{fontSize:14,color:"#e8e4dc",fontWeight:600}}>{side.name}</div><div style={{fontSize:11,color:"#374151",marginTop:2}}>{side.ingredients.slice(0,4).join(", ")}{side.ingredients.length>4?` +${side.ingredients.length-4} more`:""}</div></div>
                  <button onClick={()=>startEditSide(side)} style={{background:"transparent",border:"1px solid #2a3347",borderRadius:5,color:"#6b7280",padding:"3px 8px",fontSize:12,cursor:"pointer"}}>✏️</button>
                  <button onClick={()=>deleteSide(side.id)} style={{background:"transparent",border:"1px solid #2a3347",borderRadius:5,color:"#6b7280",padding:"3px 8px",fontSize:13,cursor:"pointer"}}>✕</button>
                </div>)}
              </div>))}
            </div>
          </>}
        </>}

      </div>
    </div>
  );
}
