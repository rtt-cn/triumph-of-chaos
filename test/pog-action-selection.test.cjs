"use strict"
const test = require("node:test"), assert = require("node:assert/strict")
const rules = require("../rules.js")
const act = (g, verb, arg) => rules.action(g, g.active, verb, arg)
const actions = g => rules.view(g, g.active).actions
function game() {
  const g = rules.setup(14327, "Campaign")
  g.phase = g.state = "action"; g.active = "RED"; g.actionRound = 1; g.hands.RED = ["action-red-10"]
  g.pieces = [
    {id:"m1",name:"Moving army",type:"army",side:"RED",faction:"RED",zone_id:"zone-001",steps:2,strength:3,movement:3},
    {id:"m2",name:"Moving corps",type:"corps",side:"RED",faction:"RED",zone_id:"zone-001",steps:2,strength:1,movement:3},
    {id:"a1",name:"Attacking army",type:"army",side:"RED",faction:"RED",zone_id:"zone-002",steps:9,strength:3},
    {id:"a2",name:"Attacking corps",type:"corps",side:"RED",faction:"RED",zone_id:"zone-002",steps:9,strength:1},
    {id:"d",name:"Defender",type:"corps",side:"WHITE",faction:"WHITE",zone_id:"zone-036",steps:9,strength:1}
  ]
  for(const z of ["zone-001","zone-002"])g.control[z]="RED"
  g.control["zone-036"]=g.control["zone-056"]="WHITE"
  act(g,"ops","action-red-10");return g
}
test("OPS stacks: combat activation requires an adjacent enemy unit",()=>{
 const g=game();assert.ok(actions(g).activate_move.includes('zone-001'))
 assert.equal(actions(g).activate_combat.includes('zone-001'),false)
 assert.ok(actions(g).activate_combat.includes('zone-002'))
 const before=structuredClone(g);assert.throws(()=>act(g,'activate_combat','zone-001'),/Illegal/);assert.deepEqual(g,before)
})
test("OPS stacks: resolve every activated stack before combat and lock the current origin",()=>{
 const g=game();act(g,'activate_move','zone-001');act(g,'activate_move','zone-002');act(g,'end_activation')
 assert.equal(actions(g).end_movement,undefined);assert.equal(actions(g).select_attacker,undefined)
 act(g,'select_move_space','zone-001');assert.equal(g.actionContext.movingZone,'zone-001')
 act(g,'select_move','m1');act(g,'select_move','m2')
 assert.throws(()=>act(g,'select_move','a1'),/Illegal/)
 assert.throws(()=>act(g,'select_move_space','zone-002'),/Illegal/)
 act(g,'move_stack',actions(g).move_stack.find(to=>to!=='zone-002'));act(g,'end_unit')
 assert.deepEqual(g.actionContext.moveZones,['zone-002']);assert.equal(actions(g).end_movement,undefined)
 act(g,'select_move_space','zone-002');act(g,'select_move','a1');act(g,'select_move','a2')
 act(g,'end_unit');assert.deepEqual(g.actionContext.moveZones,[]);assert.equal(actions(g).end_movement,1)
 act(g,'end_movement');assert.equal(g.actionContext.stage,'combat')
})
test("OPS stacks: deselecting units does not abandon an unfinished origin",()=>{
 const g=game();act(g,'activate_move','zone-001');act(g,'activate_move','zone-002');act(g,'end_activation')
 act(g,'select_move','m1');act(g,'select_move','m1')
 assert.equal(g.actionContext.movingZone,'zone-001')
 assert.throws(()=>act(g,'select_move','a1'),/Illegal/)
 act(g,'select_move','m1');act(g,'end_unit')
 assert.ok(actions(g).select_move.includes('m2'));assert.equal(actions(g).select_move.includes('a1'),false)
 const before=structuredClone(g);act(g,'end_move_space');act(g,'undo');assert.deepEqual(g,before)
 act(g,'end_move_space');act(g,'select_move_space','zone-002');assert.ok(actions(g).select_move.includes('a1'))
})
test("OPS stacks: a group passing through an attack activation must leave before stopping",()=>{
 const g=game();act(g,'activate_move','zone-001');act(g,'activate_combat','zone-002');act(g,'end_activation')
 act(g,'select_move','m1');act(g,'move_stack','zone-002')
 assert.equal(actions(g).end_unit,undefined);assert.deepEqual(actions(g).select_move,[])
 assert.equal(actions(g).end_movement,undefined);assert.match(rules.view(g,'RED').prompt,/不能在此停止/)
 act(g,'move_stack','zone-001');assert.equal(actions(g).end_unit,1)
})
test("PoG selection: select a movement stack, move all selected units, undo selection and movement",()=>{
 const g=game();act(g,"activate_move","zone-001");act(g,"end_activation")
 act(g,"select_move","m1");const one=structuredClone(g);act(g,"select_move","m2")
 assert.deepEqual(g.actionContext.movingUnits,["m1","m2"])
 act(g,"undo");assert.deepEqual(g,one);act(g,"select_move","m2")
 assert.equal(actions(g).end_movement,undefined)
 const destination=actions(g).move_stack.find(to=>to!=="zone-002");assert.ok(destination)
 const selected=structuredClone(g);act(g,"move_stack",destination)
 for(const id of ["m1","m2"])assert.equal(g.pieces.find(p=>p.id===id).zone_id,destination)
 act(g,"undo");assert.deepEqual(g,selected)
 act(g,"move_stack",destination);act(g,"end_unit")
 assert.deepEqual(g.actionContext.movingUnits,[]);assert.deepEqual(g.actionContext.moveZones,[])
})
test("PoG selection: combined stack capacity limits the entire group's destinations",()=>{
 const g=game();act(g,"activate_move","zone-001");act(g,"end_activation");act(g,"select_move","m1");act(g,"select_move","m2")
 assert.equal(actions(g).move_stack.includes("zone-002"),false)
 const before=structuredClone(g);assert.throws(()=>act(g,"move_stack","zone-002"),/Illegal/);assert.deepEqual(g,before)
})
test("PoG selection: select the actual attackers and target before rolling; unselected units stay out",()=>{
 const g=game();act(g,"activate_combat","zone-002");act(g,"end_activation");act(g,"end_movement")
 const before=structuredClone(g);act(g,"select_attacker","a2")
 assert.deepEqual(g.actionContext.attackingUnits,["a2"])
 assert.ok(actions(g).choose_attack_target.includes("zone-036"));assert.equal(actions(g).attack,undefined)
 act(g,"choose_attack_target","zone-036");assert.equal(g.seed,before.seed)
 assert.match(rules.view(g,"RED").prompt,/Attacking corps/);assert.equal(actions(g).confirm_attack,1)
 act(g,"undo");act(g,"undo");assert.deepEqual(g,before)
 act(g,"select_attacker","a2");act(g,"choose_attack_target","zone-036");act(g,"confirm_attack")
 assert.deepEqual(g.combat.battle.attackers,["a2"]);assert.equal(g.combatLog.at(-1).attackerStrength,1)
 assert.equal(g.pieces.find(p=>p.id==="a1").steps,9);assert.notEqual(g.seed,before.seed)
})
test("PoG selection: choosing a second attacker adds it, clicking it again removes it",()=>{
 const g=game();act(g,"activate_combat","zone-002");act(g,"end_activation");act(g,"end_movement")
 act(g,"select_attacker","a1");act(g,"select_attacker","a2");assert.deepEqual(g.actionContext.attackingUnits,["a1","a2"])
 act(g,"select_attacker","a1");assert.deepEqual(g.actionContext.attackingUnits,["a2"])
 assert.throws(()=>act(g,"select_attacker","d"),/Illegal/)
})
test("PoG selection: dropping the last moving unit finishes its group without locking other movement",()=>{
 const g=game();act(g,"activate_move","zone-001");act(g,"end_activation");act(g,"select_move","m1");act(g,"select_move","m2")
 act(g,"move_stack",actions(g).move_stack.find(to=>to!=="zone-002"))
 act(g,"select_move","m1");assert.deepEqual(g.actionContext.movingUnits,["m2"])
 act(g,"select_move","m2");assert.deepEqual(g.actionContext.movingUnits,[])
 assert.equal(g.actionContext.groupStarted,false);assert.equal(actions(g).end_movement,1)
 assert.deepEqual(g.actionContext.moveZones,[])
})
test("PoG selection: after manual losses and retreat only participants can advance, then unused attackers remain",()=>{
 const g=game();act(g,"activate_combat","zone-002");act(g,"end_activation");act(g,"end_movement")
 act(g,"select_attacker","a2");act(g,"choose_attack_target","zone-036");act(g,"confirm_attack")
 for(let n=0;n<30&&g.combat.pendingLoss;n++){
  const a=actions(g);if(a.take_loss?.length)act(g,"take_loss",a.take_loss[0]);else act(g,"done_losses")
 }
 while(g.combat.pendingRetreat){const a=actions(g);if(a.retreat?.length)act(g,"retreat",a.retreat[0]);else if(a.eliminate_unit?.length)act(g,"eliminate_unit",a.eliminate_unit[0]);else act(g,"done_retreat")}
 assert.ok(actions(g).advance.every(arg=>arg.startsWith('a2|')));assert.equal(actions(g).select_attacker,undefined)
 act(g,"end_advance");assert.equal(actions(g).select_attacker.includes('a2'),false)
 assert.equal(g.actionContext.combatZones.includes('zone-002'),true)
 assert.deepEqual(g.actionContext.attackedTargets,['zone-036'])
})
