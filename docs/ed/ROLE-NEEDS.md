# ROLE-NEEDS: what each role needs and which step builds it

Generated from the demo data (`tools/demo-oracle.js`). Roles are listed in build order; each section shows only what is **new** compared with the roles above it. Every role also contains the automatic goals `selfPreserve` and `powerManagement`, which is why Scout carries most of the registry. A role becomes playable when `STS.mind.roleStatus(id).missing` is empty; the step named in the heading makes that true.

Inputs are written `prefix.name` (prefixes: `craft.` the thinking ship, `point.` a sampled point, `obj.` a target candidate, `group.` a weapon group). The step that builds each item is in brackets. Demo lines: `reference/DEMO-INDEX.md` (registry ids with line numbers).

## Scout (`scout`): complete at S30 (Scout end to end)

- **new goals:** scoutMovement, basicAttack, markerPlacement, selfPreserve, powerManagement
- **new tasks:** moveScout, leaveScouted, keepRange, attackTarget, placeMarker, retreatFromDanger, retreatToRecharge, holdAndRecharge, powerOff, drawEnergy, chargeUp
- **new actions:** moveToSampledPoint [S27], attackTarget [S28], placeMarker [S29], holdPosition [S27], switchComponent [S29], moveToPowerDraw [S27]
- **cancel rules:** hitsByGroup, targetGone, targetOutsideRadius, recharged, chargedTo98, chargeLost [S26]
- **factor kinds:** curveOf, flat, curve, countZero, areaCurve, perObject, valueFrom [S19]
- **query sets:** enemies [S20], allies [S20], safeMarkers [S21], dangerZonesContainingPoint [S24]
- **candidate sets of attack actions:** enemiesInRadius [S28]
- **inputs built in S22:** craft.energyFraction, craft.recharging, craft.inDanger, craft.hasOrder, always, craft.chargingUp, craft.intelligence, craft.hasTask, craft.inCover, craft.groups.allHaveTargets, craft.opportunism, craft.markerRecency, craft.authority, craft.preservationNeeded, craft.enemyNear, craft.depleting, craft.hasOtherMove
- **inputs built in S23:** craft.lingeringScouted, craft.referenceTarget.relativeDistance, craft.referenceTarget.exists, craft.powerOffWhileRecharging, craft.powerSourceRange, craft.gettingCharged, craft.inPowerArea
- **inputs built in S24:** point.borderDistance, point.relativeRange, group.bestTargetOrdered, group.hasTarget, group.hitChance, group.allFiring, group.hasPoweredWeapon, obj.distance, obj.hullCost, obj.hitChanceFromMe, obj.shotMeWithin, obj.shotAlliesWithin, obj.alreadyTargeted, point.nearestEnemyDistance, point.pathEnemyDistance, point.allyCentroidDistance, obj.energyUpkeep

## Combat: Basic (`frontline`): complete at S33

- **new goals:** engage, withdraw, stayTogether
- **new tasks:** engageTarget, takePosition, fallBack, moveWithGroup
- **query sets:** enemiesShootingMe [S33]
- **inputs built in S33:** craft.odds, craft.shieldFraction, craft.hasNoShield, group.betterTargetGap, obj.shotByAllies, craft.focusRange, point.focusRange, craft.allyCentroidDistance, point.nearestAllyDistance, point.rallyProgress

## Skirmisher (`skirmisher`): complete at S34

- **new goals:** skirmish
- **new tasks:** holdStandoff, longShot
- **inputs built in S34:** craft.nearestEnemyStandoff, point.nearestEnemyStandoff, point.pathEnemyStandoff, obj.standoffRange

## Combat: Detachment (`combatDetachment`): complete at S35

- **new goals:** detachmentMarking, detachmentMovement, detachmentFire
- **new tasks:** placeAdvanceMarker, placeStandoffMarker, moveToPositionMarker, detachmentAttack
- **new actions:** placePositionMarker [S35]
- **query sets:** positionMarkers [S21]
- **inputs built in S35:** point.advanceProgress, point.stepLength, point.enemyPressure, craft.positionMarkerBorderDistance, craft.hasPositionMarker

