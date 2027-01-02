# What a craft can measure, sense and do in code

The reference for role work. **It is not a closed list:** it can be extended whenever the owner approves (D72). Until then, only what is here may be used.

Baseline: the code on 29 December 2026, added without item-by-item review by the owner. "baseline" means it exists, not that its source or calculation was judged right. Later additions carry their decision number as the status.

`npm test` fails when a name in the code is missing here, or a name here is gone from the code (`tools/sensing.js`). It can't see a changed calculation, or a new rule written inside existing code: those rely on `PROCEDURE.md`.

## Sources

| Source | Meaning |
|---|---|
| Own | The craft's own state, parts, stats, settings, queues and orders |
| Radius | Ships within the evaluation radius |
| Marker | Its side's markers that reach into the radius |
| Anywhere | **Beyond the radius:** ships, zones or markers at any distance |
| Others | **Another craft's internal state:** tasks, aim, converter targets, tags, authority |
| Memory | **Private memory** of the craft. Listing it does not permit new uses (`AI.md` 2.5) |
| Shots | Records of who fired at whom |
| Map | Map facts: borders, asteroids, deployment zones |

The labels were assigned by Claude from reading the code. A measurement with several sources carries each.

**What is known of a sensed ship:** position, team, hull, condition, shield, hull integrity, energy and capacity, cost with equipment, danger zone sizes, longest weapon range, and shot records. An enemy that the own side has counted dead (D83) is not among the `enemies`; the danger zones still hold it.

## Measurements (155)

