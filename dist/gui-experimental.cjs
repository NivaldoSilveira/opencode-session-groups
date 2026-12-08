"use strict";Object.defineProperties(exports,{__esModule:{value:!0},[Symbol.toStringTag]:{value:"Module"}});const o=require("solid-js/web"),W=require("@opencode/plugin/gui"),h=require("solid-js"),$=require("effect"),$e={"organizer.command":"Organizar sessões","organizer.command.description":"Agrupar as sessões por projeto e por função","organizer.titlebar.window.label":"Grupos (janela)","organizer.titlebar.window.title":"Abrir grupos em janela","organizer.titlebar.tab.label":"Grupos (aba)","organizer.titlebar.tab.title":"Abrir grupos na aba lateral","organizer.titlebar.panelFailed":"Não foi possível abrir a aba Grupos.","organizer.titlebar.panelFailed.description":"Abrindo o diálogo Organizar sessões.","organizer.panel.title":"Grupos","organizer.command.openPanel":"Abrir aba Grupos","organizer.command.openPanel.description":"Abre o painel lateral na aba de grupos","organizer.command.openPanel.keywords":"abrir aba grupos painel lateral groups panel tab","organizer.command.openPanel.noSession":"Abra uma sessão para ver os grupos no painel lateral.","organizer.refresh":"Atualizar lista","organizer.command.moveCurrent":"Mover sessão atual para grupo…","organizer.command.moveCurrent.description":"Escolhe o grupo da sessão aberta","organizer.command.editTagsCurrent":"Editar tags da sessão atual…","organizer.command.editTagsCurrent.description":"Escolhe as tags da sessão aberta","organizer.title":"Organizar sessões","organizer.description":"Grupos virtuais por função. A sessão não sai do projeto.","organizer.ungrouped":"Sem grupo","organizer.close":"Fechar","organizer.loading":"Carregando sessões…","organizer.error":"Não foi possível carregar as sessões.","organizer.retry":"Tentar de novo","organizer.empty":"Nenhuma sessão ainda.","organizer.noResults":"Nenhuma sessão encontrada.","organizer.untitled":"(sem título)","organizer.noServer":"Servidor do app não encontrado.","organizer.writeFailed":"Não foi possível salvar a alteração.","organizer.search.label":"Buscar","organizer.search.placeholder":"Título, grupo, tag ou pasta…","organizer.search.placeholder.panel":"Buscar…","organizer.sort.label":"Ordenar por","organizer.sort.updated":"Última alteração","organizer.sort.created":"Data de criação","organizer.sort.title":"Título (A–Z)","organizer.sort.short.updated":"Alterada","organizer.sort.short.created":"Criada","organizer.sort.short.title":"Título","organizer.sort.asc":"crescente","organizer.sort.desc":"decrescente","organizer.sort.invert":"Inverter direção","organizer.sort.tooltip":"Direção: {direction}. Clique para inverter.","organizer.columns.title":"Título","organizer.columns.tags":"Tags","organizer.columns.created":"Criada","organizer.columns.updated":"Alterada","organizer.columns.sort":"Clique para ordenar por {column}","organizer.columns.sortActive":"{column}: {direction}. Clique para inverter.","organizer.date.today":"hoje","organizer.date.yesterday":"ontem","organizer.row.created":"Criada","organizer.row.updated":"Alterada","organizer.row.datesAria":"Datas de criação e de alteração","organizer.row.createdAt":"Criada em {date}","organizer.row.updatedAt":"Alterada em {date}","organizer.project.unknown":"Sem projeto","organizer.project.sessions":"{count} sessão(ões) neste projeto","organizer.project.newGroupTitle":"Criar um grupo neste projeto","organizer.project.newGroup":"Novo grupo","organizer.project.tags.show":"Mostrar tags","organizer.project.tags.hide":"Ocultar tags","organizer.newGroup":"Novo grupo","organizer.newGroup.title":"Novo grupo","organizer.newGroup.description":"O grupo fica vazio neste projeto até você mover uma sessão dele para cá.","organizer.newGroup.placeholder":"Ex.: Revisões","organizer.move.title":"Mover para grupo","organizer.move.placeholder":"Escolha o grupo","organizer.move.groups":"Grupos","organizer.move.other":"Outros","organizer.move.new":"Novo grupo…","organizer.movedTo":"Movida para {group}.","organizer.movedToNone":"Movida para Sem grupo.","organizer.group.edit":"Editar grupo","organizer.group.edit.title":"Editar grupo","organizer.group.edit.description":"Mude o nome, a cor e a descrição do grupo neste projeto.","organizer.group.name.label":"Nome","organizer.group.name.placeholder":"Ex.: Revisões","organizer.group.name.empty":"Informe um nome para o grupo.","organizer.group.name.reserved":"“{label}” é reservado para as sessões sem grupo.","organizer.group.name.duplicate":"Já existe um grupo com esse nome neste projeto.","organizer.group.color.label":"Cor","organizer.color.none":"Sem cor","organizer.group.description.label":"Descrição","organizer.group.description.placeholder":"Ex.: combinado na reunião de ontem…","organizer.group.description.aria":"Descrição do grupo","organizer.group.description.counter":"{count}/{max} caracteres","organizer.group.save":"Salvar","organizer.group.cancel":"Cancelar","organizer.group.created":"Grupo criado.","organizer.group.updated":"Grupo atualizado.","organizer.group.delete":"Excluir grupo","organizer.group.delete.description":"O grupo “{name}” será excluído e as {count} sessão(ões) dele vão para Sem grupo. As sessões não são apagadas.","organizer.group.delete.confirm":"Excluir grupo","organizer.group.deleted":"Grupo excluído.","organizer.tags.title":"Editar tags","organizer.tags.description":"Até {max} tags por sessão. Enter adiciona; clique na tag para remover.","organizer.tags.label":"Nova tag","organizer.tags.placeholder":"Ex.: cobrança (até {max} caracteres)","organizer.tags.empty":"Sem tags nesta sessão.","organizer.tags.suggestions":"Já usadas neste projeto","organizer.tags.remove":"Remover a tag {tag}","organizer.tags.filter":"Filtrar pela tag {tag}","organizer.tags.limit":"{count}/{max} tags · até {length} caracteres cada","organizer.tags.full":"Limite de {max} tags por sessão.","organizer.tags.duplicate":"Essa tag já está na lista.","organizer.tags.save":"Salvar","organizer.tags.cancel":"Cancelar","organizer.tags.saved":"Tags salvas.","organizer.tags.notSaved":"As tags não foram gravadas.","organizer.tags.notSaved.description":"O servidor devolveu uma lista de tags diferente da escolhida. Reabra o diálogo para conferir e tente de novo.","organizer.row.open":"Abrir sessão","organizer.row.move":"Mover para grupo…","organizer.row.tags":"Editar tags…","organizer.row.rename":"Renomear sessão","organizer.row.rename.description":"O título é o que aparece na busca e nas abas.","organizer.row.renamed":"Sessão renomeada.","organizer.row.archive":"Arquivar","organizer.row.archived":"Sessão arquivada."},ir={"organizer.command":"Organize sessions","organizer.command.description":"Group sessions by project and function","organizer.titlebar.window.label":"Groups (window)","organizer.titlebar.window.title":"Open groups in a window","organizer.titlebar.tab.label":"Groups (tab)","organizer.titlebar.tab.title":"Open groups in the side tab","organizer.titlebar.panelFailed":"Could not open the Groups tab.","organizer.titlebar.panelFailed.description":"Opening the Organize sessions dialog.","organizer.panel.title":"Groups","organizer.command.openPanel":"Open Groups tab","organizer.command.openPanel.description":"Opens the side panel on the groups tab","organizer.command.openPanel.keywords":"open groups tab side panel","organizer.command.openPanel.noSession":"Open a session to see the groups in the side panel.","organizer.refresh":"Refresh list","organizer.command.moveCurrent":"Move current session to group…","organizer.command.moveCurrent.description":"Picks the group of the open session","organizer.command.editTagsCurrent":"Edit current session's tags…","organizer.command.editTagsCurrent.description":"Picks the tags of the open session","organizer.title":"Organize sessions","organizer.description":"Virtual groups by function. The session stays in its project.","organizer.ungrouped":"No group","organizer.close":"Close","organizer.loading":"Loading sessions…","organizer.error":"Could not load the sessions.","organizer.retry":"Try again","organizer.empty":"No sessions yet.","organizer.noResults":"No sessions found.","organizer.untitled":"(untitled)","organizer.noServer":"App server not found.","organizer.writeFailed":"Could not save the change.","organizer.search.label":"Search","organizer.search.placeholder":"Title, group, tag or folder…","organizer.search.placeholder.panel":"Search…","organizer.sort.label":"Sort by","organizer.sort.updated":"Last modified","organizer.sort.created":"Created date","organizer.sort.title":"Title (A–Z)","organizer.sort.short.updated":"Updated","organizer.sort.short.created":"Created","organizer.sort.short.title":"Title","organizer.sort.asc":"ascending","organizer.sort.desc":"descending","organizer.sort.invert":"Invert direction","organizer.sort.tooltip":"Direction: {direction}. Click to invert.","organizer.columns.title":"Title","organizer.columns.tags":"Tags","organizer.columns.created":"Created","organizer.columns.updated":"Updated","organizer.columns.sort":"Click to sort by {column}","organizer.columns.sortActive":"{column}: {direction}. Click to invert.","organizer.date.today":"today","organizer.date.yesterday":"yesterday","organizer.row.created":"Created","organizer.row.updated":"Updated","organizer.row.datesAria":"Created and updated dates","organizer.row.createdAt":"Created {date}","organizer.row.updatedAt":"Updated {date}","organizer.project.unknown":"No project","organizer.project.sessions":"{count} session(s) in this project","organizer.project.newGroupTitle":"Create a group in this project","organizer.project.newGroup":"New group","organizer.project.tags.show":"Show tags","organizer.project.tags.hide":"Hide tags","organizer.newGroup":"New group","organizer.newGroup.title":"New group","organizer.newGroup.description":"The group stays empty in this project until you move one of its sessions into it.","organizer.newGroup.placeholder":"e.g. Reviews","organizer.move.title":"Move to group","organizer.move.placeholder":"Pick the group","organizer.move.groups":"Groups","organizer.move.other":"Other","organizer.move.new":"New group…","organizer.movedTo":"Moved to {group}.","organizer.movedToNone":"Moved to No group.","organizer.group.edit":"Edit group","organizer.group.edit.title":"Edit group","organizer.group.edit.description":"Change the group's name, color and description in this project.","organizer.group.name.label":"Name","organizer.group.name.placeholder":"e.g. Reviews","organizer.group.name.empty":"Enter a name for the group.","organizer.group.name.reserved":"“{label}” is reserved for the sessions without a group.","organizer.group.name.duplicate":"A group with this name already exists in this project.","organizer.group.color.label":"Color","organizer.color.none":"No color","organizer.group.description.label":"Description","organizer.group.description.placeholder":"e.g. agreed in yesterday's meeting…","organizer.group.description.aria":"Group description","organizer.group.description.counter":"{count}/{max} characters","organizer.group.save":"Save","organizer.group.cancel":"Cancel","organizer.group.created":"Group created.","organizer.group.updated":"Group updated.","organizer.group.delete":"Delete group","organizer.group.delete.description":"The “{name}” group will be deleted and its {count} session(s) move to No group. The sessions are not deleted.","organizer.group.delete.confirm":"Delete group","organizer.group.deleted":"Group deleted.","organizer.tags.title":"Edit tags","organizer.tags.description":"Up to {max} tags per session. Enter adds; click a tag to remove it.","organizer.tags.label":"New tag","organizer.tags.placeholder":"e.g. billing (up to {max} characters)","organizer.tags.empty":"No tags in this session.","organizer.tags.suggestions":"Already used in this project","organizer.tags.remove":"Remove the {tag} tag","organizer.tags.filter":"Filter by the {tag} tag","organizer.tags.limit":"{count}/{max} tags · up to {length} characters each","organizer.tags.full":"Limit of {max} tags per session.","organizer.tags.duplicate":"That tag is already in the list.","organizer.tags.save":"Save","organizer.tags.cancel":"Cancel","organizer.tags.saved":"Tags saved.","organizer.tags.notSaved":"The tags were not saved.","organizer.tags.notSaved.description":"The server returned a different tag list than the one chosen. Reopen the dialog to check and try again.","organizer.row.open":"Open session","organizer.row.move":"Move to group…","organizer.row.tags":"Edit tags…","organizer.row.rename":"Rename session","organizer.row.rename.description":"The title is what search and tabs show.","organizer.row.renamed":"Session renamed.","organizer.row.archive":"Archive","organizer.row.archived":"Session archived."},Lr={"pt-br":$e,pt:$e,en:ir};function ke(e){try{const r=e?.locale?.locale?.();return r==null||r===""?"en":String(r)}catch{return"en"}}function T(e,r){const t=ke(e).toLowerCase(),n=t.split("-")[0];return(Lr[t]??Lr[n])?.[r]??ir[r]??r}const Hr="session-groups.group",Ke="session-groups.tags",be=10,er=24,rr=300,Me="No group",_e="__no_project__",$t="No project",kt=[];function He(e){const r=e?.legacyGroupKey,t=e?.legacyTagsKey;return{group:typeof r=="string"&&r.trim()?r.trim():void 0,tags:typeof t=="string"&&t.trim()?t.trim():void 0}}function _t(e){const r=e?.defaultGroups;if(!Array.isArray(r))return[];const t=[],n=new Set;for(const a of r){if(typeof a!="string")continue;const i=J(a);if(!i)continue;const l=w(i);n.has(l)||(n.add(l),t.push(i))}return t}function jt(e){return String(e??"").toLowerCase().startsWith("pt")?"grupos":"groups"}const Ye=["orange","yellow","cyan","green","red","pink","blue","purple","gray"];function Tt(e){return e==="mint"?"cyan":e==="lime"?"green":Ye.includes(e??"")?e:"gray"}function At(e){const r=(e??"").trim();if(!r)return"?";const t=typeof Intl<"u"&&"Segmenter"in Intl?new Intl.Segmenter(void 0,{granularity:"grapheme"}):void 0;return((t?t.segment(r)[Symbol.iterator]().next().value?.segment??Array.from(r)[0]:Array.from(r)[0])??"?").toLocaleUpperCase()}const Yr="updated",Pt=/^\s*\[([^\]]{1,40})\]/;function Dt(e){if(!e)return;const r=e.match(Pt);return r&&r[1].trim().replace(/\s+/g," ")||void 0}function ze(e,r={}){const t=e.metadata?.[Hr];if(typeof t=="string")return t.trim();if(r.group){const n=e.metadata?.[r.group];if(typeof n=="string")return n.trim()}return Dt(e.title)??""}function Re(e,r){const t={...e??{}};return t[Hr]=r.trim(),t}function w(e){return e.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim()}function lr(e,r){const t=w(e).localeCompare(w(r),"pt-BR");return t!==0?t:e.localeCompare(r,"pt-BR")}function cr(e){return[...e].sort(lr)}function Te(e){return e.replace(/[#,"]/g," ").replace(/\s+/g," ").trim().slice(0,er).trim()}function V(e){return w(Te(e))}function Fe(e){const r=Array.isArray(e)?e.filter(a=>typeof a=="string"):typeof e=="string"?e.split(","):[],t=[],n=new Set;for(const a of r){if(t.length>=be)break;const i=Te(a);if(!i)continue;const l=V(i);n.has(l)||(n.add(l),t.push(i))}return t}function Jr(e){return Fe(e).join(", ")}function Q(e,r={}){const t=e.metadata;return t?Ke in t?Fe(t[Ke]):r.tags&&r.tags in t?Fe(t[r.tags]):[]:[]}function Wr(e,r){const t={...e??{}};return t[Ke]=Jr(r),t}function Ir(e,r){const t=[],n=new Set,a=i=>{if(t.length>=be)return;const l=Te(i);if(!l)return;const u=V(l);n.has(u)||(n.add(u),t.push(l))};for(const i of e)a(i);for(const i of r.split(","))a(i);return t}function gr(e,r){const t=e.map(V),n=r.map(V);return t.length!==n.length?!0:t.some((a,i)=>a!==n[i])}function Qr(e,r,t={}){const n=new Set,a=[];for(const i of e)if(U(i)===r)for(const l of Q(i,t)){const u=V(l);n.has(u)||(n.add(u),a.push(l))}return cr(a)}const Ue=Ye;function tr(e){const r=V(e);let t=2166136261;for(let a=0;a<r.length;a++)t^=r.charCodeAt(a),t=Math.imul(t,16777619);const n=(t>>>0)%Ue.length;return Ue[n]}function Gt(e){const r=Te(e);return r?/\s/.test(r)?`#"${r}"`:`#${r}`:""}const Et=/#?"[^"]*"|#?\S+/g;function Nt(e){const r={free:[],tags:[]},t=(e??"").match(Et)??[];for(const n of t){const i=n.includes('"')?n.replace(/"/g,""):n;if(i.startsWith("#")){const u=V(i.slice(1));u&&!r.tags.includes(u)&&r.tags.push(u);continue}const l=w(i);l&&!r.free.includes(l)&&r.free.push(l)}return r}function Rr(e,r,t=[],n={}){const a=Nt(r);if(a.free.length===0&&a.tags.length===0)return!0;const i=Q(e,n),l=w([e.title??"",...t,...i].join(" "));if(!a.free.every(p=>l.includes(p)))return!1;if(a.tags.length===0)return!0;const u=new Set(i.map(V));return a.tags.every(p=>u.has(p))}function Bt(e){return e.trim().replace(/\\/g,"/").replace(/\/{2,}/g,"/").replace(/\/+$/,"").toLowerCase()}function dr(e){const r=e.location?.directory??e.directory;return typeof r!="string"?void 0:r.trim().replace(/[\\/]+$/,"")||void 0}function U(e){const r=typeof e.projectID=="string"?e.projectID.trim():"";if(r)return`project:${r}`;const t=dr(e);return t?`dir:${Bt(t)}`:_e}function Ce(e,r){return e.groupsByProject?.[r]??e.groups}function Xr(e,r){return e.orderByProject?.[r]??e.order}function Je(e,r){return e.collapsedByProject?.[r]??e.collapsed}function Ot(e,r){return(e.collapsedProjects??[]).includes(r)}function je(e){return w(String(e??"").replace(/\s+/g," "))}function We(e,r,t){const n=je(t);return n?e.groupMetaByProject?.[r]?.[n]??{}:{}}function Lt(e,r,t){const n=We(e,r,t).color;return Ye.includes(n??"")?n:void 0}function Zr(e,r,t,n){const a=je(t);if(!a)return e;const i={...e.groupMetaByProject?.[r]??{}},l={};return n.color&&(l.color=n.color),n.description&&(l.description=n.description),l.color||l.description?i[a]=l:delete i[a],{...e,groupMetaByProject:{...e.groupMetaByProject??{},[r]:i}}}function ur(e,r,t,n){const a=We(e,r,t);return Zr(e,r,t,{...a,color:n})}function Kr(e){return(e??"").replace(/\r\n/g,`
`).trim().slice(0,rr)||void 0}function pr(e,r,t,n){const a=We(e,r,t);return Zr(e,r,t,{...a,description:Kr(n)})}function It(e,r,t,n){const a=je(t),i=je(n);if(!a||!i||a===i)return e;const l={...e.groupMetaByProject?.[r]??{}},u=l[a];return u?(delete l[a],l[i]={...l[i]??{},...u},{...e,groupMetaByProject:{...e.groupMetaByProject??{},[r]:l}}):e}function Rt(e,r,t){const n=je(t);if(!n)return e;const a={...e.groupMetaByProject?.[r]??{}};return n in a?(delete a[n],{...e,groupMetaByProject:{...e.groupMetaByProject??{},[r]:a}}):e}function mr(e){return e==="title"?"asc":"desc"}function Ae(e){return e.sort??Yr}function vr(e){return e.direction??mr(Ae(e))}function et(e,r){return{...e,sort:r,direction:mr(r)}}function rt(e){return{...e,sort:Ae(e),direction:vr(e)==="asc"?"desc":"asc"}}function Mt(e,r){return Ae(e)===r?rt(e):et(e,r)}function Mr(e,r){const t=e.time?.[r];if(!(typeof t!="number"||!Number.isFinite(t)||t<=0))return t}function Fr(e,r){const t=w(e.title??"").localeCompare(w(r.title??""),"pt-BR");return t!==0?t:e.id.localeCompare(r.id)}function Ft(e,r=Yr,t=mr(r)){const n=t==="asc"?1:-1;return[...e].sort((a,i)=>{if(r==="title"){const p=w(a.title??"").localeCompare(w(i.title??""),"pt-BR");return p!==0?p*n:a.id.localeCompare(i.id)}const l=Mr(a,r),u=Mr(i,r);return l===void 0&&u===void 0?Fr(a,i):l===void 0?1:u===void 0?-1:l!==u?(l-u)*n:Fr(a,i)})}function fr(e,r,t,n={}){const a=new Set,i=[],l=u=>{const p=u.trim();if(!p)return;const y=w(p);a.has(y)||(a.add(y),i.push(p))};return Ce(e,t).forEach(l),r.forEach(u=>{U(u)===t&&l(ze(u,n))}),cr(i)}function Ut(e,r,t,n="",a={}){const i=a.legacy??{},l=a.ungroupedLabel??Me,u=e.filter(f=>U(f)===t),p=fr(r,u,t,i),y=new Map;for(const f of p){const _=We(r,t,f);y.set(w(f),{key:f,label:f,projectKey:t,collapsed:!1,sessions:[],color:Lt(r,t,f),description:_.description})}const b={key:"",label:l,projectKey:t,collapsed:!1,sessions:[]};for(const f of Ft(u,Ae(r),vr(r))){const _=ze(f,i),P=_?y.get(w(_)):b;P&&P.sessions.push(f)}const A=new Set(Je(r,t).map(w)),k=Ce(r,t),v=w(n),x=[];for(const f of y.values()){if(f.collapsed=v?!1:A.has(w(f.key)),v){if(f.sessions=f.sessions.filter(_=>Rr(_,n,[or(_),f.label],i)),f.sessions.length===0)continue}else if(f.sessions.length===0&&!k.some(_=>w(_)===w(f.key)))continue;x.push(f)}return x.sort((f,_)=>lr(f.label,_.label)),b.collapsed=v?!1:A.has(w(Me)),v&&(b.sessions=b.sessions.filter(f=>Rr(f,n,[or(f),b.label],i))),v?b.sessions.length&&x.push(b):x.push(b),x}function Vt(e,r,t){if(e===_e)return t;const n=[];for(const i of r){const l=dr(i);if(!l)continue;const u=l.split(/[\\/]/),p=u[u.length-1];p&&n.push({directory:l,label:p})}if(n.length>0)return n.sort((i,l)=>i.directory.length!==l.directory.length?i.directory.length-l.directory.length:i.directory.localeCompare(l.directory,"pt-BR")),n[0].label;const a=r.find(i=>i.projectID)?.projectID;return a||t}function qt(e,r,t="",n={}){const a=new Map;for(const p of e){const y=U(p),b=a.get(y);b?b.push(p):a.set(y,[p])}const i=n.unknownProjectLabel??$t,l=w(t),u=[];for(const[p,y]of a){const b=Ut(y,r,p,t,{legacy:n.legacy,ungroupedLabel:n.ungroupedLabel});if(l&&b.length===0)continue;const A=b.reduce((k,v)=>k+v.sessions.length,0);u.push({key:p,label:Vt(p,y,i),collapsed:Ot(r,p),count:A,groups:b})}return u.sort((p,y)=>p.key===_e?1:y.key===_e?-1:lr(p.label,y.label)||p.key.localeCompare(y.key)),u}function or(e){const r=dr(e);if(!r)return"—";const t=r.split(/[\\/]/);return t[t.length-1]||r}const F=e=>String(e).padStart(2,"0"),hr=e=>String(e).toLowerCase().startsWith("en");function Ve(e){return new Date(e.getFullYear(),e.getMonth(),e.getDate()).getTime()}function tt(e,r){const t=F(e.getDate()),n=F(e.getMonth()+1),a=String(e.getFullYear()).slice(-2);return hr(r)?`${n}/${t}/${a}`:`${t}/${n}/${a}`}function Ht(e,r){const t=F(e.getDate()),n=F(e.getMonth()+1),a=String(e.getFullYear());return hr(r)?`${n}/${t}/${a}`:`${t}/${n}/${a}`}function Yt(e,r=Date.now(),t={},n="en"){if(!e||!Number.isFinite(e))return"";const a=new Date(e),i=`${F(a.getHours())}:${F(a.getMinutes())}`,l=Math.round((Ve(new Date(r))-Ve(a))/864e5);return l===0&&t.today?`${t.today} ${i}`:l===1&&t.yesterday?`${t.yesterday} ${i}`:`${tt(a,n)} ${i}`}function Jt(e,r=Date.now(),t={},n="en"){return Yt(e,r,t,n)||"—"}function Wt(e,r="en"){if(!e||!Number.isFinite(e))return"";const t=new Date(e);return`${Ht(t,r)} ${F(t.getHours())}:${F(t.getMinutes())}`}function J(e){return e.replace(/[[\]]/g," ").replace(/\s+/g," ").trim().slice(0,40)}function Qt(e,r=[]){const t=w(J(e));return[Me,...r].some(n=>w(n)===t)}function Xt(e,r,t,n,a,i={}){const l=J(n);if(!l)return"empty";if(Qt(l,i.reservedLabels))return"reserved";const u=w(l),p=a?w(J(a)):void 0;return fr(e,r,t,i.legacy).some(b=>{const A=w(b);return A===u&&A!==p})?"duplicate":void 0}function Zt(e,r,t,n){const a=J(n.name);if(!a)return e;let i=e;return w(a)!==w(J(t))&&(i=Kt(i,r,t,a)),i=ur(i,r,a,n.color),i=pr(i,r,a,n.description),i}function me(e,r,t,n){return{...e[r]??{},[t]:n}}function ot(e,r,t){const n=J(t);if(!n)return e;const a=Ce(e,r);return a.some(i=>w(i)===w(n))?e:{...e,groupsByProject:me(e,"groupsByProject",r,[...a,n])}}function Kt(e,r,t,n){const a=J(n);if(!a||a===t)return e;const i=b=>w(b)===w(t),l=Ce(e,r).map(b=>i(b)?a:b),u=Xr(e,r).map(b=>i(b)?a:b),p=Je(e,r).map(b=>i(b)?a:b);return It({...e,groupsByProject:me(e,"groupsByProject",r,l),orderByProject:me(e,"orderByProject",r,u),collapsedByProject:me(e,"collapsedByProject",r,p)},r,t,a)}function eo(e,r,t){const n=a=>w(a)===w(t);return Rt({...e,groupsByProject:me(e,"groupsByProject",r,Ce(e,r).filter(a=>!n(a))),orderByProject:me(e,"orderByProject",r,Xr(e,r).filter(a=>!n(a))),collapsedByProject:me(e,"collapsedByProject",r,Je(e,r).filter(a=>!n(a)))},r,t)}function ro(e,r,t){const n=u=>w(u)===w(t),a=Je(e,r),l=a.some(n)?a.filter(u=>!n(u)):[...a,t];return{...e,collapsedByProject:me(e,"collapsedByProject",r,l)}}function to(e,r){const t=e.collapsedProjects??[],n=t.includes(r);return{...e,collapsedProjects:n?t.filter(a=>a!==r):[...t,r]}}function Ie(e,r){return(e.hideTagsByProject??[]).includes(r)}function oo(e,r){const t=e.hideTagsByProject??[],n=t.includes(r)?t.filter(a=>a!==r):[...t,r];return{...e,hideTagsByProject:n}}const nr=15e3,Ur=5e3;function no(e){return!e.visible||e.loading?!1:e.lastLoadedAt===void 0?!0:e.now-e.lastLoadedAt>=(e.minGap??nr)}function ao(e,r=Date.now(),t={},n="en",a={}){if(!e||!Number.isFinite(e))return"—";const i=new Date(e),l=`${F(i.getHours())}:${F(i.getMinutes())}`,u=Math.round((Ve(new Date(r))-Ve(i))/864e5);if(u===0)return l;const p=a.withTime?` ${l}`:"";return u===1&&t.yesterday?`${t.yesterday}${p}`:i.getFullYear()===new Date(r).getFullYear()?`${hr(n)?`${F(i.getMonth()+1)}/${F(i.getDate())}`:`${F(i.getDate())}/${F(i.getMonth()+1)}`}${p}`:`${tt(i,n)}${p}`}function so(e,r={}){return e.map(t=>[t.id,t.title??"",t.time?.created??0,t.time?.updated??0,t.time?.archived??0,ze(t,r),Jr(Q(t,r))].join("")).join("")}const[io,lo]=h.createSignal(0),Vr=io;function pe(){lo(e=>e+1)}var co=o.template('<span class="osg-note osg-tag-none">'),go=o.template("<span class=osg-tag-notice>"),uo=o.template("<div class=osg-tag-suggest><div class=osg-tag-suggest-title></div><div class=osg-tags>"),po=o.template('<div class=osg-tag-editor><div class="osg-tags osg-tags-edit"></div><div class=osg-tag-help><span>'),br=o.template("<div class=osg-footer><div class=osg-footer-right>"),mo=o.template('<button type=button class="osg-tag osg-tag-edit"><span class=osg-tag-hash>#</span><span class=osg-tag-x aria-hidden=true>×'),vo=o.template('<button type=button class="osg-tag osg-tag-suggest-item"><span class=osg-tag-hash>#'),fo=o.template("<span class=osg-error role=alert>"),ho=o.template("<div class=osg-group-form><div class=osg-field><span class=osg-field-label></span></div><div class=osg-field><span class=osg-field-label></span><div class=osg-color-grid role=radiogroup><button type=button role=radio><span aria-hidden=true>×</span></button></div></div><div class=osg-field><div class=osg-field-head><span class=osg-field-label></span><span class=osg-counter></span></div><textarea class=osg-textarea rows=4>"),bo=o.template("<button type=button role=radio>"),wo=o.template("<span class=osg-sort-mark aria-hidden=true>"),xo=o.template("<button type=button><span>"),yo=o.template("<div class=osg-group-actions>"),zo=o.template("<div class=osg-note> "),Co=o.template("<div class=osg-columns><span class=osg-head-menu aria-hidden=true>"),So=o.template("<div class=osg-list>"),$o=o.template("<div><div>"),ko=o.template("<div class=osg-note> <!> "),_o=o.template("<div class=osg-empty>"),jo=o.template("<div class=osg-project-body>"),To=o.template("<div class=osg-project><div class=osg-project-head><button class=osg-project-toggle><span class=osg-caret></span><span class=osg-avatar aria-hidden=true></span><span class=osg-project-name></span><span class=osg-count></span></button><div class=osg-project-actions>"),Ao=o.template("<div class=osg-group><div class=osg-group-head><button class=osg-group-toggle><span class=osg-caret></span><span class=osg-group-name></span></button><span class=osg-count></span><span class=osg-spacer aria-hidden=true>"),Po=o.template("<span class=osg-group-color aria-hidden=true>"),Do=o.template("<span class=osg-desc role=img tabindex=0>!"),qr=o.template("<span class=osg-tooltip-text>"),Go=o.template("<div class=osg-dates role=group><span class=osg-dates-line data-field=created><span class=osg-dates-label></span><span class=osg-dates-value></span></span><span class=osg-dates-line data-field=updated><span class=osg-dates-label></span><span class=osg-dates-value>"),Eo=o.template('<span class="osg-tag osg-tag-more"tabindex=0>+'),No=o.template('<div class="osg-tags osg-row-tags">'),Bo=o.template("<div><div class=osg-row-main><button class=osg-open><span class=osg-title></span></button><div class=osg-row-menu>"),Oo=o.template('<span class="osg-date osg-row-created osg-col-created">'),Lo=o.template('<span class="osg-date osg-row-updated osg-col-updated">'),Io=o.template("<button type=button class=osg-tag><span class=osg-tag-hash>#");function Ro(e){const r=e.ctx.ui,t=v=>T(e.ctx,`organizer.${v}`),[n,a]=h.createSignal(e.current),[i,l]=h.createSignal(""),[u,p]=h.createSignal(""),y=()=>n().length>=be,b=v=>{const x=v.split(",").map(Te).filter(Boolean);if(l(""),x.length===0)return;const f=n(),_=Ir(f,v);if(a(_),_.length===f.length+x.length){p("");return}_.length>=be?p(t("tags.full").replace("{max}",String(be))):p(t("tags.duplicate"))},A=()=>{const v=Ir(n(),i());l(""),a(v),e.onDone(v)},k=v=>a(n().filter(x=>V(x)!==V(v)));return h.onCleanup(()=>e.onDone(void 0)),o.createComponent(r.Dialog,{get title(){return t("tags.title")},get description(){return t("tags.description").replace("{max}",String(be))},get footer(){return(()=>{var v=br(),x=v.firstChild;return o.insert(x,o.createComponent(r.Button,{variant:"ghost",onClick:()=>e.onDone(void 0),get children(){return t("tags.cancel")}}),null),o.insert(x,o.createComponent(r.Button,{variant:"contrast",onClick:A,get children(){return t("tags.save")}}),null),v})()},get children(){var v=po(),x=v.firstChild,f=x.nextSibling,_=f.firstChild;return o.insert(x,o.createComponent(h.For,{get each(){return n()},children:P=>(()=>{var O=mo(),re=O.firstChild,E=re.nextSibling;return O.$$click=()=>k(P),o.insert(O,P,E),o.effect(C=>{var z=tr(P),L=t("tags.remove").replace("{tag}",P);return z!==C.e&&o.setAttribute(O,"data-variant",C.e=z),L!==C.t&&o.setAttribute(O,"title",C.t=L),C},{e:void 0,t:void 0}),O})()}),null),o.insert(x,o.createComponent(h.Show,{get when(){return n().length===0},get children(){var P=co();return o.insert(P,()=>t("tags.empty")),P}}),null),o.insert(v,o.createComponent(r.TextInput,{get label(){return t("tags.label")},get placeholder(){return t("tags.placeholder").replace("{max}",String(er))},get value(){return i()},onInput:l,onSubmit:b,get disabled(){return y()},autofocus:!0}),f),o.insert(_,()=>t("tags.limit").replace("{count}",String(n().length)).replace("{max}",String(be)).replace("{length}",String(er))),o.insert(f,o.createComponent(h.Show,{get when(){return u()},get children(){var P=go();return o.insert(P,u),P}}),null),o.insert(v,o.createComponent(h.Show,{get when(){return e.suggestions.length>0},get children(){var P=uo(),O=P.firstChild,re=O.nextSibling;return o.insert(O,()=>t("tags.suggestions")),o.insert(re,o.createComponent(h.For,{get each(){return e.suggestions},children:E=>(()=>{var C=vo();return C.firstChild,C.$$click=()=>b(E),o.insert(C,E,null),o.effect(z=>{var L=tr(E),H=y();return L!==z.e&&o.setAttribute(C,"data-variant",z.e=L),H!==z.t&&(C.disabled=z.t=H),z},{e:void 0,t:void 0}),C})()})),P}}),null),v}})}function Mo(e){const r=e.ctx.ui,t=E=>T(e.ctx,`organizer.${E}`),n=()=>e.mode==="edit"&&!!e.current,[a,i]=h.createSignal(n()?e.current?.label??"":""),[l,u]=h.createSignal(n()?e.current?.color:void 0),[p,y]=h.createSignal(n()?e.current?.description??"":""),[b,A]=h.createSignal(!1),k=()=>n()?e.current?.label:void 0,v=()=>Xt(e.state(),e.sessions,e.projectKey,a(),k(),{legacy:He(e.ctx.options),reservedLabels:[t("ungrouped")]}),x=()=>v()===void 0,f=()=>b()&&v()!==void 0,_=()=>{switch(v()){case"empty":return t("group.name.empty");case"reserved":return t("group.name.reserved").replace("{label}",t("ungrouped"));case"duplicate":return t("group.name.duplicate");default:return""}},P=()=>{A(!0),x()&&e.onDone({name:J(a()),color:l(),description:Kr(p())})},O=(E,C)=>{const z=[void 0,...Ue],L=z.findIndex(ae=>ae===l()),H=z[(L+C+z.length)%z.length];u(H),E.preventDefault()},re=E=>C=>{C.key==="ArrowRight"||C.key==="ArrowDown"?O(C,E):(C.key==="ArrowLeft"||C.key==="ArrowUp")&&O(C,-E)};return h.onCleanup(()=>e.onDone(void 0)),o.createComponent(r.Dialog,{get title(){return o.memo(()=>!!n())()?t("group.edit.title"):t("newGroup.title")},get description(){return o.memo(()=>!!n())()?t("group.edit.description"):t("newGroup.description")},get footer(){return(()=>{var E=br(),C=E.firstChild;return o.insert(C,o.createComponent(r.Button,{variant:"ghost",onClick:()=>e.onDone(void 0),get children(){return t("group.cancel")}}),null),o.insert(C,o.createComponent(r.Button,{variant:"contrast",get disabled(){return!x()},onClick:P,get children(){return t("group.save")}}),null),E})()},get children(){var E=ho(),C=E.firstChild,z=C.firstChild,L=C.nextSibling,H=L.firstChild,ae=H.nextSibling,te=ae.firstChild,Pe=L.nextSibling,se=Pe.firstChild,De=se.firstChild,Qe=De.nextSibling,ie=se.nextSibling;return o.insert(z,()=>t("group.name.label")),o.insert(C,o.createComponent(r.TextInput,{get label(){return t("group.name.label")},get placeholder(){return t("group.name.placeholder")},get value(){return a()},get invalid(){return f()},autofocus:!0,onInput:S=>{i(S),A(!0)},onSubmit:P}),null),o.insert(C,o.createComponent(h.Show,{get when(){return f()},get children(){var S=fo();return o.insert(S,_),S}}),null),o.insert(H,()=>t("group.color.label")),o.addEventListener(te,"keydown",re(1),!0),te.$$click=()=>u(void 0),o.insert(ae,o.createComponent(h.For,{each:Ue,children:S=>(()=>{var I=bo();return o.addEventListener(I,"keydown",re(1),!0),I.$$click=()=>u(S),o.setAttribute(I,"data-variant",S),o.setAttribute(I,"title",S),o.setAttribute(I,"aria-label",S),o.effect(X=>{var le=l()===S,ce=`osg-color-swatch${l()===S?" is-selected":""}`;return le!==X.e&&o.setAttribute(I,"aria-checked",X.e=le),ce!==X.t&&o.className(I,X.t=ce),X},{e:void 0,t:void 0}),I})()}),null),o.insert(De,()=>t("group.description.label")),o.insert(Qe,()=>t("group.description.counter").replace("{count}",String(p().length)).replace("{max}",String(rr))),ie.$$input=S=>y(S.currentTarget.value),o.setAttribute(ie,"maxlength",rr),o.effect(S=>{var I=t("group.color.label"),X=l()===void 0,le=`osg-color-swatch osg-color-none${l()===void 0?" is-selected":""}`,ce=t("color.none"),oe=t("color.none"),q=t("group.description.label"),Z=t("group.description.placeholder");return I!==S.e&&o.setAttribute(ae,"aria-label",S.e=I),X!==S.t&&o.setAttribute(te,"aria-checked",S.t=X),le!==S.a&&o.className(te,S.a=le),ce!==S.o&&o.setAttribute(te,"title",S.o=ce),oe!==S.i&&o.setAttribute(te,"aria-label",S.i=oe),q!==S.n&&o.setAttribute(ie,"aria-label",S.n=q),Z!==S.s&&o.setAttribute(ie,"placeholder",S.s=Z),S},{e:void 0,t:void 0,a:void 0,o:void 0,i:void 0,n:void 0,s:void 0}),o.effect(()=>ie.value=p()),E}})}function ar(e,r){return new Promise(t=>{let n=!1,a;const i=l=>{n||(n=!0,t(l),a?.close())};a=e.dialogs.open(()=>o.createComponent(Mo,o.mergeProps({ctx:e},r,{onDone:i})))})}function nt(e,r,t){return new Promise(n=>{let a=!1,i;const l=u=>{a||(a=!0,n(u),i?.close())};i=e.dialogs.open(()=>o.createComponent(Ro,{ctx:e,current:r,suggestions:t,onDone:l}))})}async function at(e,r,t,n,a={}){const i=Fe(n);await e.session.update({sessionID:r,metadata:Wr(t,i)});const u=(await e.session.get({sessionID:r}))?.metadata,p=Q({metadata:u},a);return{ok:!gr(i,p),expected:i,saved:p,metadata:u}}function st(e){const r=e.ctx,t=r.ui,n=s=>T(r,`organizer.${s}`),a=()=>e.layout==="panel",i=r.stores.groups,l=()=>He(r.options),u=()=>n("ungrouped"),[p,y]=h.createSignal([]),[b,A]=h.createSignal([]),[k,v]=h.createSignal(!0),[x,f]=h.createSignal(!1),[_,P]=h.createSignal(),[O,re]=h.createSignal("");let E,C=0;const z=()=>i.value,L=()=>Ae(z()),H=()=>vr(z()),ae=()=>({today:n("date.today"),yesterday:n("date.yesterday")}),te=(s,c)=>Jt(s.time?.[c],Date.now(),ae(),ke(r)),Pe=(s,c)=>ao(s.time?.[c],Date.now(),ae(),ke(r),{withTime:!0}),se=(s,c)=>{const g=Wt(s.time?.[c],ke(r));return g?n(c==="created"?"row.createdAt":"row.updatedAt").replace("{date}",g):void 0},De=s=>[se(s,"created"),se(s,"updated")].filter(Boolean).join(" · "),Qe=s=>{const c=s.title||n("untitled"),g=or(s),d=g&&g!=="—"?`${c} · ${g}`:c,m=a()?se(s,"created"):void 0;return m?`${d} · ${m}`:d},ie=s=>{switch(s){case"title":return n("columns.title");case"created":return n("columns.created");default:return n("columns.updated")}},S=s=>{const c=ie(s);return L()!==s?n("columns.sort").replace("{column}",c):n("columns.sortActive").replace("{column}",c).replace("{direction}",le())},I=(s,c)=>(()=>{var g=xo(),d=g.firstChild;return g.$$click=()=>i.set(Mt(z(),s)),o.className(g,`osg-col-head ${c}`),o.insert(d,()=>ie(s)),o.insert(g,o.createComponent(h.Show,{get when(){return L()===s},get children(){var m=wo();return o.insert(m,()=>H()==="asc"?"↑":"↓"),m}}),null),o.effect(m=>{var j=S(s),N=S(s);return j!==m.e&&o.setAttribute(g,"title",m.e=j),N!==m.t&&o.setAttribute(g,"aria-label",m.t=N),m},{e:void 0,t:void 0}),g})(),X=()=>[{value:"updated",label:a()?n("sort.short.updated"):n("sort.updated")},{value:"created",label:a()?n("sort.short.created"):n("sort.created")},{value:"title",label:a()?n("sort.short.title"):n("sort.title")}],le=()=>n(H()==="asc"?"sort.asc":"sort.desc"),ce=()=>{for(const s of r.servers.list())if(r.servers.get(s)?.builtin)return s},oe=()=>{const s=ce();return s?r.servers.get(s)?.client:void 0},q=s=>{r.toast.show({variant:"error",title:n("writeFailed"),description:s})},Z=s=>{r.toast.show({variant:"success",title:s})},we=async(s=!1)=>{const c=++C;s?f(!0):(v(!0),P(void 0));try{const g=oe();if(!g)throw new Error(n("noServer"));const[d,m]=await Promise.all([g.session.list({limit:200,order:"desc",parentID:null,archived:!1}),g.project.list({archived:!1}).catch(()=>[])]);if(c!==C)return;A(m??[]),y((d.data??[]).filter(j=>!j.parentID)),P(void 0)}catch(g){if(c!==C)return;(!s||p().length===0)&&P(g instanceof Error?g.message:String(g))}finally{c===C&&(E=Date.now(),v(!1),f(!1))}},Xe=s=>{if(!a())return;const c=e.visible?.()??!0;no({visible:c,loading:k()||x(),now:Date.now(),lastLoadedAt:E,minGap:s})&&we(!0)};h.onMount(()=>{if(we(),!a())return;const s=window.setInterval(()=>Xe(nr),nr);h.onCleanup(()=>window.clearInterval(s));const c=()=>Xe(Ur);window.addEventListener("focus",c),h.onCleanup(()=>window.removeEventListener("focus",c))});let xr=Vr();h.createEffect(()=>{const s=Vr();s!==xr&&(xr=s,we(!0))});let Ge;h.createEffect(()=>{const s=e.session?.server.data.session.list();if(!s)return;const c=so(s,l());if(Ge===void 0){Ge=c;return}c!==Ge&&(Ge=c,we(!0))});let yr=e.visible?.()??!0;h.createEffect(()=>{const s=e.visible?.()??!0;s&&!yr&&Xe(Ur),yr=s});const zr=h.createMemo(()=>qt(p(),z(),O(),{unknownProjectLabel:n("project.unknown"),ungroupedLabel:u(),legacy:l()})),lt=h.createMemo(()=>{const s=new Map;for(const c of b()){const g=Tt(c.icon?.color);c.id&&s.set(`project:${c.id}`,g),c.worktree&&s.set(U({id:c.id??c.worktree,location:{directory:c.worktree}}),g)}return s}),ct=s=>s.key===_e?"gray":lt().get(s.key)??"gray",gt=s=>fr(z(),p(),U(s),l()),Cr=async(s,c)=>{const g=oe();if(!g)throw new Error(n("noServer"));const d=Re(s.metadata,c);return await g.session.update({sessionID:s.id,metadata:d}),d},Sr=(s,c)=>{const g=new Set(s);y(d=>d.map(m=>g.has(m.id)?{...m,metadata:Re(m.metadata,c)}:m))},dt=s=>{const c=new Set(Q(s,l()).map(V));return Qr(p(),U(s),l()).filter(g=>!c.has(V(g)))},$r=3,ut=s=>Q(s,l()).slice(0,$r),Ze=s=>Q(s,l()).slice($r),pt=async s=>{try{const c=oe();if(!c)throw new Error(n("noServer"));const g=await c.session.get({sessionID:s.id}),d={...s,title:typeof g?.title=="string"?g.title:s.title,metadata:g?.metadata},m=Q(d,l()),j=await nt(r,m,dt(d));if(j===void 0||!gr(m,j))return;const N=await at(c,s.id,d.metadata,j,l()),ge=N.metadata??Wr(d.metadata,N.saved);if(y(K=>K.map(ne=>ne.id===s.id?{...ne,metadata:ge}:ne)),pe(),!N.ok){q(n("tags.notSaved"));return}Z(n("tags.saved"))}catch(c){q(c instanceof Error?c.message:String(c))}},kr=s=>{const c=ce();c&&(r.tabs.open({server:c,id:s.id},{focus:!0}),e.onClose?.())},mt=()=>e.session?.id??r.sessions.current()?.id,_r=async(s,c)=>{try{const g=await Cr(s,c);y(d=>d.map(m=>m.id===s.id?{...m,metadata:g}:m)),pe(),Z(c?n("movedTo").replace("{group}",c):n("movedToNone"))}catch(g){q(g instanceof Error?g.message:String(g))}},vt=async s=>{const c=U(s),d=[...gt(s).map(j=>({title:j,value:j,group:n("move.groups")})),{title:u(),value:"",group:n("move.other")},{title:n("move.new"),value:"__new__",group:n("move.other")}],m=await r.dialogs.select({title:n("move.title"),placeholder:n("move.placeholder"),options:d,current:ze(s,l())});if(m!==void 0){if(m==="__new__"){const j=await jr(c,!1);if(!j)return;await _r(s,j);return}await _r(s,m)}},jr=async(s,c=!0)=>{let g;try{g=await ar(r,{mode:"create",projectKey:s,sessions:p(),state:z})}catch(m){q(m instanceof Error?m.message:String(m));return}if(!g)return;const d=J(g.name);if(d){try{let m=ot(z(),s,d);m=ur(m,s,d,g.color),m=pr(m,s,d,g.description),m!==z()&&i.set(m),c&&Z(n("group.created"))}catch(m){q(m instanceof Error?m.message:String(m));return}return d}},Tr=s=>p().filter(c=>U(c)===s.projectKey&&w(ze(c,l()))===w(s.key)),ft=async s=>{let c;try{c=await ar(r,{mode:"edit",projectKey:s.projectKey,sessions:p(),state:z,current:s})}catch(N){q(N instanceof Error?N.message:String(N));return}if(!c)return;const g=J(c.name);if(!g)return;const d=w(g)!==w(s.label),m=(c.color??void 0)!==s.color,j=(c.description??"")!==(s.description??"");if(!(!d&&!m&&!j))try{if(d){const N=Tr(s),ge=oe();if(!ge)throw new Error(n("noServer"));await Promise.all(N.map(async K=>{const ne=await ge.session.get({sessionID:K.id}),Ee=Re(ne?.metadata,g);await ge.session.update({sessionID:K.id,metadata:Ee})})),Sr(N.map(K=>K.id),g)}i.set(Zt(z(),s.projectKey,s.key,{name:g,color:c.color,description:c.description})),d&&pe(),Z(n("group.updated"))}catch(N){q(N instanceof Error?N.message:String(N))}},ht=async s=>{const c=Tr(s);if(await r.dialogs.confirm({title:n("group.delete"),description:n("group.delete.description").replace("{name}",s.label).replace("{count}",String(c.length)),confirm:n("group.delete.confirm"),danger:!0}))try{await Promise.all(c.map(d=>Cr(d,""))),i.set(eo(z(),s.projectKey,s.key)),Sr(c.map(d=>d.id),""),pe(),Z(n("group.deleted"))}catch(d){q(d instanceof Error?d.message:String(d))}},bt=async s=>{const g=(await r.dialogs.prompt({title:n("row.rename"),description:n("row.rename.description"),value:s.title??""})??"").trim();if(!(!g||g===s.title))try{const d=oe();if(!d)throw new Error(n("noServer"));await d.session.update({sessionID:s.id,title:g}),y(m=>m.map(j=>j.id===s.id?{...j,title:g}:j)),pe(),Z(n("row.renamed"))}catch(d){q(d instanceof Error?d.message:String(d))}},wt=async s=>{try{const c=oe();if(!c)throw new Error(n("noServer"));await c.session.update({sessionID:s.id,archived:!0}),y(g=>g.filter(d=>d.id!==s.id)),pe(),Z(n("row.archived"))}catch(c){q(c instanceof Error?c.message:String(c))}},xt=s=>{i.set(ro(z(),s.projectKey,s.key||Me))},yt=s=>{i.set(to(z(),s))},zt=s=>[{label:n("row.open"),onSelect:()=>kr(s)},{label:n("row.move"),onSelect:()=>{vt(s)}},{label:n("row.tags"),onSelect:()=>{pt(s)}},{label:n("row.rename"),onSelect:()=>{bt(s)}},{type:"separator"},{label:n("row.archive"),onSelect:()=>{wt(s)}}],Ct=s=>{const c=n("group.edit");return(()=>{var g=yo();return o.insert(g,o.createComponent(t.Tooltip,{value:c,get children(){return o.createComponent(t.IconButton,{icon:"pencil-line",size:"small",label:c,class:"osg-group-action",onClick:()=>{ft(s)}})}}),null),o.insert(g,o.createComponent(t.Tooltip,{get value(){return n("group.delete")},get children(){return o.createComponent(t.IconButton,{icon:"trash",size:"small",get label(){return n("group.delete")},class:"osg-group-action osg-group-action-danger",onClick:()=>{ht(s)}})}}),null),g})()},Ar=()=>(()=>{var s=$o(),c=s.firstChild;return o.insert(c,o.createComponent(t.TextInput,{get class(){return a()?"osg-search osg-panel-search":"osg-search"},get label(){return n("search.label")},get placeholder(){return o.memo(()=>!!a())()?n("search.placeholder.panel"):n("search.placeholder")},type:"search",get value(){return O()},onInput:re,autofocus:!0}),null),o.insert(c,o.createComponent(h.Show,{get when(){return a()},get children(){return o.createComponent(t.Tooltip,{get value(){return n("refresh")},get children(){return o.createComponent(t.IconButton,{class:"osg-refresh",icon:"refresh",size:"small",get label(){return n("refresh")},get busy(){return x()},onClick:()=>{we(!0)}})}})}}),null),o.insert(c,o.createComponent(t.Select,{class:"osg-sort",get label(){return n("sort.label")},get value(){return L()},get options(){return X()},onChange:g=>i.set(et(z(),g))}),null),o.insert(c,o.createComponent(t.Tooltip,{get value(){return n("sort.tooltip").replace("{direction}",le())},get children(){return o.createComponent(t.Button,{class:"osg-sort-dir",variant:"ghost",size:"small",onClick:()=>i.set(rt(z())),get children(){return o.memo(()=>!!a())()?H()==="asc"?"↑":"↓":H()==="asc"?"↑ ASC":"↓ DESC"}})}}),null),o.insert(s,o.createComponent(h.Show,{get when(){return _()},children:g=>(()=>{var d=ko(),m=d.firstChild,j=m.nextSibling;return j.nextSibling,o.insert(d,()=>n("error"),m),o.insert(d,g,j),o.insert(d,o.createComponent(t.Button,{variant:"ghost",size:"small",onClick:()=>{we()},get children(){return n("retry")}}),null),d})()}),null),o.insert(s,o.createComponent(h.Show,{get when(){return k()},get children(){var g=zo(),d=g.firstChild;return o.insert(g,o.createComponent(t.Loader,{size:"small"}),d),o.insert(g,()=>n("loading"),null),g}}),null),o.insert(s,o.createComponent(h.Show,{get when(){return o.memo(()=>!k())()&&!_()},get children(){return o.createComponent(h.Show,{get when(){return zr().length>0},get fallback(){return(()=>{var g=_o();return o.insert(g,(()=>{var d=o.memo(()=>!!O());return()=>d()?n("noResults"):n("empty")})()),g})()},get children(){var g=So();return o.insert(g,o.createComponent(h.Show,{get when(){return!a()},get children(){var d=Co(),m=d.firstChild;return o.insert(d,()=>I("title","osg-head-title"),m),o.insert(d,()=>I("created","osg-col-created osg-head-created"),m),o.insert(d,()=>I("updated","osg-col-updated osg-head-updated"),m),d}}),null),o.insert(g,o.createComponent(h.For,{get each(){return zr()},children:d=>(()=>{var m=To(),j=m.firstChild,N=j.firstChild,ge=N.firstChild,K=ge.nextSibling,ne=K.nextSibling,Ee=ne.nextSibling,Pr=N.nextSibling;return N.$$click=()=>yt(d.key),o.insert(ge,()=>d.collapsed?"▸":"▾"),o.insert(K,()=>At(d.label)),o.insert(ne,()=>d.label),o.insert(Ee,()=>d.count),o.insert(Pr,o.createComponent(t.Tooltip,{get value(){return n("project.newGroup")},get children(){return o.createComponent(t.IconButton,{icon:"plus",size:"small",get label(){return n("project.newGroup")},onClick:()=>{jr(d.key)}})}}),null),o.insert(Pr,o.createComponent(t.Tooltip,{get value(){return o.memo(()=>!!Ie(z(),d.key))()?n("project.tags.show"):n("project.tags.hide")},get children(){return o.createComponent(t.IconButton,{icon:"check",size:"small",get label(){return o.memo(()=>!!Ie(z(),d.key))()?n("project.tags.show"):n("project.tags.hide")},class:"osg-project-tags",get pressed(){return!Ie(z(),d.key)},onClick:()=>i.set(oo(z(),d.key))})}}),null),o.insert(m,o.createComponent(h.Show,{get when(){return!d.collapsed},get children(){var ee=jo();return o.insert(ee,o.createComponent(h.For,{get each(){return d.groups},children:R=>(()=>{var xe=Ao(),ye=xe.firstChild,Ne=ye.firstChild,Dr=Ne.firstChild,Gr=Dr.nextSibling,Be=Ne.nextSibling;return Be.nextSibling,Ne.$$click=()=>xt(R),o.insert(Dr,()=>R.collapsed?"▸":"▾"),o.insert(Ne,o.createComponent(h.Show,{get when(){return R.color},children:D=>(()=>{var M=Po();return o.effect(()=>o.setAttribute(M,"data-variant",D())),M})()}),Gr),o.insert(Gr,()=>R.label),o.insert(ye,o.createComponent(h.Show,{get when(){return R.description},children:D=>o.createComponent(t.Tooltip,{get value(){return(()=>{var M=qr();return o.insert(M,D),M})()},get children(){var M=Do();return o.effect(de=>{var ve=D(),Oe=`${n("group.description.aria")}: ${D()}`;return ve!==de.e&&o.setAttribute(M,"title",de.e=ve),Oe!==de.t&&o.setAttribute(M,"aria-label",de.t=Oe),de},{e:void 0,t:void 0}),M}})}),Be),o.insert(Be,()=>R.sessions.length),o.insert(ye,o.createComponent(h.Show,{get when(){return R.key},get children(){return Ct(R)}}),null),o.insert(xe,o.createComponent(h.Show,{get when(){return!R.collapsed},get children(){return o.createComponent(h.For,{get each(){return R.sessions},children:D=>(()=>{var M=Bo(),de=M.firstChild,ve=de.firstChild,Oe=ve.firstChild,Er=ve.nextSibling;return ve.$$click=()=>kr(D),o.insert(Oe,()=>D.title||n("untitled")),o.insert(de,o.createComponent(h.Show,{get when(){return a()},get fallback(){return[(()=>{var G=Oo();return o.insert(G,()=>te(D,"created")),o.effect(()=>o.setAttribute(G,"title",se(D,"created"))),G})(),(()=>{var G=Lo();return o.insert(G,()=>te(D,"updated")),o.effect(()=>o.setAttribute(G,"title",se(D,"updated"))),G})()]},get children(){var G=Go(),B=G.firstChild,Y=B.firstChild,fe=Y.nextSibling,Le=B.nextSibling,Se=Le.firstChild,St=Se.nextSibling;return o.insert(Y,()=>n("row.created")),o.insert(fe,()=>Pe(D,"created")),o.insert(Se,()=>n("row.updated")),o.insert(St,()=>Pe(D,"updated")),o.effect(he=>{var Nr=L(),Br=n("row.datesAria"),Or=De(D);return Nr!==he.e&&o.setAttribute(G,"data-sort",he.e=Nr),Br!==he.t&&o.setAttribute(G,"aria-label",he.t=Br),Or!==he.a&&o.setAttribute(G,"title",he.a=Or),he},{e:void 0,t:void 0,a:void 0}),G}}),Er),o.insert(Er,o.createComponent(t.Menu,{label:"⋯",trigger:"button",get items(){return zt(D)}})),o.insert(M,o.createComponent(h.Show,{get when(){return o.memo(()=>!Ie(z(),d.key))()&&Q(D,l()).length>0},get children(){var G=No();return o.insert(G,o.createComponent(h.For,{get each(){return ut(D)},children:B=>(()=>{var Y=Io();return Y.firstChild,Y.$$click=()=>re(Gt(B)),o.insert(Y,B,null),o.effect(fe=>{var Le=tr(B),Se=n("tags.filter").replace("{tag}",B);return Le!==fe.e&&o.setAttribute(Y,"data-variant",fe.e=Le),Se!==fe.t&&o.setAttribute(Y,"title",fe.t=Se),fe},{e:void 0,t:void 0}),Y})()}),null),o.insert(G,o.createComponent(h.Show,{get when(){return Ze(D).length>0},get children(){return o.createComponent(t.Tooltip,{get value(){return(()=>{var B=qr();return o.insert(B,()=>Ze(D).join(`
`)),B})()},get children(){var B=Eo();return B.firstChild,o.insert(B,()=>Ze(D).length,null),B}})}}),null),G}}),null),o.effect(G=>{var B=a()&&mt()===D.id?"osg-row osg-row-current":"osg-row",Y=Qe(D);return B!==G.e&&o.className(M,G.e=B),Y!==G.t&&o.setAttribute(ve,"title",G.t=Y),G},{e:void 0,t:void 0}),M})()})}}),null),o.effect(()=>o.setAttribute(Be,"data-variant",R.color)),xe})()})),ee}}),null),o.effect(ee=>{var R=ct(d),xe=d.label,ye=n("project.sessions").replace("{count}",String(d.count));return R!==ee.e&&o.setAttribute(K,"data-variant",ee.e=R),xe!==ee.t&&o.setAttribute(ne,"title",ee.t=xe),ye!==ee.a&&o.setAttribute(Ee,"title",ee.a=ye),ee},{e:void 0,t:void 0,a:void 0}),m})()}),null),g}})}}),null),o.effect(g=>{var d=a()?"osg-root osg-panel":"osg-root",m=a()?"osg-controls osg-panel-controls":"osg-controls";return d!==g.e&&o.className(s,g.e=d),m!==g.t&&o.className(c,g.t=m),g},{e:void 0,t:void 0}),s})();return a()?Ar():o.createComponent(t.Dialog,{get title(){return n("title")},get description(){return n("description")},size:"x-large",get footer(){return(()=>{var s=br(),c=s.firstChild;return o.insert(c,o.createComponent(t.Button,{variant:"contrast",get onClick(){return e.onClose},get children(){return n("close")}})),s})()},get children(){return Ar()}})}function Fo(e){return o.createComponent(st,{get ctx(){return e.ctx},layout:"dialog",get onClose(){return e.onClose}})}o.delegateEvents(["click","keydown","input"]);var Uo=o.template("<div class=osg-panel-frame>");function Vo(e){const r=W.usePanel();return(()=>{var t=Uo();return o.insert(t,o.createComponent(st,{get ctx(){return e.ctx},get session(){return e.session},layout:"panel",visible:()=>r.visible()})),t})()}const ue=$.Schema.Array($.Schema.String),qo=$.Schema.Literals([...Ye]),Ho=$.Schema.Struct({color:$.Schema.optional(qo),description:$.Schema.optional($.Schema.String)}),Yo=$.Schema.Struct({groups:ue,order:ue,collapsed:ue,sort:$.Schema.optional($.Schema.Literals(["updated","created","title"])),direction:$.Schema.optional($.Schema.Literals(["asc","desc"])),groupsByProject:$.Schema.optional($.Schema.Record($.Schema.String,ue)),orderByProject:$.Schema.optional($.Schema.Record($.Schema.String,ue)),collapsedByProject:$.Schema.optional($.Schema.Record($.Schema.String,ue)),collapsedProjects:$.Schema.optional(ue),hideTagsByProject:$.Schema.optional(ue),groupMetaByProject:$.Schema.optional($.Schema.Record($.Schema.String,$.Schema.Record($.Schema.String,Ho))),defaultsApplied:$.Schema.optional($.Schema.Boolean)}),Jo={groups:[...kt],order:[],collapsed:[],sort:"updated",direction:"desc"},Wo=`
.osg-root {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 320px;
}
.osg-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}
.osg-search {
  flex: none;
}
.osg-controls .osg-search {
  flex: 1;
  min-width: 0;
}
.osg-sort {
  flex: none;
  width: 168px;
}
.osg-sort-dir {
  flex: none;
  font-variant-numeric: tabular-nums;
  min-width: 68px;
}
.osg-list {
  overflow-x: hidden;
  overflow-y: auto;
  max-height: min(58vh, 420px);
  margin: 0 -6px;
  padding: 0 6px;
  container-type: inline-size;
}
/* Column header: stays fixed at the top of the scroll area and uses the same
   grid as the rows, so the columns line up across groups and projects. */
.osg-columns {
  position: sticky;
  top: 0;
  z-index: 2;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 104px 104px 32px;
  grid-template-areas: "title created updated menu";
  align-items: center;
  column-gap: 8px;
  padding: 4px 0 5px 40px;
  margin: 0 0 2px;
  border-bottom: 1px solid color-mix(in srgb, currentColor 10%, transparent);
  background: color-mix(in srgb, currentColor 4%, transparent);
  backdrop-filter: blur(8px);
  font-size: 0.72em;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}
.osg-col-head {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  min-width: 0;
  padding: 0 2px;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  text-align: left;
  cursor: pointer;
  opacity: 0.62;
}
.osg-col-head:hover {
  opacity: 0.95;
}
.osg-col-head:focus-visible {
  outline: 2px solid color-mix(in srgb, currentColor 40%, transparent);
  outline-offset: 1px;
  border-radius: 3px;
}
.osg-head-title {
  grid-area: title;
  justify-self: start;
  padding-left: 6px;
}
.osg-head-menu {
  grid-area: menu;
}
.osg-sort-mark {
  font-variant-numeric: tabular-nums;
  opacity: 0.9;
}
.osg-project + .osg-project {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent);
}
.osg-project-head {
  display: flex;
  align-items: center;
  gap: 6px;
  border-radius: 6px;
}
.osg-project-head:hover {
  background: color-mix(in srgb, currentColor 6%, transparent);
}
.osg-project-toggle {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 6px;
  border: 0;
  border-radius: 6px;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.osg-project-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 700;
}
.osg-project-actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: 2px;
}
.osg-project-tags[aria-pressed="true"] {
  color: inherit;
  opacity: 1;
}
.osg-avatar {
  --osg-avatar-bg: var(--v2-avatar-bg-gray, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-gray, color-mix(in srgb, currentColor 26%, transparent));
  box-sizing: border-box;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 4px;
  background:
    linear-gradient(180deg, var(--v2-alpha-light-16, rgba(255, 255, 255, 0.16)) 0%, var(--v2-alpha-light-0, transparent) 100%),
    var(--osg-avatar-bg);
  box-shadow: inset 0 0 0 0.5px var(--osg-avatar-border);
  color: var(--v2-avatar-fg, inherit);
  text-shadow: 0 0 4px var(--v2-alpha-dark-20, transparent);
  font-size: 11px;
  font-weight: 530;
  line-height: 1;
  letter-spacing: 0.05px;
  text-transform: uppercase;
  user-select: none;
}
.osg-avatar[data-variant="orange"] {
  --osg-avatar-bg: var(--v2-avatar-bg-orange, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-orange, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="yellow"] {
  --osg-avatar-bg: var(--v2-avatar-bg-yellow, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-yellow, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="cyan"] {
  --osg-avatar-bg: var(--v2-avatar-bg-cyan, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-cyan, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="green"] {
  --osg-avatar-bg: var(--v2-avatar-bg-green, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-green, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="red"] {
  --osg-avatar-bg: var(--v2-avatar-bg-red, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-red, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="pink"] {
  --osg-avatar-bg: var(--v2-avatar-bg-pink, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-pink, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="blue"] {
  --osg-avatar-bg: var(--v2-avatar-bg-blue, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-blue, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="purple"] {
  --osg-avatar-bg: var(--v2-avatar-bg-purple, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-purple, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="gray"] {
  --osg-avatar-bg: var(--v2-avatar-bg-gray, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-gray, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-project-body {
  display: flex;
  flex-direction: column;
  margin-left: 10px;
  padding-left: 9px;
  border-left: 1px solid color-mix(in srgb, currentColor 12%, transparent);
}
.osg-group + .osg-group {
  margin-top: 4px;
}
.osg-group-head {
  display: flex;
  align-items: center;
  gap: 6px;
  border-radius: 6px;
}
.osg-group-head:hover {
  background: color-mix(in srgb, currentColor 6%, transparent);
}
.osg-group-toggle {
  flex: 0 1 auto;
  max-width: 72%;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 6px;
  border: 0;
  border-radius: 6px;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.osg-spacer {
  flex: 1 1 auto;
}
.osg-caret {
  width: 12px;
  flex: none;
  opacity: 0.65;
  font-size: 0.85em;
}
.osg-group-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 550;
}
.osg-count {
  flex: none;
  margin-left: 2px;
  padding: 0 6px;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  font-size: 0.78em;
  line-height: 1.7;
  opacity: 0.8;
}
/* Session row in two lines: title, Created, Updated and menu on the first;
   the tags below, indented to line up with the title. */
.osg-row {
  display: flex;
  flex-direction: column;
  margin-left: 20px;
  border-radius: 6px;
}
.osg-row:hover {
  background: color-mix(in srgb, currentColor 6%, transparent);
}
.osg-row-main {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 104px 104px 32px;
  grid-template-areas: "title created updated menu";
  align-items: center;
  column-gap: 8px;
}
.osg-open {
  grid-area: title;
  min-width: 0;
  display: block;
  padding: 5px 6px;
  border: 0;
  border-radius: 6px;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.osg-open:focus-visible {
  outline: 2px solid color-mix(in srgb, currentColor 40%, transparent);
  outline-offset: -2px;
}
.osg-title {
  display: block;
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.osg-date {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.78em;
  font-variant-numeric: tabular-nums;
  text-align: right;
  opacity: 0.6;
}
.osg-col-created {
  grid-area: created;
  justify-self: end;
}
.osg-col-updated {
  grid-area: updated;
  justify-self: end;
}
.osg-date.osg-col-created,
.osg-date.osg-col-updated {
  text-align: right;
}
.osg-row-menu {
  grid-area: menu;
  display: flex;
  justify-content: flex-end;
}
.osg-empty,
.osg-note {
  padding: 10px 6px;
  font-size: 0.9em;
  opacity: 0.6;
}
.osg-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
}
.osg-footer-right {
  display: flex;
  gap: 8px;
  margin-left: auto;
}
/* Session tags: second line, indented to line up with the title text. */
.osg-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
}
.osg-row-tags {
  flex-wrap: nowrap;
  min-width: 0;
  overflow: hidden;
  padding: 0 6px 5px;
}
.osg-row-tags .osg-tag {
  flex: 0 1 auto;
  min-width: 0;
  max-width: 88px;
}
.osg-row-tags .osg-tag-more {
  flex: none;
}
.osg-tag {
  --osg-tag-bg: var(--v2-avatar-bg-gray, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-gray, color-mix(in srgb, currentColor 26%, transparent));
  display: inline-flex;
  align-items: center;
  gap: 1px;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 7px;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--osg-tag-bg) 55%, transparent);
  box-shadow: inset 0 0 0 0.5px var(--osg-tag-border);
  color: inherit;
  font: inherit;
  font-size: 0.72em;
  line-height: 1.8;
  cursor: pointer;
}
.osg-tag:hover {
  background: color-mix(in srgb, var(--osg-tag-bg) 78%, transparent);
}
.osg-tag[data-variant="orange"] {
  --osg-tag-bg: var(--v2-avatar-bg-orange, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-orange, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="yellow"] {
  --osg-tag-bg: var(--v2-avatar-bg-yellow, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-yellow, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="cyan"] {
  --osg-tag-bg: var(--v2-avatar-bg-cyan, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-cyan, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="green"] {
  --osg-tag-bg: var(--v2-avatar-bg-green, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-green, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="red"] {
  --osg-tag-bg: var(--v2-avatar-bg-red, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-red, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="pink"] {
  --osg-tag-bg: var(--v2-avatar-bg-pink, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-pink, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="blue"] {
  --osg-tag-bg: var(--v2-avatar-bg-blue, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-blue, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="purple"] {
  --osg-tag-bg: var(--v2-avatar-bg-purple, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-purple, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="gray"] {
  --osg-tag-bg: var(--v2-avatar-bg-gray, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-gray, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag-hash {
  opacity: 0.5;
}
.osg-tag-more {
  cursor: help;
  opacity: 0.8;
}
.osg-tag-x {
  margin-left: 3px;
  opacity: 0.6;
}
/* Group marker and tinted count. */
.osg-group-color {
  flex: none;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--osg-tint-bg, color-mix(in srgb, currentColor 20%, transparent));
  box-shadow: inset 0 0 0 0.5px var(--osg-tint-border, transparent);
}
/* Description "!" icon of the group, with a tooltip on hover and on focus. */
.osg-desc {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 35%, transparent);
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  opacity: 0.55;
  cursor: help;
  user-select: none;
}
.osg-desc:hover,
.osg-desc:focus-visible {
  opacity: 1;
}
.osg-desc:focus-visible {
  outline: 2px solid color-mix(in srgb, currentColor 45%, transparent);
  outline-offset: 2px;
}
.osg-tooltip-text {
  display: block;
  max-width: 280px;
  white-space: pre-line;
}
.osg-group-color[data-variant="orange"],
.osg-count[data-variant="orange"] {
  --osg-tint-bg: var(--v2-avatar-bg-orange, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-orange, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="yellow"],
.osg-count[data-variant="yellow"] {
  --osg-tint-bg: var(--v2-avatar-bg-yellow, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-yellow, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="cyan"],
.osg-count[data-variant="cyan"] {
  --osg-tint-bg: var(--v2-avatar-bg-cyan, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-cyan, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="green"],
.osg-count[data-variant="green"] {
  --osg-tint-bg: var(--v2-avatar-bg-green, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-green, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="red"],
.osg-count[data-variant="red"] {
  --osg-tint-bg: var(--v2-avatar-bg-red, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-red, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="pink"],
.osg-count[data-variant="pink"] {
  --osg-tint-bg: var(--v2-avatar-bg-pink, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-pink, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="blue"],
.osg-count[data-variant="blue"] {
  --osg-tint-bg: var(--v2-avatar-bg-blue, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-blue, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="purple"],
.osg-count[data-variant="purple"] {
  --osg-tint-bg: var(--v2-avatar-bg-purple, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-purple, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="gray"],
.osg-count[data-variant="gray"] {
  --osg-tint-bg: var(--v2-avatar-bg-gray, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-gray, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-count[data-variant] {
  background: color-mix(in srgb, var(--osg-tint-bg) 42%, transparent);
  box-shadow: inset 0 0 0 0.5px var(--osg-tint-border);
  opacity: 1;
}
/* Tags dialog. */
.osg-tag-editor {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.osg-tags-edit {
  min-height: 30px;
  padding: 6px;
  border: 1px dashed color-mix(in srgb, currentColor 20%, transparent);
  border-radius: 8px;
}
.osg-tags-edit .osg-tag {
  font-size: 0.82em;
}
.osg-tag-none {
  padding: 2px 4px;
}
.osg-tag-help {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.8em;
  opacity: 0.65;
}
.osg-tag-notice {
  font-weight: 600;
}
.osg-tag-suggest-title {
  margin-bottom: 4px;
  font-size: 0.8em;
  opacity: 0.6;
}
.osg-tag-suggest-item {
  opacity: 0.9;
}
.osg-tag-suggest-item:hover {
  opacity: 1;
}
/* Group color picker, inside the new/edit group form. */
.osg-color-grid {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.osg-color-swatch {
  --osg-swatch-bg: var(--v2-avatar-bg-gray, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-gray, color-mix(in srgb, currentColor 26%, transparent));
  position: relative;
  box-sizing: border-box;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: var(--osg-swatch-bg);
  box-shadow: inset 0 0 0 1px var(--osg-swatch-border);
  color: inherit;
  cursor: pointer;
}
.osg-color-swatch[data-variant="orange"] {
  --osg-swatch-bg: var(--v2-avatar-bg-orange, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-orange, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="yellow"] {
  --osg-swatch-bg: var(--v2-avatar-bg-yellow, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-yellow, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="cyan"] {
  --osg-swatch-bg: var(--v2-avatar-bg-cyan, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-cyan, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="green"] {
  --osg-swatch-bg: var(--v2-avatar-bg-green, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-green, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="red"] {
  --osg-swatch-bg: var(--v2-avatar-bg-red, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-red, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="pink"] {
  --osg-swatch-bg: var(--v2-avatar-bg-pink, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-pink, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="blue"] {
  --osg-swatch-bg: var(--v2-avatar-bg-blue, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-blue, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="purple"] {
  --osg-swatch-bg: var(--v2-avatar-bg-purple, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-purple, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="gray"] {
  --osg-swatch-bg: var(--v2-avatar-bg-gray, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-gray, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch.is-selected {
  box-shadow:
    inset 0 0 0 1px var(--osg-swatch-border),
    0 0 0 2px currentColor;
}
.osg-color-swatch.is-selected::after {
  content: "✓";
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  font-weight: 700;
  color: var(--v2-avatar-fg, currentColor);
  text-shadow: 0 0 4px var(--v2-alpha-dark-20, transparent);
}
.osg-color-none {
  background: transparent;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  box-shadow: none;
  display: flex;
  align-items: center;
  justify-content: center;
}
.osg-color-none.is-selected {
  border-color: currentColor;
}
.osg-color-none.is-selected::after {
  content: none;
}
.osg-color-none span {
  opacity: 0.6;
  font-size: 15px;
}
/* Group actions in the header: pencil and trash instead of the "⋯" menu. */
.osg-group-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: 2px;
}
.osg-group-action-danger:hover,
.osg-group-action-danger:focus-visible {
  color: color-mix(in srgb, #e5484d 85%, currentColor);
  background: color-mix(in srgb, #e5484d 12%, transparent);
}
/* Single group form (new/edit). */
.osg-group-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.osg-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.osg-field-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.osg-field-label {
  font-size: 0.82em;
  font-weight: 600;
  opacity: 0.8;
}
.osg-counter {
  font-size: 0.78em;
  font-variant-numeric: tabular-nums;
  opacity: 0.55;
}
.osg-group-form .osg-color-swatch {
  width: 26px;
  height: 26px;
  border-radius: 8px;
}
.osg-group-form .osg-color-swatch.is-selected::after {
  font-size: 12px;
}
.osg-textarea {
  box-sizing: border-box;
  width: 100%;
  min-height: 76px;
  max-height: 160px;
  padding: 8px 10px;
  border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
  border-radius: 8px;
  background: color-mix(in srgb, currentColor 4%, transparent);
  color: inherit;
  font: inherit;
  line-height: 1.45;
  resize: vertical;
}
.osg-textarea::placeholder {
  color: inherit;
  opacity: 0.45;
}
.osg-textarea:focus-visible {
  outline: 2px solid color-mix(in srgb, currentColor 45%, transparent);
  outline-offset: 1px;
}
.osg-error {
  font-size: 0.8em;
  font-weight: 600;
  color: color-mix(in srgb, #e5484d 80%, currentColor);
}
/* Small usable width: the Created column goes first, keeping Updated and the menu.
   Tags stay on the second line, indented with the title. */
@container (max-width: 720px) {
  .osg-columns,
  .osg-row-main {
    grid-template-columns: minmax(0, 1fr) 104px 32px;
    grid-template-areas: "title updated menu";
  }
  .osg-col-created {
    display: none;
  }
}
@container (max-width: 540px) {
  .osg-columns,
  .osg-row-main {
    grid-template-columns: minmax(0, 1fr) 88px 32px;
  }
  .osg-row .osg-open {
    padding-bottom: 1px;
  }
}
/* Pinned “Groups” tab of the side panel. The same dialog content, compact. */
.osg-tab-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}
.osg-tab-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.osg-panel-frame {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  padding: 6px 8px 0;
}
.osg-panel-frame > .osg-root {
  flex: 1 1 auto;
  min-height: 0;
}
.osg-panel {
  gap: 8px;
  min-height: 0;
  height: 100%;
}
.osg-panel-controls {
  flex-wrap: wrap;
  gap: 6px;
}
.osg-panel .osg-panel-search {
  flex: 1 1 calc(100% - 32px);
  min-width: 0;
}
.osg-panel .osg-refresh {
  flex: none;
  width: 28px;
  height: 28px;
}
.osg-panel .osg-sort {
  flex: 1 1 auto;
  width: auto;
  min-width: 0;
}
.osg-panel .osg-sort-dir {
  flex: none;
  min-width: 28px;
  padding: 0 5px;
}
.osg-panel .osg-list {
  flex: 1 1 auto;
  min-height: 0;
  max-height: none;
  margin: 0 -2px;
  padding: 0 2px 8px;
}
.osg-panel .osg-project + .osg-project {
  margin-top: 8px;
  padding-top: 8px;
}
.osg-panel .osg-project-toggle {
  gap: 6px;
  padding: 7px 4px;
}
.osg-panel .osg-project-actions,
.osg-panel .osg-group-actions {
  gap: 0;
  margin-left: 0;
}
.osg-panel .osg-project-actions button,
.osg-panel .osg-group-action,
.osg-panel .osg-row-menu button {
  min-width: 26px;
  min-height: 26px;
}
.osg-panel .osg-project-body {
  margin-left: 4px;
  padding-left: 7px;
}
.osg-panel .osg-group-head {
  gap: 4px;
}
.osg-panel .osg-group-toggle {
  max-width: 68%;
  gap: 5px;
  padding: 7px 4px;
}
.osg-panel .osg-count {
  padding: 0 5px;
}
.osg-panel .osg-row {
  margin-left: 7px;
}
/* Two-date block of the tab: Created on top and Updated below, right-aligned.
   The width is fixed so the block does not “dance” between rows; the title
   takes the rest and stays with ellipsis. */
.osg-panel .osg-row-main {
  grid-template-columns: minmax(0, 1fr) 118px 28px;
  grid-template-areas: "title dates menu";
  column-gap: 5px;
}
.osg-dates {
  grid-area: dates;
  justify-self: end;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  font-size: 0.76em;
  font-variant-numeric: tabular-nums;
  line-height: 1.35;
  white-space: nowrap;
}
.osg-dates-line {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px;
  min-width: 0;
}
.osg-dates-label {
  font-size: 0.84em;
  opacity: 0.5;
}
.osg-dates-value {
  opacity: 0.75;
}
/* Only the date of the active sort field is stronger; for Title, none. */
.osg-dates[data-sort="created"] .osg-dates-line[data-field="created"] .osg-dates-value,
.osg-dates[data-sort="updated"] .osg-dates-line[data-field="updated"] .osg-dates-value {
  font-weight: 600;
  opacity: 1;
}
.osg-panel .osg-row .osg-open {
  padding: 6px 4px;
}
.osg-panel .osg-row-tags {
  padding: 0 4px 6px;
}
.osg-panel .osg-row-tags .osg-tag {
  max-width: 78px;
}
.osg-panel .osg-row-current {
  background: color-mix(in srgb, currentColor 9%, transparent);
  box-shadow: inset 2px 0 0 0 color-mix(in srgb, currentColor 50%, transparent);
}
.osg-panel .osg-row-current:hover {
  background: color-mix(in srgb, currentColor 13%, transparent);
}
/* Very narrow width: hides the group count and tightens the indents. */
@container (max-width: 330px) {
  .osg-panel .osg-group-head > .osg-count {
    display: none;
  }
  .osg-panel .osg-project-body {
    margin-left: 0;
    padding-left: 5px;
  }
  .osg-panel .osg-row {
    margin-left: 3px;
  }
}
/* Very small usable width: only the date of the active field is left — Updated
   when sorting by Title — on one line. The two full dates stay in the block
   tooltip. */
@container (max-width: 300px) {
  .osg-panel .osg-row-main {
    grid-template-columns: minmax(0, 1fr) minmax(0, max-content) 28px;
  }
  .osg-dates {
    width: auto;
    min-width: 0;
  }
  .osg-dates-line {
    gap: 5px;
    justify-content: flex-end;
  }
  .osg-dates:not([data-sort="created"]) .osg-dates-line[data-field="created"] {
    display: none;
  }
}
`;var Qo=o.template("<span class=osg-tab-label><span class=osg-tab-text>");const sr="groups";function it(e){return`${e.id}:${sr}`}function qe(e){e.dialogs.open(r=>o.createComponent(Fo,{ctx:e,get onClose(){return r.close}}))}function wr(e){return e.sessions.current()??e.tabs.list().find(r=>r.active)?.session??e.sessions.list()[0]}function Xo(e){const r=n=>T(e,n),t=wr(e);if(!t){e.toast.show({title:r("organizer.command.openPanel.noSession")});return}e.layout.open(it(e),t,{tab:"open"})}function Zo(e){const r=wr(e);if(!r){qe(e);return}try{e.layout.open(it(e),r,{tab:"open"})}catch(t){e.toast.show({variant:"error",title:T(e,"organizer.titlebar.panelFailed"),description:t instanceof Error?t.message:T(e,"organizer.titlebar.panelFailed.description")}),qe(e)}}async function Ko(e){const r=e.sessions.current();if(!r)return;const t=k=>T(e,k),n=He(e.options),a=e.stores.groups,i=r.server.client;let l=U({id:r.id,projectID:r.project?.id,location:{directory:r.directory??r.location?.directory}}),u=[],p=[];try{p=(await i.session.list({limit:200,order:"desc",parentID:null,archived:!1})).data??[];const v=p.find(x=>x.id===r.id);v&&(l=U(v));for(const x of p){if(U(x)!==l)continue;const f=ze(x,n);f&&u.push(f)}}catch{}u=[...Ce(a.value,l),...u];const y=new Set,b=[];for(const k of cr(u)){const v=k.trim(),x=v.toLocaleLowerCase("pt-BR");!v||y.has(x)||(y.add(x),b.push({title:v,value:v,group:t("organizer.move.groups")}))}b.push({title:t("organizer.ungrouped"),value:"",group:t("organizer.move.other")}),b.push({title:t("organizer.move.new"),value:"__new__",group:t("organizer.move.other")});let A=await e.dialogs.select({title:t("organizer.move.title"),placeholder:t("organizer.move.placeholder"),options:b});if(A!==void 0){if(A==="__new__"){const k=await ar(e,{mode:"create",projectKey:l,sessions:p,state:()=>a.value});if(!k)return;const v=J(k.name);if(!v)return;const x=a.value;let f=ot(x,l,v);f=ur(f,l,v,k.color),f=pr(f,l,v,k.description),f!==x&&a.set(f),A=v}try{const k=await i.session.get({sessionID:r.id}),v=Re(k.metadata,A);await i.session.update({sessionID:r.id,metadata:v}),pe(),e.toast.show({variant:"success",title:A?t("organizer.movedTo").replace("{group}",A):t("organizer.movedToNone")})}catch(k){e.toast.show({variant:"error",title:t("organizer.writeFailed"),description:k instanceof Error?k.message:String(k)})}}}async function en(e){const r=e.sessions.current();if(!r)return;const t=i=>T(e,i),n=He(e.options),a=r.server.client;try{const l=(await a.session.get({sessionID:r.id})).metadata;let u=U({id:r.id,projectID:r.project?.id,location:{directory:r.directory??r.location?.directory}}),p=[];try{const v=(await a.session.list({limit:200,order:"desc",parentID:null,archived:!1})).data??[],x=v.find(_=>_.id===r.id);x&&(u=U(x));const f=new Set(Q({id:r.id,metadata:l},n).map(_=>V(_)));p=Qr(v,u,n).filter(_=>!f.has(V(_)))}catch{}const y=Q({id:r.id,metadata:l},n),b=await nt(e,y,p);if(b===void 0||!gr(y,b))return;const A=await at(a,r.id,l,b,n);if(pe(),!A.ok){e.toast.show({variant:"error",title:t("organizer.tags.notSaved"),description:t("organizer.tags.notSaved.description")});return}e.toast.show({variant:"success",title:t("organizer.tags.saved")})}catch(i){e.toast.show({variant:"error",title:t("organizer.writeFailed"),description:i instanceof Error?i.message:String(i)})}}function rn(e){const r=_t(e.options);if(r.length===0)return;const t=e.stores.groups;t.value.defaultsApplied||t.set({...t.value,groups:r,defaultsApplied:!0})}const tn=W.Plugin.define({i18n:{"pt-BR":$e,"pt-br":$e,pt:$e,en:ir},stores:{groups:W.Store.global(Yo,Jo)},setup(e){rn(e),e.add(W.Style,Wo),e.add(W.Command,()=>({id:"organize",bind:"mod+shift+g",title:T(e,"organizer.command"),description:T(e,"organizer.command.description"),keywords:"sessions groups organize grupos organizar",featured:!0,slash:{name:jt(ke(e))},run:()=>qe(e)})),e.add(W.Command,()=>({id:"open-panel",title:T(e,"organizer.command.openPanel"),description:T(e,"organizer.command.openPanel.description"),keywords:T(e,"organizer.command.openPanel.keywords"),run:()=>Xo(e)})),e.add(W.Command,()=>({id:"move-current",title:T(e,"organizer.command.moveCurrent"),description:T(e,"organizer.command.moveCurrent.description"),keywords:"move group session mover grupo",enabled:!!e.sessions.current(),run:()=>{Ko(e)}})),e.add(W.Command,()=>({id:"edit-tags",title:T(e,"organizer.command.editTagsCurrent"),description:T(e,"organizer.command.editTagsCurrent.description"),keywords:"tags labels etiquetas",enabled:!!e.sessions.current(),run:()=>{en(e)}}));const r={id:sr,get title(){return T(e,"organizer.panel.title")},pinned:!0,fallback:!0,closable:!1,draggable:!1,label:()=>(()=>{var t=Qo(),n=t.firstChild;return o.insert(t,o.createComponent(e.ui.Icon,{name:"sessions-stack",size:"small"}),n),o.insert(n,()=>T(e,"organizer.panel.title")),t})()};e.add(W.Panel,()=>({id:sr,region:"side",width:360,mobile:{title:T(e,"organizer.panel.title"),order:0,kind:"drawer",icon:"sessions-stack"},list:()=>[r],render:t=>o.createComponent(Vo,{ctx:e,get session(){return t.session}})})),e.add(W.TitlebarItem,()=>({id:"groups-window",label:T(e,"organizer.titlebar.window.label"),title:T(e,"organizer.titlebar.window.title"),icon:"outline-maximize",run:()=>qe(e)})),e.add(W.TitlebarItem,()=>wr(e)?{id:"groups-tab",label:T(e,"organizer.titlebar.tab.label"),title:T(e,"organizer.titlebar.tab.title"),icon:"layout-right",run:()=>Zo(e)}:void 0)}});exports.default=tn;
