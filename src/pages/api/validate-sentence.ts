import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "~/env.mjs";
import { type NextApiRequest, type NextApiResponse } from "next";

const model = env.GOOGLE_GENERATIVE_AI_API_KEY
    ? new GoogleGenerativeAI(env.GOOGLE_GENERATIVE_AI_API_KEY).getGenerativeModel({ model: "gemini-2.5-flash" })
    : null;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "POST") {
        return res.status(405).json({ message: "Method not allowed" });
    }

    const { targetWord, userSentence } = req.body as { targetWord: string; userSentence: string };

    if (!targetWord || !userSentence) {
        return res.status(400).json({ message: "Missing targetWord or userSentence" });
    }

    if (!model) {
        const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        const includesTarget = normalize(userSentence).includes(normalize(targetWord));
        const hasEnoughWords = userSentence.trim().split(/\s+/).length >= 3;
        const valid = includesTarget && hasEnoughWords;

        return res.status(200).json({
            valid,
            reason: valid
                ? "Offline check: your sentence includes the target word and has at least three words. Grammar is not automatically checked in free mode."
                : "Offline check: include the target word and write a sentence of at least three words. Grammar is not automatically checked in free mode.",
            ...(valid ? { followUpQuestion: "¿Puedes decir un poco más sobre eso?" } : {}),
        });
    }

    try {
        const prompt = `Analyze the following Spanish sentence: "${userSentence}". 
    Does it correctly use the word "${targetWord}" (or a valid conjugation/variation of it) AND is the sentence grammatically correct Spanish?
    If it is valid, also generate a simple, contextual follow-up question in Spanish related to the sentence.
    Respond ONLY with a JSON object in this format: { "valid": boolean, "reason": "string explanation in English", "followUpQuestion": "string (optional, only if valid)" }`;

        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text().trim();

        // Clean up potential markdown code blocks if the model adds them
        const jsonStr = text.replace(/^```json\n|\n```$/g, "");

        const validationResult = JSON.parse(jsonStr) as { valid: boolean; reason: string; followUpQuestion?: string };

        return res.status(200).json(validationResult);
    } catch (error) {
        console.error("Error validating sentence:", error);
        return res.status(500).json({ message: "Internal server error", valid: false, reason: "Failed to validate." });
    }
}
