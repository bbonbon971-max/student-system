import OpenAI from "openai";
import axios from "axios";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export default async function handler(req, res) {
  try {

    const { imageUrl } = req.body;

    const ai = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: "هل هذه بطاقة طالب جامعي؟ أجب نعم أو لا فقط" },
            { type: "image_url", image_url: { url: imageUrl } }
          ]
        }
      ]
    });

    const answer = ai.choices[0].message.content.toLowerCase();

    if (!answer.includes("نعم")) {
      return res.json({ status: "rejected" });
    }

    const code = "STUDENT-" + Math.random().toString(36).substring(2, 7).toUpperCase();

    await axios.post(
      "https://YOURSTORE.myshopify.com/admin/api/2025-01/discount_codes.json",
      {
        discount_code: {
          code,
          value: 15,
          type: "percentage"
        }
      },
      {
        headers: {
          "X-Shopify-Access-Token": process.env.SHOPIFY_TOKEN,
          "Content-Type": "application/json"
        }
      }
    );

    return res.json({
      status: "approved",
      code
    });

  } catch (err) {
    return res.json({ status: "error", error: err.message });
  }
}