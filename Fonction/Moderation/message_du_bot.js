const fs = require("node:fs");
const path = require("node:path");
const { checkUser, incrementUser } = require("./find_word");

const logFile = path.join(__dirname, "../../log/logs.txt");

function registerModeration(bot) {
  const channelId = process.env.CHANNEL_ID;
  if (!channelId) {
    console.error("Modération désactivée : CHANNEL_ID n'est pas défini.");
    return;
  }

  const forbiddenWords = (process.env.MODERATION_WORDS ?? "test,secret,alerte")
    .split(",")
    .map(word => word.trim().toLocaleLowerCase("fr"))
    .filter(Boolean);

  if (forbiddenWords.length === 0) {
    console.error("Modération désactivée : MODERATION_WORDS ne contient aucun mot.");
    return;
  }

  bot.on("messageCreate", async message => {
    if (message.author.bot || !message.guild || message.channel.id !== channelId) return;

    const content = message.content.toLocaleLowerCase("fr");
    const detectedWord = forbiddenWords.find(word => content.includes(word));
    if (!detectedWord) return;

    try {
      fs.appendFileSync(
        logFile,
        `Date: ${new Date().toISOString()}, User: ${message.author.username}, Mot: ${detectedWord}, Message: ${message.content}\n`,
        "utf8"
      );
    } catch (error) {
      console.error("Impossible d'écrire le journal de modération :", error);
    }

    try {
      await message.channel.send(
        `⚠️ ${message.author.username}, surveille ton langage : **${detectedWord}**`
      );
    } catch (error) {
      console.error("Impossible d'envoyer l'avertissement de modération :", error);
    }

    try {
      const count = incrementUser(message.author.id);
      if (message.member) {
        await checkUser(message.member, count, message.channel);
      }
    } catch (error) {
      console.error("Échec du comptage ou du mute de modération :", error);
    }
  });
}

module.exports = { registerModeration };