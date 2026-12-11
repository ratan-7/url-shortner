import { findOriginalUrl } from "./redirect.service.js";
import { randomUUID } from "crypto";
import OutboxEvent from "../../infrastructure/queue/outbox.model.js";

const redirectUser = async (req, res) => {
  try {
    const { shortCode } = req.params;
    const { originalUrl, urlId } = await findOriginalUrl(shortCode);
    try {
      const eventId = randomUUID();
      await OutboxEvent.create({
        eventId,
        eventType: "click",
        payload: {
          eventId,
          urlId,
          referer: req.get("referer"),
          userAgent: req.get("user-agent"),
        },
      });
    } catch (outboxError) {
      console.error("Outbox event save failed:", outboxError.message);
    }
    return res.redirect(302, originalUrl);
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export { redirectUser };