## Supply: Generator (`supplyGenerator`): complete at S36

- **new goals:** supplyGeneratorMarking, supplyGeneratorHanding
- **new tasks:** powerDrawMark, chargeUpAlly, enableConverters
- **new actions:** placePowerDrawMark [S36], switchRandomConverter [S36]
- **query sets:** powerDrawMarkers [S21], lowPowerAllies [S36]
- **candidate sets of attack actions:** chargeableAllies [S28]
- **inputs built in S36:** craft.generation, craft.lowGeneration, group.hasConverter, obj.outOfConverterRange, obj.energyMax, obj.energyFraction, craft.converterOff

## Supply: Delivery (`supplyDelivery`): complete at S37 + S38

- **new goals:** supplyMarking, supplyMission, supplyRestock
- **new tasks:** energyDeliveryMark, moveToSupply, resupplyAllies, returnHome, seekRecharging, restockChargeUp
- **new actions:** placeSupplyZone [S37], moveToSupplyZone [S38], moveToHomeMarker [S38]
- **query sets:** knownPowerDrawMarkers [S21]
- **inputs built in S37:** craft.allyNeed, craft.allyInDeliveredZone, craft.allyDeliveredBorderDistance, point.needAllyDistance, point.safeZoneDistance, point.inDeliveredZone, point.deliveredBorderDistance
- **inputs built in S38:** craft.hasSupplyZone, craft.hasAnySupply, craft.hasArrivedZone, craft.hasHomeMarker, craft.energyLowNotReturning, craft.awayFromSupply, craft.inArrivedZone, point.powerDrawDistance, point.inPowerDrawZone

## Combat: Screening (`combatScreening`): complete at S39 + S40

- **new goals:** screenMovement, screenMarking, intercept
- **new tasks:** guardPosition, placeCoverMarker, interceptionMarker, interceptionCourse, attackInterception
- **new actions:** placeCoverMarker [S39], placeInterceptionMarker [S40]
- **inputs built in S39:** craft.hasCoverZone, craft.enemyInRadius, point.inOwnGuardZone, point.ownGuardZoneDistance, craft.hasGuardTarget, point.guardTargetDistance, point.inOtherGuardZone, point.inDangerZone
- **inputs built in S40:** craft.interceptThreat, craft.hasInterceptMarker, craft.hasYoungInterceptMarker, point.interceptMarkerRange, point.interceptAssetDistance, obj.interceptValue

## Combat: Advanced (`combatAdvanced`): work in progress, on hold

Not being added for now (DECISIONS D26). S41 and S42 are skipped; the list below is what remains to be built.

- **new goals:** engageAtRange, closeIn, huntDown, selfPreserveAdvanced
- **new tasks:** huntEngageRange, huntAttack
- **new actions:** moveToPreferredRange [S42], attackGoalTarget [S42]
- **factor kinds:** bestOf [S19]
- **inputs built in S42:** obj.shipCostRatio, obj.reachOvershoot, obj.killChance, obj.danger, craft.caution, craft.shieldHigh, group.isArmed, group.orderedOnGoalTarget, group.slowerGroupNotOnTarget

## Inputs that exist in the demo but no role uses

craft.hpFraction, craft.partsToSwitchOff, craft.partsToSwitchOn, craft.powerOffUseful, craft.powerOnUseful, obj.hpFraction, craft.powerManagementAutonomy, craft.aggression, craft.overguarding, craft.highValueThreshold, craft.shipCost, craft.positionMarkerTimeLeft, craft.assumedEnemyDistance, point.positionMarkerBorderDistance, point.assumedEnemyDistance, point.dangerCount

Port none of them unless a later step says so (`craft.partsToSwitchOff/On` and `craft.powerOffUseful/OnUseful` are described in the spec as unused; `craft.aggression`, `craft.overguarding`, `craft.highValueThreshold`, `craft.shipCost` are ship settings that other inputs read internally).
