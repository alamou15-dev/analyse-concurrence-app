import 'dotenv/config';
import fs from "fs";
import { OpenRouter } from "@openrouter/sdk";

const openrouter = new OpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY
});

const imageBase64 = (await fs.promises.readFile("images/123.png")).toString("base64");

//const URL = "https://www.instagram.com/dameyo.dmy/reel/DgagHcoIBFi/"
const enseigne = "Dameyo"
const secteur = "Restauration"
const URL = "https://www.instagram.com/damajyo_official/p/DSM4rXJk25f/"
// const text = `On t’attend à dameyo !!! 🍔

// 34 boulevard de nesles , 77420 champs sur Marne 

// #fastfood #champssurmarne #fastfoodhalal #oumangeraparis #dameyo

// `
// The model answers narrow, typed questions about the state. Your code owns the workflow.

const text = `#ダマ女ootd Vol.8

#ダマってられない女たち Season2
エピソード8はもう観てくれましたか？♥

⁡╭━━━━━━━━━━━━━━━━╮
エピソード8のMC 3人の
素敵な衣装＝#OOTD を大公開👜✨️
╰━ｖ━━━━━━━━━━━━━━╯
⁡
💠AYAME💠
dress @msgm
accessory @elena_jewelry_tokyo @keir._jewelry 
⁡
💠HICCOROHEE💠
secret...♥⁡

💠MEGUMI💠
clothes @maisonspecial_women
shoes @sergiorossi
earrings,ring(right) @avgvstjewelry
ring(left) @odul.jewelry
⁡

⁡

.˚⊹⁺‧┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈‧⁺ ⊹˚.
毎週金曜よる10時～ABEMAで無料配中📺🌙
さらに、エピソード1〜3はいつでも無料！
 ダマってられない女たち 🗣️
MC MEGUMI × 剛力彩芽 × ヒコロヒー ✨
思わず「ダマってられなくなる」
女性たちの生きざまをテーマに
飾らない言葉で『人生』を語り合う♥
.˚⊹⁺‧┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈‧⁺ ⊹˚.`

const decision = await openrouter.alpha.decisions.create({
    decisionsRequest: {
        model: "liquid/d1.3-ultra",
        state: [
            ``,
            { type: "image_url", image_url: { url: `data:image/png;base64,${imageBase64}` } }
        ],
        questions: {
            validation: {
                type: "noul",
                instructions: "Est-ce-que les informations du post sont valides selon mes critères?",
                criteria: {
                    true: ` - Le post doit appartenir à ${enseigne}
                            - Le secteur d'activité correspond au choix de l'activité : ${secteur}
                            - l'URL ${URL} correspond à ${enseigne} `,

                    false: `- Le post doit appartenir à une enseigne differente de ${enseigne}
                            - Le post fait partie d'un secteur d'activité qui n'est pas identique à ${secteur}
                            - l'URL ${URL} ne correspond pas à ${enseigne} `,
                }
            },
        }
    }
});

// const { matches_listing, category, condition } = decision.answers;
// if (matches_listing.type === "noul" && category.type === "choice" && condition.type === "score") {
//     // noul is a probability from 0 (no) to 1 (yes); choice and score carry the full distribution.
//     console.log(matches_listing.noul, category.choice, category.probabilities, condition.score);
//     if (matches_listing.noul > 0.8 && category.choice === "bikes") {
//         // publishListing(...)
//     }
// }

const { validation } = decision.answers;
if (validation.type === "noul") {
    // noul is a probability from 0 (no) to 1 (yes); choice and score carry the full distribution.
    console.log(validation.noul);
    if (validation.noul > 0.8) {
        console.log('Validé')
    } else {
        console.log("Refusé")
    }
}