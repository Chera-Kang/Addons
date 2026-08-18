(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const a of o.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function i(s){if(s.ep)return;s.ep=!0;const o=t(s);fetch(s.href,o)}})();class ce{constructor(){this.features=new Map,this.activeFeatureId=null,this.currentCleanup=null,this.listeners=new Set}register(e){if(!e.id||typeof e.render!="function")throw new Error("[FeatureRegistry] Invalid feature definition: id and render() are required.");this.features.has(e.id)&&console.warn(`[FeatureRegistry] Overwriting feature with id: "${e.id}"`),this.features.set(e.id,e),this.notifyChange()}getAll(e=null){const t=Array.from(this.features.values());return e?t.filter(i=>i.category===e):t}get(e){return this.features.get(e)}initAll(e){for(const t of this.features.values())if(typeof t.init=="function")try{t.init(e)}catch(i){console.error(`[FeatureRegistry] Error initializing feature "${t.id}":`,i)}}activate(e,t,i={}){const s=this.features.get(e);if(!s)return console.error(`[FeatureRegistry] Feature not found: "${e}"`),!1;this.cleanupCurrent();try{const o=s.render(t,i);return typeof o=="function"?this.currentCleanup=o:typeof s.cleanup=="function"&&(this.currentCleanup=()=>s.cleanup()),this.activeFeatureId=e,this.notifyChange(),!0}catch(o){return console.error(`[FeatureRegistry] Error rendering feature "${e}":`,o),t.innerHTML=`
                <div class="feature-error-state">
                    <p>기능을 불러오는 중 오류가 발생했습니다.</p>
                    <small>${o.message}</small>
                </div>
            `,!1}}cleanupCurrent(){if(typeof this.currentCleanup=="function"){try{this.currentCleanup()}catch(e){console.error("[FeatureRegistry] Error in cleanup:",e)}this.currentCleanup=null}}getActiveId(){return this.activeFeatureId}handleResize(){const e=this.features.get(this.activeFeatureId);e&&typeof e.onResize=="function"&&e.onResize()}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}notifyChange(){for(const e of this.listeners)e(this)}}const y=new ce;class de{constructor(){var e;this.isChromeStorage=typeof chrome<"u"&&!!((e=chrome==null?void 0:chrome.storage)!=null&&e.local)}async get(e){const t=Array.isArray(e)?e:[e];if(this.isChromeStorage)return new Promise(s=>{chrome.storage.local.get(t,o=>{s(o||{})})});const i={};for(const s of t)try{const o=localStorage.getItem(s);i[s]=o!==null?JSON.parse(o):void 0}catch(o){console.warn(`[Storage] Failed to parse JSON for key "${s}":`,o),i[s]=localStorage.getItem(s)}return i}async set(e){if(this.isChromeStorage)return new Promise(t=>{chrome.storage.local.set(e,()=>{t()})});for(const[t,i]of Object.entries(e))try{localStorage.setItem(t,JSON.stringify(i))}catch(s){console.error(`[Storage] Failed to set item for key "${t}":`,s)}}async remove(e){const t=Array.isArray(e)?e:[e];if(this.isChromeStorage)return new Promise(i=>{chrome.storage.local.remove(t,()=>{i()})});for(const i of t)localStorage.removeItem(i)}async clear(){if(this.isChromeStorage)return new Promise(e=>{chrome.storage.local.clear(()=>{e()})});localStorage.clear()}}const x=new de;class ue{constructor(){this.container=null,this.currentToast=null,this.timer=null}init(){this.container||(this.container=document.createElement("div"),this.container.id="app-toast-container",this.container.className="app-toast-container",document.body.appendChild(this.container))}show(e,t={}){this.init();const{duration:i=2200,type:s="info",persistent:o=!1,onClose:a=null}=t;this.timer&&(clearTimeout(this.timer),this.timer=null),this.currentToast&&(this.currentToast.remove(),this.currentToast=null);const r=document.createElement("div");r.className=`app-toast toast-${s}`,r.innerHTML=`
            <div class="toast-content">${e}</div>
        `,this.container.appendChild(r),this.currentToast=r,requestAnimationFrame(()=>{r.classList.add("show")}),o||(this.timer=setTimeout(()=>{this.hide(a)},i))}hide(e=null){if(!this.currentToast){e&&e();return}const t=this.currentToast;t.classList.remove("show"),t.classList.add("hide"),setTimeout(()=>{t.remove(),this.currentToast===t&&(this.currentToast=null),e&&e()},300)}winner(e,t,i=null){const s=`
            <div class="toast-winner-title">🎉 ${e} 🎉</div>
            <div class="toast-winner-name">${t}</div>
        `;this.show(s,{type:"winner",duration:2500,onClose:i})}}const v=new ue;function J(n){return n?new Date(n).toLocaleString([],{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}):""}let w=null,g=[],M="";const me={id:"memo",name:"메모",icon:"📝",category:"main",init(n){},render(n,e){return w=n,C(),()=>{}}};async function C(){if(!w)return;w.className="content memo-content-view",w.innerHTML=`
        <div class="memo-header">
            <div class="memo-header-left">
                <h3 class="module-title">메모 목록</h3>
                <span id="memoCountBadge" class="memo-count-badge">0</span>
            </div>
            <div class="memo-actions">
                <div class="memo-search-wrapper">
                    <input type="text" id="memoSearchInput" class="memo-search-input" placeholder="메모 검색..." value="${M}" />
                </div>
                <button id="newMemoBtn" class="btn-button btn-primary">+ 작성하기</button>
            </div>
        </div>
        <ul id="memoList" class="memo-list">
            <li class="loading-state">메모를 불러오는 중...</li>
        </ul>
    `;const n=document.getElementById("newMemoBtn");n&&n.addEventListener("click",()=>ie());const e=document.getElementById("memoSearchInput");e&&e.addEventListener("input",t=>{M=t.target.value.toLowerCase().trim(),ne()}),await fe()}async function fe(){try{const n=await x.get(["memos"]);g=Array.isArray(n.memos)?n.memos:[],ne()}catch(n){console.error("[Memo] Failed to load memos:",n);const e=document.getElementById("memoList");e&&(e.innerHTML='<li class="empty error">메모를 불러오는 중 오류가 발생했습니다.</li>')}}function ne(){const n=document.getElementById("memoList"),e=document.getElementById("memoCountBadge");if(!n)return;const t=M?g.filter(s=>s.title&&s.title.toLowerCase().includes(M)||s.body&&s.body.toLowerCase().includes(M)):g;if(e&&(e.textContent=`${t.length}`),n.innerHTML="",t.length===0){n.innerHTML=`
            <li class="empty">
                ${M?"검색 결과와 일치하는 메모가 없습니다.":"등록된 메모가 없습니다. 새로운 메모를 작성해보세요!"}
            </li>
        `;return}[...t].sort((s,o)=>(o.modified||o.created)-(s.modified||s.created)).forEach(s=>{const o=document.createElement("li");o.className="memo-item",o.innerHTML=`
            <div class="memo-item-content">
                <div class="memo-title">${G(s.title)}</div>
                <div class="memo-snippet">${G((s.body||"").slice(0,60))}</div>
            </div>
            <div class="memo-item-meta">
                <span class="memo-date">${J(s.modified||s.created)}</span>
            </div>
        `,o.addEventListener("click",()=>_(s)),n.appendChild(o)})}function _(n){var i,s,o;if(!w)return;w.scrollTop=0;const e=n.modified?`<span class="date-item">수정일: ${J(n.modified)}</span>`:'<span class="date-item"></span>';w.innerHTML=`
        <div class="memo-detail-wrapper">
            <div class="memo-header">
                <button id="backToList" class="btn-button">← 목록으로</button>
                <div class="detail-actions">
                    <button id="btnDeleteMemo" class="btn-button btn-danger">삭제</button>
                    <button id="btnEditMemo" class="btn-button btn-primary">수정하기</button>
                </div>
            </div>

            <div class="memo-detail-content">
                <h3 class="detail-title">${G(n.title)}</h3>
                <div id="memoBodyDisplay" class="memo-body"></div>
            </div>

            <div class="memo-footer-fixed">
                <div class="memo-date-row">
                    ${e}
                    <span class="date-item">작성일: ${J(n.created)}</span>
                </div>
            </div>
        </div>
    `;const t=document.getElementById("memoBodyDisplay");t&&(t.textContent=n.body||""),(i=document.getElementById("backToList"))==null||i.addEventListener("click",C),(s=document.getElementById("btnEditMemo"))==null||s.addEventListener("click",()=>ie(n)),(o=document.getElementById("btnDeleteMemo"))==null||o.addEventListener("click",()=>ve(n))}function ie(n=null){if(!w)return;const e=!!n,t=e?"수정 완료":"저장하기";w.innerHTML=`
        <div class="memo-form-wrapper">
            <div class="memo-header">
                <button id="backToList" class="btn-button">← 취소</button>
                <button id="btnSaveMemo" class="btn-button btn-primary">${t}</button>
            </div>
            
            <div class="memo-form">
                <input type="text" id="memoTitleInput" class="modern-input" placeholder="제목을 입력하세요..." maxlength="100" />
                <textarea id="memoBodyInput" class="modern-textarea" placeholder="메모 내용을 입력하세요..."></textarea>
            </div>
        </div>
    `;const i=document.getElementById("memoTitleInput"),s=document.getElementById("memoBodyInput"),o=document.getElementById("btnSaveMemo"),a=document.getElementById("backToList");e&&(i.value=n.title||"",s.value=n.body||""),i.focus(),i.addEventListener("input",()=>i.classList.remove("input-error")),o==null||o.addEventListener("click",async()=>{const r=i.value.trim(),c=s.value.trim();if(!r){i.classList.add("input-error","shake"),setTimeout(()=>i.classList.remove("shake"),300),i.focus();return}try{if(e){const l=g.findIndex(m=>m.created===n.created);l!==-1&&(g[l].title=r,g[l].body=c,g[l].modified=Date.now(),n=g[l])}else g.push({title:r,body:c,created:Date.now()});await x.set({memos:g}),v.show(e?"메모가 수정되었습니다.":"새 메모가 저장되었습니다.",{type:"success"}),e?_(n):C()}catch(l){console.error("[Memo] Failed to save memo:",l),v.show("메모 저장에 실패했습니다.",{type:"error"})}}),a==null||a.addEventListener("click",()=>{e?_(n):C()})}async function ve(n){if(confirm(`"${n.title}" 메모를 정말 삭제하시겠습니까?`))try{g=g.filter(e=>e.created!==n.created),await x.set({memos:g}),v.show("메모가 삭제되었습니다.",{type:"info"}),C()}catch(e){console.error("[Memo] Failed to delete memo:",e),v.show("메모 삭제 중 오류가 발생했습니다.",{type:"error"})}}function G(n){return n?n.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;"):""}let u=[{id:1,text:"항목 1",weight:1},{id:2,text:"항목 2",weight:1}],k=!1,K=0,q=null,L=null;const H=["#FF6384","#36A2EB","#FFCE56","#4BC0C0","#9966FF","#FF9F40","#00C9A7","#845EC2","#D65DB1","#FF6F91"],he={id:"roulette",name:"돌림판",icon:"🎯",category:"main",init(n){},render(n,e){q=n,pe(q),setTimeout(()=>{W(),z(),S()},0),L&&L.disconnect(),L=new ResizeObserver(()=>{window.requestAnimationFrame(()=>{document.getElementById("roulette-canvas")&&(W(),S())})});const t=q.querySelector(".roulette-left");return t&&L.observe(t),()=>{L&&(L.disconnect(),L=null)}},onResize(){W(),S()}};function W(){const n=document.getElementById("roulette-canvas"),e=document.querySelector(".roulette-wheel-wrapper"),t=document.querySelector(".roulette-left");if(!n||!e||!t)return;const i=50,s=t.clientWidth-i,o=t.clientHeight-i,a=Math.max(160,Math.min(s,o,480));e.style.width=`${a}px`,e.style.height=`${a}px`;const r=window.devicePixelRatio||1;n.width=a*r,n.height=a*r,n.style.width=`${a}px`,n.style.height=`${a}px`,n.getContext("2d").scale(r,r)}function pe(n){var t,i;n.className="content roulette-view",n.innerHTML=`
        <div class="roulette-main-wrapper">
            <div class="roulette-container">
                <div class="roulette-left">
                    <div class="roulette-wheel-wrapper">
                        <div id="wheel-pointer" class="wheel-pointer">▼</div>
                        <canvas id="roulette-canvas"></canvas>
                    </div>
                </div>
                
                <div class="roulette-right">
                    <div class="input-header">
                        <div class="header-title-wrap">
                            <span class="header-title">항목 리스트</span>
                            <span class="badge-count" id="itemCountBadge">${u.length}/10</span>
                        </div>
                        <button id="add-item-btn" class="btn-button btn-primary btn-sm">+ 추가</button>
                    </div>
                    <div id="item-list-container" class="item-list-container"></div>
                </div>
            </div>

            <div class="roulette-footer">
                <button id="spin-button" class="btn-button btn-primary btn-spin">돌리기!</button>
            </div>
        </div>
    `,(t=document.getElementById("add-item-btn"))==null||t.addEventListener("click",ge),(i=document.getElementById("spin-button"))==null||i.addEventListener("click",ye),Q();const e=document.getElementById("item-list-container");e&&(e.addEventListener("input",s=>{if(s.target.classList.contains("item-input")){const o=parseInt(s.target.dataset.id);Le(o,s.target.value)}}),e.addEventListener("click",s=>{const o=s.target.closest("button");if(!o)return;const a=parseInt(o.dataset.id);if(o.classList.contains("weight-btn")){const r=parseInt(o.dataset.delta);we(a,r)}else o.classList.contains("del-btn")&&Ee(a)}))}function Q(){const n=document.getElementById("add-item-btn"),e=document.getElementById("itemCountBadge");e&&(e.textContent=`${u.length}/10`),n&&(n.disabled=u.length>=10)}function ge(){if(k||u.length>=10)return;F();const n={id:Date.now(),text:`항목 ${u.length+1}`,weight:1};u.push(n),z(),S(),Q()}function F(){document.querySelectorAll(".item-row").forEach(e=>e.classList.remove("winner-highlight"))}function se(n){const e=document.getElementById("item-list-container"),t=document.getElementById("add-item-btn"),i=document.getElementById("spin-button");if(i&&(i.disabled=n),t&&(t.disabled=n||u.length>=10),e){const s=e.querySelectorAll("input"),o=e.querySelectorAll("button");s.forEach(a=>a.disabled=n),o.forEach(a=>a.disabled=n)}}function z(){const n=document.getElementById("item-list-container");if(!n)return;const e=u.length<=1;n.innerHTML=u.map((t,i)=>`
        <div class="item-row" style="--item-color: ${H[i%H.length]}">
            <span class="color-dot"></span>
            <input type="text" class="item-input" data-id="${t.id}" value="${Ie(t.text)}" maxlength="15" placeholder="항목 이름" />
            <div class="weight-control">
                <button class="weight-btn" data-id="${t.id}" data-delta="-1" ${t.weight<=1?"disabled":""}>-</button>
                <span class="weight-num">${t.weight}</span>
                <button class="weight-btn" data-id="${t.id}" data-delta="1" ${t.weight>=10?"disabled":""}>+</button>
            </div>
            <button class="del-btn" data-id="${t.id}" ${e?"disabled":""} title="삭제">×</button>
        </div>
    `).join("")}function S(){const n=document.getElementById("roulette-canvas");if(!n)return;const e=n.getContext("2d"),t=u.reduce((m,d)=>m+d.weight,0),i=window.devicePixelRatio||1,s=n.width/i,o=n.height/i,a=s/2,r=o/2,c=Math.min(s,o)/2-6;if(e.clearRect(0,0,s,o),u.length===0){e.beginPath(),e.arc(a,r,c,0,2*Math.PI),e.strokeStyle="#e2e8f0",e.lineWidth=4,e.stroke();return}let l=0;u.forEach((m,d)=>{const f=m.weight/t*2*Math.PI;e.beginPath(),e.moveTo(a,r),e.arc(a,r,c,l,l+f),e.fillStyle=H[d%H.length],e.fill(),l+=f}),l=0,e.strokeStyle="#ffffff",e.lineWidth=2.5,e.lineJoin="round",u.forEach((m,d)=>{const f=m.weight/t*2*Math.PI;if(u.length>1&&(e.beginPath(),e.moveTo(a,r),e.lineTo(a+Math.cos(l)*c,r+Math.sin(l)*c),e.stroke()),e.save(),e.translate(a,r),e.rotate(l+f/2),e.textAlign="right",e.fillStyle="#ffffff",e.shadowColor="rgba(0, 0, 0, 0.4)",e.shadowBlur=4,e.font="bold 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",c>50){let h=m.text||"";h.length>7&&(h=h.substring(0,7)+".."),e.fillText(h,c-15,5)}e.restore(),l+=f}),e.beginPath(),e.arc(a,r,c,0,2*Math.PI),e.strokeStyle="#ffffff",e.lineWidth=3,e.stroke(),e.beginPath(),e.arc(a,r,12,0,2*Math.PI),e.fillStyle="#ffffff",e.fill(),e.lineWidth=2,e.strokeStyle="#cbd5e1",e.stroke()}function ye(){if(k||u.length===0)return;k=!0,F(),se(!0),v.show("🎲 추첨 중...",{type:"info",persistent:!0});const n=document.getElementById("roulette-canvas");if(!n){k=!1;return}const e=Math.floor(Math.random()*360),t=4.5;K+=8*360+e,n.style.transition=`transform ${t}s cubic-bezier(0.12, 0.8, 0.15, 1)`,n.style.transform=`rotate(${K}deg)`,setTimeout(()=>{k=!1,be()},t*1e3)}function be(){const n=u.reduce((o,a)=>o+a.weight,0);let e=(360-K%360+270)%360,t=0,i=u[0];for(let o of u){let a=o.weight/n*360;if(e>=t&&e<t+a){i=o;break}t+=a}v.winner("당첨",i.text,()=>{se(!1)}),document.querySelectorAll(".item-input").forEach(o=>{if(parseInt(o.dataset.id)===i.id){const a=o.closest(".item-row");a&&a.classList.add("winner-highlight")}})}function we(n,e){const t=u.find(i=>i.id===n);t&&(F(),t.weight=Math.max(1,Math.min(10,t.weight+e)),z(),S())}function Ee(n){F(),u=u.filter(e=>e.id!==n),z(),S(),Q()}function Le(n,e){const t=u.find(i=>i.id===n);t&&(F(),t.text=e,S())}function Ie(n){return n?n.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"):""}let p=2,E=null,A=!1,D="setup",$=[],V=0,T=null,Z=!1,ee=!1,I=null,b=null;const Be={id:"ladder",name:"사다리",icon:"🪜",category:"main",init(n){},render(n,e){return E=n,D==="setup"?X():oe(),I&&I.disconnect(),I=new ResizeObserver(()=>{window.requestAnimationFrame(()=>{D==="game"&&N()})}),E&&I.observe(E),()=>{I&&(I.disconnect(),I=null),T&&(cancelAnimationFrame(T),T=null),b&&(clearInterval(b),b=null)}},onResize(){D==="game"&&N()}};function X(){var n,e,t;E&&(E.className="content ladder-view setup-page",E.innerHTML=`
        <div class="ladder-main-wrapper">
            <div class="ladder-setup-box">
                <div class="setup-icon">👥</div>
                <h3 class="setup-title">참가 인원수 설정</h3>
                <p class="setup-desc">2명에서 10명까지 사다리 타기에 참여할 수 있습니다.</p>
                <div class="player-picker">
                    <button id="minus-player" class="picker-btn" ${p<=2?"disabled":""}>-</button>
                    <span class="player-count" id="playerCountDisplay">${p}</span>
                    <button id="plus-player" class="picker-btn" ${p>=10?"disabled":""}>+</button>
                </div>
                <button id="start-ladder-setup" class="btn-button btn-primary btn-start-game">시작하기</button>
            </div>
        </div>
    `,(n=document.getElementById("minus-player"))==null||n.addEventListener("click",()=>{p>2&&(p--,X())}),(e=document.getElementById("plus-player"))==null||e.addEventListener("click",()=>{p<10&&(p++,X())}),(t=document.getElementById("start-ladder-setup"))==null||t.addEventListener("click",()=>{D="game",oe()}))}function oe(){var n,e;E&&(E.className="content ladder-view",E.innerHTML=`
        <div class="ladder-main-wrapper">
            <div class="ladder-game-container">
                <div id="ladder-countdown" class="ladder-countdown"></div>
                
                <!-- 상단 결과 (가려진 필드) -->
                <div class="ladder-top-labels" id="top-labels">
                    ${Array.from({length:p},(t,i)=>`<div class="top-result-item" id="top-${i}">?</div>`).join("")}
                </div>
                
                <!-- 사다리 캔버스 -->
                <div class="ladder-canvas-container">
                    <canvas id="ladder-canvas"></canvas>
                </div>
                
                <!-- 하단 번호(사람) -->
                <div class="ladder-bottom-labels" id="bottom-labels">
                    ${Array.from({length:p},(t,i)=>`<div class="bottom-label-item" data-idx="${i}">${i+1}</div>`).join("")}
                </div>
            </div>

            <div class="ladder-footer">
                <button id="roll-button" class="btn-button btn-primary btn-game-action">시작!</button>
                <button id="reset-ladder" class="btn-button btn-secondary btn-game-action">다시 설정</button>
            </div>
        </div>
    `,setTimeout(N,0),(n=document.getElementById("roll-button"))==null||n.addEventListener("click",Se),(e=document.getElementById("reset-ladder"))==null||e.addEventListener("click",()=>{A||(D="setup",A=!1,ee=!1,Z=!1,$=[],T&&cancelAnimationFrame(T),b&&clearInterval(b),X())}))}function N(){const n=document.getElementById("ladder-canvas");if(!n)return;const e=n.parentElement,t=window.devicePixelRatio||1,i=e.clientWidth,s=e.clientHeight;n.width=i*t,n.height=s*t,n.style.width=`${i}px`,n.style.height=`${s}px`;const o=n.getContext("2d");o.scale(t,t),$.length===0&&xe(),ae(o,i,s)}function xe(){$=[];const n=6;for(let e=0;e<p-1;e++)for(let t=0;t<n;t++){const i=Math.random()*.8+.1;$.push({xStart:e,relY:i})}V=Math.floor(Math.random()*p)}function ae(n,e,t,i={}){n.clearRect(0,0,e,t);const s=e/p,o=s/2;n.strokeStyle="#cbd5e1",n.lineWidth=3.5,n.lineCap="round";for(let a=0;a<p;a++){const r=o+a*s;n.beginPath(),n.moveTo(r,0),n.lineTo(r,t),n.stroke()}Z&&(n.strokeStyle="#94a3b8",$.forEach(a=>{const r=o+a.xStart*s,c=o+(a.xStart+1)*s,l=a.relY*t;n.beginPath(),n.moveTo(r,l),n.lineTo(c,l),n.stroke()})),i.active&&(n.strokeStyle="#2563eb",n.lineWidth=5.5,i.paths.forEach(a=>{const r=d=>o+d*s,c=d=>d*t;n.beginPath(),n.moveTo(r(a.points[0].relX),c(a.points[0].relY));for(let d=1;d<a.currentIndex;d++)n.lineTo(r(a.points[d].relX),c(a.points[d].relY));const l=a.points[a.currentIndex-1],m=a.points[a.currentIndex];if(m){const d=m.relX-l.relX,f=m.relY-l.relY;n.lineTo(r(l.relX+d*a.ratio),c(l.relY+f*a.ratio))}n.stroke()}))}function Se(){if(A||ee)return;A=!0,Te(!0),Z=!0,Me(),document.getElementById("ladder-canvas")&&N();const e=document.getElementById("ladder-countdown");let t=3;b&&clearInterval(b),e&&(e.innerText=`${t}`),b=setInterval(()=>{t--,t>0?e&&(e.innerText=`${t}`):(clearInterval(b),b=null,e&&(e.innerText=""),$e())},750)}function Me(){const n=document.getElementById("top-labels");if(!n)return;n.querySelectorAll(".top-result-item").forEach((t,i)=>{t.classList.add("show"),i===V?(t.innerText="🎯",t.classList.add("winner")):t.innerText="❌"})}function Te(n){const e=document.getElementById("roll-button"),t=document.getElementById("reset-ladder");e&&(e.disabled=n),t&&(t.disabled=n)}function $e(){if(!document.getElementById("ladder-canvas"))return;const e=Array.from({length:p},(i,s)=>{let o=s;const a=[{relX:s,relY:0}];return[...$].sort((c,l)=>c.relY-l.relY).forEach(c=>{c.xStart===o?(a.push({relX:o,relY:c.relY}),o++,a.push({relX:o,relY:c.relY})):c.xStart===o-1&&(a.push({relX:o,relY:c.relY}),o--,a.push({relX:o,relY:c.relY}))}),a.push({relX:o,relY:1}),{points:a,currentIndex:1,ratio:0,finalIdx:o}});function t(){const i=document.getElementById("ladder-canvas");if(!i)return;const s=i.width/(window.devicePixelRatio||1),o=i.height/(window.devicePixelRatio||1);let a=!1;const r=e[V];r.currentIndex<r.points.length?(r.ratio+=.12,r.ratio>=1&&(r.ratio=0,r.currentIndex++)):a=!0,ae(i.getContext("2d"),s,o,{active:!0,paths:[r]}),a?ke(r):T=requestAnimationFrame(t)}t()}function ke(n){const e=document.getElementById("bottom-labels"),t=e==null?void 0:e.querySelectorAll(".bottom-label-item"),i=n.finalIdx;t&&t[i]&&t[i].classList.add("winner-person"),A=!1,ee=!0;const s=document.getElementById("roll-button"),o=document.getElementById("reset-ladder");s&&(s.disabled=!0),o&&(o.disabled=!0),v.winner("당첨",`${i+1}번 당첨!`,()=>{o&&(o.disabled=!1)})}let te=null,R=-20,O=30,P=!1,j=0,U=0,Y=!1,B=null;const De={id:"dice",name:"주사위",icon:"🎲",category:"main",init(n){},render(n,e){te=n,Ce(te);const t=document.getElementById("dice-stage"),i=document.getElementById("dice-body"),s=document.getElementById("roll-dice-btn"),o=()=>{i&&(i.style.transform=`rotateX(${R}deg) rotateY(${O}deg)`)};o();const a=l=>{if(Y)return;P=!0;const m=l.touches?l.touches[0].clientX:l.clientX,d=l.touches?l.touches[0].clientY:l.clientY;j=m,U=d},r=l=>{if(!P)return;const m=l.touches?l.touches[0].clientX:l.clientX,d=l.touches?l.touches[0].clientY:l.clientY,f=m-j,h=d-U;O+=f*.6,R-=h*.6,j=m,U=d,o()},c=()=>{P=!1};return t==null||t.addEventListener("mousedown",a),t==null||t.addEventListener("touchstart",a,{passive:!0}),window.addEventListener("mousemove",r),window.addEventListener("touchmove",r,{passive:!0}),window.addEventListener("mouseup",c),window.addEventListener("touchend",c),s==null||s.addEventListener("click",()=>{if(Y)return;Y=!0,s.disabled=!0,i==null||i.classList.add("rolling");const l=Math.floor(Math.random()*6)+1,m=5+Math.floor(Math.random()*3),d=5+Math.floor(Math.random()*3);let f=0,h=0;switch(l){case 1:f=0,h=0;break;case 2:f=0,h=180;break;case 3:f=0,h=-90;break;case 4:f=0,h=90;break;case 5:f=-90,h=0;break;case 6:f=90,h=0;break}const re=Math.round(R/360)*360,le=Math.round(O/360)*360;R=re+f+m*360,O=le+h+d*360,o(),setTimeout(()=>{i&&(i.classList.remove("rolling"),v.winner("주사위 결과",`${l}번`,()=>{Y=!1,s&&(s.disabled=!1)}))},2300)}),B&&B.disconnect(),B=new ResizeObserver(()=>{if(t){const l=Math.min(t.clientWidth,t.clientHeight)*.4,m=Math.max(80,Math.min(l,220));document.documentElement.style.setProperty("--dice-size",`${m}px`)}}),t&&B.observe(t),()=>{B&&(B.disconnect(),B=null),t==null||t.removeEventListener("mousedown",a),t==null||t.removeEventListener("touchstart",a),window.removeEventListener("mousemove",r),window.removeEventListener("touchmove",r),window.removeEventListener("mouseup",c),window.removeEventListener("touchend",c),P=!1}}};function Ce(n){n.className="content dice-view",n.innerHTML=`
        <div class="dice-main-wrapper">
            <div class="dice-stage" id="dice-stage" title="마우스로 주사위를 드래그하여 회전할 수 있습니다">
                <div class="polyhedron" id="dice-body">
                    <div class="face face-1"><div class="dot"></div></div>
                    <div class="face face-2"><div class="dot"></div><div class="dot"></div></div>
                    <div class="face face-3"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
                    <div class="face face-4"><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
                    <div class="face face-5"><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
                    <div class="face face-6"><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
                </div>
                <div class="drag-hint">💡 드래그하여 3D 회전</div>
            </div>

            <div class="dice-footer">
                <button id="roll-dice-btn" class="btn-button btn-primary btn-spin">주사위 굴리기!</button>
            </div>
        </div>
    `}const Ae={id:"settings",name:"설정",icon:"⚙️",category:"system",init(n){},render(n,e){var t,i;return n.className="content settings-view",n.innerHTML=`
            <div class="settings-container">
                <div class="settings-card">
                    <div class="settings-header">
                        <div class="app-brand-icon">✨</div>
                        <h2 class="app-brand-title">Addons</h2>
                        <span class="app-badge">Web Edition v1.0.0</span>
                    </div>
                    <p class="app-description">
                        메모, 가중치 돌림판, 동적 사다리 타기, 3D 주사위 등 다양한 유틸리티 도구를 제공하는 멀티툴 웹 애플리케이션입니다.
                    </p>

                    <hr class="settings-divider" />

                    <div class="settings-section">
                        <h4 class="section-title">📦 데이터 백업 및 복원</h4>
                        <p class="section-desc">저장된 메모 및 설정 데이터를 JSON 파일로 내보내거나 불러올 수 있습니다.</p>
                        <div class="backup-actions">
                            <button id="btnExportData" class="btn-button">💾 데이터 백업 (Export)</button>
                            <label class="btn-button btn-outline file-input-label">
                                📂 데이터 복원 (Import)
                                <input type="file" id="importFileInput" accept=".json" style="display: none;" />
                            </label>
                        </div>
                    </div>

                    <hr class="settings-divider" />

                    <div class="settings-section info-section">
                        <h4 class="section-title">ℹ️ 정보</h4>
                        <div class="info-row">
                            <span class="info-label">제작</span>
                            <span class="info-value">강기</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">플랫폼</span>
                            <span class="info-value">Web Standalone / Cross-Platform</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Contact</span>
                            <a href="mailto:chera.workspace@gmail.com" class="info-link">chera.workspace@gmail.com</a>
                        </div>
                    </div>
                </div>
            </div>
        `,(t=document.getElementById("btnExportData"))==null||t.addEventListener("click",async()=>{try{const s=await x.get(["memos"]),o={version:"1.0.0",exportedAt:new Date().toISOString(),data:s},a=new Blob([JSON.stringify(o,null,2)],{type:"application/json"}),r=URL.createObjectURL(a),c=document.createElement("a");c.href=r,c.download=`addons_backup_${new Date().toISOString().slice(0,10)}.json`,c.click(),URL.revokeObjectURL(r),v.show("데이터 백업 파일이 다운로드되었습니다.",{type:"success"})}catch(s){console.error("[Settings] Export failed:",s),v.show("데이터 내보내기에 실패했습니다.",{type:"error"})}}),(i=document.getElementById("importFileInput"))==null||i.addEventListener("change",async s=>{var a;const o=(a=s.target.files)==null?void 0:a[0];if(o){try{const r=await o.text(),c=JSON.parse(r);c.data&&c.data.memos?(await x.set({memos:c.data.memos}),v.show("데이터가 성공적으로 복원되었습니다!",{type:"success"})):Array.isArray(c.memos)?(await x.set({memos:c.memos}),v.show("데이터가 성공적으로 복원되었습니다!",{type:"success"})):v.show("올바른 백업 파일 형식이 아닙니다.",{type:"warning"})}catch(r){console.error("[Settings] Import failed:",r),v.show("파일 읽기 중 오류가 발생했습니다.",{type:"error"})}s.target.value=""}}),()=>{}}};function Fe(){y.register(me),y.register(he),y.register(Be),y.register(De),y.register(Ae)}class Re{constructor(){this.contentEl=null,this.navEl=null,this.sideDrawerEl=null,this.drawerOverlayEl=null,this.context={storage:x,toast:v,navigate:e=>this.navigateTo(e)}}init(){this.contentEl=document.getElementById("content"),this.navEl=document.getElementById("mainNav"),this.sideDrawerEl=document.getElementById("side-drawer"),this.drawerOverlayEl=document.getElementById("drawer-overlay"),Fe(),y.initAll(this.context),this.renderNavTabs(),this.initDrawer(),this.initSettingsDropdown(),window.addEventListener("resize",()=>{y.handleResize()}),window.addEventListener("keydown",e=>{e.key==="Escape"&&(this.closeDrawer(),this.closeSettingsDropdown())}),this.navigateTo("memo")}renderNavTabs(){if(!this.navEl)return;this.navEl.innerHTML="",y.getAll("main").forEach(t=>{const i=document.createElement("button");i.className="menu-btn",i.id=`nav-btn-${t.id}`,i.dataset.featureId=t.id,i.innerHTML=`
                <span class="tab-icon">${t.icon||""}</span>
                <span class="tab-text">${t.name}</span>
            `,i.addEventListener("click",()=>{this.navigateTo(t.id)}),this.navEl.appendChild(i)})}navigateTo(e){var s;if(!y.get(e))return;(((s=this.navEl)==null?void 0:s.querySelectorAll(".menu-btn"))||[]).forEach(o=>{o.dataset.featureId===e?o.classList.add("active"):o.classList.remove("active")}),this.closeDrawer(),this.closeSettingsDropdown(),y.activate(e,this.contentEl,this.context)}initDrawer(){const e=document.getElementById("hamburger-btn");e&&e.addEventListener("click",()=>this.toggleDrawer()),this.drawerOverlayEl&&this.drawerOverlayEl.addEventListener("click",()=>this.closeDrawer());const t=document.getElementById("menu-item-1"),i=document.getElementById("menu-item-2");t==null||t.addEventListener("click",()=>{t.classList.add("active"),i==null||i.classList.remove("active"),this.navEl&&(this.navEl.style.display="flex"),this.navigateTo("memo")}),i==null||i.addEventListener("click",()=>{var s;i.classList.add("active"),t==null||t.classList.remove("active"),this.closeDrawer(),this.navEl&&(this.navEl.style.display="none"),this.contentEl&&(this.contentEl.className="content center-content-view",this.contentEl.innerHTML=`
                    <div class="coming-soon-card">
                        <div class="coming-soon-icon">🚀</div>
                        <h3>Menu 2 (신규 기능 개발 영역)</h3>
                        <p>새로운 생산성 도구 및 확장 기능이 이곳에 추가될 예정입니다.</p>
                        <button id="btnBackToMain" class="btn-button btn-primary" style="margin-top: 15px;">메인 툴로 돌아가기</button>
                    </div>
                `,(s=document.getElementById("btnBackToMain"))==null||s.addEventListener("click",()=>{t==null||t.click()}))})}toggleDrawer(){if(!this.sideDrawerEl||!this.drawerOverlayEl)return;this.sideDrawerEl.classList.contains("open")?this.closeDrawer():this.openDrawer()}openDrawer(){var e,t;(e=this.sideDrawerEl)==null||e.classList.add("open"),(t=this.drawerOverlayEl)==null||t.classList.add("show")}closeDrawer(){var e,t;(e=this.sideDrawerEl)==null||e.classList.remove("open"),(t=this.drawerOverlayEl)==null||t.classList.remove("show")}initSettingsDropdown(){const e=document.getElementById("settings-btn"),t=document.getElementById("settings-dropdown"),i=document.getElementById("about-menu-item");e==null||e.addEventListener("click",s=>{s.stopPropagation(),t==null||t.classList.toggle("show")}),window.addEventListener("click",s=>{!s.target.closest("#settings-btn")&&!s.target.closest("#settings-dropdown")&&this.closeSettingsDropdown()}),i==null||i.addEventListener("click",s=>{var a;s.preventDefault(),this.closeSettingsDropdown(),(((a=this.navEl)==null?void 0:a.querySelectorAll(".menu-btn"))||[]).forEach(r=>r.classList.remove("active")),this.navigateTo("settings")})}closeSettingsDropdown(){const e=document.getElementById("settings-dropdown");e==null||e.classList.remove("show")}}document.addEventListener("DOMContentLoaded",()=>{new Re().init()});
