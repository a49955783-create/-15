let insurances = [];
let role = localStorage.getItem("role") || "";

function login(userRole) {
  if (userRole === "admin") {
    let pass = prompt("ادخل كلمة السر:");
    if (pass === "20025") {
      role = "admin"; localStorage.setItem("role","admin"); location.href = "app.html";
    } else { alert("كلمة السر غير صحيحة"); }
  } else {
    role = "viewer"; localStorage.setItem("role","viewer"); location.href = "app.html";
  }
}

function showAddForm(){ document.getElementById("addForm").classList.remove("hidden"); }
function closeAddForm(){ document.getElementById("addForm").classList.add("hidden"); }

function saveInsurance(){
  const name=document.getElementById("nameInput").value.trim();
  const id=document.getElementById("idInput").value.trim();
  const category=document.getElementById("categoryInput").value;
  const expiry=document.getElementById("expiryInput").value;
  const file=document.getElementById("imageInput").files[0];
  if(!name||!id||!expiry){ alert("يرجى ملء جميع الحقول"); return; }
  const reader=new FileReader();
  reader.onload=e=>{ insurances.push({name,id,category,expiry,image:e.target.result}); renderCards(); closeAddForm(); };
  if(file) reader.readAsDataURL(file); else reader.onload({target:{result:"assets/logo.png"}});
}

function renderCards(){
  const container=document.getElementById("cardsContainer"); container.innerHTML="";
  const today=new Date(); let shown=0;
  insurances.forEach((ins,index)=>{
    if(currentFilter!=="all"){
      if(currentFilter==="expired"){
        const daysLeft=(new Date(ins.expiry)-today)/(1000*60*60*24); if(daysLeft>0)return;
      } else if(ins.category!==currentFilter) return;
    }
    if(currentQuery && !(ins.name.toLowerCase().includes(currentQuery) || ins.id.includes(currentQuery))) return;
    shown++;
    const expiryDate=new Date(ins.expiry);
    const diff=Math.ceil((expiryDate-today)/(1000*60*60*24));
    const expired=diff<=0;
    let card=document.createElement("div"); card.className="card"+(expired?" expired":"");
    card.innerHTML=`<img src="${ins.image}" onclick="openImg('${ins.image}')">
      <h3>${ins.name}</h3><p>الرقم الوطني: ${ins.id}</p><p>الفئة: ${translateCategory(ins.category)}</p>
      <p>تاريخ الانتهاء: ${ins.expiry}</p><div class="count">${expired?"❌ منتهي":"⏳ باقي "+diff+" يوم"}</div>
      ${role==="admin"? `<button onclick="editInsurance(${index})">✏️ تعديل</button><button onclick="deleteInsurance(${index})">🗑️ حذف</button>`:""}`;
    container.appendChild(card);
  });
  document.getElementById("noResults").classList.toggle("hidden", shown>0);
}

function translateCategory(c){return c==="silver"?"فضي":c==="gold"?"ذهبي":c==="platinum"?"بلاتيني":"";}
function deleteInsurance(i){ if(confirm("هل تريد حذف التأمين؟")){ insurances.splice(i,1); renderCards(); } }
function deleteAll(){ if(confirm("هل انت متأكد انك تريد حذف جميع التأمينات؟")){ insurances=[]; renderCards(); } }

let currentFilter="all"; let currentQuery="";
function filterCategory(cat){ currentFilter=cat; document.querySelectorAll('.tab').forEach(b=>b.classList.remove('active')); event.target.classList.add('active'); renderCards(); }
function searchInsurance(){ currentQuery=document.getElementById("searchInput").value.trim().toLowerCase(); renderCards(); }

function editInsurance(i){
  const ins=insurances[i];
  document.getElementById("nameInput").value=ins.name;
  document.getElementById("idInput").value=ins.id;
  document.getElementById("categoryInput").value=ins.category;
  document.getElementById("expiryInput").value=ins.expiry;
  showAddForm(); deleteInsurance(i);
}

function openImg(src){ document.getElementById("modalImg").src=src; document.getElementById("imgModal").classList.remove("hidden"); }
function closeImg(){ document.getElementById("imgModal").classList.add("hidden"); }
