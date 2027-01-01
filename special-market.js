const game=require("./special-games.js");
async function marketData(){return {mode:"career-peak",players:game.marketPlayers()}}
module.exports={marketData};
