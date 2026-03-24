// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
const PORT = 3001;

// Middleware — these two lines let your frontend talk to this server
app.use(cors());
app.use(express.json());

// Set up the Anthropic client using your API key from .env
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// A simple test route — visit http://localhost:3001 to confirm it's running
app.get('/', (req, res) => {
  res.json({ message: 'MoodBoard AI server is running!' });
});

// The main route — your frontend will POST a mood here and get back suggestions
app.post('/api/mood', async (req, res) => {
  const { mood } = req.body;

  // Basic validation — make sure a mood was actually sent
  if (!mood) {
    return res.status(400).json({ error: 'Please provide a mood.' });
  }

  try {
    // Call the Anthropic API
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `I'm feeling: "${mood}"
          
Please respond with ONLY a JSON object (no extra text) in this exact format:
{
  "playlist_vibe": "A one-sentence description of the perfect music vibe for this mood",
  "songs": ["Song 1 - Artist", "Song 2 - Artist", "Song 3 - Artist"],
  "activities": ["Activity 1", "Activity 2", "Activity 3"],
  "affirmation": "A short, warm sentence for someone feeling this way",
  "color": "#hexcode"
}

The color should match the emotional tone of the mood.`,
        },
      ],
    });

    // The AI response comes back as text — we parse it into JSON
    const content = message.content[0];
    const rawText = content.type === 'text' ? content.text : JSON.stringify(content);
    const cleaned = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(cleaned);

    res.json(parsed);
  } catch (error) {
    console.error('Error calling Anthropic:', error);
    res.status(500).json({ error: 'Something went wrong. Check your API key.' });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});