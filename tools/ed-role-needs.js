'use strict';
/* Writes ROLE-NEEDS.md from the demo data after the owner changes:  node tools/ed-role-needs.js [demo.html] [out.md] */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'), here=p=>fs.existsSync(path.join(root,'docs',p))?path.join(root,'docs',p):path.join(root,p);
const O=require('./demo-oracle.js').load(process.argv[2]||here('reference/decisions-demo.html'));
const data=JSON.parse(JSON.stringify({constants:O.CONST,goals:O.GOALS,tasks:O.TASKS,roles:O.ROLES,numbers:{}}));
require('./ed-owner-changes.js').apply(data);
const {goals:GOALS,tasks:TASKS,roles:ROLES}=data;
const order=['scout','frontline','skirmisher','combatDetachment','supplyGenerator','supplyDelivery','combatScreening','combatAdvanced'];
function collect(role){
  const need={inputs:new Set(),sets:new Set(),actions:new Set(),cancels:new Set(),kinds:new Set(),goals:new Set(),tasks:new Set(),around:new Set(),candidates:new Set(),extra:new Set()};
  const walk=(o,ctx)=>{ if(Array.isArray(o)){o.forEach(x=>walk(x,ctx));return;} if(!o||typeof o!=='object')return;
    if(typeof o.kind==='string'&&o.id) need.kinds.add(o.kind);
    for(const [k,v] of Object.entries(o)){
      if((k==='input'||k==='scaleBy')&&typeof v==='string') need.inputs.add(v);
      else if(k==='query'&&typeof v==='string') need.sets.add(v);
      else if(k==='candidates'&&typeof v==='string') need.candidates.add(v);
      else if(k==='around') need.around.add(JSON.stringify(Object.keys(v)));
      else if(k==='cancelWhen') v.forEach(c=>need.cancels.add(c.id));
      else if(k==='action'&&v&&v.type){need.actions.add(v.type);walk(v,ctx);}
      else walk(v,ctx);
    }};
  const R=ROLES[role];
  for(const g of R.goals){need.goals.add(g);const G=GOALS[g];walk(G.factors);for(const t of G.tasks){need.tasks.add(t);walk(TASKS[t]);}}
  return need;
}
const seen={inputs:new Set(),sets:new Set(),actions:new Set(),cancels:new Set(),kinds:new Set(),goals:new Set(),tasks:new Set(),candidates:new Set()};
const out={};
for(const r of order){const n=collect(r);out[r]={};
  for(const k of Object.keys(seen)){const add=[...n[k]].filter(x=>!seen[k].has(x));out[r][k]=add;add.forEach(x=>seen[k].add(x));}
  out[r].around=[...n.around];
}
const needs=out;
const stepOf={ // registry item -> step that implements it
 kinds:{all:'S19'},
 sets:{enemies:'S20',allies:'S20',safeMarkers:'S21',positionMarkers:'S21',knownPowerDrawMarkers:'S21',powerDrawMarkers:'S21',dangerZonesContainingPoint:'S24',enemiesShootingMe:'S33',lowPowerAllies:'S36'},
 cancels:{all:'S26'},
 actions:{moveToSampledPoint:'S27',holdPosition:'S27',moveToPowerDraw:'S27',attackTarget:'S28',placeMarker:'S29',switchComponent:'S29',placePowerDrawMark:'S36',switchRandomConverter:'S36',placePositionMarker:'S35',placeSupplyZone:'S37',moveToSupplyZone:'S38',moveToHomeMarker:'S38',placeCoverMarker:'S39',placeInterceptionMarker:'S40',moveToPreferredRange:'S42',attackGoalTarget:'S42'},
 candidates:{enemiesInRadius:'S28',chargeableAllies:'S28'}
};
const inputStep={
 S22:'always craft.energyFraction craft.recharging craft.inDanger craft.enemyNear craft.hasOrder craft.hasTask craft.chargingUp craft.intelligence craft.opportunism craft.authority craft.markerRecency craft.preservationNeeded craft.groups.allHaveTargets craft.inCover craft.depleting craft.hasOtherMove',
 S23:'craft.lingeringScouted craft.referenceTarget.exists craft.referenceTarget.relativeDistance craft.powerOffWhileRecharging craft.powerSourceRange craft.gettingCharged craft.inPowerArea',
 S24:'point.borderDistance point.relativeRange point.nearestEnemyDistance point.pathEnemyDistance point.allyCentroidDistance group.bestTargetOrdered group.hasTarget group.hitChance group.allFiring group.hasPoweredWeapon obj.distance obj.hullCost obj.hitChanceFromMe obj.shotMeWithin obj.shotAlliesWithin obj.alreadyTargeted obj.energyUpkeep',
 S33:'craft.odds craft.shieldFraction craft.hasNoShield craft.focusRange craft.allyCentroidDistance group.betterTargetGap obj.shotByAllies point.focusRange point.nearestAllyDistance point.rallyProgress',
 S34:'craft.nearestEnemyStandoff point.nearestEnemyStandoff point.pathEnemyStandoff obj.standoffRange',
 S35:'point.advanceProgress point.stepLength point.enemyPressure craft.positionMarkerBorderDistance craft.hasPositionMarker',
 S36:'craft.generation craft.lowGeneration craft.converterOff group.hasConverter obj.outOfConverterRange obj.energyMax obj.energyFraction',
 S37:'craft.allyNeed craft.allyInDeliveredZone craft.allyDeliveredBorderDistance point.needAllyDistance point.safeZoneDistance point.inDeliveredZone point.deliveredBorderDistance',
 S38:'craft.hasSupplyZone craft.hasAnySupply craft.hasArrivedZone craft.hasHomeMarker craft.energyLowNotReturning craft.awayFromSupply craft.inArrivedZone point.powerDrawDistance point.inPowerDrawZone',
 S39:'craft.hasCoverZone craft.enemyInRadius craft.hasGuardTarget point.inOwnGuardZone point.ownGuardZoneDistance point.guardTargetDistance point.inOtherGuardZone point.inDangerZone',
 S40:'craft.interceptThreat craft.hasInterceptMarker craft.hasYoungInterceptMarker point.interceptMarkerRange point.interceptAssetDistance obj.interceptValue',
 S42:'obj.shipCostRatio obj.reachOvershoot obj.killChance obj.danger craft.caution craft.shieldHigh group.isArmed group.orderedOnGoalTarget group.slowerGroupNotOnTarget'
};
const inp2step={};for(const [s,l] of Object.entries(inputStep))l.split(' ').forEach(i=>inp2step[i]=s);
const roleStep={scout:'S30 (Scout end to end)',frontline:'S33',skirmisher:'S34',combatDetachment:'S35',supplyGenerator:'S36',supplyDelivery:'S37 + S38',combatScreening:'S39 + S40',combatAdvanced:'S42'};
const names={scout:'Scout',frontline:'Combat: Basic',skirmisher:'Skirmisher',combatDetachment:'Combat: Detachment',supplyGenerator:'Supply: Generator',supplyDelivery:'Supply: Delivery',combatScreening:'Combat: Screening',combatAdvanced:'Combat: Advanced'};
let md=`# ROLE-NEEDS: what each role needs and which step builds it\n\nGenerated from the demo data (\`tools/demo-oracle.js\`). Roles are listed in build order; each section shows only what is **new** compared with the roles above it. Every role also contains the automatic goals \`selfPreserve\` and \`powerManagement\`, which is why Scout carries most of the registry. A role becomes playable when \`STS.mind.roleStatus(id).missing\` is empty; the step named in the heading makes that true.\n\nInputs are written \`prefix.name\` (prefixes: \`craft.\` the thinking ship, \`point.\` a sampled point, \`obj.\` a target candidate, \`group.\` a weapon group). The step that builds each item is in brackets. Demo lines: \`reference/DEMO-INDEX.md\` (registry ids with line numbers).\n\n`;
for(const r of Object.keys(roleStep)){const n=needs[r];
 md+=`## ${names[r]} (\`${r}\`): complete at ${roleStep[r]}\n\n`;
 const row=(k,v)=>v&&v.length?`- **${k}:** ${v.join(', ')}\n`:'';
 md+=row('new goals',n.goals)+row('new tasks',n.tasks);
 if(n.actions.length)md+=`- **new actions:** ${n.actions.map(a=>a+' ['+(stepOf.actions[a]||'?')+']').join(', ')}\n`;
 if(n.cancels.length)md+=`- **cancel rules:** ${n.cancels.join(', ')} [S26]\n`;
 if(n.kinds.length)md+=`- **factor kinds:** ${n.kinds.join(', ')} [S19]\n`;
 if(n.sets.length)md+=`- **query sets:** ${n.sets.map(s=>s+' ['+(stepOf.sets[s]||'?')+']').join(', ')}\n`;
 if(n.candidates.length)md+=`- **candidate sets of attack actions:** ${n.candidates.map(s=>s+' ['+stepOf.candidates[s]+']').join(', ')}\n`;
 const by={};n.inputs.forEach(i=>{const s=inp2step[i]||'??';(by[s]=by[s]||[]).push(i)});
 for(const s of Object.keys(by).sort())md+=`- **inputs built in ${s}:** ${by[s].join(', ')}\n`;
 md+='\n';}
const unused=[...Object.keys(O.INPUTS),'craft.shieldFraction','craft.hasNoShield'].filter(i=>!Object.values(needs).some(n=>n.inputs.includes(i)));
md+=`## Inputs that exist in the demo but no role uses\n\n${unused.join(', ')}\n\nPort none of them unless a later step says so (\`craft.partsToSwitchOff/On\` and \`craft.powerOffUseful/OnUseful\` are described in the spec as unused; \`craft.aggression\`, \`craft.overguarding\`, \`craft.highValueThreshold\`, \`craft.shipCost\` are ship settings that other inputs read internally).\n`;
fs.writeFileSync(process.argv[3]||path.join(root,fs.existsSync(path.join(root,'docs','ed'))?'docs/ed/ROLE-NEEDS.md':'ROLE-NEEDS.md'),md);
const miss=[];for(const r of Object.keys(needs))for(const i of needs[r].inputs)if(!inp2step[i])miss.push(i);
console.log('unassigned inputs:',miss.join(',')||'none');
for(const r of Object.keys(needs)){for(const s of needs[r].sets)if(!stepOf.sets[s])console.log('set unassigned',s);for(const a of needs[r].actions)if(!stepOf.actions[a])console.log('action unassigned',a);}
