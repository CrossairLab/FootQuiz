const assert=require("node:assert/strict"),fs=require("node:fs");
const {FootTeams,teamRounds}=require("./team-quiz.js");
assert(FootTeams.length>=126);
for(const field of ["id","image","name"])assert.equal(new Set(FootTeams.map(t=>t[field])).size,FootTeams.length,field);
assert(new Set(FootTeams.map(t=>t.country)).size>=10);
for(const team of FootTeams){assert(fs.existsSync(team.image));assert(fs.readFileSync(team.image,"utf8").includes("<svg"))}
for(const level of ["easy","normal","hard"]){
  const rounds=teamRounds(level);
  assert.equal(rounds.length,10);
  assert.equal(new Set(rounds.map(q=>q.image)).size,10);
  for(const q of rounds){
    assert.equal(q.options.length,5);assert.equal(new Set(q.options).size,5);
    assert(q.options.includes(q.a[0][0]));
    assert.equal(FootTeams.find(t=>t.image===q.image).level,level);
  }
}
console.log(FootTeams.length+" stemmi, tre livelli e 10 round verificati.");
