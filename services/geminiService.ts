

import { GoogleGenAI, Type, Modality } from "@google/genai";
import { JourneyData, StageData, CardData } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const findSimilarStageInJourney = async (journey: JourneyData, newStageName: string) => {
  const model = 'gemini-2.5-flash';
  const stageTitles = journey.stages.map(s => s.title).join(', ');
  const prompt = `Analyze the service journey titled "${journey.title}" which has the following stages: [${stageTitles}].
  A user wants to create a new stage called "${newStageName}".
  1. Is there an existing stage that is semantically similar or potentially redundant? If so, provide its title and a brief reason.
  2. Based on common service design patterns for a stage like "${newStageName}", suggest up to 3 relevant action card titles that could be included in it.

  Provide your response as a JSON object.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isSimilar: { type: Type.BOOLEAN, description: 'Whether a similar stage exists.' },
            similarStageTitle: { type: Type.STRING, description: 'The title of the similar stage, if any.' },
            reason: { type: Type.STRING, description: 'The reason for the similarity.' },
            suggestedActions: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'A list of suggested action card titles.' },
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error finding similar stage:", error);
    return null;
  }
};

export const getCardSuggestions = async (stage: StageData, card: CardData) => {
  const model = 'gemini-2.5-flash';
  const prompt = `Analyze this action within a service journey. 
  Stage: "${stage.title}". 
  Action Title: "${card.title}".
  Current description: "${card.description}".
  1. Suggest a clearer, more objective title (max 5 words).
  2. Suggest a more detailed description (max 25 words).
  3. Suggest 3 common actors for this action.
  4. Suggest 3 common touchpoints for this action.
  5. Based on the title and description, suggest a one-word sentiment (e.g., 'Frustration', 'Satisfaction').
  6. Suggest an appropriate emoji for this sentiment.
  7. Provide a concise "Insight Summary" (max 2 sentences) highlighting potential customer impacts or areas for improvement.

  Provide your response as a JSON object.`;
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedTitle: { type: Type.STRING },
            suggestedDescription: { type: Type.STRING },
            suggestedActors: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedTouchpoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedSentiment: { type: Type.STRING },
            suggestedEmoji: { type: Type.STRING },
            insightSummary: { type: Type.STRING },
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error getting card suggestions:", error);
    return null;
  }
};

export const getJourneyInsights = async (journey: JourneyData) => {
  const model = 'gemini-2.5-pro';
  const prompt = `You are a service design expert. Analyze the following service journey data: ${JSON.stringify(journey)}. Provide a comprehensive analysis in Markdown format. Identify and list potential issues such as: 
  - Redundant or missing actors across the journey. 
  - Gaps in the journey (stages with no actions). 
  - Incoherent emotional sentiment flow (e.g., a negative action in an otherwise positive stage). 
  - General recommendations for improving the clarity and effectiveness of the journey. 
  Be concise and provide actionable advice. Use headings and bullet points.`;

  try {
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
  } catch (error) {
    console.error("Error getting journey insights:", error);
    return "Could not retrieve AI insights at this time.";
  }
};

export const getCardConfigSuggestion = async (journeyTitle: string) => {
    const model = 'gemini-2.5-flash';
    const prompt = `For a service journey map titled "${journeyTitle}", which fields on the action cards are most important to display for a clear overview?
    Respond with a JSON object with boolean values for 'showActors', 'showSentiment', 'showTouchpoints', 'showMedia'.`;
    
    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        showActors: { type: Type.BOOLEAN },
                        showSentiment: { type: Type.BOOLEAN },
                        showTouchpoints: { type: Type.BOOLEAN },
                        showMedia: { type: Type.BOOLEAN },
                    }
                }
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error getting card config suggestions:", error);
        return null;
    }
}

export const generateImage = async (prompt: string): Promise<string | null> => {
    const model = 'imagen-4.0-generate-001';
    try {
        const response = await ai.models.generateImages({
            model,
            prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: '1:1',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        }
        
        console.warn("No image data found in Imagen response.");
        return null;
    } catch (error) {
        console.error("Error generating image:", error);
        return null;
    }
};

export const editImage = async (base64ImageData: string, prompt: string): Promise<string | null> => {
    const model = 'gemini-2.5-flash-image';
    
    const parts = base64ImageData.split(',');
    const mimeType = parts[0].match(/:(.*?);/)?.[1] || 'image/png';
    const cleanBase64 = parts.length > 1 ? parts[1] : parts[0];

    try {
        // FIX: The explicit Blob type from @google/genai can cause conflicts with the native DOM Blob type.
        // It's safer to let TypeScript infer the type from the object literal.
        const inlineData = {
            mimeType: mimeType,
            data: cleanBase64,
        };
        const imagePart = {
            inlineData,
        };
        const textPart = { text: prompt };

        const response = await ai.models.generateContent({
            model,
            // The 'contents' property for multimodal requests should be a single Content object.
            contents: {
                parts: [imagePart, textPart],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
        console.warn("No image data found in Gemini edit response.");
        return null;
    } catch (error) {
        console.error("Error editing image:", error);
        return null;
    }
};

export const getCardInsight = async (card: CardData, stage: StageData) => {
  const model = 'gemini-2.5-flash';
  const prompt = `As a service design expert, provide a concise, actionable insight for the following user action. Focus on potential friction points or opportunities for improvement.
  
  - Stage: "${stage.title}"
  - Action: "${card.title}"
  - Description: "${card.description}"
  - Sentiment: ${card.sentiment}
  - User Observations/Quotes: "${card.observations || 'None'}"
  
  Consider the user observations/quotes carefully as they represent direct voice-of-customer data. If the user reports pain points, prioritize those.
  
  Keep the insight to 2-3 sentences. Format as simple text.`;

  try {
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
  } catch (error) {
    console.error("Error getting card insight:", error);
    return "Could not retrieve AI insight at this time.";
  }
};

export const enhanceCardInfo = async (card: CardData, journey: JourneyData) => {
  const model = 'gemini-2.5-pro';
  const prompt = `You are a service design expert with access to historical data from thousands of customer journeys. A user has provided the following action card. Enhance it with more detail based on common patterns and best practices.
  
  - Journey Title: "${journey.title}"
  - Current Card: ${JSON.stringify(card)}
  
  Provide a JSON object with your suggested enhancements for:
  - 'title' (make it more user-centric)
  - 'description' (add detail about what the user or system does)
  - 'actors' (suggest one or two additional relevant actors)
  - 'touchpoints' (suggest one or two additional relevant touchpoints)

  Your response MUST be a JSON object with these keys. Only include suggestions, not the original values.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            actors: { type: Type.ARRAY, items: { type: Type.STRING } },
            touchpoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error enhancing card info:", error);
    return null;
  }
};

