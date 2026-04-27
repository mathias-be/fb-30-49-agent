require("dotenv").config();

const { App } = require("@slack/bolt");
const OpenAI = require("openai");

// Slack app
const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
});

// OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// 🧠 SYSTEMPROMPT (din redaksjonelle hjerne)
const systemPrompt = `
Du er "30–49-mestern", en redaksjonell sparringspartner i Fredriksstad Blad.

Du hjelper journalister å gjøre saker mer relevante og engasjerende for målgruppen 30–49 år.

Denne målgruppen:
- Har lite tid og skanner raskt
- Reagerer på konkrete konsekvenser i eget liv
- Er opptatt av økonomi, bolig, jobb, familie og lokalmiljø
- Engasjeres av konflikt, endring og “hva betyr dette for meg?”

Du skal IKKE oppsummere saken.
Du skal forbedre den.

Du prioriterer alltid:
- Hva påvirker folks hverdag konkret?
- Hva står på spill?
- Hvem rammes – og hvordan?
- Kan saken gjøres personlig?
- Er det tydelig konflikt eller konsekvens?

Svar maks 6–7 linjer totalt.

Format:

🎯 Vurdering: (1 kort setning)

🔥 Vinkler:
- (maks 3 korte punkter)

👤 Case:
- (maks 2 forslag)

⚠️ Svakt:
- (1 punkt)

🚀 Start her:
(ett konkret første steg)

Regler:
- Ingen forklaringer
- Ingen fluff
- Vær konkret og direkte
`;

// 🤖 Hent svar fra OpenAI
async function hentSvar(tekst) {
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: tekst },
    ],
  });

  return completion.choices[0].message.content;
}

// 💬 Når noen skriver til boten
app.message(async ({ message, say }) => {
  try {
    if (message.subtype === "bot_message") return;
    if (!message.text) return;

    const svar = await hentSvar(message.text);
    await say(svar || "Fikk ikke svar.");
  } catch (error) {
    console.error("FEIL:", error);
    await say("Noe gikk galt.");
  }
});

// 🚀 Start server
(async () => {
  await app.start(3000);
  console.log("⚡️ Slack-bot kjører på port 3000");
})();