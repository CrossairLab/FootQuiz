const assert=require("node:assert/strict");
const {dailyTeamRounds}=require("./team-quiz.js");
const today=dailyTeamRounds("2026-12-31"),again=dailyTeamRounds("2026-12-31");
assert.deepEqual(today,again);
assert.equal(today.length,5);
assert.equal(new Set(today.map(q=>q.image)).size,5);
for(const q of today){assert.equal(q.options.length,5);assert(q.options.includes(q.a[0][0]))}
assert.notDeepEqual(today,dailyTeamRounds("2027-01-01"));
console.log("Sfida giornaliera verificata.");
