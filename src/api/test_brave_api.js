import 'dotenv/config';
import axios from "axios";

export async function searchBrave(recherche, count) {
    const url = "https://api.search.brave.com/res/v1/llm/context";

    const resp = await axios.get(url, {
        params: {
            q: `${recherche}`,
            count: count,
            safesearch: "strict",
            country: "FR",
            "x-loc-long": 48.8847,
            "x-loc-lat": 2.2385,
        },
        headers: {
            Accept: "application/json",
            "Accept-Encoding": "gzip",
            "X-Subscription-Token": process.env.BRAVE_API,
        },
    });

    return resp.data;
}

console.dir(await searchBrave("Résaux sociaux dameyo (site:x.com OR site:instagram.com)"));

