import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Server-side Gemini API route for AI Condolence Assistant
  app.post('/api/condolence', async (req, res) => {
    const {
      deceasedName,
      houseName,
      faith,
      language,
      relationship,
      tone,
      senderName,
    } = req.body ?? {};

    if (!deceasedName || typeof deceasedName !== 'string') {
      res.status(400).json({ error: 'Deceased name is required.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Gemini API key is not configured on this server. You can use the curated offline templates right below.',
        code: 'API_KEY_UNAVAILABLE',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const languageLabel =
        language === 'ml' ? 'Malayalam (മലയാളം)' : language === 'hi' ? 'Hindi (हिन्दी)' : 'English';

      const prompt = [
        `Write one deeply dignified, heartfelt condolence message in ${languageLabel}.`,
        `Deceased Name: ${deceasedName}`,
        houseName ? `House Name (Veettu Peru): ${houseName}` : '',
        `Cultural/Faith context: ${faith || 'secular'} (Kerala tradition)`,
        `Relationship of sender: ${relationship || 'Well-wisher'}`,
        `Tone: ${tone || 'Solemn & Respectful'}`,
        senderName ? `Sender name to sign off subtly if natural: ${senderName}` : '',
        'Keep it between 2 and 4 sentences. Avoid clichés, emojis, or exclamation marks. Return only the message text with no quotes or markdown.',
      ]
        .filter(Boolean)
        .join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: prompt,
        system_instruction:
          'You compose deeply respectful, culturally authentic Kerala obituary condolence messages in English, Malayalam, or Hindi. Maintain serene, dignified language appropriate for grieving families.',
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        res.status(502).json({ error: 'Unable to draft a condolence message right now.' });
        return;
      }

      res.json({ message: text, source: 'gemini' });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to reach Gemini API.';
      res.status(502).json({ error: message, code: 'UPSTREAM_ERROR' });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kerala Obituary Portal running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
