"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const baseUrl = process.env.API_URL ?? "http://localhost:3000";
const stationId = process.env.STATION_ID ?? "station-01";
const apiKey = process.env.STATION_API_KEY;
let foodLevel = Number(process.env.SIMULATOR_FOOD_LEVEL ?? 75);
if (!apiKey)
    throw new Error("STATION_API_KEY is required");
async function poll() {
    const response = await fetch(`${baseUrl}/api/stations/${stationId}/commands/pending`, {
        headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!response.ok)
        throw new Error(`Command poll failed: ${response.status}`);
    const commands = await response.json();
    for (const command of commands) {
        const canDispense = command.type !== "food" || foodLevel > 0;
        if (canDispense && command.type === "food")
            foodLevel = Math.max(0, foodLevel - command.grams / 50);
        await fetch(`${baseUrl}/api/stations/${stationId}/commands/${command.id}/ack`, {
            method: "POST",
            headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({
                status: canDispense ? "executed" : "failed",
                gramsDispensed: canDispense ? command.grams : 0,
                error: canDispense ? undefined : "Simulator hopper is empty",
            }),
        });
        console.log(`Simulator ${canDispense ? "executed" : "failed"} ${command.id}; food=${foodLevel.toFixed(1)}%`);
    }
}
console.log(`Polling ${stationId} at ${baseUrl}`);
setInterval(() => void poll().catch((error) => console.error("Simulator poll error:", error)), 7000);
void poll();
