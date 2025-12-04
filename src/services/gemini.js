import { GoogleGenerativeAI } from "@google/generative-ai";

export const summarizeText = async (text, apiKey) => {
    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `Summarize the following video transcript or notes. 
    If timestamps are present in the text, include them in the summary. 
    Format the output as a structured list of key points.
    
    Text to summarize:
    ${text}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Error generating summary:", error);
        throw error;
    }
};
