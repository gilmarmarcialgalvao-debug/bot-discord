const { Client, GatewayIntentBits, AuditLogEvent } = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildModeration
  ]
});

// ===== IDS DOS CANAIS =====

const BAN_LOG = "1474848728908173425";
const KICK_LOG = "1474848758284943401";
const TIMEOUT_LOG = "1474848965219582235";
const UNBAN_LOG = "1474850315932274862";

// ===========================

client.once("ready", () => {
  console.log(`Bot online como ${client.user.tag}`);
});

// 🔴 BAN
client.on("guildBanAdd", async (ban) => {
  const canal = ban.guild.channels.cache.get(BAN_LOG);
  if (!canal) return;

  const logs = await ban.guild.fetchAuditLogs({
    type: AuditLogEvent.MemberBanAdd,
    limit: 1
  });

  const entry = logs.entries.first();
  const executor = entry?.executor;

  canal.send(`🚫 ${ban.user.tag} foi banido por ${executor ? executor.tag : "Desconhecido"}`);
});

// 🟢 UNBAN
client.on("guildBanRemove", async (ban) => {
  const canal = ban.guild.channels.cache.get(UNBAN_LOG);
  if (!canal) return;

  canal.send(`✅ ${ban.user.tag} foi desbanido`);
});

// 🟠 KICK
client.on("guildMemberRemove", async (member) => {
  const canal = member.guild.channels.cache.get(KICK_LOG);
  if (!canal) return;

  const logs = await member.guild.fetchAuditLogs({
    type: AuditLogEvent.MemberKick,
    limit: 1
  });

  const entry = logs.entries.first();

  if (!entry) return;

  const { executor, target } = entry;

  if (target.id === member.id) {
    canal.send(`👢 ${member.user.tag} foi kickado por ${executor.tag}`);
  }
});

// 🔵 TIMEOUT
client.on("guildMemberUpdate", async (oldMember, newMember) => {
  const canal = newMember.guild.channels.cache.get(TIMEOUT_LOG);
  if (!canal) return;

  if (!oldMember.communicationDisabledUntil && newMember.communicationDisabledUntil) {
    const logs = await newMember.guild.fetchAuditLogs({
      type: AuditLogEvent.MemberUpdate,
      limit: 1
    });

    const entry = logs.entries.first();
    const executor = entry?.executor;

    canal.send(`⏳ ${newMember.user.tag} recebeu timeout por ${executor ? executor.tag : "Desconhecido"}`);
  }
});

client.login(process.env.TOKEN);
