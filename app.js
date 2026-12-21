(() => {
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const encoded = params.get("wish");
  const canvas = $("fireworks"), ctx = canvas.getContext("2d");
  let particles = [], fireworksOn = false;
  function resize(){canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0)}
  addEventListener("resize",resize);resize();
  function burst(x=Math.random()*innerWidth,y=Math.random()*innerHeight*.65){
    const colors=["#f4d59a","#fff0cf","#d8a8ff","#ffcf8a","#fff"];
    for(let i=0;i<65;i++){const a=Math.PI*2*i/65+Math.random()*.08,s=1.2+Math.random()*4;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:55+Math.random()*35,max:90,color:colors[Math.floor(Math.random()*colors.length)],r:1+Math.random()*1.8})}
  }
  function animate(){
    ctx.fillStyle="rgba(8,7,17,.19)";ctx.fillRect(0,0,innerWidth,innerHeight);
    if(fireworksOn&&Math.random()<.045)burst();
    particles=particles.filter(p=>p.life>0);
    for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.vx*=.992;p.life--;ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}
    ctx.globalAlpha=1;requestAnimationFrame(animate);
  }
  animate();
  function encodeData(data){
    const bytes=new TextEncoder().encode(JSON.stringify(data));
    let binary="";bytes.forEach(b=>binary+=String.fromCharCode(b));
    return btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  }
  function decodeData(value){
    const base=value.replace(/-/g,"+").replace(/_/g,"/");
    const padded=base+"=".repeat((4-base.length%4)%4);
    const binary=atob(padded),bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  if(encoded){
    $("generator").classList.add("hidden");$("wish").classList.remove("hidden");
    let data;
    try{data=decodeData(encoded);if(!data.name||!data.message)throw Error("Invalid wish");}
    catch(e){$("intro").classList.add("hidden");$("not-found").classList.remove("hidden");return;}
    $("to-name").textContent=String(data.name).slice(0,50).toUpperCase();
    $("wish-message").textContent=String(data.message).slice(0,500);
    $("reveal").onclick=()=>{
      $("intro").classList.add("hidden");$("greeting").classList.remove("hidden");fireworksOn=true;
      for(let i=0;i<5;i++)setTimeout(()=>burst(Math.random()*innerWidth,innerHeight*.2+Math.random()*innerHeight*.4),i*260);
    };
  }else{
    $("generator").classList.remove("hidden");
    $("generate").onclick=()=>{
      const name=$("recipient").value.trim(),message=$("message").value.trim();
      if(!name||!message){alert("Please enter both a name and a message.");return;}
      const payload=encodeData({name,message});
      const url=new URL(location.href);url.search="";url.hash="";url.searchParams.set("wish",payload);
      $("generated-link").value=url.toString();$("preview").href=url.toString();
      $("result").classList.remove("hidden");$("copy-status").textContent="Anyone with this link can open the wish. Keep the complete link intact.";
    };
    $("copy").onclick=async()=>{
      const field=$("generated-link");
      try{await navigator.clipboard.writeText(field.value);$("copy-status").textContent="Copied! Share this complete link.";}
      catch(e){field.select();document.execCommand("copy");$("copy-status").textContent="Link copied. Share the complete link.";}
    };
  }
})();