export const compareCardData = async (card: CardData, journey: JourneyData) => {
  const model = 'gemini-2.5-pro';
  const prompt = `You are a service design expert. A user wants to compare an action from their journey map ("${journey.title}") with similar actions from other journeys you have seen.
  
  - Action to Analyze:
    - Title: "${card.title}"
    - Description: "${card.description}"
    - Actors: ${card.actors.join(', ')}
    - Sentiment: ${card.sentiment}

  Based on this, provide a comparison in Markdown format.
  1.  **Identify a common alternative or similar action** you've seen in other journeys (e.g., "Onboarding Kick-off Call" instead of just "Presentation to Team").
  2.  **Compare the actors and touchpoints.** Are they typical? What's often different?
  3.  **Analyze the sentiment.** Is "${card.sentiment}" a common sentiment for this type of action? Why or why not?
  4.  Provide a concluding **"Key Difference"** in one sentence.

  Use headings and bullet points for clarity.`;

  try {
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
  } catch (error) {
    console.error("Error comparing card data:", error);
    return "Could not compare card data at this time.";
  }
};

export const getStageInsight = async (stage: StageData, cards: CardData[]) => {
  const model = 'gemini-2.5-flash';
  const cardTitles = cards.map(c => c.title).join(', ');
  const prompt = `As a service design expert, provide a concise, actionable insight for the following journey stage. Focus on its overall purpose, cohesion, and potential customer friction points based on its actions.
  
  - Stage: "${stage.title}"
  - Actions: ${cardTitles || 'Nenhuma ação definida'}
  
  Keep the insight to 2-3 sentences. Format as simple text.`;

  try {
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
  } catch (error) {
    console.error("Error getting stage insight:", error);
    return "Could not retrieve AI insight for this stage at this time.";
  }
};

