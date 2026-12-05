(function(){
 const root=document.documentElement;
 const setLang=l=>{root.lang=l;root.dir=l==='ar'?'rtl':'ltr';document.dispatchEvent(new Event('langchange'));};
 const b=document.getElementById('langBtn'); if(b) b.onclick=()=>{if(root.dataset.alt)location.href=root.dataset.alt;};
 setLang(root.dataset.lang||'ar');
 const cf=document.getElementById('cf'); if(cf) cf.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(cf);
  const subj=(f.get('topic')||'')+' — '+(f.get('name')||'');
  const body=[(root.lang==='ar'?'الاسم: ':'Name: ')+f.get('name'),(root.lang==='ar'?'البريد: ':'Email: ')+f.get('email'),(root.lang==='ar'?'الهاتف: ':'Phone: ')+(f.get('phone')||'-'),'',f.get('message')].join('\n');
  location.href='mailto:info@wahaoil.ly?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(body);
  const s=document.getElementById('cfok'); if(s) s.hidden=false;});
 const hdr=document.getElementById('hdr'),bar=document.getElementById('progress');
 const sc=()=>{hdr&&hdr.classList.toggle('solid',scrollY>40);if(bar)bar.style.transform=`scaleX(${scrollY/Math.max(1,document.body.scrollHeight-innerHeight)})`;};
 addEventListener('scroll',sc,{passive:true});sc();
 window.wahaReveal=function(){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12});
   document.querySelectorAll('.rv:not(.in)').forEach(el=>io.observe(el));};
 wahaReveal();
})();