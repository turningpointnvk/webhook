import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.send("WhatsApp Webhook Running ✔️");
});

/*
|--------------------------------------------------------------------------
| STEP 1: VERIFY WEBHOOK (Meta GET Request)
|--------------------------------------------------------------------------
*/
app.get("/webhook", (req, res) => {
  const VERIFY_TOKEN = process.env.META_VERIFY_TOKEN;

  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode && token === VERIFY_TOKEN) {
    console.log("Webhook verified successfully ✔️");
    return res.status(200).send(challenge);
  }

  return res.status(403).send("Verification failed");
});

/*
|--------------------------------------------------------------------------
| STEP 2: RECEIVE WEBHOOK EVENTS (Meta POST Request)
|--------------------------------------------------------------------------
*/
app.post("/webhook", (req, res) => {
  console.log("📩 Incoming WhatsApp Webhook:");
  console.log(JSON.stringify(req.body, null, 2));

  // Your OTP sent status will show here
  if (req.body.entry) {
    const changes = req.body.entry[0].changes[0];
    const value = changes.value;

    /// STATUS CALLBACK
    if (value.statuses) {
      value.statuses.forEach((status) => {
        console.log(
          `📡 Status: ${status.status} | Message ID: ${status.id} | Timestamp: ${status.timestamp}`
        );
      });
    }

    /// USER MESSAGE (optional)
    if (value.messages) {
      value.messages.forEach((msg) => {
        console.log(
          `💬 User message: ${msg.text?.body || "(non-text message)"}`
        );
      });
    }
  }

  res.sendStatus(200);
});

// Start server
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`🚀 Webhook running on port ${port}`));
