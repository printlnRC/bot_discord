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

## Déploiement avec Docker

Sur le serveur, installe Docker Engine et le plugin Docker Compose, puis clone ce
dépôt. Crée le fichier `.env` à partir de `.env.example`, renseigne tes propres
valeurs (génère `JOB_SUMMARY_TOKEN` avec `openssl rand -hex 32`; ne copie pas un
secret dans Git), puis lance :

```sh
cp .env.example .env
chmod 600 .env
# Édite .env avec les vrais identifiants
docker compose up -d --build
docker compose logs -f bot
```

Le conteneur écoute sur le port `3000` et les journaux de modération restent
conservés dans le volume Docker `bot_logs` après un redémarrage ou une mise à
jour (`docker compose down` ne supprime pas ce volume). Le pare-feu du serveur
doit autoriser le port `3000` depuis n8n. Comme le endpoint HTTP utilise un
secret, limite l'accès réseau à des machines de confiance ou passe par HTTPS.

Par sécurité, le conteneur n'a pas accès au socket Docker de l'hôte. Les
commandes Discord `/docker_ps` et `/docker_compose_up` ne fonctionneront donc
pas depuis ce déploiement sans accès supplémentaire au démon Docker. Ne monte
pas `/var/run/docker.sock` à moins d'accepter que toute compromission du bot
puisse donner le contrôle de l'hôte.
