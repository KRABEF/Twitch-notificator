require("dotenv").config();
const axios = require("axios");
const fs = require("fs");

async function updateToken() {
  const clientId = process.env.TWITCH_CLIENT_ID;
  const clientSecret = process.env.TWITCH_CLIENT_SECRET;

  try {
    const response = await axios.post(
      "https://id.twitch.tv/oauth2/token",
      new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "client_credentials",
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    const token = response.data.access_token;

    let envContent = "";
    if (fs.existsSync(".env")) {
      envContent = fs.readFileSync(".env", "utf8");
    }

    if (envContent.includes("TWITCH_ACCESS_TOKEN=")) {
      envContent = envContent.replace(
        /TWITCH_ACCESS_TOKEN=.*/,
        `TWITCH_ACCESS_TOKEN=${token}`
      );
    } else {
      envContent += `\nTWITCH_ACCESS_TOKEN=${token}`;
    }

    fs.writeFileSync(".env", envContent);
    console.log("Токен успешно обновлен");
  } catch (error) {
    if (error.response) {
      console.log(
        "Ошибка API:",
        error.response.status,
        error.response.data.message
      );
    } else {
      console.log("Ошибка сети:", error.message);
    }
  }
}

updateToken();
