const fs = require('node:fs');
const path = require('node:path');

const userFile = path.join(__dirname, "../../log/user.json");
const pendingMutes = new Set();

function incrementUser(userId) {
  let users;
  try {
    users = JSON.parse(fs.readFileSync(userFile, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
    users = {};
  }

  if (typeof users !== 'object' || users === null || Array.isArray(users)) {
    throw new Error('Le fichier log/user.json doit contenir un objet JSON.');
  }

  users[userId] = (users[userId] || 0) + 1;
  fs.writeFileSync(userFile, JSON.stringify(users, null, 2), 'utf8');

  return users[userId];
}

async function checkUser(member, count, notificationChannel) {
  if (count < 3) return;

  const muteKey = `${member.guild.id}:${member.id}`;
  if (pendingMutes.has(muteKey)) return;

  const muteRole = member.guild.roles.cache.find(role => role.name === "Muted");
  if (muteRole && member.roles.cache.has(muteRole.id)) return;

  pendingMutes.add(muteKey);
  try {
    await MuteUser(member, muteRole);
    await notificationChannel.send(
      `🔇 <@${member.id}> a été muté après ${count} avertissements.`
    );
  } finally {
    pendingMutes.delete(muteKey);
  }
}

async function MuteUser(member, existingRole) {
  const muteRole = existingRole || await member.guild.roles.create({
    name: "Muted",
    permissions: []
  });

  for (const channel of member.guild.channels.cache.values()) {
    await channel.permissionOverwrites.edit(muteRole, {
      SendMessages: false,
      SendMessagesInThreads: false,
      CreatePublicThreads: false,
      CreatePrivateThreads: false,
      AddReactions: false,
      Connect: false,
      Speak: false
    });
  }

  await member.roles.add(muteRole);
}

module.exports = { incrementUser, checkUser, MuteUser };