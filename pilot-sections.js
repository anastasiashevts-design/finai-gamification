function pilotSection({section,a,info,tabs,tab,table,editing}){
 const {texts,groups,kpis,monitor}=pilotExamples;
 const box=(html,style='')=>`<section class="card sheet ${style}">${html}</section>`;
 const pair=(title,value)=>`<div class="fact"><small>${title}</small>${value}</div>`;
 const badge=(label,view='accent')=>daisUI[view+'s'].replace('TEXT',()=>esc(label));
 const money='3 456 000 млн руб.';
 const field=(key,label,value)=>info(key+tab,label,value);
 const long=(key,label,value)=>{
   if(editing)return info(key,label,value,'long');
   return `<div class="expandFact"><small>${label}</small><div>${esc(a[key]??value)}</div><button type="button" data-expand aria-expanded="false">Показать полностью</button></div>`
 };
 const more=i=>`<button type="button" data-condition="${i}">Подробнее</button>`;
 const wrap=html=>`<div class="pilotSection projectInfo">${html}</div>`;
 if(section===1)return wrap(
  box(`<h3>Формирование целевой аудитории</h3>${editing?`<div class="pilotBanner segmentBanner"><h3>Перейдите в АС «Сегментатор»<br>и нажмите «Сформировать тест»</h3><p>Будет сформирована ЦА. После этого вернитесь к заполнению карточки пилота. Для работы с АС «Сегментатор» нужно запросить доступ в Друге.</p>${actionButton('Перейти','data-external="АС Сегментатор"','secondary')} ${actionButton('Оформить заявку в Друге','data-external="Друг"','secondary')}</div>`:''}<div class="fields">${info('segments','Клиентские сегменты','PreBilling')}${info('model','Модель обслуживания','Единая модель планирования финансового результата')}</div>
  ${long('description','Описание ЦА',texts[0])}${long('territories','Территории',texts[1])}`)+
  (editing?'':tabs)+box(field('channel','Канал пилота','Мобильная сеть')+field('region','Целевая территория оффера',texts[2]))+
  box(long('hypothesis'+tab,'Гипотеза',texts[3])+`<div class="fields">${long('asis'+tab,'As Is',texts[4])}${long('tobe'+tab,'To Be',texts[5])}</div>`)+
  `<div class="fields">${box('<h3>Целевое действие</h3>'+field('duration','Срок действия оффера','23.11.2026 — 30.11.2026')+field('consent','Согласие от клиента на участие в акции','Да')+pair('Условие оффера',more(0)))}
  ${box('<h3>Поощрение</h3>'+field('reward','Срок начисления поощрения','23.11.2026 — 30.11.2026')+pair('Условие поощрения',more(1)))}</div>`);
 if(section===2){
  const m=monitor[tab===1?1:0];
  const scenario=['Сценарий CLTV','Транзакционный сценарий','Открытый сценарий','Сценарий CLTV'][tab];
  return wrap((editing?'':tabs)+`<div class="fields kpiSummary">`+
  box(['Плановая дата подведения итогов','Дата промежуточного мониторинга','Дата постмониторинга'].map((s,i)=>field('kpi'+i+'_',s,'01.01.2025')).join(''))+
  box(field('kpi3_','Сценарий оценки пилота',scenario),'scenarioArt')+'</div>'+
  box('<h3>КПЭ пилота</h3>'+table(['№','Показатель','Ед. измерения','Тип расчёта','AS IS','Изменение, %','TO BE','Комментарий к расчёту'],kpis.map((s,i)=>[i+1,s,[0,3].includes(i)?'%':'руб.',i===0?'Обязательный КПЭ':i<4?'АБ-Платформа':'Свой расчёт',[null,null,700,1000,1200,340,1400][i]??'—',[null,null,23,45,37,21,27][i]??'—',i?'1 787 000,00':'—',i?'Длинный комментарий':'—']))+
  '<h3>Метрики мониторинга</h3>'+table(['№','Показатель','Тип расчёта'],m.map((s,i)=>[i+1,s,i<m.length-3?'АБ-Платформа':'Свой расчёт']))));
 }
 if(section===3)return wrap(box(`<h3>Финансово-экономическое обоснование, руб.</h3><div class="fields">${['Плановый бюджет','Плановый финансово-экономический эффект','Потенциальный недополученный доход','Дополнительные расходы на пилот или акцию'].map((s,i)=>info('budget'+i,s,money)).join('')}</div>`));
 if(section===4)return wrap(box(Array.from({length:13},(_,i)=>{
  const answers=a['q'+i]??([1,6].includes(i)?['Да','Нет']:['Да']);
  return `<div class="readAnswer">${badge('Название блока','default')}${i+1}. Расходы в рамках пилотного проекта учтены в бюджете Банка?<div>${answers.map(v=>esc(v)+(v==='Да'&&[0,3,6,8].includes(i)?' '+badge('Fast track'):'')).join(' · ')||'—'}</div></div>`
 }).join('')));
 if(section===5){
  const contact=`<div class="contact">${daisUI.approvalAvatar}<span>Константинопольский Константин Константинович<small>Блок с контактными данными</small></span></div>`;
  const division=`<details open><summary>Дивизион «Лояльность»　${badge('Fast track')}</summary><div class="fields"><div><h4>Согласующие лица</h4>${contact}</div><div><h4>Контактные лица</h4>${contact}${contact}</div></div></details>`;
  return wrap(['Финансы','В2С','Сервисы'].map((s,i)=>box(`<details ${i?'':'open'}><summary>${s}</summary>${division}${i?'':division}</details>`)).join(''))
 }
 if(section===6){
  const comm=a.communication!=='Нет';
  return wrap(box(`<h2>Перейдите на АБ-платформу<br>и нажмите «Сформировать тест»</h2><p>${esc(groups[comm?0:1])}</p>${actionButton('Перейти','data-external="АБ-Платформа"','secondary')} ${comm?actionButton('Оформить заявку в Друге','data-external="Друг"','secondary'):''}`,'pilotBanner pilotAB'))
 }
 if(section===7){
  const files=list=>list.map(s=>`<div class="pilotFile"><pl-icon class="pi-DocumentOutline" aria-hidden="true"></pl-icon>${esc(s)}</div>`).join('');
  const heading=(s,n)=>`<div class="fileHeading"><h2>${s} ${badge(n,'default')}</h2><button type="button" data-external="Скачать всё">Скачать всё</button></div>`;
  return wrap(heading('Загруженные файлы',4)+'<div class="pilotinfo">В SberDocs отправляются файлы из вкладки «Загруженные файлы» и представленные ниже файлы направлений.</div>'+
    box(files(['Карточка пилота.xlsx','Территории.xlsx','Список согласующих лиц.xlsx','Распоряжение.xlsx']))+
    heading('Файлы направлений',20)+box(`<details open><summary>Финансы</summary>${['Казначейство','ДИЭ','Направление N','ДИЭ'].map((s,i)=>`<h4>${s} ${badge(i?'Fast track':'Обычный')}</h4>${files(['KD_01-05.2023 к загрузке.xlsx','Отчет МСФО к загрузке MSFO_01-05.2023.csv'])}`).join('')}</details>`))
 }
}
function bindPilotSection(form){
 for(const button of form.querySelectorAll('[data-expand]')){
  const text=button.previousElementSibling;
  const fit=()=>{if(button.getAttribute('aria-expanded')==='false')button.hidden=text.scrollHeight<=text.clientHeight+1};
  new ResizeObserver(fit).observe(text);
  button.onclick=()=>{
   const expanded=text.classList.toggle('expanded');
   button.setAttribute('aria-expanded',String(expanded));
   button.textContent=expanded?'Свернуть':'Показать полностью'
  }
 }
 for(const button of form.querySelectorAll('[data-external]'))button.onclick=()=>toast({preview:true,title:button.dataset.external,text:button.dataset.external==='Скачать всё'?'В прототипе представлены только названия файлов.':'Внешняя система не подключена к прототипу.'});
 for(const button of form.querySelectorAll('[data-condition]'))button.onclick=()=>{
  const [title,...values]=pilotExamples.conditions[Number(button.dataset.condition)];
  let html='';
  for(let i=0;i<values.length;i++){
   if(/^Условие [\dN]/.test(values[i]))html+='<h3>'+esc(values[i])+'</h3>';
   else html+='<small>'+esc(values[i])+'</small>'+esc(values[++i]??'—')
  }
  const dialog=document.createElement('dialog');
  dialog.className='pilotConditions';
  dialog.setAttribute('aria-label',title);
  dialog.innerHTML=`<h2>${esc(title)}</h2><div>${html}</div><form method="dialog">${actionButton('Закрыть','','secondary',true)}</form>`;
  document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal()
 }
}
