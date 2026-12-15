import 'dotenv/config';
import axios from "axios";

const URL = "https://api-apimanager.insee.fr/portal/environments/DEFAULT/apis/2ba0e549-5587-3ef1-9082-99cd865de66f/pages/6548510e-c3e1-3099-be96-6edf02870699/content"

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