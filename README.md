# bot_discord
Here is my discord bot project in Java Script, it doesn't do anything impressive for the unaware but it is destined to evolve


actual Version V1.0.3
-print a message for new user of discord server
-new commande /salut print "bonjour a toi + member name"
-detect les gros mots, notes dans un fichier de log et signale la personne au bout de 3 gros mots
-affiche les docker tournant et peut en lancer
-permet de parcourrir les répertoires de sa machine de d'afficher le repertoire et sont contenu

## Moderation configuration

Set `CHANNEL_ID` in `.env` to the server channel where messages should be moderated.
Optionally set `MODERATION_WORDS` to a comma-separated list of words, for example
`MODERATION_WORDS=mot1,mot2`. The current fallback (`test,secret,alerte`) is only
a placeholder and should be replaced with the words you want to detect.

Detected messages are recorded in `log/logs.txt`; each user's warning count is
stored in `log/user.json`. After three warnings, the bot creates or reuses the
`Muted` role, applies send/reaction/voice restrictions to the server's channels,
and assigns the role. The bot needs permission to manage roles and channel
overwrites, and its role must be above the `Muted` role in the server's role
hierarchy.
