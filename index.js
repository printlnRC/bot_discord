const { bot, startBot } = require("./Fonction/login");
require("./Fonction/command");
const { startJobSummaryEndpoint } = require("./Fonction/send_job_summary");

bot.once("ready", () => {
    startJobSummaryEndpoint(bot);
});

startBot();



