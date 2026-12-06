(function(){
  const st=document.createElement('style');
  st.textContent=`#xBtn{position:absolute;left:2.5%;top:0.9%;z-index:60;width:9cqw;height:9cqw;border-radius:50%;border:0.6cqw solid #3d220d;background:#fff6e2;color:#5a3417;font-weight:900;font-size:5cqw;line-height:1;font-family:inherit;display:flex;align-items:center;justify-content:center;box-shadow:0 0.6cqw 0 rgba(0,0,0,.3);cursor:pointer;padding:0}
#xDlg{position:absolute;inset:0;z-index:200;background:rgba(20,15,10,.55);display:none;align-items:center;justify-content:center}
#xDlg.on{display:flex}
#xDlg .c{width:82%;background:#fff6e2;border:1cqw solid #8a5a2e;border-radius:5cqw;padding:6cqw 5cqw 5cqw;text-align:center;color:#3d220d;font-family:inherit}
#xDlg img{width:22cqw}
#xDlg h3{margin:2cqw 0 1cqw;font-size:5.6cqw}
#xDlg p{margin:0 0 4cqw;font-size:3.8cqw;color:#8a5a2e;font-weight:700}
#xDlg button{width:100%;padding:3.4cqw;border-radius:3.5cqw;font-weight:900;font-size:4.4cqw;font-family:inherit;margin-top:2.4cqw;cursor:pointer}
#xDlg .stay{background:linear-gradient(#9be15d,#3fb43f);color:#fff;border:0.6cqw solid #2a7d2a;box-shadow:0 1cqw 0 #2a7d2a}
#xDlg .leave{background:none;border:none;color:#b0442e}`;
  document.head.appendChild(st);
  const host=document.getElementById('outer')||document.body;
  const b=document.createElement('button'); b.id='xBtn'; b.textContent='✕'; b.setAttribute('aria-label','Выйти из урока');
  const d=document.createElement('div'); d.id='xDlg';
  d.innerHTML='<div class="c"><img src="img/alma.png" alt=""><h3>Уже уходишь? 🥺</h3><p>Если выйдешь сейчас, этот урок придётся начать сначала.</p><button class="stay">Остаться</button><button class="leave">Выйти из урока</button></div>';
  host.appendChild(b); host.appendChild(d);
  b.onclick=()=>d.classList.add('on');
  d.querySelector('.stay').onclick=()=>d.classList.remove('on');
  d.querySelector('.leave').onclick=()=>{ try{ window.speechSynthesis&&speechSynthesis.cancel(); }catch(e){} location.href='index.html'; };
})();
