(() => {
  const $ = (id) => document.getElementById(id);
  const welcome = $("welcome"), scratchScreen = $("scratchScreen"), invitation = $("invitation");
  const show = (el) => { [welcome, scratchScreen, invitation].forEach(s => s.classList.add("hidden")); el.classList.remove("hidden"); window.scrollTo({top:0,behavior:"smooth"}); };
  $("openBtn").addEventListener("click", () => { show(scratchScreen); initScratch(); });
  $("continueBtn").addEventListener("click", () => show(invitation));
  $("revealBtn").addEventListener("click", revealDate);

  let scratched = false, scratchReady = false;
  function initScratch(){
    if(scratchReady) return;
    const canvas = $("scratchCanvas"), ctx = canvas.getContext("2d");
    const size = 580; canvas.width = size; canvas.height = size;
    ctx.fillStyle = "#a8a58f"; ctx.fillRect(0,0,size,size);
    ctx.fillStyle = "#6b735e"; ctx.beginPath(); ctx.arc(290,290,255,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "#e6d7ad"; ctx.font = "bold 30px Georgia"; ctx.textAlign = "center"; ctx.fillText("✧  SCRATCH HERE  ✧",290,278);
    ctx.font = "110px Georgia"; ctx.fillText("♡",290,390);
    ctx.globalCompositeOperation = "destination-out";
    let drawing = false, points = 0;
    function pos(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*size/r.width,y:(e.clientY-r.top)*size/r.height};}
    canvas.addEventListener("pointerdown",e=>{drawing=true;canvas.setPointerCapture(e.pointerId);const p=pos(e);ctx.beginPath();ctx.arc(p.x,p.y,28,0,Math.PI*2);ctx.fill();});
    canvas.addEventListener("pointermove",e=>{if(!drawing)return;const p=pos(e);ctx.beginPath();ctx.arc(p.x,p.y,30,0,Math.PI*2);ctx.fill();points++;if(points>35)revealDate();});
    ["pointerup","pointercancel"].forEach(n=>canvas.addEventListener(n,()=>drawing=false));
    scratchReady=true;
  }
  function revealDate(){
    if(scratched)return; scratched=true;
    const c=$("scratchCanvas"),ctx=c.getContext("2d");ctx.clearRect(0,0,c.width,c.height);
    $("revealBtn").classList.add("hidden");$("continueBtn").classList.remove("hidden");
  }

  // A soft, original two-note ambient tone. No external music file is required.
  let audio=null, playing=false, timer=null, step=0;
  const notes=[261.63,329.63,392.00,329.63,293.66,349.23,440.00,349.23];
  function playNote(){
    if(!audio||!playing)return;
    const osc=audio.createOscillator(), gain=audio.createGain();
    osc.type="sine";osc.frequency.value=notes[step++%notes.length];
    gain.gain.setValueAtTime(0.0001,audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045,audio.currentTime+.08);
    gain.gain.exponentialRampToValueAtTime(0.0001,audio.currentTime+.65);
    osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+.7);
  }
  $("musicBtn").addEventListener("click",async()=>{
    if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC){$("musicBtn").textContent="Music unavailable";return;}audio=new AC();}
    if(audio.state==="suspended")await audio.resume();
    playing=!playing;
    if(playing){playNote();timer=setInterval(playNote,720);$("musicBtn").textContent="♫ Music: On";$("musicBtn").setAttribute("aria-pressed","true");}
    else{clearInterval(timer);$("musicBtn").textContent="♫ Music: Off";$("musicBtn").setAttribute("aria-pressed","false");}
  });
})();