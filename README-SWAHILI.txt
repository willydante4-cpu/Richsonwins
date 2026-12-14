RICHSONWINS WEBSITE — MWONGOZO WA KUANZA

KILICHO NDANI
- index.html: homepage
- style.css: muonekano wa Black & Blue
- app.js: menu na scanner interaction
- netlify/functions/scan.mjs: backend salama ya scanner
- netlify.toml: mipangilio ya Netlify

MUHIMU KUHUSU AI SCANNER
Homepage iko tayari. AI scanner halisi inahitaji API keys mbili:
1) TWELVE_DATA_API_KEY — kupata market candles kutoka Twelve Data.
2) OPENAI_API_KEY — kufanya AI explanation.

API keys si bure lazima; angalia bei na masharti ya providers kabla ya kutumia. ChatGPT subscription haijumuishi OpenAI API credits. Usitume API keys kwenye chat, usiziweke ndani ya index.html au app.js.

JINSI YA KUDEPLOY KWENYE NETLIFY
Kwa sababu scanner ina Netlify Function (backend), drag-and-drop ya static folder pekee haitoshi ku-deploy function. Njia rahisi ni kutumia GitHub:
1. Fungua github.com na tengeneza account kama huna.
2. Create a new repository, mfano richsonwins.
3. Upload files zote za folder hili kwenda repository (hakikisha netlify/functions/scan.mjs na netlify.toml zipo).
4. Netlify > Add new site > Import an existing project > GitHub.
5. Chagua repository richsonwins. Build command iachwe tupu; Publish directory iwe .
6. Deploy site.
7. Netlify > Site configuration > Environment variables, ongeza:
   TWELVE_DATA_API_KEY = API key yako ya Twelve Data
   OPENAI_API_KEY = API key yako ya OpenAI Platform
   OPENAI_MODEL = gpt-4.1-mini (optional; default tayari ipo)
8. Redeploy site baada ya kuweka variables.

KUMBUKA
- Usifute au kubadilisha site yako ya zamani mpaka mpya imejaribiwa.
- Picha ya gari inahitaji internet kwa sababu inatoka Unsplash.
- Live market data inaweza kuchelewa au kutopatikana kulingana na provider, plan na instrument.
- Scanner ni educational tool. BUY/SELL bias si trade instruction wala guarantee ya profit. Jaribu demo kwanza na tumia risk management.
