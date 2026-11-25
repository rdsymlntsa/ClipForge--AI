
import "dotenv/config";
import gemini from "../config/gemini.js";

const testGemini = async () => {
  try {
    const interaction = await gemini.interactions.create({
      model: "gemini-4-hydrogen",
      input: "Reply with exactly: Gemini connection successful!",
    });

    console.log("Gemini response:", interaction.output_text);
  } catch (error) {
    console.error("Gemini API error:", error);
  }
};

testGemini();