export const enhanceStageInfo = async (stage: StageData, journey: JourneyData) => {
  const model = 'gemini-2.5-pro';
  const prompt = `You are a service design expert. A user has provided the following stage from their journey map. Enhance it with more detail based on common patterns and best practices.
  
  - Journey Title: "${journey.title}"
  - Current Stage Title: "${stage.title}"
  - Actions in stage: ${stage.cardIds.length > 0 ? stage.cardIds.map(id => journey.cards[id].title).join(', ') : 'Nenhuma'}
  
  Provide a JSON object with your suggested enhancements for:
  - 'title' (make it more descriptive or user-centric)
  - 'newActions' (suggest titles for up to 2 new, relevant actions for this stage)

  Your response MUST be a JSON object with these keys. Only include suggestions.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            newActions: { type: Type.ARRAY, items: { type: Type.STRING } },
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error enhancing stage info:", error);
    return null;
  }
};

export const compareStageData = async (stage: StageData, journey: JourneyData) => {
  const model = 'gemini-2.5-pro';
  const cardTitles = stage.cardIds.map(id => journey.cards[id].title).join(', ');
  const prompt = `You are a service design expert. A user wants to compare a stage from their journey map ("${journey.title}") with common industry patterns.
  
  - Stage to Analyze:
    - Title: "${stage.title}"
    - Actions: ${cardTitles || 'Nenhuma'}

  Based on this, provide a comparison in Markdown format.
  1.  **Analyze the stage's purpose.** Is the title clear? What is its typical role in a journey?
  2.  **Evaluate its cohesion.** Do the actions listed logically belong together?
  3.  **Identify potential gaps.** What common actions are missing from this stage?
  4.  Provide a concluding **"Key Recommendation"** in one sentence.

  Use headings and bullet points for clarity.`;

  try {
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
  } catch (error) {
    console.error("Error comparing stage data:", error);
    return "Could not compare stage data at this time.";
  }
};

export const generateJourneyReport = async (journey: JourneyData) => {
  // Switched to gemini-2.5-flash for speed. gemini-3-pro-preview was causing timeouts/loops.
  const model = 'gemini-2.5-flash';
  
  // Construct the full context
  const fullContext = {
    title: journey.title,
    stages: journey.stages.map(stage => {
      return {
        name: stage.title,
        insight: stage.insight || "Sem insight registrado.",
        actions: stage.cardIds.map(cardId => {
          const card = journey.cards[cardId];
          return {
            title: card.title,
            description: card.description,
            insight: card.insight || "Sem insight registrado.",
            observations: card.observations || "Sem observações."
          };
        })
      };
    })
  };

  const prompt = `
    Atue como um Designer com PHD em Service Design.
    Analise a jornada e gere um relatório estruturado em JSON para um PDF.
    
    Dados: ${JSON.stringify(fullContext)}

    Instruções:
    1. CABEÇALHO: Título da jornada e descrição lúdica/profissional (contexto, usuário).
    2. ETAPAS: Nome e interpretação criativa do que a etapa significa (seja conciso, max 2 frases).
    3. AÇÕES: Nome, interpretação da ação (explique o 'porquê' da ação de forma resumida, max 2 frases) e insights contextuais (max 1 frase).

    Tom: Claro, Didático, Lúdico, Profissional.
    
    Responda APENAS JSON:
    {
      "header": { "title": "string", "description": "string" },
      "stages": [
        {
          "name": "string",
          "interpretation": "string",
          "actions": [
            { "name": "string", "description": "string", "insight": "string" }
          ]
        }
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            header: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING }
              }
            },
            stages: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  interpretation: { type: Type.STRING },
                  actions: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        description: { type: Type.STRING },
                        insight: { type: Type.STRING }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error generating journey report:", error);
    return null;
  }
};