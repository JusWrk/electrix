import {readScopeContext,scopeSections,scopeLabels} from './scope-info.js?v=20261208-github';
function render(){const scope=readScopeContext(location.hash),container=document.getElementById('basket-scope-info');container.replaceChildren();container.hidden=!scope||(!scope.types.length&&!scope.routing);if(container.hidden)return;
 const intro=document.createElement('p');intro.className='eyebrow';intro.textContent='BASED ON YOUR SELECTED WORK';container.append(intro);
 const heading=document.createElement('h2');heading.textContent='What your basket is buying';container.append(heading);
 const summary=document.createElement('p');summary.className='small muted';summary.textContent=scope.types.map(type=>scopeLabels[type]).join(' · ')||(scope.routing?'Cable routing':'');container.append(summary);
 for(const section of scopeSections(scope)){const card=document.createElement('section');card.className='panel basket-scope-card';const title=document.createElement('h3');title.textContent=section.heading;card.append(title);for(const text of section.paragraphs){const p=document.createElement('p');p.textContent=text;card.append(p);}container.append(card);}
 if(scope.routing&&!scope.types.includes('commercialFire')){const p=document.createElement('p');p.textContent='Your quotation also includes the cable-route sections you entered. We confirm the supply point, actual run and installation methods at the visit before agreeing any adjustment.';container.append(p);}
 if(scope.types.includes('commercialFire')){const image=document.getElementById('work-info-image');image.src='assets/fire-kit.jpg';image.alt='Commercial fire alarm kit';document.getElementById('work-info-intro').textContent='Your selected fire-system equipment, cable routes and commissioning form a proposed scope for review and agreement before work starts.';}
}
window.addEventListener('hashchange',render);render();
