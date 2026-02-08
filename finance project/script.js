function addMsg(text,cls){
  let chat=document.getElementById("chat");
  let div=document.createElement("div");
  div.className="msg "+cls;
  div.innerText=text;
  chat.appendChild(div);
  chat.scrollTop=chat.scrollHeight;
}

async function send(){
  let input=document.getElementById("msg");
  let text=input.value;
  if(!text) return;

  addMsg(text,"user");
  input.value="";

  let res=await fetch("/chat",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({msg:text})
  });

  let data=await res.json();

  setTimeout(()=>{
    addMsg(data.reply,"bot");
  },400);
}