| Name | What it is | Source | Status |
|---|---|---|---|
| `always` | Always | - | baseline |
| `craft.energyFraction` | Own energy share | Own | baseline |
| `craft.recharging` | The craft is recharging | Own, Memory | baseline |
| `craft.rechargingWhileFiring` | The craft is recharging while a weapon with an attack task is actually shooting | Own, Memory | D90 |
| `craft.shootingDead` | A weapon group is on a target its side has counted dead | Own, Marker | D90 |
| `craft.inDanger` | The craft is in imminent danger | Radius, Own | baseline |
| `craft.enemyNear` | An enemy is too close to stand still | Radius | baseline |
| `craft.preservationNeeded` | There is something to preserve against | Anywhere, Shots, Radius, Own, Memory | baseline |
| `craft.inDangerZone` | The craft is inside the danger zone of another craft that was recently shot at | Anywhere, Shots | baseline |
| `craft.bloomImminent` | The craft is in, or heading into, a Reactor Bloom's danger zone | Anywhere | baseline |
| `craft.inBloomZone` | The craft is inside a Reactor Bloom's danger zone | Anywhere | baseline |
| `craft.pathIntoBloom` | The craft is outside, but its path leads into a Reactor Bloom's danger zone | Anywhere | baseline |
| `craft.explosionThreat` | The craft is in a danger zone, or in or heading into a Reactor Bloom's | Anywhere, Shots | baseline |
| `craft.energyLow` | Energy is below the recharge threshold | Own | baseline |
| `point.dangerClearance` | Point: distance outside the nearest danger zone | Anywhere, Shots | baseline |
| `craft.hasOrder` | The craft already has an order | Own | baseline |
| `craft.hasTask` | A given task is queued | Own | baseline |
| `craft.chargingUp` | The craft is charging up | Own | baseline |
| `craft.hasOtherMove` | A move other than drawing energy is queued | Own | baseline |
| `craft.intelligence` | Intelligence | Own | baseline |
| `craft.opportunism` | Opportunism | Own | baseline |
| `craft.caution` | Caution | Own | baseline |
| `craft.aggression` | Aggression | Own | baseline |
| `craft.focus` | Focus | Own | baseline |
| `craft.responsiveness` | Responsiveness | Own | baseline |
| `craft.energyIndependence` | Energy independence | Own | baseline |
| `craft.wasLastGoal` | Goal factors: this goal won the previous thinking cycle. From `lastGoalId` | Memory | baseline |
| `craft.authority` | Authority | Own | baseline |
| `craft.markerRecency` | Time since the last marker. From `lastMarkAt` | Memory | baseline |
| `craft.groups.allHaveTargets` | Every weapon group has a target | Own | baseline |
| `craft.inCover` | The craft is under cover | Map | baseline |
| `craft.depleting` | Energy is running down | Own | baseline |
| `craft.lingeringScouted` | Staying in an area already scouted | Marker, Radius, Own | baseline |
| `craft.referenceTarget.exists` | There is a target being aimed or fired at | Radius, Own | baseline |
| `craft.referenceTarget.relativeDistance` | Distance to the aimed target, in preferred ranges | Radius, Own | baseline |
| `craft.powerOffWhileRecharging` | Idle parts drain the energy being recharged | Own, Radius, Memory | baseline |
| `craft.powerSourceRange` | Travel time to an energy source | Marker, Own | baseline |
| `craft.inPowerArea` | Inside a power draw area | Marker, Own | baseline |
| `craft.gettingCharged` | A generator is charging the craft. Reads which converters are aimed at the craft | Marker, Others | baseline |
| `point.borderDistance` | Point: distance to the map border | Map | baseline |
| `point.relativeRange` | Point: distance to the aimed target, in preferred ranges | Radius, Own | baseline |
| `point.nearestEnemyDistance` | Point: distance to the nearest enemy | Radius | baseline |
| `point.pathEnemyDistance` | Point: how close the path passes an enemy | Radius | baseline |
| `point.allyCentroidDistance` | Point: distance to the centre of the allies | Radius | baseline |
| `obj.discardedAimTime` | Aim time of a finished aim the candidate would throw away | D87 |
| `obj.distance` | Candidate: distance | Radius | baseline |
| `obj.hullCost` | Candidate: hull cost | Radius | baseline |
| `obj.shipCost` | Candidate: ship cost with equipment | Radius | baseline |
| `obj.transferRate` | Part: energy it transfers per second | Own | baseline |
| `obj.hitChanceFromMe` | Candidate: hit chance of this group | Radius, Own | baseline |
| `obj.shotMeWithin` | Candidate: shot at this craft recently | Shots | baseline |
| `obj.shotAlliesWithin` | Candidate: shot at an ally recently | Shots | baseline |
| `obj.alreadyTargeted` | Candidate: already targeted by this group | Own | baseline |
| `obj.countedDead` | Candidate: counted dead | Marker | D90 |
| `obj.energyUpkeep` | Part: energy it uses | Own | baseline |
| `group.hasTarget` | Group: has a target | Own | baseline |
| `group.targetCountedDead` | Group: is on a target counted dead | Own, Marker | D90 |
| `group.isShooting` | Group: a weapon is actually shooting | Own | D90 |
| `group.hitChance` | Group: hit chance on its target | Radius, Own | baseline |
| `group.allFiring` | Group: all weapons are firing | Own | baseline |
| `group.bestTargetOrdered` | Group: the best target is already ordered | Own | baseline |
| `group.hasPoweredWeapon` | Group: a weapon is switched on | Own | baseline |
| `craft.odds` | Odds of winning. Uses sensed ships’ cost and energy, weighted by distance | Radius | baseline |
| `craft.shieldFraction` | Own shield share | Own | baseline |
| `craft.hasNoShield` | The craft has no working shield | Own | baseline |
| `craft.focusRange` | Distance to the focus enemy, in preferred ranges | Radius, Own | baseline |
| `craft.allyCentroidDistance` | Distance to the centre of the allies | Radius | baseline |
| `group.betterTargetGap` | Group: a better target is available | Radius, Own | baseline |
| `obj.shotByAllies` | Candidate: allies shot at it recently | Shots | baseline |
| `point.focusRange` | Point: distance to the focus enemy, in preferred ranges | Radius, Own | baseline |
| `point.nearestAllyDistance` | Point: distance to the nearest ally | Radius | baseline |
| `point.rallyProgress` | Point: progress toward the rally point | Radius, Memory, Map | baseline |
| `craft.nearestEnemyStandoff` | Distance to the nearest enemy, in standoff distances | Radius, Own | baseline |
| `point.nearestEnemyStandoff` | Point: distance to the nearest enemy, in standoff distances | Radius, Own | baseline |
| `point.pathEnemyStandoff` | Point: how close the path passes an enemy, in standoff distances | Radius, Own | baseline |
| `obj.standoffRange` | Candidate: distance, in standoff distances | Radius, Own | baseline |
| `craft.hasPositionMarker` | A Take position marker is known | Marker | baseline |
| `craft.positionMarkerBorderDistance` | Distance to the Take position marker border | Marker | baseline |
| `point.inPositionZone` | Point: inside a take position zone | Marker | baseline |
| `point.advanceProgress` | Point: progress toward the assumed enemy. Toward an assumed enemy position (D10) | Memory | baseline |
| `point.stepLength` | Point: length of the step | Own | baseline |
| `point.enemyPressure` | Point: pressure from nearby enemies | Radius | baseline |
| `craft.closestEnemyRangeShare` | Distance to the closest armed enemy, in its weapon ranges | Radius, Own | baseline |
| `craft.moving` | The craft is under way | Own | baseline |
| `craft.enemyThreatShare` | Distance to a visible armed enemy, in its weapon ranges (the lowest) | Radius, Own | baseline |
| `craft.closeInNeeded` | There is a visible ally group or a supply marker to close in on | Anywhere, Radius, Marker, Own | baseline |
| `craft.closeInAllowed` | Something to close in on, and no enemy, nearby ally, move, recharge or danger holds it | Anywhere, Radius, Marker, Others, Memory, Own | baseline |
| `craft.alliesNeedMeNearby` | An ally close by is charging or low on energy. Reads nearby allies’ queued tasks | Radius, Others | baseline |
| `point.supplyProgress` | Point: distance gained toward the ally group or supply marker | Anywhere, Radius, Marker, Own | baseline |
| `point.inAsteroids` | Point: inside an asteroid field | Map | baseline |
| `point.teamSupplyDistance` | Point: distance to the closest supply marker of a Team partner | Anywhere, Marker | baseline |
| `point.enemyReachShare` | Point: distance to an enemy, as a share of its reach | Radius | baseline |
| `craft.inGeneratorTeam` | The craft is in a Team with a generator | Anywhere, Others | baseline |
| `craft.generatorAvailable` | An intact ally tagged generator is in no Team | Anywhere, Others | baseline |
| `craft.generatorJobScore` | Distance to the closest free generator x its authority | Anywhere, Others | baseline |
| `craft.closeChargeWorth` | The best candidate score of the role's closing-in task. 0 while recharging, in danger, under fire, in an enemy threat, under way, charging somebody, or without a usable converter | Radius, Marker, Own, Shots, Anywhere, Memory | D73 |
| `craft.hasAnySupply` | Any supply marker is placed | Anywhere, Own | baseline |
| `craft.hasArrivedZone` | An arrived supply marker is placed | Anywhere, Own | baseline |
| `craft.hasHomeMarker` | A home marker is placed | Anywhere, Own | baseline |
| `craft.inArrivedZone` | Inside the arrived supply zone | Anywhere, Own | baseline |
| `craft.awayFromSupply` | Not at the supply point | Anywhere, Own | baseline |
| `craft.energyLowNotReturning` | Energy is low and the craft is not going home | Marker, Own | baseline |
| `point.powerDrawDistance` | Point: distance to the closest power draw marker | Marker | baseline |
| `point.inPowerDrawZone` | Point: inside a power draw zone | Marker | baseline |
| `craft.takingFire` | Anyone fired at the craft recently | Shots, Own | baseline |
| `craft.takingFireCaution` | Caution, while taking fire | Shots, Own | baseline |
| `craft.missionUnderFire` | Taking fire with a supply zone marked or reached | Anywhere, Radius, Marker, Shots | baseline |
| `craft.missionFireCaution` | Caution, while taking fire on a supply mission | Anywhere, Radius, Marker, Shots | baseline |
| `craft.allyReachOpportunism` | Opportunism, while the allies in need are in enemy weapon reach | Radius, Own | baseline |
| `craft.zoneReachOpportunism` | Opportunism, while the supply point is in enemy weapon reach | Marker, Radius, Own | baseline |
| `craft.hasSupplyZone` | A supply zone marker is placed | Anywhere, Memory | baseline |
| `craft.homeWithoutSupplyZone` | A home marker is placed and no supply zone marker is | Anywhere, Memory | baseline |
| `craft.allyNeed` | How much the allies need charging | Marker, Radius | baseline |
| `craft.allyInDeliveredZone` | The allies in need were recently supplied | Marker, Radius | baseline |
| `craft.allyDeliveredBorderDistance` | Distance of the allies in need from a recent delivery | Marker, Radius | baseline |
| `point.needAllyDistance` | Point: distance to the allies in need | Radius | baseline |
| `point.inDeliveredZone` | Point: inside a recent delivery | Marker | baseline |
| `point.deliveredBorderDistance` | Point: distance to a recent delivery | Marker | baseline |
| `point.safeZoneDistance` | Point: distance to a safe zone | Marker | baseline |
| `craft.generation` | Energy generation | Own | baseline |
| `craft.lowGeneration` | Energy generation is low | Own | baseline |
| `craft.converterOff` | An energy converter is switched off | Own | baseline |
| `group.hasConverter` | Group: is an energy converter | Own | baseline |
| `obj.outOfConverterRange` | Candidate: out of converter range | Radius, Own | baseline |
| `obj.energyMax` | Candidate: battery capacity | Radius | baseline |
| `obj.energyFraction` | Candidate: energy share | Radius | baseline |
| `obj.stationDistance` | Candidate: distance from the craft's station: its Arrived supply marker, else its Power draw marker, else itself | Radius, Marker, Own | D73 |
| `craft.hasCoverZone` | The craft has a cover zone | Marker | baseline |
| `craft.enemyInRadius` | An enemy is inside the radius | Radius | baseline |
| `craft.hasGuardTarget` | There is a high value asset to guard | Anywhere, Radius, Marker | baseline |
| `point.inOwnGuardZone` | Point: inside the own guard zone | Marker | baseline |
| `point.ownGuardZoneDistance` | Point: distance to the own guard zone | Marker | baseline |
| `point.guardTargetDistance` | Point: distance to the guarded asset | Marker, Radius | baseline |
| `point.inOtherGuardZone` | Point: inside another guard zone | Marker | baseline |
| `point.inDangerZone` | Point: inside a danger zone. Every craft on the map, shot at or not | Anywhere | baseline |
| `craft.interceptThreat` | Enemies approaching the asset | Anywhere, Radius, Marker | baseline |
| `craft.hasInterceptMarker` | An interception marker exists for the asset | Marker | baseline |
| `craft.hasYoungInterceptMarker` | The interception marker is recent | Marker | baseline |
| `point.interceptMarkerRange` | Point: distance to the interception marker | Marker, Own | baseline |
| `point.interceptAssetDistance` | Point: distance to the asset to intercept for | Anywhere, Radius, Marker | baseline |
| `obj.interceptValue` | Candidate: interception value | Anywhere, Radius, Marker | baseline |
| `point.enemyZoneDistance` | Point: distance to the enemy deployment zone | Map | baseline |
| `craft.costBalance` | Enemy cost against allied cost | Radius | baseline |
| `craft.ownCostShare` | Own share of the allied cost | Radius, Own | baseline |
| `craft.distanceToSafety` | Distance still to go to safety | Radius, Own | baseline |
| `point.safetyMargin` | Point: distance beyond the safe range | Radius | baseline |
| `point.rechargeDistance` | Point: distance to the closest recharge marker | Marker | baseline |
| `obj.canHitMe` | Candidate: its weapons reach this craft | Radius, Own | baseline |
| `obj.targetingMe` | Candidate: aiming at this craft. Reads what the enemy’s weapons are aimed at | Radius, Others | baseline |
| `obj.shipCostRatio` | Candidate: ship cost against own | Radius, Own | baseline |
| `craft.artilleryThreat` | Nearest threat, in its weapon ranges | Radius | baseline |
| `craft.energyConcern` | Energy concern or critical level | Own | baseline |
| `craft.canHuntRival` | Enemy artillery is worth hunting | Radius, Own | baseline |
| `obj.artilleryRival` | Candidate: enemy artillery | Radius, Own | baseline |
| `obj.targetCostShare` | Candidate: cost against the preferred cost | Radius | baseline |
| `obj.cheapness` | Candidate: shortfall from the preferred cost | Radius, Own | baseline |
| `point.ownRangeShare` | Point: distance to the nearest enemy, in own weapon ranges | Radius, Own | baseline |
| `point.screened` | Point: an ally is between it and an enemy | Radius | baseline |
| `craft.energySourceInArea` | An intact ally tagged `generator` or `supply` stands inside a known Power draw area, Supply zone or Arrived supply zone. Reads its role tags | Radius, Marker, Others | D82 |
| `point.energySourceDistance` | Point: distance to the closest intact ally tagged `generator` or `supply` | Radius, Others | D82 |

