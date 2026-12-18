(()=>{'use strict';
const $=id=>document.getElementById(id),KEY='novelverse.reader.v1';
const defaults={fontSize:19,width:700,progress:{},bookmarks:[]};
function load(){try{const value=JSON.parse(localStorage.getItem(KEY)||'{}');return{...defaults,...value,fontSize:Number.isFinite(value.fontSize)?Math.min(30,Math.max(14,value.fontSize)):defaults.fontSize,width:Number.isFinite(value.width)?Math.min(860,Math.max(280,value.width)):defaults.width,progress:value.progress&&typeof value.progress==='object'&&!Array.isArray(value.progress)?value.progress:{},bookmarks:Array.isArray(value.bookmarks)?value.bookmarks.filter(item=>item&&typeof item.key==='string'):[]}}catch{return{...defaults,progress:{},bookmarks:[]}}}
let state=load(),saveTimer=0;
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{$('reading-status').textContent='Browser storage is full or unavailable. Your latest changes may not persist.';return false}}
function apply(){const body=$('chapter-body');body.style.setProperty('--reader-size',state.fontSize+'px');body.style.setProperty('--reader-width',state.width+'px');$('reader-width').value=String(state.width)}
function node(tag,content){const el=document.createElement(tag);if(content!==undefined)el.textContent=content;return el}
function inline(parent,value){const pattern=/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;let cursor=0,match;while((match=pattern.exec(value))){parent.append(document.createTextNode(value.slice(cursor,match.index)));const token=match[0];let el;if(token.startsWith('**')){el=node('strong',token.slice(2,-2))}else if(token.startsWith('*')){el=node('em',token.slice(1,-1))}else if(token.startsWith('`')){el=node('code',token.slice(1,-1))}else{const split=token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);el=node('a',split[1]);el.href=split[2];el.rel='noopener noreferrer';el.target='_blank'}parent.append(el);cursor=pattern.lastIndex}parent.append(document.createTextNode(value.slice(cursor)))}
function titleKey(value){
 return String(value??'')
  .normalize('NFKC')
  .replace(/^\uFEFF/,'')
  .replace(/<[^>]*>/g,' ')
  .replace(/^\s*#{1,6}\s*/,'')
  .replace(/[*_~\x60]/g,'')
  .replace(/^\s*(?:chapter|episode)\s+#?\s*\d+\s*(?:[:—–-]\s*)?/i,'')
  .replace(/[“”]/g,'"')
  .replace(/[‘’]/g,"'")
  .replace(/[—–]/g,'-')
  .replace(/[^\p{L}\p{N}]+/gu,' ')
  .replace(/\s+/g,' ')
  .trim()
  .toLowerCase();
}
function isRepeatedTitleLine(line,novelTitle,chapterTitle){
 const key=titleKey(line);
 return Boolean(key&&(key===titleKey(novelTitle)||key===titleKey(chapterTitle)));
}
function cleanChapterSource(source,novelTitle,chapterTitle){
 return String(source??'')
  .replace(/^\uFEFF/,'')
  .replace(/\r/g,'')
  .split('\n')
  .filter(line=>!isRepeatedTitleLine(line,novelTitle,chapterTitle))
  .join('\n')
  .trim();
}
function renderMarkdown(source,target,novelTitle,chapterTitle){const root=target||$('chapter-body');root.replaceChildren();const lines=source.replace(/^\uFEFF/,'').replace(/\r/g,'').split('\n').filter(line=>!isRepeatedTitleLine(line,novelTitle,chapterTitle));let i=0,paragraph=[],list=null,quote=null,code=false,codeLines=[];const flushParagraph=()=>{if(!paragraph.length)return;const p=node('p');inline(p,paragraph.join(' '));root.append(p);paragraph=[]};const flushList=()=>{if(list){root.append(list);list=null}};const flushQuote=()=>{if(quote){const q=node('blockquote');quote.forEach(line=>{const p=node('p');inline(p,line);q.append(p)});root.append(q);quote=null}};while(i<lines.length){const line=lines[i],trim=line.trim();if(trim.startsWith('```')){flushParagraph();flushList();flushQuote();if(code){const pre=node('pre'),c=node('code',codeLines.join('\n'));pre.append(c);root.append(pre);codeLines=[];code=false}else code=true;i++;continue}if(code){codeLines.push(line);i++;continue}if(!trim){flushParagraph();flushList();flushQuote();i++;continue}if(/^#{1,6}\s/.test(trim)){flushParagraph();flushList();flushQuote();const level=trim.match(/^#+/)[0].length,h=node('h'+level);inline(h,trim.slice(level).trim());root.append(h);i++;continue}if(/^([-*_])\1\1+$/.test(trim)){flushParagraph();flushList();flushQuote();root.append(node('hr'));i++;continue}if(trim.startsWith('>')){flushParagraph();flushList();quote=quote||[];quote.push(trim.replace(/^>\s?/,''));i++;continue}else flushQuote();const item=trim.match(/^([-*+]\s+|\d+[.)]\s+)(.*)$/);if(item){flushParagraph();const ordered=/^\d/.test(item[1]);if(!list||list.tagName.toLowerCase()!==(ordered?'ol':'ul')){flushList();list=node(ordered?'ol':'ul')}const li=node('li');inline(li,item[2]);list.append(li);i++;continue}flushList();paragraph.push(trim);i++}if(code){const pre=node('pre'),c=node('code',codeLines.join('\n'));pre.append(c);root.append(pre)}flushParagraph();flushList();flushQuote()}
function applyProgress(){const max=Math.max(0,document.documentElement.scrollHeight-innerHeight),record=state.progress[$('chapter-body').dataset.key],pct=typeof record==='number'?Math.min(100,Math.max(0,record)):0;if(pct>0&&max>0)window.scrollTo(0,max*pct/100);updateProgress()}
function updateProgress(){const max=Math.max(0,document.documentElement.scrollHeight-innerHeight),pct=max?Math.min(100,Math.max(0,window.scrollY/max*100)):0;$('progress-fill').style.width=pct+'%';$('chapter-progress-label').textContent=Math.round(pct)+'% read';$('progress-fill').parentElement.setAttribute('aria-valuenow',String(Math.round(pct)));const key=$('chapter-body').dataset.key;if(key){state.progress[key]=Math.round(pct*10)/10;clearTimeout(saveTimer);saveTimer=setTimeout(save,350)}}
function refreshBookmark(){const key=$('chapter-body').dataset.key,saved=state.bookmarks.some(item=>item.key===key);$('bookmark-button').textContent=saved?'✓ Bookmarked · Remove':'＋ Bookmark';$('bookmark-button').setAttribute('aria-pressed',String(saved))}
function toggleBookmark(){const key=$('chapter-body').dataset.key;if(!key)return;const index=state.bookmarks.findIndex(item=>item.key===key);if(index>=0)state.bookmarks.splice(index,1);else state.bookmarks.unshift({key,novelId,chapterId,createdAt:new Date().toISOString()});save();refreshBookmark()}
function renderVolumeBrowser(chapters,currentIndex){
 const root=$('reader-volume-list');if(!root)return;root.replaceChildren();
 const volumeSize=10;
 for(let start=0;start<chapters.length;start+=volumeSize){
  const group=chapters.slice(start,start+volumeSize),volumeNumber=Math.floor(start/volumeSize)+1,section=node('section'),heading=node('div'),title=node('strong','Volume '+volumeNumber),range=node('span','Chapters '+(group[0].number||start+1)+'–'+(group[group.length-1].number||start+group.length)+' · '+group.length+' '+(group.length===1?'chapter':'chapters')),list=node('ol');
  section.className='reader-volume-group';heading.className='reader-volume-heading';list.className='reader-volume-chapters';heading.append(title,range);
  group.forEach((item,index)=>{
   const absoluteIndex=start+index,li=node('li'),link=node('a',(item.number||String(absoluteIndex+1))+'. '+(item.title||'Chapter '+(absoluteIndex+1)));
   link.href='./reader.html?novel='+encodeURIComponent(novelId)+'&chapter='+encodeURIComponent(item.id);
   if(absoluteIndex===currentIndex){link.className='is-current';link.setAttribute('aria-current','page')}
   li.append(link);list.append(li);
  });
  section.append(heading,list);root.append(section);
 }
}
function showUnavailable(message){$('reader-empty').hidden=false;$('reader-content').hidden=true;$('reader-empty').querySelector('h1').textContent='This story is not ready yet.';$('reader-empty').querySelector('p:not(.eyebrow)').textContent=message}
function navigate(chapter){if(chapter)location.href='./reader.html?novel='+encodeURIComponent(novelId)+'&chapter='+encodeURIComponent(chapter.id)}
const params=new URLSearchParams(location.search),novelId=params.get('novel'),chapterId=params.get('chapter');const back=$('reader-series-back');if(back&&novelId)back.href='./series.html?id='+encodeURIComponent(novelId);apply();
async function loadChapter(){const [response,chapterResponse]=await Promise.all([fetch('./data/novels.json',{cache:'no-store'}),fetch('./data/chapters.json',{cache:'no-store'}).catch(()=>null)]);if(!response.ok)throw Error('Catalogue unavailable');const data=await response.json(),chapterData=chapterResponse?.ok?await chapterResponse.json():{chapters:[]},novel=(data.novels||[]).find(item=>item.id===novelId&&item.status!=='draft');if(!novel)return showUnavailable('This novel is not registered as a published entry.');const indexed=(chapterData.chapters||[]).filter(item=>item.novelId===novel.id).map((item,i)=>({...item,volumeOrder:item.volumeOrder??0,chapterOrder:item.order??i})),chapters=indexed.length?indexed.sort((a,b)=>a.volumeOrder-b.volumeOrder||a.chapterOrder-b.chapterOrder):(Array.isArray(novel.chapters)&&novel.chapters.length?novel.chapters:(novel.volumes||[]).flatMap(volume=>volume.chapters||[])),index=chapters.findIndex(item=>item.id===chapterId);if(index<0)return showUnavailable('This chapter is not listed in the published series catalogue.');const chapter=chapters[index];renderVolumeBrowser(chapters,index);$('reader-series').textContent=novel.title||'NOVELVERSE';$('reader-title').textContent=chapter.title||'Chapter '+(index+1);const volumeNumber=Math.floor(index/10)+1,subtitle=String(chapter.subtitle||'').replace(/^Volume\s+\d+\s*[—–-]\s*/i,'').trim(),normalizeTitle=value=>String(value||'').replace(/^#{1,6}\s*/,'').replace(/[*_\x60]/g,'').replace(/\s+/g,' ').trim().toLowerCase();$('reader-subtitle').textContent='Volume '+volumeNumber+(subtitle&&normalizeTitle(subtitle)!==normalizeTitle(novel.title)&&normalizeTitle(subtitle)!==normalizeTitle(chapter.title)?' · '+subtitle:'');$('reader-subtitle').hidden=false;const file=await fetch(chapter.path,{cache:'no-store'});if(!file.ok)throw Error('Chapter file request failed ('+file.status+'): '+chapter.path);const raw=await file.text(),cleaned=cleanChapterSource(raw,novel.title,chapter.title);renderMarkdown(cleaned,$('chapter-body'),novel.title,chapter.title);$('chapter-body').dataset.key=novelId+':'+chapterId;const words=cleaned.trim()?cleaned.trim().split(/\s+/).length:0,minutes=Math.max(1,Math.ceil(words/220));$('chapter-meta').textContent=words.toLocaleString()+' words · '+minutes+' min read';document.title=(chapter.title||'Chapter')+' — '+(novel.title||'NovelVerse');const chapterUrl='https://shreebalaji767.github.io/novelverse/reader.html?novel='+encodeURIComponent(novelId)+'&chapter='+encodeURIComponent(chapterId);const chapterDescription=(String(raw).replace(/^#+.*$/gm,' ').replace(/[*_`>#]/g,' ').replace(/\s+/g,' ').trim()||chapter.title||novel.title).slice(0,300);window.NovelVerseSEO?.update({title:(chapter.title||'Chapter')+' — '+(novel.title||'NovelVerse')+' | Read Free Online',description:chapterDescription,url:chapterUrl,type:'article',schema:{'@context':'https://schema.org','@type':'Article','headline':chapter.title||'Chapter '+(index+1),'description':chapterDescription,'datePublished':chapter.publishedAt||novel.updatedAt,'dateModified':chapter.publishedAt||novel.updatedAt,'inLanguage':'en','mainEntityOfPage':chapterUrl,'author':{'@type':'Organization','name':novel.author||'NovelVerse'},'publisher':{'@type':'Organization','name':'NovelVerse','url':'https://shreebalaji767.github.io/novelverse/'},'isPartOf':{'@type':'BookSeries','name':novel.title,'url':'https://shreebalaji767.github.io/novelverse/series.html?id='+encodeURIComponent(novel.id)}}});$('previous-chapter').disabled=index===0;$('next-chapter').disabled=index===chapters.length-1;$('previous-chapter').onclick=()=>navigate(chapters[index-1]);$('next-chapter').onclick=()=>navigate(chapters[index+1]);$('bookmark-button').onclick=toggleBookmark;refreshBookmark();requestAnimationFrame(()=>{applyProgress();$('chapter-body').focus({preventScroll:true})});window.addEventListener('scroll',updateProgress,{passive:true});window.addEventListener('pagehide',()=>{clearTimeout(saveTimer);updateProgress();save()});}
$('font-down').addEventListener('click',()=>{state.fontSize=Math.max(14,state.fontSize-1);apply();save()});$('font-up').addEventListener('click',()=>{state.fontSize=Math.min(30,state.fontSize+1);apply();save()});$('reader-width').addEventListener('input',event=>{state.width=Math.min(860,Math.max(280,Number(event.target.value)||700));apply();save()});
if(novelId&&chapterId){$('reader-empty').hidden=true;$('reader-content').hidden=false;$('reader-series').textContent='LOADING STORY';$('reader-title').textContent='Loading chapter…';loadChapter().catch(error=>{console.warn('Reader error:',error);showUnavailable('The reader could not load this chapter: '+(error?.message||'unknown loading error')+'. Please refresh and try again.')})}
})();