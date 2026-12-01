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

    const { question, answer } = req.body as { question: string; answer: string };

    if (!question || !answer) {
        return res.status(400).json({ message: "Missing question or answer" });
    }

    if (!model) {
        const valid = answer.trim().split(/\s+/).length >= 2;
        return res.status(200).json({
            valid,
            feedback: valid
                ? "Offline check: your answer is complete enough to practice. Grammar is not automatically checked in free mode."
                : "Try answering with at least two words. Grammar is not automatically checked in free mode.",
        });
    }

    try {
        const prompt = `The user was asked this question in Spanish: "${question}".
        They answered: "${answer}".
        Is this a grammatically correct and relevant answer in Spanish?
        Respond ONLY with a JSON object in this format: { "valid": boolean, "feedback": "string explanation in English" }`;

        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text().trim();

        // Clean up potential markdown code blocks
        const jsonStr = text.replace(/^```json\n|\n```$/g, "");

        const validationResult = JSON.parse(jsonStr) as { valid: boolean; feedback: string };

        return res.status(200).json(validationResult);
    } catch (error) {
        console.error("Error validating answer:", error);
        return res.status(500).json({ message: "Internal server error", valid: false, feedback: "Failed to validate." });
    }
}
