const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || '';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export class AIService {
  static async expandScene(currentContent: string): Promise<string> {
    if (!currentContent.trim()) {
      return "Please write a starting sentence first so I know what to expand on!";
    }

    const systemPrompt = "You are a creative writing assistant for an interactive fiction game. The user will provide you with the current text of a scene. Your task is to write a short, engaging continuation of that scene (about 2-3 paragraphs). Do NOT write choices or options, just continue the narrative naturally from where it left off. Match the tone of the provided text.";
    
    const userPrompt = `Current scene text:\n"${currentContent}"\n\nPlease continue the story from here.`;

    try {
      const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.7,
          max_tokens: 500,
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Groq API Error:", errorData);
        throw new Error(errorData.error?.message || 'Failed to generate content');
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || '';
      
    } catch (error) {
      console.error("AI Service Error:", error);
      throw error;
    }
  }
}
