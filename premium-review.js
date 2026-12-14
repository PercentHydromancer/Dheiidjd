'use strict';
const arr=v=>Array.isArray(v)?v:[];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const strip=s=>String(s||'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const decode=s=>String(s||'').replace(/&amp;/g,'&');
function assess(html,facts,quality,review){
 const issues=[...new Set([...quality.audit(html,facts),...review.inspect(html).issues])];
 const count=re=>(html.match(re)||[]).length;
 const text=strip(html),photos=arr(facts.photoUrls),imageCount=count(/<img\b/gi),sections=count(/<section\b/gi);
 const checks=[
 ['Компактность',sections>=2&&sections<=4,12,'2–4 основных блока до добавления каталога'],
 ['Иерархия',count(/<h1\b/gi)===1&&count(/<h2\b/gi)>=1,10,'Один H1, понятные H2'],
 ['Фотографии',!photos.length||imageCount>=1,12,photos.length?'Проверка использования доступных фото':'Фото недоступны; не штрафуем'],
 ['Сетка',/display\s*:\s*(?:grid|flex)/i.test(html),8,'CSS grid или flex'],
 ['Мобильная версия',/@media\b/i.test(html)&&/<meta\b[^>]*name\s*=\s*["']viewport["']/i.test(html),12,'Мобильные CSS-правила'],
 ['Действие клиента',/\bhref\s*=\s*["'](?:#(?:contacts|sites-catalog)|tel:|https:\/\/wa\.me\/)/i.test(html),10,'Контакты или переход к каталогу'],
 ['Название',!facts.name||text.toLowerCase().includes(facts.name.toLowerCase()),10,'Название компании в тексте'],
 ['Краткость',text.length<=2800,8,'Без длинных повторяющихся текстов'],
 ['Оформление',/border-radius\s*:/i.test(html)&&/(?:gap|padding)\s*:/i.test(html)&&/font-(?:size|family|weight)\s*:/i.test(html),8,'Признаки единой CSS-системы'],
 ['Рабочие ссылки',!issues.some(x=>/битая ссылка|пустая ссылка|кнопки без/i.test(x)),10,'Проверка навигации']
 ];
 const score=clamp(checks.reduce((n,x)=>n+(x[1]?x[2]:0),0)-issues.length*5,0,100);
 return {score,issues,checks:checks.map(([name,pass,weight,detail])=>({name,pass,weight,detail}))};
}
function clean(html,facts,quality){const allowed=new Set(arr(facts.photoUrls));html=html.replace(/<img\b[^>]*>/gi,tag=>{const m=tag.match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);const src=decode(m?.[1]||m?.[2]||m?.[3]||'');return allowed.has(src)?tag.replace(/\s+srcset\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,''):''});return quality.safeLinks(quality.fix(html,facts),facts)}
function select(candidates,judgement){const ranks=arr(judgement?.scores);return [...candidates].sort((a,b)=>{const total=x=>{const r=ranks.find(y=>y.id===x.id);return x.assessment.score*.7+(Number.isFinite(r?.score)?clamp(r.score,0,100):x.assessment.score)*.3};return total(b)-total(a)})[0]}
function parseJudgement(raw,ids){const t=String(raw||'');const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0||b<a)throw Error('Нет JSON оценки');const o=JSON.parse(t.slice(a,b+1));const scores=arr(o.scores).filter(x=>ids.includes(x?.id)&&Number.isFinite(x.score)).map(x=>({id:x.id,score:clamp(x.score,0,100),reason:String(x.reason||'').slice(0,350)}));if(scores.length!==ids.length||new Set(scores.map(x=>x.id)).size!==ids.length)throw Error('Неполная оценка');return {scores,improvements:arr(o.improvements).filter(x=>typeof x==='string').slice(0,5).map(x=>x.slice(0,200))}}
module.exports={assess,clean,select,parseJudgement};