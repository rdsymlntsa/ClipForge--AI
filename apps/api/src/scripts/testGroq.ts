import "dotenv/config";
import groq from "../config/groq.js";

const testGroq = async () => {
  try {
    console.log("Sending request to Groq...");

    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        {
          role: "user",
          content: "Reply with exactly: Groq connection successful!",
        },
      ],
    });

    console.log("Groq response:", response.choices[0]?.message?.content);
  } catch (error) {
    console.error("Groq API error:", error);
  }
};

testGroq();
