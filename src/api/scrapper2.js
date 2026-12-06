import 'dotenv/config';
import { ApifyClient } from 'apify-client';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const client = new ApifyClient({
    token: process.env.APIFY_TOKEN,
});

// 1. Liste des entreprises à traiter (tu peux en ajouter autant que tu veux)
const entreprises = [
    { nom: "bioburger", siren: "830965315" },
    { nom: "big mamma", siren: "808762140" }
];

const OUTPUT_PATH = path.resolve('public/data/resultats-entreprises.json');

// On charge le fichier existant une seule fois avant la boucle
let existing = {};
try {
    existing = JSON.parse(await fs.readFile(OUTPUT_PATH, 'utf-8'));
} catch {
    existing = {};
}

// 2. On lance la boucle pour traiter chaque entreprise une par une
for (const entreprise of entreprises) {
    let nom_entreprise = entreprise.nom;
    const TARGET_SIREN = entreprise.siren;
    const TARGET_ENSEIGNE = nom_entreprise.toUpperCase();

    console.log(`\n========================================`);
    console.log(`🔍 Recherche pour : ${TARGET_ENSEIGNE}`);
    console.log(`========================================`);

    // --- ÉTAPE 1 : RECHERCHE GOOGLE ---
    const input1 = {
        "queries": nom_entreprise,
        "maxPagesPerQuery": 1,
        "geminiSearch": { "enableGemini": false },
        "perplexitySearch": { "enablePerplexity": false, "returnImages": false, "returnRelatedQuestions": false },
        "chatGptSearch": { "enableChatGpt": false },
        "copilotSearch": { "enableCopilot": false },
        "maximumLeadsEnrichmentRecords": 0
    };

    const run1 = await client.actor("apify/google-search-scraper").call(input1);
    // Attention : Apify renvoie toujours "items", on le renomme "items1" avec ":"
    const { items: items1 } = await client.dataset(run1.defaultDatasetId).listItems();

    let urlSiteOfficiel = null;

    if (items1.length > 0 && items1[0].organicResults.length > 0) {
        // On récupère le tout premier lien trouvé sur Google
        urlSiteOfficiel = items1[0].organicResults[0].url;
        console.log(`🌐 Site officiel trouvé : ${urlSiteOfficiel}`);
    } else {
        console.log(`❌ Aucun site trouvé pour ${nom_entreprise}, on passe au suivant.`);
        continue; // Passe à l'entreprise suivante dans la boucle
    }


    // --- ÉTAPE 2 : CRAWLER LE SITE POUR TROUVER LES RÉSEAUX ---
    const input2 = {
        "url": urlSiteOfficiel // On connecte l'URL trouvée à l'étape 1 !
    };

    const runWebCrawler = await client.actor("bhansalisoft/website-content-crawler").call(input2);
    const { items: items2 } = await client.dataset(runWebCrawler.defaultDatasetId).listItems();

    let urlFacebook = null;
    let urlInstagram = null;

    items2.forEach((item) => {
        if (!item.links) return;

        // On cherche les liens Facebook et Instagram parmi tous les liens de la page
        const fb = item.links.find(link => link.includes("facebook.com"));
        const insta = item.links.find(link => link.includes("instagram.com"));

        if (fb) urlFacebook = fb;
        if (insta) urlInstagram = insta;
    });

    console.log(`🔗 Facebook trouvé : ${urlFacebook || 'Aucun'}`);
    console.log(`🔗 Instagram trouvé : ${urlInstagram || 'Aucun'}`);


    // --- ÉTAPE 3 : SCRAPER FACEBOOK (uniquement si un lien a été trouvé) ---
    let postsFacebook = [];
    if (urlFacebook) {
        const input3 = {
            "startUrls": [{ "url": urlFacebook }], // On connecte le lien Facebook trouvé à l'étape 2
            "resultsLimit": 5
        };

        const run4 = await client.actor("apify/facebook-posts-scraper").call(input3);
        const { items: items3 } = await client.dataset(run4.defaultDatasetId).listItems();

        postsFacebook = items3.map((item) => ({
            id: item.id || item.postId || `fb-${Date.now()}`,
            url: item.url || item.topLevelUrl || urlFacebook,
            caption: item.caption || item.text || '',
            likesCount: item.likesCount ?? item.likes ?? 0,
            commentsCount: item.commentsCount ?? item.comments ?? 0,
            sharesCount: item.sharesCount ?? item.shares ?? 0,
            displayUrl: item.displayUrl || item.media?.[0]?.thumbnail || item.media?.[0]?.url || null,
            timestamp: item.timestamp || item.time || null,
            ownerUsername: item.ownerUsername || item.pageName || TARGET_ENSEIGNE,
        }));
        console.log(`✅ ${postsFacebook.length} posts Facebook récupérés.`);
    }


    // --- ÉTAPE 4 : SCRAPER INSTAGRAM (uniquement si un lien a été trouvé) ---
    let cleanPostsInsta = [];
    if (urlInstagram) {
        const input = {
            resultsType: 'posts',
            directUrls: [urlInstagram], // On connecte le lien Instagram trouvé à l'étape 2
            resultsLimit: 1,
            searchType: 'hashtag',
            searchLimit: 5,
        };

        console.log(`Lancement du scraper Instagram pour ${urlInstagram}...`);
        const run5 = await client.actor('apify/instagram-scraper').call(input);
        const { items } = await client.dataset(run5.defaultDatasetId).listItems();

        cleanPostsInsta = items.map((item) => ({
            id: item.id,
            caption: item.caption || item.firstComment || '',
            hashtags: item.hashtags || [],
            mentions: item.mentions || [],
            url: item.url,
            commentsCount: item.commentsCount || 0,
            firstComment: item.firstComment || null,
            latestComments: (item.latestComments || []).map((comment) => ({
                id: comment.id,
                text: comment.text,
                ownerUsername: comment.ownerUsername,
                timestamp: comment.timestamp,
                likesCount: comment.likesCount || 0,
            })),
            displayUrl: item.displayUrl,
            images: item.images || [],
            alt: item.alt || '',
            likesCount: item.likesCount || 0,
            timestamp: item.timestamp,
            ownerFullName: item.ownerFullName || TARGET_ENSEIGNE,
            ownerUsername: item.ownerUsername || '',
            productType: item.productType,
        }));
        console.log(`✅ Post Instagram récupéré.`);
    }


    // --- ÉTAPE 5 : SAUVEGARDE DANS LE JSON ---
    existing[TARGET_SIREN] = {
        enseigne: TARGET_ENSEIGNE,
        siteWeb: urlSiteOfficiel,
        updatedAt: new Date().toISOString(),
        facebookPosts: postsFacebook,
        latestInstagramPost: cleanPostsInsta[0] || null,
    };

    await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
    await fs.writeFile(OUTPUT_PATH, JSON.stringify(existing, null, 2), 'utf-8');
    console.log(`💾 Données enregistrées pour ${TARGET_ENSEIGNE} dans ${OUTPUT_PATH}`);
}

console.log("\n🎉 Terminé pour toutes les entreprises !");