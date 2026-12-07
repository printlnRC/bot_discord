const { bot } = require("./login");
const { timeUntilNewYear, checkAndScheduleNewYearMessage } = require("./happy_new_year");
const { dockerPs } = require("./Docker_manip/docker_ps");
const { docker_compose_up } = require("./Docker_manip/docker_compose_up");
const { cd, cd_folder, ls_folder } = require("./Travel_in_pc/moove");
const { registerModeration } = require("./Moderation/message_du_bot");
const fs = require("fs");

registerModeration(bot);

async function replyWithDockerResult(interaction, command, successMessage, errorMessage) {
    await interaction.deferReply();

    let output;
    try {
        output = await command();
    } catch (error) {
        console.error(`${errorMessage}`, error);
        const details = (error.stderr || error.message || String(error)).trim();
        const errorDetails = details ? `\n\`\`\`\n${details.slice(0, 1700)}\n\`\`\`` : "";
        await interaction.editReply(`${errorMessage}${errorDetails}`);
        return;
    }

    const trimmedOutput = output.trim();
    const outputText = trimmedOutput
        ? `\n\`\`\`\n${trimmedOutput.slice(0, 1700)}${trimmedOutput.length > 1700 ? "\n... sortie tronquée" : ""}\n\`\`\``
        : "";
    await interaction.editReply(`${successMessage}${outputText}`);
}

// Un seul événement "ready"
bot.on("ready", async () => {

    const guild = bot.guilds.cache.get("SERER_ID"); // Remplace par l'ID de ton serveur

    await bot.application.commands.set([
        {
            name: "ping",
            description: "Renvoie Pong!"
        },
        {
            name: "salut",
            description: "Renvoie Bonjour à toi + nom du joueur!"
        },
        {
            name: "nouvelan",
            description: "dans combien de temps le nouvel an?"
        },
        {
            name: "docker_ps",
            description: "Affiche les conteneurs Docker en cours d'exécution"
        },
        {
            name: "docker_compose_up",
            description: "Démarre les services définis dans le fichier docker-compose.yml"
        },
        {
            name: "chdir",
            description: "Change le répertoire de travail actuel au dossier parent"
        },
        {
            name: "cd_folder",
            description: "Change le répertoire de travail actuel à un dossier spécifique",
            options: [
                {
                    name: "folder",
                    description: "Nom ou chemin du dossier cible",
                    type: 3,
                    required: true
                }
            ]
        },
        {
            name: "ls_folder",
            description: "Affiche le contenu du répertoire courant",
            options: []
        }
    ]);
    console.log("Le bot est prêt !");

    // Vérification et programmation du message de Nouvel An automatique
    checkAndScheduleNewYearMessage();
});

// Message de bienvenue pour les nouveaux membres
bot.on("guildMemberAdd", member => {
    const channel = member.guild.channels.cache.find(ch => ch.name === 'nouveau'); // Utilise "nouveau"
    if (!channel) return;

    channel.send(`Bienvenue sur le serveur, ${member}! 🎉`);
});

// Un seul événement "interactionCreate" avec les deux commandes
bot.on("interactionCreate", async (interaction) => {
    if (!interaction.isCommand()) return;

    if (interaction.user.id !== process.env.OWNER_ID) {
        await interaction.reply({
            content: "⛔ Seul le propriétaire peut utiliser les commandes de ce bot.",
            ephemeral: true
        });
        return;
    }

    if (interaction.commandName === "ping") {
        interaction.reply("Pong!");
    }
    if (interaction.commandName === "salut") {
        interaction.reply(`Bonjour à toi, ${interaction.user.username}!`);
    }
    if (interaction.commandName === "nouvelan") {
        timeUntilNewYear(interaction);
    }
    if (interaction.commandName === "docker_ps") {
        await replyWithDockerResult(
            interaction,
            dockerPs,
            "✅ Résultat de Docker :",
            "❌ Impossible de récupérer les conteneurs Docker."
        );
        return;
    }
    if (interaction.commandName === "docker_compose_up") {
        await replyWithDockerResult(
            interaction,
            docker_compose_up,
            "✅ Les services Docker ont démarré.",
            "❌ Le démarrage des services Docker a échoué."
        );
        return;
    }
    if (interaction.commandName === "chdir") {
        const currentDir = cd();
        if (currentDir) {
            interaction.reply(`Le répertoire de travail a été changé vers : ${currentDir}`);
        } else {
            interaction.reply("Erreur : impossible de changer de répertoire.");
        }
    }
    if (interaction.commandName === "cd_folder") {
        const folder = interaction.options.getString("folder");
        const currentDir = cd_folder(folder);
        if (currentDir) {
            interaction.reply(`Le répertoire de travail a été changé vers : ${currentDir}`);
        } else {
            interaction.reply(`Erreur : impossible de changer vers ${folder}.`);
        }
    }
    if (interaction.commandName === "ls_folder") {
        const files = ls_folder();
        if (files !== false) {
            interaction.reply(`Contenu du répertoire courant : ${files.join(", ")}`);
        } else {
            interaction.reply("Erreur : impossible de lire le répertoire.");
        }
    }
});

