const $ = (id) => document.getElementById(id);
const form = $("chatForm"), input = $("promptInput"), messages = $("messages"), welcome = $("welcome");
const sendBtn = $("sendBtn"), historyList = $("historyList");
let chats = JSON.parse(localStorage.getItem("tanishk_ai_chats") || "[]");
let activeChat = null, busy = false;

function save(){ localStorage.setItem("tanishk_ai_chats", JSON.stringify(chats)); renderHistory(); }
function newChat(){ activeChat = {id:Date.now(), title:"New conversation", messages:[]}; chats.unshift(activeChat); save(); messages.innerHTML=""; messages.classList.remove("visible"); welcome.style.display=""; input.focus(); }
function renderHistory(){
  historyList.innerHTML="";
  if(!chats.length){historyList.innerHTML='<p class="empty-history">Your conversations will appear here.</p>';return;}
  chats.slice(0,15).forEach(chat=>{const b=document.createElement("button");b.className="history-item";b.textContent=chat.title;b.onclick=()=>openChat(chat.id);historyList.appendChild(b);});
}
function openChat(id){activeChat=chats.find(c=>c.id===id);if(!activeChat)return;welcome.style.display="none";messages.classList.add("visible");messages.innerHTML="";activeChat.messages.forEach(m=>addMessage(m.role,m.content,false));}
function addMessage(role,content,store=true){
  welcome.style.display="none";messages.classList.add("visible");
  const row=document.createElement("div");row.className="message "+(role==="user"?"user":"assistant");
  const avatar=document.createElement("div");avatar.className="avatar";avatar.textContent=role==="user"?"◉":"✦";
  const bubble=document.createElement("div");bubble.className="bubble";bubble.textContent=content;
  row.append(avatar,bubble);messages.appendChild(row);messages.scrollTop=messages.scrollHeight;
  if(store && activeChat){activeChat.messages.push({role,content});if(role==="user"&&activeChat.messages.length===1)activeChat.title=content.slice(0,32)+(content.length>32?"…":"");save();}
}
function showTyping(){const row=document.createElement("div");row.className="message assistant";row.id="typing";row.innerHTML='<div class="avatar">✦</div><div class="typing"><i></i><i></i><i></i></div>';messages.appendChild(row);messages.scrollTop=messages.scrollHeight;}
async function send(text){
  const prompt=text.trim();if(!prompt||busy)return;
  if(!activeChat)newChat();
  busy=true;sendBtn.disabled=true;input.value="";input.style.height="auto";
  addMessage("user",prompt);showTyping();
  try{
    const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:activeChat.messages.slice(-16)})});
    const data=await response.json();if(!response.ok)throw new Error(data.error||"Request failed");
    $("typing")?.remove();addMessage("assistant",data.reply||"I couldn't generate a response.");
  }catch(err){$("typing")?.remove();addMessage("assistant","Connection error: "+err.message+"\n\nMake sure the Cloudflare Pages Function and AI binding are configured.");}
  finally{busy=false;sendBtn.disabled=false;input.focus();}
}
form.addEventListener("submit",e=>{e.preventDefault();send(input.value);});
input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});
input.addEventListener("input",()=>{input.style.height="auto";input.style.height=Math.min(input.scrollHeight,140)+"px";});
$("newChat").onclick=newChat;
$("clearHistory").onclick=()=>{if(confirm("Clear all saved conversations?")){chats=[];activeChat=null;save();messages.innerHTML="";messages.classList.remove("visible");welcome.style.display="";}};
$("themeToggle").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("tanishk_ai_theme",document.body.classList.contains("light")?"light":"dark");};
if(localStorage.getItem("tanishk_ai_theme")==="light")document.body.classList.add("light");
$("mobileMenu").onclick=()=>$("sidebar").classList.toggle("open");
document.querySelectorAll(".suggestion").forEach(b=>b.onclick=()=>send(b.dataset.prompt));
renderHistory();
