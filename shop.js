(()=>{
'use strict';
const one=(s,el=document)=>el.querySelector(s), many=(s,el=document)=>[...el.querySelectorAll(s)];
const prefix='/bigsmall-mobile';
const site=path=>prefix+path;
const route=location.pathname.slice(prefix.length).replace(/\/index.html$|\/$/,'')||'/',category=route.split('/page/')[0];
const read=k=>{try{return localStorage.getItem('bs-'+k)}catch{return null}};
const put=(k,v)=>{try{localStorage.setItem('bs-'+k,v)}catch{}};
const menu=fetch(site('/menu.json')).then(r=>r.json());
const num=s=>Number(s.replace(/[^\d]/g,''));
let timer;
function message(s,link=false){
 let el=one('.shop-message')||document.body.appendChild(document.createElement('div'));
 el.className='shop-message';el.setAttribute('role','status');el.textContent=s;
 if(link)el.insertAdjacentHTML('beforeend','<a href="/bigsmall-mobile/cart/">В корзину</a>');
 clearTimeout(timer);timer=setTimeout(()=>el.remove(),2900)
}
let privacy=one('.block-metrika-wrapper');
if(privacy&&!read('choice'))privacy.classList.remove('metrika_hidden');
many('.block-metrika-btns button').forEach(el=>el.onclick=()=>{privacy.classList.add('metrika_hidden');put('choice','closed')});
let topBtn=document.body.appendChild(document.createElement('div'));topBtn.id='backtotop';topBtn.title='Наверх';topBtn.textContent='Back to top';
topBtn.onclick=()=>{const y=scrollY,t=performance.now();function step(now){const frac=Math.min(1,(now-t)/1200);scrollTo(0,y*(1-frac)**4);if(frac<1)requestAnimationFrame(step)}requestAnimationFrame(step)};
addEventListener('scroll',()=>{jQuery(topBtn).stop(true,true)[scrollY>100?'fadeIn':'fadeOut']()},{passive:true});
const selected=(el)=>one('input[type=radio]:checked',el)?.value||'';
document.addEventListener('change',async e=>{
 const el=e.target.closest('.node-product-view');
 if(!el||!e.target.matches('input[type=radio]'))return;
 const item=(await menu).items[el.getAttribute('about')], option=item?.options[selected(el)];
 if(!option){message('Цена для выбранного размера недоступна');return}
 for(const field of ['commerce-price','field-weight','field-old-price']){
  const val=one('.field-name-'+field+' .field-item',el);
  if(val)val.textContent=option[field]||'';
 }
 const title=one('.commerce-product-title',el);
 if(title){const label=one('.commerce-product-title-label',title);title.replaceChildren(...(label?[label]:[]),option.title)}
 if(el.matches('.view-mode-anons_dop'))jQuery(e.target).closest('.form-radios').slideUp('fast')
});
const POPUP="<div class=\"alert alert-block alert-dismissible messages commerce-add-to-cart-confirmation\">\n<button aria-label=\"Close\" class=\"btn-close\" data-bs-dismiss=\"alert\" type=\"button\"></button>\n<div class=\"message-inner\"><div class=\"added-product-title clearfix\">Товар успешно добавлен в Вашу корзину</div><div class=\"button-wrapper\"><div class=\"button checkout\"><a href=\"/cart/\">Перейти к оформлению заказа</a></div><div class=\"button continue\"><span class=\"commerce-add-to-cart-confirmation-close\" role=\"button\" tabindex=\"0\">Продолжить покупки</span></div></div><a class=\"commerce-add-to-cart-confirmation-close\" href=\"#\"><span class=\"element-invisible\">Закрыть</span></a></div></div>\n";
function showAdded(){
 const dismiss=()=>many('.commerce-add-to-cart-confirmation,.commerce_add_to_cart_confirmation_overlay').forEach(e=>e.remove());
 dismiss();
 document.body.insertAdjacentHTML('beforeend','<div class="commerce_add_to_cart_confirmation_overlay"></div>'+POPUP);
 const box=one('.commerce-add-to-cart-confirmation');
 one('.button.checkout a',box).href=site('/cart/');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
 many('.commerce-add-to-cart-confirmation-close,.commerce_add_to_cart_confirmation_overlay,.commerce-add-to-cart-confirmation .btn-close',document).forEach(n=>{
   n.onclick=e=>{e.preventDefault();dismiss()};
   n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();dismiss()}}
 });
 box.querySelector('.button.checkout a').focus({preventScroll:true});
 box.onkeydown=e=>{if(e.key==='Escape')dismiss()}
}
const GETCART=()=>{try{return JSON.parse(read('cart')||'[]').filter(i=>Number.isInteger(i.qty)&&i.qty>0&&typeof i.id==='string'&&typeof i.size==='string').map(i=>({...i,sauce:typeof i.sauce==='string'?i.sauce:''}))}catch{return []}};
let cart=GETCART();
const asMoney=n=>n.toLocaleString('ru-RU',{useGrouping:true,minimumFractionDigits:2})+'  ₽';
const cartView=one('.view-commerce-cart-form');
const empty=one('.cart-empty-page');
function cartRow(tpl,item,index,items){
 const {id,size,qty,sauce}=item,product=items[id],opt=product.options[size];
 const row=tpl.content.firstElementChild.cloneNode(true);
 row.className='views-row views-row-'+(index+1)+' views-row-'+(index%2?'even':'odd')+(index===0?' views-row-first':'')+(index===cart.length-1?' views-row-last':'');
 row.dataset.index=index;
 const name=opt.title||product.name;
 const pic=one('img',row);
 if(id!='/content/alyaska')pic.src=site(product.img);
 many('a',row).filter(a=>!a.classList.contains('button')).forEach(a=>a.href=site(id+'/'));
 const title=one('.cart_title a',row)||one('.cart_title',row);
 title.textContent=name;
 const weight=one('.cart_weight',row);weight.textContent=opt['field-weight']||'';
 if(sauce){const s=document.createElement('div');s.className='cart_sauce';s.textContent=sauce;weight.after(s)}
 one('.cart_price',row).textContent=num(opt['commerce-price'])*qty+'  ₽';
 const input=one('.cart_count input',row);
 if(input){
  input.value=qty;input.id='edit-edit-quantity-'+index;input.inputMode='numeric';input.setAttribute('aria-label','Количество');
  one('.commerce-quantity-plusminus-link-decrease',row)?.classList.toggle('commerce-quantity-plusminus-link-disabled',qty<=1);
  const del=one('.delete-line-item',row);del.id='edit-edit-delete-'+index;del.type='button';
  del.onclick=()=>{cart.splice(index,1);saveCart()};
  many('.commerce-quantity-plusminus-link a',row).forEach((a,i)=>{
   a.href='#';a.setAttribute('aria-label',i?'Увеличить':'Уменьшить');
   a.onclick=e=>{e.preventDefault();item.qty=Math.min(9999,Math.max(1,(parseInt(input.value)||1)+(i?1:-1)));saveCart()}
  });
  input.oninput=()=>input.value=input.value.replace(/\D/g,'').slice(0,4);
  input.onchange=()=>{item.qty=Math.min(9999,Math.max(1,parseInt(input.value)||1));input.value=item.qty;put('cart',JSON.stringify(cart));
   const total=cart.reduce((sum,v)=>sum+v.qty*num(items[v.id].options[v.size]['commerce-price']),0);
   many('.views-row[data-index="'+index+'"]').forEach(r=>{
    one('.cart_price',r).textContent=num(opt['commerce-price'])*item.qty+'  ₽';
    if(!one('.cart_count input',r))one('.cart_count',r).textContent='Количество: '+item.qty;
   });
   many('.line-item-total-raw,.component-total').forEach(el=>el.textContent=asMoney(total));
   many('.line-item-quantity-raw').forEach(el=>el.textContent=cart.reduce((n,v)=>n+v.qty,0));
  };
 }else one('.cart_count',row).textContent='Количество: '+qty;
 return row
}
async function paintCart(){
 const {items}=await menu;
 cart=cart.filter(i=>Object.hasOwn(items,i.id)&&Object.hasOwn(items[i.id].options,i.size));
 let total=0,count=0;
 for(const i of cart){total+=num(items[i.id].options[i.size]['commerce-price'])*i.qty;count+=i.qty}
 const a=one('.commerce-ajax-cart-loader');
 if(a)a.innerHTML=count?`<div class="cart-contents"><div class="view view-commerce-cart-block"><div class="line-item-summary"><div class="line-item-quantity"><span class="line-item-quantity-raw">${count}</span> шт.</div><div class="line-item-total"><span class="line-item-total-raw">${asMoney(total)}</span></div></div></div></div>`:'<div class="cart-empty-block">Корзина пуста.</div>';
 if(!cartView)return;
 if(empty)empty.hidden=!!count;
 cartView.hidden=!count;
 if(!count&&route==='/checkout'){location.replace(site('/cart/'));return}
 many('.view-commerce-cart-form,.view-commerce-cart-summary').forEach(view=>{
   const tpl=one('template.cart-row',view);
   if(!tpl)return;
   many('.views-row[data-index]',view).forEach(r=>r.remove());
   cart.forEach((v,i)=>tpl.before(cartRow(tpl,v,i,items)));
   many('.line-item-total-raw,.component-total',view).forEach(el=>el.textContent=asMoney(total))
 });
}
function saveCart(){put('cart',JSON.stringify(cart));paintCart()}
paintCart();
addEventListener('pageshow',e=>{if(e.persisted){cart=GETCART();paintCart()}});
addEventListener('storage',e=>{if(e.key==='bs-cart'){cart=GETCART();paintCart()}});
document.addEventListener('click',e=>{
 const sauce=e.target.closest('.field-name-field-sauceproduct .field-item');
 if(sauce){
  const node=sauce.closest('.node-product-view');
  if(!node)return;
  many('.field-name-field-sauceproduct .field-item',node).forEach(s=>s.classList.toggle('active',s===sauce));
  const field=one('.field-name-field-sauce input',node);
  if(field)field.value=sauce.textContent.trim();
 }
});
const checkout=one('#commerce-checkout-form-checkout');
function initCheckout(){
 if(!checkout)return;
 const field=name=>one('.field-name-field-'+name,checkout),get=name=>one('input',field(name));
 const qty=get('count-user');
 qty.inputMode='numeric';
 const change=(dir)=>{qty.value=Math.min(9999,Math.max(1,(parseInt(qty.value)||1)+dir))};
 for(const [side,label,dir] of [['minus','-',-1],['plus','+',1]]){
  const b=document.createElement('span');b.textContent=label;b.className='count-user-'+side;b.tabIndex=0;b.setAttribute('role','button');b.setAttribute('aria-label',dir>0?'Добавить персону':'Убрать персону');
  b.onclick=()=>change(dir);b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();change(dir)}};
  if(dir>0)qty.after(b);else qty.before(b);
 }
 qty.onchange=()=>change(0);
 const radios=(name)=>many('.form-radios>.form-item',field(name));
 const times=radios('time-dostavka');
 one('label',radios('oplata')[1]).append(field('sdacha'));
 one('label',times[2]).append(field('drugoe-vremya'));
 const date=get('drugoe-vremya');
 jQuery(date).datetimepicker({format:'yyyy-mm-dd hh:ii'});
 date.addEventListener('focus',()=>one('input',times[2]).checked=true);
 get('sdacha').inputMode='numeric';get('sdacha').addEventListener('focus',()=>one('input',radios('oplata')[1]).checked=true);
 get('tel').inputMode='tel';
 const toggle=()=>{
  const send=one('input:checked',field('delivery')).value==='delivery';
  one('.group-fields-dostavka',checkout).style.display=send?'block':'none';
  const group=one('.group-samovivoz',checkout);if(group)group.style.display=send?'none':'block';
  times[0].style.display=send?'block':'none';times[1].style.display=send?'none':'block';
  if(!one('input',times[2]).checked)one('input',times[send?0:1]).checked=true;
 };
 field('delivery').addEventListener('change',toggle);
 for(const name of ['fio','tel','count-user'])get(name).required=true;
 one('#edit-cancel',checkout).formNoValidate=true;
}
document.addEventListener('DOMContentLoaded',()=>{
 initCheckout();
 if(window.IMask)many('.phone-mask').forEach(el=>IMask(el,{mask:'+{7}(000)000-00-00'}))
});
addEventListener('pagehide',()=>many('.webform-client-form,#commerce-checkout-form-checkout').forEach(f=>f.reset()));
document.addEventListener('submit',async e=>{
 e.preventDefault();e.stopImmediatePropagation();
 const f=e.target;
 if(f.matches('.commerce-add-to-cart')){
  const id=f.closest('.node-product-view').getAttribute('about'),size=selected(f),item=(await menu).items[id];
  const variant=item?.options[size];if(!variant?.['commerce-price'])return message('Цена для выбранного размера недоступна');
  const sauce=one('.field-name-field-sauceproduct .field-item.active',f.closest('.node-product-view'))?.textContent.trim()||'';
  const row=cart.find(v=>v.id===id&&v.size===size&&v.sauce===sauce);
  if(row)row.qty=Math.min(9999,row.qty+1);else cart.push({id,size,qty:1,sauce});
  saveCart();showAdded();
 }else if(f.matches('.custom_search form,#search-block-form,#search-form')){
  const q=one('input.form-control',f).value.trim();
  if(q){location.href=site('/search/#q='+encodeURIComponent(q))}
 }else if(f.matches('#views-form-commerce-cart-form-default')){
  saveCart();if(e.submitter?.id==='edit-checkout'&&cart.length)location.href=site('/checkout/');
 }else if(f===checkout){
  if(e.submitter?.id==='edit-cancel'){location.href=site('/cart/');return}
  message('Заказ не отправлен. Передача данных отключена.');
 }else message('Заявка не отправлена. Передача данных отключена.');
},true);
if(one('a.colorbox'))jQuery('a.colorbox').colorbox({"transition": "elastic", "speed": "250", "opacity": "0.75", "slideshow": true, "slideshowAuto": false, "slideshowSpeed": "2500", "slideshowStart": "Запустить слайд-шоу", "slideshowStop": "Остановить слайд-шоу", "current": "{current} of {total}", "previous": "« Назад", "next": "Вперед »", "close": "Закрыть", "overlayClose": true, "returnFocus": true, "maxWidth": "98%", "maxHeight": "98%", "initialWidth": "300", "initialHeight": "250", "fixed": true, "scrolling": true, "mobiledetect": false, "mobiledevicewidth": "480px"});
const params=new URLSearchParams(location.search);
const facetLinks=many('a[data-facet-value]');
const selectedIds=params.getAll('ingredient').filter(id=>facetLinks.some(a=>a.dataset.facetValue===id));
function filterLink(ids,page=1){let u=new URL(site(category+'/'),location.origin);ids.forEach(v=>u.searchParams.append('ingredient',v));if(page>1)u.searchParams.set('p',page);u.hash='main';return u}
facetLinks.forEach(a=>{
 const id=a.dataset.facetValue, active=selectedIds.includes(id);
 if(active){one('.element-invisible',a).textContent='× '+a.firstChild.textContent.trim();a.classList.replace('facetapi-inactive','facetapi-active');a.setAttribute('aria-pressed','true')}
 a.href=filterLink(active?selectedIds.filter(k=>k!==id):[...selectedIds,id])
});
if(facetLinks.length>20){
 const extra=facetLinks.slice(20).map(a=>a.closest('li'));
 const more=document.createElement('a');more.className='facetapi-limit-link';more.href='#';
 const toggle=show=>{extra.forEach(e=>e.hidden=!show);more.textContent=show?'Показывать меньше':'Показать еще'};
 toggle(false);more.onclick=e=>{e.preventDefault();toggle(extra[0].hidden)};
 facetLinks[0].closest('ul').after(more);
}
async function results(){
 const [{items,facets,categories},cards]=await Promise.all([menu,fetch(site('/cards.json')).then(r=>r.json())]);
 const view=one('.view-indcatalog'),grid=one('.view-content',view);
 let keys=Object.keys(cards);
 for(const id of selectedIds){
   const list=facets[category]?.[id]||[];
   keys=list.filter(k=>keys.includes(k))
 }
 const pages=Math.ceil(keys.length/12),page=Math.min(pages,Math.max(1,parseInt(params.get('p'))||1))||1;
 grid.innerHTML=keys.slice((page-1)*12,page*12).map((id,i)=>cards[id].replace(/(id|for)="([^"]+)"/g,'$1="hit'+i+'-$2"')).join('')||'<p>Ничего не найдено.</p>';
 many('.pagination',view).forEach(el=>el.remove());
 many('.node-product-view',grid).forEach(el=>{
  const discount=one('.field-name-field-discount',el);
  if(discount&&one('.field-name-commerce-price',el))discount.insertAdjacentHTML('beforeend','<div class="price_label_discount">Всего за</div>');
  const desc=one('.field-name-field-description',el);
  if(desc&&desc.clientHeight>150){desc.classList.add('heightmax');desc.insertAdjacentHTML('afterend','<div class="desc-link"><a href="#">Показать полностью</a></div>');one('.desc-link a',el).onclick=e=>{e.preventDefault();desc.classList.remove('heightmax');e.target.parentElement.remove()}}
 });
 if(pages>1){
  const ul=document.createElement('ul');ul.className='pagination flex-wrap';
  for(let i=1;i<=pages;i++){
   const to=filterLink(selectedIds,i);
   ul.insertAdjacentHTML('beforeend',i===page?`<li class="active"><span>${i}</span></li>`:`<li><a href="${to.href}">${i}</a></li>`)
  }grid.after(ul)
 }
}
if(selectedIds.length)results();
const norm=s=>s.toLowerCase().replace(/ё/g,'е');
const encode=s=>{let div=document.createElement('div');div.textContent=s;return div.innerHTML};
let request=0;
async function searchPage(){
 const seq=++request;
 const params=new URLSearchParams(location.hash.slice(1)||location.search);
 const query=params.get('q')?.trim()||'';
 const input=one('#edit-keys'), form=one('#search-form');
 input.value=query;
 const [db,{items,categories}]=await Promise.all([fetch(site('/results.json')).then(r=>r.json()),menu]);
 if(seq!==request)return;
 const key=norm(query),saved=Object.hasOwn(db,key)?db[key]:null;
 const page=Math.max(1,parseInt(params.get('p'))||1);
 const tokens=key.replace(/["«»]/g,'').split(/\s+/).filter(t=>t&&t!=='or');
 const sets=key.split(/\s+or\s+/).map(g=>g.replace(/["«»]/g,'').split(/\s+/).filter(Boolean));
 const expr=tokens.length?new RegExp('('+tokens.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','giu'):null;
 const marked=s=>expr?s.split(expr).map((w,i)=>i%2?'<strong>'+encode(w)+'</strong>':encode(w)).join(''):encode(s);
 const matches=categories['/taxonomy/term/all'].map(id=>{
  const item=items[id],title=item.name,desc=item.desc.replace(/\s+/g,' '),full='Заголовок: '+(item.options[item.default].title||title)+' '+desc;
  const txt=norm(full);
  const score=norm(title)===key?4:norm(title).startsWith(key)?3:norm(title).includes(key)?2:1;
  if(!sets.some(set=>set.length&&set.every(t=>t.length<=3?txt.split(/[^а-яa-z0-9]+/).includes(t):txt.includes(t))))return null;
  let idx=Math.min(...tokens.map(t=>txt.indexOf(t)).filter(n=>n>=0)),start=Math.max(0,idx-39);
  let clip=full.slice(start,idx+key.length+37);
  if(start)clip=clip.replace(/^\S*\s/,'');
  if(start+clip.length<full.length)clip=clip.replace(/\s+\S*$/,'')+' ...';
  return [id,title,'... '+clip,score]
 }).filter(Boolean).sort((a,b)=>b[3]-a[3]);
 const total=saved?saved.pages:Math.ceil(matches.length/10);
 const entries=saved?.[page-1]||((tokens.length===0||tokens.every(t=>t.length<3))?[]:matches.slice((page-1)*10,page*10));
 const result=document.createElement('div');result.id='found';result.style.display='contents';
 one('#found')?.remove();form.after(result);
 if(!entries.length){
  result.innerHTML="\n <h2>По вашему запросу ничего не найдено</h2>\n<ul> <li>Проверьте наличие орфографических ошибок</li> <li>Не используйте кавычки: запрос «голубое небо» даст больше результатов, чем запрос «\"голубое небо\"».</li> <li>Попробуйте использовать оператор «OR»: запрос «голубое OR небо» даст больше результатов, чем запрос «голубое небо».</li> </ul> ";
 }else{
  result.innerHTML='<h2>Результаты поиска</h2><ol class="search-results node-results">'+entries.map(([id,name,desc])=>'<li class="search-result"><h3 class="title"><a href="'+site(id+'/')+'">'+encode(name)+'</a></h3><div class="search-snippet-info"><p class="search-snippet">'+marked(desc)+'</p></div></li>').join('')+'</ol>';
  if(total>1){
   const list=document.createElement('ul');list.className='pagination';
   function link(n,label,cls=''){
    const li=document.createElement('li');li.className=cls;
    const a=document.createElement(n===page?'span':'a');a.textContent=label;
    if(n===page)li.className='active';else a.href='#q='+encodeURIComponent(query)+'&p='+n;
    li.append(a);list.append(li)
   }
   if(page>1){link(1,'первая','pager-first');link(page-1,'назад','prev')}
   const start=Math.max(1,Math.min(page-4,total-8));
   for(let i=start;i<=Math.min(total,start+8);i++)link(i,i);
   if(page<total){link(page+1,'вперёд','next');link(total,'последняя','pager-last')}
   result.append(list)
  }
 }
 if(seq>1)form.scrollIntoView();
}
if(route==='/search'){searchPage();addEventListener('hashchange',searchPage)}

})();
