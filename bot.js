const mineflayer = require("mineflayer");

const HOST = process.env.MC_HOST;
const PORT = Number(process.env.MC_PORT || 25565);
const USERNAME = process.env.MC_USERNAME || "MentoBot";

let bot;
let reconnecting = false;

function createBot() {
    console.log(`Connecting to ${HOST}:${PORT} as ${USERNAME}...`);

    bot = mineflayer.createBot({
        host: HOST,
        port: PORT,
        username: USERNAME,
        auth: "offline",
        version: "1.21.11"
    });

    bot.once("spawn", () => {
        console.log("✅ Bot joined the server!");

        // Move occasionally so the bot stays active.
        setInterval(() => {
            if (!bot || !bot.entity) return;

            const yaw = Math.random() * Math.PI * 2;
            bot.look(yaw, 0, true);

            bot.setControlState("forward", true);

            setTimeout(() => {
                if (bot) bot.setControlState("forward", false);
            }, 1500);

        }, 30000);
    });

    bot.on("chat", (username, message) => {
        if (username === bot.username) return;

        if (message === "!ping") {
            bot.chat("Pong!");
        }
    });

    bot.on("kicked", reason => {
        console.log("⚠️ Bot kicked:", reason);
    });

    bot.on("error", err => {
        console.log("❌ Bot error:", err.message);
    });

    bot.on("end", () => {
        if (reconnecting) return;

        reconnecting = true;

        console.log("🔄 Disconnected. Reconnecting in 10 seconds...");

        setTimeout(() => {
            reconnecting = false;
            createBot();
        }, 10000);
    });
}

if (!HOST) {
    console.error("❌ MC_HOST environment variable is missing!");
    process.exit(1);
}

createBot();
