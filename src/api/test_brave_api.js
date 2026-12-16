import dotenv from "dotenv";
dotenv.config({ path: new URL("../../.env", import.meta.url) });
import axios from "axios";
import { pathToFileURL } from "url";

export async function searchBrave(recherche, count = 20) {
    const url = "https://api.search.brave.com/res/v1/web/search";

    const resp = await axios.get(url, {
        params: {
            q: `${recherche}`,
            count: Math.min(count, 20),
            country: "FR",
            search_lang: "fr",
        },
        headers: {
            Accept: "application/json",
            "Accept-Encoding": "gzip",
            "X-Subscription-Token": process.env.BRAVE_API,
        },
    });

    const results = (resp.data?.web?.results || []).map((r) => ({
        url: r.url,
        title: r.title,
        description: r.description,
    }));

    return { sources: results };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    console.dir(await searchBrave("Résaux sociaux (site:x.com OR site:instagram.com OR facebook.com)"));
}

