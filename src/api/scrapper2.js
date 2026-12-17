import { ApifyClient } from 'apify-client';
import fs from 'fs/promises';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { searchBrave } from './test_brave_api.js';

function resolveApifyToken() {
    if (process.env.APIFY_TOKEN) return process.env.APIFY_TOKEN;
    const moduleDir = path.dirname(fileURLToPath(import.meta.url));
    const candidates = [
        path.resolve('.env'),
        path.resolve(moduleDir, '../../.env'),
    ];
    for (const envPath of candidates) {
        try {
            const envContent = readFileSync(envPath, 'utf-8');
            const match = envContent.match(/^\s*(?:export\s+)?APIFY_TOKEN\s*=\s*(.+?)\s*$/m);
            if (match?.[1]) {
                return match[1].trim().replace(/^['"]|['"]$/g, '');
            }
        } catch {
            // .env absent à cet emplacement
        }
    }
    return '';
}

function getApifyClient() {
    const token = resolveApifyToken();
    if (!token) {
        throw new Error('APIFY_TOKEN manquant dans .env ou les variables d’environnement.');
    }
    return new ApifyClient({ token });
}

// 1. Liste des entreprises à traiter par défaut en mode CLI
const defaultEntreprises = [
    { nom: "bioburger", siren: "830965315" },
    { nom: "big mamma", siren: "808762140" }
];

const OUTPUT_PATH = path.resolve('public/data/resultats-entreprises.json');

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

function extractSocialHandle(url, platform) {
    if (!url || typeof url !== 'string') return '';
    try {
        const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
        const segments = parsed.pathname.split('/').filter(Boolean);
        if (segments.length === 0) return '';
        if (platform === 'tiktok') {
            return segments[0].replace(/^@/, '');
        }
        if (platform === 'x') {
            return segments[0].replace(/^@/, '');
        }
        return '';
    } catch {
        return '';
    }
}

function isValidSocialProfileUrl(url, platform) {
    if (!url || typeof url !== 'string') return false;
    const lower = url.toLowerCase();
    if (platform === 'facebook') {
        if (!lower.includes('facebook.com')) return false;
        if (lower.includes('sharer') || lower.includes('/share') || lower.includes('plugins/')) return false;
        return true;
    }
    if (platform === 'instagram') {
        if (!lower.includes('instagram.com')) return false;
        if (lower.includes('/p/') || lower.includes('/reel/') || lower.includes('/explore/')) return false;
        return true;
    }
    if (platform === 'tiktok') {
        if (!lower.includes('tiktok.com')) return false;
        if (lower.includes('/video/') || lower.includes('/discover/') || lower.includes('/tag/')) return false;
        return lower.includes('/@');
    }
    if (platform === 'x') {
        if (!lower.includes('x.com') && !lower.includes('twitter.com')) return false;
        if (lower.includes('/status/') || lower.includes('/search') || lower.includes('/share') || lower.includes('/intent/')) return false;
        return true;
    }
    return false;
}

function isLikelyImageUrl(url) {
    if (!url || typeof url !== 'string') return false;
    const lower = url.toLowerCase();
    if (lower.includes('facebook.com/') && (lower.includes('/posts/') || lower.includes('/photo') || lower.includes('/videos/'))) {
        return false;
    }
    return lower.startsWith('http://') || lower.startsWith('https://');
}

/**
 * Récupère en temps réel le site officiel, les liens sociaux et les derniers posts
 * Facebook, Instagram, TikTok & X (Twitter) d'une entreprise via Apify.
 * @param {object} params
 * @param {string} params.nom - Nom ou enseigne de l'entreprise.
 * @param {string} params.siren - Numéro SIREN de l'entreprise.
 * @param {string} [params.siteWeb] - URL du site officiel si déjà connue.
 * @param {string} [params.urlFacebook] - URL Facebook si déjà connue.
 * @param {string} [params.urlInstagram] - URL Instagram si déjà connue.
 * @param {string} [params.urlTiktok] - URL TikTok si déjà connue.
 * @param {string} [params.urlX] - URL X (Twitter) si déjà connue.
 * @param {boolean} [params.saveToFile=true] - Sauvegarde dans public/data/resultats-entreprises.json.
 * @returns {Promise<object>} Données sociales structurées pour l'entreprise.
 */
export async function scrapeCompanySocials({
    nom,
    siren,
    siteWeb = null,
    urlFacebook: initialFacebook = null,
    urlInstagram: initialInstagram = null,
    urlTiktok: initialTiktok = null,
    urlX: initialX = null,
    saveToFile = true,
}) {
    const client = getApifyClient();
    const nom_entreprise = (nom || '').trim();
    const TARGET_SIREN = (siren || '').trim();
    const TARGET_ENSEIGNE = nom_entreprise.toUpperCase();

    if (!nom_entreprise) {
        throw new Error("Le nom de l'entreprise est requis pour le scraping.");
    }

    console.log(`\n========================================`);
    console.log(`🔍 Recherche pour : ${TARGET_ENSEIGNE}`);
    console.log(`========================================`);

    let urlSiteOfficiel = siteWeb || null;
    let urlFacebook = initialFacebook || null;
    let urlInstagram = initialInstagram || null;
    let urlTiktok = initialTiktok || null;
    let urlX = initialX || null;

    // --- ÉTAPE 1 : RECHERCHE BRAVE (si des URLs restent à découvrir) ---
    if (!urlSiteOfficiel || !urlFacebook || !urlInstagram || !urlTiktok || !urlX) {
        const braveRes = await searchBrave(nom_entreprise, 15).catch(() => ({ sources: [] }));
        const sources = Array.isArray(braveRes?.sources) ? braveRes.sources : [];
        for (const res of sources) {
            const u = res?.url;
            if (!u) continue;
            if (!urlFacebook && isValidSocialProfileUrl(u, 'facebook')) {
                urlFacebook = u;
            } else if (!urlInstagram && isValidSocialProfileUrl(u, 'instagram')) {
                urlInstagram = u;
            } else if (!urlTiktok && isValidSocialProfileUrl(u, 'tiktok')) {
                urlTiktok = u;
            } else if (!urlX && isValidSocialProfileUrl(u, 'x')) {
                urlX = u;
            } else if (
                !urlSiteOfficiel &&
                !u.toLowerCase().includes('facebook.com') &&
                !u.toLowerCase().includes('instagram.com') &&
                !u.toLowerCase().includes('tiktok.com') &&
                !u.toLowerCase().includes('x.com') &&
                !u.toLowerCase().includes('twitter.com')
            ) {
                urlSiteOfficiel = u;
            }
        }
    }

    if (!urlSiteOfficiel && !urlFacebook && !urlInstagram && !urlTiktok && !urlX) {
        console.log(`❌ Aucun site ni réseau trouvé pour ${nom_entreprise}.`);
        return {
            enseigne: TARGET_ENSEIGNE,
            siteWeb: null,
            urlFacebook: null,
            urlInstagram: null,
            urlTiktok: null,
            urlX: null,
            updatedAt: new Date().toISOString(),
            facebookPosts: [],
            latestFacebookPost: null,
            latestInstagramPost: null,
            tiktokPosts: [],
            latestTiktokPost: null,
            xPosts: [],
            latestXPost: null,
        };
    }

    console.log(`🌐 Site officiel trouvé : ${urlSiteOfficiel || 'Aucun (réseaux trouvés directement)'}`);

    // --- ÉTAPE 2 : CRAWLER LE SITE SI BESOIN POUR TROUVER LES RÉSEAUX ---
    if (urlSiteOfficiel && (!urlFacebook || !urlInstagram || !urlTiktok || !urlX)) {
        const input2 = {
            "url": urlSiteOfficiel
        };

        const runWebCrawler = await client.actor("bhansalisoft/website-content-crawler").call(input2);
        const { items: items2 } = await client.dataset(runWebCrawler.defaultDatasetId).listItems();

        items2.forEach((item) => {
            if (!item.links) return;

            if (!urlFacebook) {
                const fb = item.links.find((link) => isValidSocialProfileUrl(link, 'facebook'));
                if (fb) urlFacebook = fb;
            }
            if (!urlInstagram) {
                const insta = item.links.find((link) => isValidSocialProfileUrl(link, 'instagram'));
                if (insta) urlInstagram = insta;
            }
            if (!urlTiktok) {
                const tt = item.links.find((link) => isValidSocialProfileUrl(link, 'tiktok'));
                if (tt) urlTiktok = tt;
            }
            if (!urlX) {
                const xLink = item.links.find((link) => isValidSocialProfileUrl(link, 'x'));
                if (xLink) urlX = xLink;
            }
        });
    }

    console.log(`🔗 Facebook trouvé : ${urlFacebook || 'Aucun'}`);
    console.log(`🔗 Instagram trouvé : ${urlInstagram || 'Aucun'}`);
    console.log(`🔗 TikTok trouvé : ${urlTiktok || 'Aucun'}`);
    console.log(`🔗 X (Twitter) trouvé : ${urlX || 'Aucun'}`);

    // --- ÉTAPES 3 & 4 EN PARALLÈLE : SCRAPER FACEBOOK & INSTAGRAM (dernier post) ---
    const scrapeFacebook = async () => {
        if (!urlFacebook) return [];
        const input3 = {
            "startUrls": [{ "url": urlFacebook }],
            "resultsLimit": 1
        };

        const run4 = await client.actor("apify/facebook-posts-scraper").call(input3);
        const { items: items3 } = await client.dataset(run4.defaultDatasetId).listItems();

        const posts = items3.map((item) => {
            const mediaImages = Array.isArray(item.media)
                ? item.media
                    .map((m) => m?.photo_image?.uri || m?.thumbnail || (isLikelyImageUrl(m?.url) ? m.url : null))
                    .filter(isLikelyImageUrl)
                : [];
            const rawImages = Array.isArray(item.images) ? item.images.filter(isLikelyImageUrl) : [];
            const images = rawImages.length > 0 ? rawImages : mediaImages;
            const displayUrl = isLikelyImageUrl(item.displayUrl) ? item.displayUrl : (images[0] || null);

            return {
                id: item.id || item.postId || `fb-${Date.now()}`,
                url: item.url || item.topLevelUrl || urlFacebook,
                caption: item.caption || item.text || '',
                likesCount: item.likesCount ?? item.likes ?? 0,
                commentsCount: item.commentsCount ?? item.comments ?? 0,
                sharesCount: item.sharesCount ?? item.shares ?? 0,
                displayUrl,
                images,
                timestamp: item.timestamp || item.time || null,
                ownerUsername: item.ownerUsername || item.pageName || TARGET_ENSEIGNE,
                ownerFullName: item.pageName || item.ownerFullName || item.ownerUsername || TARGET_ENSEIGNE,
                ownerProfilePicUrl: item.pageProfilePic || item.user?.profilePic || null,
                latestComments: Array.isArray(item.topComments) ? item.topComments.map((c, idx) => ({
                    id: c.id || `fb-c-${idx}`,
                    text: c.text || '',
                    ownerUsername: c.author?.name || c.profileName || 'Utilisateur',
                    timestamp: c.date || null,
                    likesCount: c.likesCount || 0,
                })) : [],
            };
        });
        console.log(`✅ ${posts.length} post Facebook récupéré.`);
        return posts;
    };

    const scrapeInstagram = async () => {
        if (!urlInstagram) return [];
        const input = {
            resultsType: 'posts',
            directUrls: [urlInstagram],
            resultsLimit: 1,
            searchType: 'hashtag',
            searchLimit: 5,
        };

        console.log(`Lancement du scraper Instagram pour ${urlInstagram}...`);
        const run5 = await client.actor('apify/instagram-scraper').call(input);
        const { items } = await client.dataset(run5.defaultDatasetId).listItems();

        const posts = items.map((item) => ({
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
                ownerProfilePicUrl: comment.ownerProfilePicUrl || null,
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
            ownerProfilePicUrl: item.ownerProfilePicUrl || null,
            productType: item.productType,
        }));
        console.log(`✅ Post Instagram récupéré.`);
        return posts;
    };

    // --- ÉTAPES 3 à 6 EN PARALLÈLE : SCRAPER FACEBOOK, INSTAGRAM, TIKTOK & X ---
    const scrapeTikTok = async () => {
        const handle = extractSocialHandle(urlTiktok, 'tiktok');
        if (!handle) return [];
        console.log(`Lancement du scraper TikTok pour @${handle}...`);
        const runTt = await client.actor('calm_builder/tiktok-scraper').call({
            profiles: [handle],
        });
        const { items } = await client.dataset(runTt.defaultDatasetId).listItems();
        const getDate = (item) => item.createTimeISO || item.createTime || item.timestamp || item.createdAt || item.date;
        const sorted = sortByNewest(items, getDate);

        const posts = sorted.slice(0, 5).map((item, idx) => {
            const ts = toTimestampMs(getDate(item));
            return {
                id: item.id || `tt-${Date.now()}-${idx}`,
                url: item.webVideoUrl || item.url || urlTiktok,
                caption: item.text || item.desc || item.caption || '',
                likesCount: item.diggCount ?? item.likesCount ?? item.likes ?? 0,
                commentsCount: item.commentCount ?? item.commentsCount ?? 0,
                sharesCount: item.shareCount ?? item.sharesCount ?? 0,
                viewsCount: item.playCount ?? item.viewsCount ?? 0,
                displayUrl: item.covers?.[0] || item.videoMeta?.coverUrl || item.coverUrl || null,
                timestamp: ts ? new Date(ts).toISOString() : null,
                ownerUsername: item.authorMeta?.name || handle,
                ownerFullName: item.authorMeta?.nickName || TARGET_ENSEIGNE,
            };
        });
        console.log(`✅ ${posts.length} post(s) TikTok récupéré(s).`);
        return posts;
    };

    const scrapeX = async () => {
        const handle = extractSocialHandle(urlX, 'x');
        if (!handle) return [];
        console.log(`Lancement du scraper X (Twitter) pour @${handle}...`);
        const runX = await client.actor('winterlock/x-tweet-scraper').call({
            searchTerms: [],
            twitterHandles: [handle],
            maxItems: 20,
        });
        const { items } = await client.dataset(runX.defaultDatasetId).listItems();
        const getDate = (item) => item.createdAt || item.created_at || item.timestamp || item.date;
        const sorted = sortByNewest(items, getDate);

        const posts = sorted.slice(0, 5).map((item, idx) => {
            const ts = toTimestampMs(getDate(item));
            const media = Array.isArray(item.media) ? item.media : [];
            const firstImage = media.find((m) => isLikelyImageUrl(m?.media_url_https || m?.url)) || null;
            return {
                id: item.id || item.id_str || `x-${Date.now()}-${idx}`,
                url: item.url || item.twitterUrl || (item.id ? `https://x.com/${handle}/status/${item.id}` : urlX),
                caption: item.fullText || item.text || '',
                likesCount: item.likeCount ?? item.favorite_count ?? 0,
                commentsCount: item.replyCount ?? item.reply_count ?? 0,
                retweetsCount: item.retweetCount ?? item.retweet_count ?? 0,
                viewsCount: item.viewCount ?? 0,
                displayUrl: firstImage ? (firstImage.media_url_https || firstImage.url) : null,
                timestamp: ts ? new Date(ts).toISOString() : null,
                ownerUsername: item.author?.userName || handle,
                ownerFullName: item.author?.name || TARGET_ENSEIGNE,
            };
        });
        console.log(`✅ ${posts.length} post(s) X récupéré(s).`);
        return posts;
    };

    const [fbResult, instaResult, ttResult, xResult] = await Promise.allSettled([
        scrapeFacebook(),
        scrapeInstagram(),
        scrapeTikTok(),
        scrapeX(),
    ]);

    const postsFacebook = fbResult.status === 'fulfilled' ? fbResult.value : [];
    if (fbResult.status === 'rejected') {
        console.warn('⚠️ Erreur scraping Facebook:', fbResult.reason?.message || fbResult.reason);
    }

    const cleanPostsInsta = instaResult.status === 'fulfilled' ? instaResult.value : [];
    if (instaResult.status === 'rejected') {
        console.warn('⚠️ Erreur scraping Instagram:', instaResult.reason?.message || instaResult.reason);
    }

    const postsTiktok = ttResult.status === 'fulfilled' ? ttResult.value : [];
    if (ttResult.status === 'rejected') {
        console.warn('⚠️ Erreur scraping TikTok:', ttResult.reason?.message || ttResult.reason);
    }

    const postsX = xResult.status === 'fulfilled' ? xResult.value : [];
    if (xResult.status === 'rejected') {
        console.warn('⚠️ Erreur scraping X (Twitter):', xResult.reason?.message || xResult.reason);
    }

    const resultData = {
        enseigne: TARGET_ENSEIGNE,
        siteWeb: urlSiteOfficiel,
        urlFacebook,
        urlInstagram,
        urlTiktok,
        urlX,
        updatedAt: new Date().toISOString(),
        facebookPosts: postsFacebook,
        latestFacebookPost: postsFacebook[0] || null,
        latestInstagramPost: cleanPostsInsta[0] || null,
        tiktokPosts: postsTiktok,
        latestTiktokPost: postsTiktok[0] || null,
        xPosts: postsX,
        latestXPost: postsX[0] || null,
    };

    if (saveToFile && TARGET_SIREN) {
        let existing = {};
        try {
            existing = JSON.parse(await fs.readFile(OUTPUT_PATH, 'utf-8'));
        } catch {
            existing = {};
        }

        existing[TARGET_SIREN] = resultData;
        await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
        await fs.writeFile(OUTPUT_PATH, JSON.stringify(existing, null, 2), 'utf-8');
        console.log(`💾 Données enregistrées pour ${TARGET_ENSEIGNE} dans ${OUTPUT_PATH}`);
    }

    return resultData;
}

// Exécution directe en ligne de commande : node src/api/scrapper2.js
const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(currentFile)) {
    for (const entreprise of defaultEntreprises) {
        await scrapeCompanySocials(entreprise);
    }
    console.log("\n🎉 Terminé pour toutes les entreprises !");
}
