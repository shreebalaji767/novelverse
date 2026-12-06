(async()=>{'use strict';
const root=document.getElementById('release-list');if(!root)return;
const make=(tag,className,value)=>{const node=document.createElement(tag);if(className)node.className=className;if(value!==undefined)node.textContent=value;return node};
try{
 const [releaseData,announcementData]=await Promise.all([NovelVerseData.getJSON('releases.json'),NovelVerseData.getJSON('announcements.json')]);
 const releases=(releaseData.releases||[]).filter(item=>item.status!=='draft').map(item=>({...item,kind:'Release'}));
 const announcements=(announcementData.announcements||[]).filter(item=>item.status!=='draft').map(item=>({...item,kind:'Announcement'}));
 const items=[...releases,...announcements].sort((a,b)=>String(a.date||a.publishedAt||'9999-12-31').localeCompare(String(b.date||b.publishedAt||'9999-12-31')));
 if(!items.length)return;
 root.replaceChildren();
 items.forEach(item=>{
  const row=make('article','calendar-item');
  const dateValue=item.date||item.publishedAt||'';
  const date=make('time','calendar-date',dateValue||'TBA');
  if(dateValue)date.dateTime=dateValue;
  const body=document.createElement('div');
  body.append(make('span','calendar-kind',item.kind),make('strong','',item.title||(item.kind==='Release'?'Upcoming release':'NovelVerse announcement')),make('p','',item.description||item.message||item.body||item.novelTitle||''));
  row.append(date,body);root.append(row);
 });
}catch(error){console.warn('Calendar error:',error);root.append(make('p','calendar-error','Release information could not be loaded. Please refresh the page.'))}
})();