## Candidate sets (20)

| Name | What it is | Source | Status |
|---|---|---|---|
| `distantMarkers` | Markers beyond the radius. Direction only | Anywhere, Marker | baseline |
| `distantSafeMarkers` | Scouted safe areas beyond the radius. Direction only | Anywhere, Marker | baseline |
| `distantPositionMarkers` | Take position markers beyond the radius. Direction only | Anywhere, Marker | baseline |
| `distantPowerDrawMarkers` | Power draw areas beyond the radius. Direction only | Anywhere, Marker | baseline |
| `safeMarkers` | Scouted safe areas | Marker | baseline |
| `positionMarkers` | Take position markers | Marker | baseline |
| `knownPowerDrawMarkers` | Known power draw areas | Marker | baseline |
| `powerDrawMarkers` | Power draw areas assigned to this craft | Marker | baseline |
| `dangerZonesAroundMe` | Recently shot crafts whose danger zone holds this craft | Anywhere, Shots | baseline |
| `bloomZonesThreateningMe` | Reactor Blooms whose zone holds this craft or lies on its path | Anywhere | baseline |
| `dangerZonesEnteredToPoint` | Danger zones the way to the point would newly enter | Anywhere, Shots | baseline |
| `bloomZonesEnteredToPoint` | Reactor Bloom zones the way to the point would newly enter | Anywhere | baseline |
| `dangerZonesContainingPoint` | Craft whose danger zone holds the point | Anywhere | baseline |
| `enemies` | Enemies in the radius | Radius | baseline |
| `allies` | Allies in the radius | Radius | baseline |
| `enemiesInRadius` | Enemies in the radius (targets) | Radius | baseline |
| `markableEnemies` | Damaged or Disabled enemies not yet counted dead | D89 |
| `chargeableAllies` | Allies that are not full and not Damaged or Disabled | Radius | baseline |
| `enemiesShootingMe` | Enemies shooting at this craft | Radius, Shots | baseline |
| `lowPowerAllies` | Allies low on power and not Damaged or Disabled | Radius | baseline |

