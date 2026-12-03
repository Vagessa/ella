/* One shuffled bag per open letter; no saved or browser-session history. */
(()=>{'use strict';
 function session(movies,rng=Math.random){const bag=[...new Map(movies.map(movie=>[movie.slug,movie])).values()];for(let i=bag.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}return {next:()=>bag.pop()||null,get remaining(){return bag.length;}};}
 function render(host){const movies=window.ELLA_WATCHLIST?.movies||[],bag=session(movies);let version=0;host.classList.add('movie-letter-content');
  const source=document.createElement('p');source.className='movie-letter-source';source.textContent="From your watchlist 😛";
  const link=document.createElement('a');link.className='movie-letter-poster';link.target='_blank';link.rel='noopener noreferrer';
  const image=document.createElement('img');image.alt='';image.draggable=false;link.append(image);
  const title=document.createElement('h3');title.className='movie-letter-title';
  const duration=document.createElement('p');duration.className='movie-letter-duration';
  const button=document.createElement('button');button.type='button';button.className='btn btn-sm movie-letter-pick';button.textContent='Pick another';
  const status=document.createElement('p');status.className='movie-letter-status';status.setAttribute('role','status');host.append(link,title,duration,button,status);
  async function pick(){const movie=bag.next();if(!movie){button.disabled=true;status.textContent='You’ve seen every film in this selection. Close and reopen for a fresh shuffle.';return;}const request=++version;button.disabled=true;button.setAttribute('aria-busy','true');status.textContent=image.getAttribute('src')?'':'Picking a movie…';const ready=await Comfort.images.ready([movie.image]);if(request!==version||!host.isConnected)return;
   link.href=movie.url;link.setAttribute('aria-label','Open '+movie.title+' on Letterboxd');image.src=movie.image;image.alt=movie.title+' poster';title.textContent=movie.title+(movie.year?' ('+movie.year+')':'');duration.textContent=Number.isFinite(movie.minutes)?movie.minutes+' minutes':'Runtime not announced';status.textContent=ready[0]?'':'The poster hasn’t loaded. You can still open the film on Letterboxd.';button.removeAttribute('aria-busy');button.disabled=bag.remaining===0;
  }
  button.onclick=pick;if(movies.length)pick();else{button.disabled=true;status.textContent='The watchlist is unavailable. Try reloading this page.';}
 }
 window.MovieLetterPicker={session,render};
})();
