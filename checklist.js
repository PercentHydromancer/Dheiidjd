'use strict';
const arr=v=>Array.isArray(v)?v:[];
function checklist(f,html){const d=f.profile||{},source=html||'',ids=[...source.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map(m=>m[1]);const imgs=[...source.matchAll(/<img\b[^>]*>/gi)].map(m=>m[0]);const a=[...source.matchAll(/\bhref\s*=\s*["']#([^"']+)["']/gi)].map(m=>m[1]);const photos=new Set(arr(f.photoUrls));const checks=[];
function put(label,ok,detail){checks.push({label,detail,status:ok?'pass':'warn',at:Date.now()})}
put('Название и сфера',!!f.name, f.field||'Сфера не указана');
put('Адрес и город',!!(d.address||f.city),d.address||f.city||'Адрес недоступен');
put('Описание компании',!!d.description,d.description?'Описание получено':'Описание не предоставлено');
put('Категории услуг',arr(d.categories).length>0,'Найдено: '+arr(d.categories).length);
put('Контакты',arr(d.contacts).length>0,'Публичных контактов: '+arr(d.contacts).length);
put('График работы',arr(d.schedule).length>0,arr(d.schedule).length?'График доступен':'График не указан');
put('Источники фото',photos.size>0,'Разрешённых тематических фото: '+photos.size);
put('Сравнение конкурентов',arr(f.benchmark?.reports).length>0,f.benchmark?.note||'Сравнение недоступно');
put('HTML-документ',/<html\b/i.test(source)&&/<\/html>/i.test(source)&&/<\/body>/i.test(source),'Проверка закрывающих тегов');
put('Заголовок страницы',/<title>[^<]+<\/title>/i.test(source),'Название вкладки');
put('Один главный заголовок',(source.match(/<h1\b/gi)||[]).length===1,'Проверка H1');
put('Мобильная адаптация',/<meta\b[^>]*name=["']viewport["']/i.test(source)&&/@media\b/i.test(source),'Проверка viewport и CSS, не браузерный тест');
put('Внутренние ссылки',a.every(id=>ids.includes(id)),'Ссылок на блоки: '+a.length);
put('Уникальность идентификаторов',new Set(ids).size===ids.length,'ID: '+ids.length);
put('Подписи изображений',imgs.every(x=>/\balt\s*=/i.test(x)),'Изображений: '+imgs.length);
put('Разрешённые изображения',imgs.every(x=>{const m=x.match(/\bsrc\s*=\s*["']([^"']+)["']/i);return !!m&&photos.has(m[1].replace(/&amp;/g,'&'))}),'Сверка с подобранными URL');
put('Компактность структуры',(source.match(/<section\b/gi)||[]).length<=5,'Секций: '+(source.match(/<section\b/gi)||[]).length);
put('Каталог и корзина',!arr(d.categories).length||source.includes('data-cart-panel')&&source.includes('data-cart-list'),arr(d.categories).length?'Проверка наличия элементов корзины':'Нет подтверждённых категорий');
put('Безопасность скриптов',!/<script\b/i.test(source)||source.includes("script-src 'sha256-"),'Проверка ограничений CSP');
put('Указание демонстрационного статуса',source.includes('Не официальный сайт компании'),'Демо не выдаётся за официальный сайт');
return checks}
module.exports={checklist};