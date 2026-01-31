require("dotenv").config();
const axios = require("axios");

const config = {
  twitch: {
    clientId: process.env.TWITCH_CLIENT_ID,
    accessToken: process.env.TWITCH_ACCESS_TOKEN,
    channelName: process.env.TWITCH_CHANNEL_NAME,
  },
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN,
    channelId: process.env.TELEGRAM_CHANNEL_ID,
  },
};

// Stream status messages
const messages = {
  online:
    `<b>Уведомление о стриме</b> {emoji}\n<b>Тайтл:</b> {title}\n<b>Игра:</b> {game}\nhttps://twitch.tv/{channel}`.trim(),
  offline: "<b>Мисклик. Стрим офлайн!</b>",
};

const twitchHeaders = {
  "Client-ID": config.twitch.clientId,
  Authorization: `Bearer ${config.twitch.accessToken}`,
};

async function getStreamInfo() {
  try {
    const response = await axios.get(
      `https://api.twitch.tv/helix/streams?user_login=${config.twitch.channelName}`,
      {
        headers: twitchHeaders,
        timeout: 10000,
      }
    );
    return response.data.data[0] || null;
  } catch (error) {
    console.error("Error getting data from Twitch:", error.message);
    return null;
  }
}

async function sendTelegramMessage(message) {
  try {
    await axios.post(
      `https://api.telegram.org/bot${config.telegram.botToken}/sendMessage`,
      {
        chat_id: config.telegram.channelId,
        text: message,
        parse_mode: "HTML",
      },
      {
        timeout: 10000,
      }
    );
    console.log("The notification has been sent");
    return true;
  } catch (error) {
    console.error("Error sending a massage to Telegram:", error.message);
    return false;
  }
}

function getRandomEmojis(count = 3) {
  const emojiRanges = [
    [0x1f600, 0x1f64f], // Emoticons (128512-128591)
    [0x1f300, 0x1f5ff], // Misc Symbols and Pictographs (127744-128511)
    [0x1f680, 0x1f6ff], // Transport and Map Symbols (128640-128767)
    [0x2600, 0x26ff], // Misc Symbols (9728-9983)
    [0x1f900, 0x1f9ff], // Supplemental Symbols and Pictographs (129280-129535)
  ];

  const result = [];

  for (let i = 0; i < count; i++) {
    let attempts = 0;
    let emojiChar;

    const range = emojiRanges[Math.floor(Math.random() * emojiRanges.length)];
    const codePoint =
      Math.floor(Math.random() * (range[1] - range[0] + 1)) + range[0];
    emojiChar = String.fromCodePoint(codePoint);
    attempts++;

    result.push(emojiChar);
  }

  return result.join("");
}

async function checkAndNotify() {
  const streamInfo = await getStreamInfo();
  let message;
  if (streamInfo) {
    console.log("Stream online");
    message = messages.online
      .replace("{emoji}", getRandomEmojis(5))
      .replace("{title}", streamInfo.title)
      .replace("{game}", streamInfo.game_name)
      .replace("{channel}", config.twitch.channelName);
  } else {
    console.log("Stream offline");
    message = messages.offline;
  }
  await sendTelegramMessage(message);
}

checkAndNotify()
  .then(() => {
    process.exit(0);
  })
  .catch(() => {
    process.exit(1);
  });