## Planners (code that picks where or whom) (24)

| Name | What it does | Status |
|---|---|---|
| `moveToSampledPoint` | Move to the best sampled point | baseline |
| `moveFromDangerZones` | Fly out of danger zones | baseline |
| `holdPosition` | Stand still | baseline |
| `moveToPowerDraw` | Move into a power draw area | baseline |
| `attackTarget` | Attack or charge the best candidate | baseline |
| `placeMarker` | Mark the area as scouted | baseline |
| `placeDeadMarker` | Marks a knocked out enemy as counted dead | D89 |
| `placePositionMarker` | Place a Take position marker | baseline |
| `switchComponent` | Switch parts on or off | baseline |
| `keepDistanceFromNearestEnemy` | Keep distance from the best scored enemy | baseline |
| `moveAndClearPowerDraw` | Clear own power draw marks and move to the best sampled point | baseline |
| `pullAwayAndClearPowerDraw` | Clear own power draw marks and take a short step away | baseline |
| `hopTowardSupply` | Hop towards allies or a supply marker | baseline |
| `moveToSupplyZone` | Move to the supply point | baseline |
| `moveToHomeMarker` | Return to the home marker | baseline |
| `abortSupplyMission` | Abort the supply mission and go home | baseline |
| `placeSupplyZone` | Mark a supply zone | baseline |
| `placeTeamUpMarker` | Team up with the best scored free generator | baseline |
| `closeToAlly` | Keep converter range of the best scored ally that is beyond it (not full, not a supplier, not Damaged or Disabled) | D73 |
| `ceasefire` | End every task of the weapon group, and with them the orders they gave | D84 |
| `keepDistanceFromEnergySource` | Keep the set distance from the best scored energy source standing in a supply area (eligible: `craft.energySourceInArea`) | D82 |
| `placePowerDrawMark` | Place a power draw marker | baseline |
| `switchBestConverter` | Switch the best scored converter on | baseline |
| `placeCoverMarker` | Place a cover marker | baseline |
| `placeInterceptionMarker` | Place an interception marker | baseline |

