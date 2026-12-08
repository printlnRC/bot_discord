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

## n8n job summary endpoint

The bot starts `POST /send-job-summary` after it connects to Discord. The HTTP
server listens on `0.0.0.0:3000`. Configure the token in `.env`:

```env
JOB_SUMMARY_TOKEN=replace-with-a-random-secret-at-least-32-bytes-long
```

Send a JSON body containing `channelId` and `content`. Authenticate with
`x-api-key` or `Authorization: Bearer`; both headers use the exact value of
`JOB_SUMMARY_TOKEN`:

```http
POST http://192.168.0.36:3000/send-job-summary
x-api-key: <JOB_SUMMARY_TOKEN>
Content-Type: application/json

{"channelId":"YOUR_DISCORD_CHANNEL_ID","content":"Résumé du traitement des e-mails"}
```

The bot checks that it is ready and that the channel is text-based before
sending. Content longer than 2,000 characters is split into multiple messages,
and mentions in submitted content are suppressed. The bot needs permission to
send messages in the requested channel. Restrict network access to this
endpoint; use a private network or HTTPS reverse proxy for remote connections.
