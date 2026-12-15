import 'dotenv/config';
import axios from "axios";

const URL = "https://api.insee.fr/api-sirene/4/informations"

async function chargerdonnees(URL) {




    const resp = await axios.get(URL,
        {
            headers: {
                "X-INSEE-Api-Key-Integration": process.env.INSEE_API_KEY
            }
        }
    )
    console.dir(resp.data)


}
console.dir(chargerdonnees(URL))