## Cancel rules (7)

| Name | What it does | Status |
|---|---|---|
| `hitsByGroup` | After a number of hits | baseline |
| `targetGone` | The target is destroyed, or is an ally that is Damaged or Disabled | D90 |
| `targetOutsideRadius` | The target left the radius | baseline |
| `recharged` | Recharged | baseline |
| `chargedTo98` | Charged up | baseline |
| `chargeLost` | The charge was lost | baseline |
| `energyAtRetreat` | Energy is down to the recharge threshold | baseline |

## State records (34)

Kept on a craft (`mind.*`, `status.*`), on the world (`world.shotLog`) or as marker types (`marker.*`).

| Name | What it is | Status |
|---|---|---|
| `marker.countedDead` | Marker type: Counted dead, carried by the dead craft; no position | D83 |
| `marker.closingIn` | Marker type: Closing in | baseline |
| `marker.cover` | Marker type: Cover | baseline |
| `marker.interception` | Marker type: Interception | baseline |
| `marker.powerDraw` | Marker type: Power draw | baseline |
| `marker.rally` | Marker type: Rally (not implemented) | baseline |
| `marker.requestingHelp` | Marker type: Requesting help (not implemented) | baseline |
| `marker.scoutedEnemy` | Marker type: Scouted: enemy (not implemented) | baseline |
| `marker.scoutedSafe` | Marker type: Scouted: safe | baseline |
| `marker.supplyArrived` | Marker type: Arrived supply zone | baseline |
| `marker.supplyDelivered` | Marker type: Supply delivered | baseline |
| `marker.supplyHome` | Marker type: Home (Supply mission) | baseline |
| `marker.supplyZone` | Marker type: Supply zone | baseline |
| `marker.takePosition` | Marker type: Take position | baseline |
| `marker.team` | Marker type: Team | baseline |
| `mind.assumedEnemyPos` | Detachment assumed enemy (not reviewed, D10) | baseline |
| `mind.due` | Thinking clock | baseline |
| `mind.ended` | Ended tasks, for display | baseline |
| `mind.lastContact` | Last enemy seen (AI.md 2.5: not permitted, D41) | baseline |
| `mind.lastGoalId` | Previous goal, for Focus (approved) | baseline |
| `mind.lastMarkAt` | When it last placed a marker (not reviewed) | baseline |
| `mind.mission` | Supply mission tally and place (not reviewed) | baseline |
| `mind.nextRole` | Ordered role change | baseline |
| `mind.recharging` | Recharge on/off (AI.md 2.5, approved) | baseline |
| `mind.role` | Current role | baseline |
| `mind.settings` | Own stats and role numbers | baseline |
| `mind.supplyZoneId` | Own Supply zone (not reviewed) | baseline |
| `mind.tasks` | Task queues | baseline |
| `mind.traceSeq` | History numbering | baseline |
| `mind.traces` | Decision history, for display | baseline |
| `mind.uid` | Task numbering | baseline |
| `status.hits` | Hits taken: shooter, weapon, count, last result and time | D88 |
| `status.shots` | Who fired at the craft (D55) | baseline |
| `status.tags` | Role tags (D58) | baseline |
| `world.shotLog` | Record of shots | baseline |
