import dotenv from 'dotenv';
import { ApifyClient } from 'apify-client';

// Charge automatiquement .env à la racine du projet (fonctionne aussi avec `node --env-file=.env secret/test_api_X_TT.js`)
dotenv.config({ path: new URL('../.env', import.meta.url) });

if (!process.env.APIFY_TOKEN) {
    throw new Error('APIFY_TOKEN manquant dans .env.');
}

const client = new ApifyClient({
    token: process.env.APIFY_TOKEN,
});

function toTimestampMs(value) {
    if (value == null || value === '') return 0;
    if (typeof value === 'number' && Number.isFinite(value)) {
        return value < 1e12 ? value * 1000 : value;
    }
    if (typeof value === 'string') {
        const trimmed = value.trim();
        if (/^\d+(\.\d+)?$/.test(trimmed)) {
            const num = Number(trimmed);
            return num < 1e12 ? num * 1000 : num;
        }
        const parsed = Date.parse(trimmed);
        return Number.isNaN(parsed) ? 0 : parsed;
    }
    return 0;
}

function sortByNewest(items, getDateValue) {
    return [...items].sort((a, b) => toTimestampMs(getDateValue(b)) - toTimestampMs(getDateValue(a)));
}

// 1. Scraper TikTok
async function runTikTokScraper() {
    const input = {
        profiles: [
            'actionfrance',
        ],
    };

    const run = await client.actor('calm_builder/tiktok-scraper').call(input);
    console.log('\n=== Résultats TikTok ===');
    console.log(`💾 Dataset TikTok : https://console.apify.com/storage/datasets/${run.defaultDatasetId}`);
    const { items } = await client.dataset(run.defaultDatasetId).listItems();
    const getDate = (item) => item.createTimeISO || item.createTime || item.timestamp || item.createdAt || item.date;
    const sortedItems = sortByNewest(items, getDate);

    console.log(`Nombre d'éléments : ${sortedItems.length}`);
    if (sortedItems[0]) {
        const latestMs = toTimestampMs(getDate(sortedItems[0]));
        console.log('Dernier post TikTok :', latestMs ? new Date(latestMs).toISOString() : 'date inconnue');
        console.dir(sortedItems[0]);
    }
    return sortedItems;
}

// 2. Scraper X (Twitter)
async function runXScraper() {
    const input = {
        searchTerms: [
            'actionfrance',
        ],
        twitterHandles: [],
        maxItems: 100,
    };

    const run = await client.actor('winterlock/x-tweet-scraper').call(input);
    console.log('\n=== Résultats X (Twitter) ===');
    console.log(`💾 Dataset X : https://console.apify.com/storage/datasets/${run.defaultDatasetId}`);
    const { items } = await client.dataset(run.defaultDatasetId).listItems();
    const getDate = (item) => item.createdAt || item.created_at || item.timestamp || item.date;
    const sortedItems = sortByNewest(items, getDate);

    console.log(`Nombre d'éléments : ${sortedItems.length}`);
    if (sortedItems[0]) {
        const latestMs = toTimestampMs(getDate(sortedItems[0]));
        console.log('Dernier post X :', latestMs ? new Date(latestMs).toISOString() : 'date inconnue');
        console.dir(sortedItems[0]);
    }
    return sortedItems;
}

const [ttResult, xResult] = await Promise.allSettled([
    runTikTokScraper(),
    runXScraper(),
]);

if (ttResult.status === 'rejected') {
    console.error('❌ Erreur TikTok :', ttResult.reason?.message || ttResult.reason);
}
if (xResult.status === 'rejected') {
    console.error('❌ Erreur X :', xResult.reason?.message || xResult.reason);
}
