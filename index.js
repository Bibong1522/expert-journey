const { 
  Client, 
  GatewayIntentBits, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  Events, 
  REST, 
  Routes 
} = require('discord.js');
require('dotenv').config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.GuildMessages
  ],
  partials: ['CHANNEL'] // needed to DM users
});

// ---------- REGISTER SLASH COMMAND ----------
const commands = [
  {
    name: 'verify',
    description: 'Verify yourself to get access to the server'
  }
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    console.log('Refreshing slash commands...');
    await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands }
    );
    console.log('Slash commands registered!');
  } catch (error) {
    console.error('Error registering slash commands:', error);
  }
})();

// ---------- BOT READY ----------
client.once(Events.ClientReady, () => {
  console.log(`✅ Bot is online as ${client.user.tag}`);
});

// ---------- DM NEW MEMBERS ----------
client.on(Events.GuildMemberAdd, async (member) => {
  try {
    console.log(`DEBUG: New member detected - ${member.user.tag}`);

    const dmEmbed = new EmbedBuilder()
      .setTitle('Hello!')
      .setDescription(
        'You must have the @Verified role to join this community.\n\nClick the green button below to verify yourself and get access.'
      )
      .setColor(0x00FF00);

    const verifyButton = new ButtonBuilder()
      .setLabel('Verify with RoVer')
      .setStyle(ButtonStyle.Success)
      .setCustomId('dm_verify_button');

    const helpButton = new ButtonBuilder()
      .setLabel('Need Help?')
      .setStyle(ButtonStyle.Link)
      .setURL('https://youtu.be/NBio9CaQqJs?si=ZGPE3axn4dFQKPnN');

    const row = new ActionRowBuilder().addComponents(verifyButton, helpButton);

    await member.send({ embeds: [dmEmbed], components: [row] });
    console.log(`✅ DM sent to ${member.user.tag}`);
  } catch (error) {
    console.log(`❗ Could not DM ${member.user.tag}: ${error}`);
  }
});

// ---------- INTERACTIONS ----------
client.on(Events.InteractionCreate, async (interaction) => {
  try {
    // --- Slash command /verify ---
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName === 'verify') {
        const embed = new EmbedBuilder()
          .setTitle('Welcome to Steal A Brainrot Rewards | ✨EVENT✨')
          .setDescription(
            'Click the green button below to **Verify with RoVer** and gain access to the rest of the server.'
          )
          .setColor(0x00FF00)
          .setTimestamp();

        const verifyButton = new ButtonBuilder()
          .setLabel('Verify with RoVer')
          .setStyle(ButtonStyle.Success)
          .setCustomId('server_verify_button');

        const helpButton = new ButtonBuilder()
          .setLabel('Need Help?')
          .setStyle(ButtonStyle.Link)
          .setURL('https://youtu.be/NBio9CaQqJs?si=ZGPE3axn4dFQKPnN');

        const row = new ActionRowBuilder().addComponents(verifyButton, helpButton);

        await interaction.reply({ embeds: [embed], components: [row] });
      }
    }

    // --- Button interactions (server or DM) ---
    if (interaction.isButton()) {
      const replyEmbed = new EmbedBuilder()
        .setColor(0x00FF00)
        .setDescription(
          `You are not verified with **RoVer!**\nYou can verify by going to\n**https://ro-verify-sabtraders.netlify.app/**`
        );

      await interaction.reply({ embeds: [replyEmbed], ephemeral: true });
      console.log(`DEBUG: Button clicked by ${interaction.user.tag}`);
    }
  } catch (error) {
    console.error('Error handling interaction:', error);
  }
});

client.login(process.env.TOKEN);