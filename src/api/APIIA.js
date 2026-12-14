import axios from 'axios';
import { readFileSync } from 'fs';
import path from 'path';
import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import { fileURLToPath } from 'url';

export const DEFAULT_SYSTEM_PROMPT = [
    "Tu es un assistant expert en veille concurrentielle et marketing local en France.",
    "Tes réponses doivent être concises, factuelles, structurées et directement actionnables.",
    "Réponds toujours en français."
].join(' ');

function resolveOpenRouterApiKey() {
    if (process.env.OPENROUTER_API_KEY) return process.env.OPENROUTER_API_KEY;
    const moduleDir = path.dirname(fileURLToPath(import.meta.url));
    const candidates = [
        path.resolve('.env'),
        path.resolve(moduleDir, '../../.env'),
    ];
    for (const envPath of candidates) {
        try {
            const envContent = readFileSync(envPath, 'utf-8');
            const match = envContent.match(/^\s*(?:export\s+)?OPENROUTER_API_KEY\s*=\s*(.+?)\s*$/m);
            if (match?.[1]) {
                return match[1].trim().replace(/^['"]|['"]$/g, '');
            }
        } catch {
            // .env absent à cet emplacement
        }
    }
    return '';
}

/**
 * Appelle le modèle DeepSeek via OpenRouter avec un prompt système (prompteur) et un prompt utilisateur.
 * @param {string} prompt - Instruction envoyée au modèle.
 * @param {object} [options]
 * @param {string} [options.systemPrompt=DEFAULT_SYSTEM_PROMPT] - Rôle / consigne système.
 * @param {number} [options.temperature=0.7]
 * @param {number} [options.maxTokens=1024]
 * @returns {Promise<string|null>} Réponse textuelle du modèle, ou null en cas d'erreur.
 */
export async function callDeepSeekV41Flash(
    prompt,
    { systemPrompt = DEFAULT_SYSTEM_PROMPT, temperature = 0.7, maxTokens = 1024 } = {}
) {
    const apiKey = resolveOpenRouterApiKey();
    if (!apiKey) {
        console.warn('⚠️ OPENROUTER_API_KEY manquant : appel IA ignoré.');
        return null;
    }

    const messages = [];
    if (systemPrompt) {
        messages.push({ role: 'system', content: systemPrompt });
    }
    messages.push({ role: 'user', content: prompt });

    try {
        const response = await axios.post(
            'https://openrouter.ai/api/v1/chat/completions',
            {
                model: 'deepseek/deepseek-v4.1-flash',
                messages,
                temperature,
                max_tokens: maxTokens,
            },
            {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': 'https://votre-site.com',
                    'X-Title': 'Analyse Concurrence App',
                },
            }
        );

        return response.data?.choices?.[0]?.message?.content || null;
    } catch (error) {
        console.error('Erreur OpenRouter :', error.response?.data || error.message);
        return null;
    }
}

/**
 * Construit le prompt structuré pour analyser la présence digitale d'un concurrent.
 */
export function buildCompetitorPrompt({
    enseigne,
    siteWeb,
    latestFacebookPost,
    latestInstagramPost,
}) {
    const fbSummary = latestFacebookPost
        ? `Facebook (${latestFacebookPost.likesCount ?? 0} j'aime, ${latestFacebookPost.commentsCount ?? 0} commentaires) : "${(latestFacebookPost.caption || '').slice(0, 300)}"`
        : 'Aucun post Facebook récent.';

    const igSummary = latestInstagramPost
        ? `Instagram (${latestInstagramPost.likesCount ?? 0} j'aime, ${latestInstagramPost.commentsCount ?? 0} commentaires) : "${(latestInstagramPost.caption || '').slice(0, 300)}"`
        : 'Aucun post Instagram récent.';

    return [
        `Résume en 3 à 4 phrases maximum la communication digitale de ce concurrent :`,
        `- Enseigne : ${enseigne}`,
        `- Site web : ${siteWeb || 'Non trouvé'}`,
        `- ${fbSummary}`,
        `- ${igSummary}`,
        `Indique son positionnement, son niveau d'engagement et un point clé à retenir pour un concurrent local.`,
    ].join('\n');
}

/**
 * Génère une synthèse concurrentielle à partir des données scrapées d'un concurrent.
 * @param {object} data
 * @returns {Promise<string|null>}
 */
export async function analyzeCompetitorSocials(data) {
    if (!data?.latestFacebookPost && !data?.latestInstagramPost && !data?.siteWeb) {
        return null;
    }
    const prompt = buildCompetitorPrompt(data);
    return callDeepSeekV41Flash(prompt, {
        systemPrompt: DEFAULT_SYSTEM_PROMPT,
        temperature: 0.5,
        maxTokens: 400,
    });
}

/**
 * Prompteur interactif en ligne de commande : node src/api/APIIA.js
 */
export async function startPrompter() {
    const rl = readline.createInterface({ input, output });
    console.log('🤖 Prompteur DeepSeek prêt (tapez "exit" pour quitter).\n');

    try {
        while (true) {
            const userPrompt = (await rl.question('Vous > ')).trim();
            if (!userPrompt) continue;
            if (userPrompt.toLowerCase() === 'exit' || userPrompt.toLowerCase() === 'quit') {
                break;
            }

            const reply = await callDeepSeekV41Flash(userPrompt);
            console.log(`\nIA > ${reply || 'Aucune réponse reçue.'}\n`);
        }
    } finally {
        rl.close();
    }
}

// Exécution directe en ligne de commande :
//   node src/api/APIIA.js
//   node src/api/APIIA.js "Votre prompt ici"
const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(currentFile)) {
    const cliPrompt = process.argv.slice(2).join(' ').trim();
    if (cliPrompt) {
        const reply = await callDeepSeekV41Flash(cliPrompt);
        console.log(reply || 'Aucune réponse reçue.');
    } else {
        await startPrompter();
    }
}
