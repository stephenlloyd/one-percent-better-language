#!/usr/bin/env python3
"""Build original spoken lessons from everyday public phrase topics.

The phrases are written for this app. They are not copied from a commercial course.
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

LEVELS = {
    "pt-PT": [1, 2],
    "es-ES": [1, 2, 3, 4, 5],
    "fr-FR": [1, 2, 3, 4, 5],
    "ja-JP": [1, 2, 3, 4, 5],
    "it-IT": [1, 2, 3, 4],
    "de-DE": [1, 2, 3, 4],
}

# Each topic carries ready-made forms so later levels do not invent articles.
# Fields: focus, and per language the thing, place phrases, and a short noun.
TOPICS = [
    {
        "focus": "Greetings",
        "pt": ("um olá", "no café", "ao café", "do café", "o café", "simpático"),
        "es": ("un hola", "en el café", "al café", "del café", "el café", "amable"),
        "fr": ("un bonjour", "au café", "au café", "du café", "le café", "aimable"),
        "it": ("un buongiorno", "al caffè", "al caffè", "dal caffè", "il caffè", "gentile"),
        "de": ("ein Hallo", "im Café", "ins Café", "aus dem Café", "das Café", "freundlich"),
        "ja": ("あいさつ", "きっさてんで", "きっさてんへ", "きっさてんから", "きっさてん", "しんせつ"),
        "jr": ("aisatsu", "kissaten de", "kissaten e", "kissaten kara", "kissaten", "shinsetsu"),
        "en": ("a hello", "at the café", "to the café", "from the café", "the café", "friendly"),
    },
    {
        "focus": "Introductions",
        "pt": ("o meu nome", "na receção", "à receção", "da receção", "a receção", "claro"),
        "es": ("mi nombre", "en recepción", "a recepción", "de recepción", "la recepción", "claro"),
        "fr": ("mon nom", "à la réception", "à la réception", "de la réception", "la réception", "clair"),
        "it": ("il mio nome", "alla reception", "alla reception", "dalla reception", "la reception", "chiaro"),
        "de": ("mein Name", "an der Rezeption", "zur Rezeption", "von der Rezeption", "die Rezeption", "klar"),
        "ja": ("なまえ", "うけつけで", "うけつけへ", "うけつけから", "うけつけ", "はっきり"),
        "jr": ("namae", "uketsuke de", "uketsuke e", "uketsuke kara", "uketsuke", "hakkiri"),
        "en": ("my name", "at reception", "to reception", "from reception", "reception", "clear"),
    },
    {
        "focus": "Please and thanks",
        "pt": ("um favor", "na loja", "à loja", "da loja", "a loja", "útil"),
        "es": ("un favor", "en la tienda", "a la tienda", "de la tienda", "la tienda", "útil"),
        "fr": ("un service", "au magasin", "au magasin", "du magasin", "le magasin", "utile"),
        "it": ("un favore", "al negozio", "al negozio", "dal negozio", "il negozio", "utile"),
        "de": ("eine Bitte", "im Laden", "in den Laden", "aus dem Laden", "der Laden", "nützlich"),
        "ja": ("おねがい", "みせで", "みせへ", "みせから", "みせ", "べんり"),
        "jr": ("onegai", "mise de", "mise e", "mise kara", "mise", "benri"),
        "en": ("a favour", "in the shop", "to the shop", "from the shop", "the shop", "useful"),
    },
    {
        "focus": "Numbers",
        "pt": ("dois bilhetes", "na bilheteira", "à bilheteira", "da bilheteira", "a bilheteira", "certo"),
        "es": ("dos billetes", "en la taquilla", "a la taquilla", "de la taquilla", "la taquilla", "correcto"),
        "fr": ("deux billets", "au guichet", "au guichet", "du guichet", "le guichet", "correct"),
        "it": ("due biglietti", "alla biglietteria", "alla biglietteria", "dalla biglietteria", "la biglietteria", "giusto"),
        "de": ("zwei Fahrkarten", "am Schalter", "zum Schalter", "vom Schalter", "der Schalter", "richtig"),
        "ja": ("きっぷ にまい", "まどぐちで", "まどぐちへ", "まどぐちから", "まどぐち", "ただしい"),
        "jr": ("kippu nimai", "madoguchi de", "madoguchi e", "madoguchi kara", "madoguchi", "tadashii"),
        "en": ("two tickets", "at the ticket window", "to the ticket window", "from the ticket window", "the ticket window", "correct"),
    },
    {
        "focus": "At the café",
        "pt": ("um galão", "no café", "ao café", "do café", "o café", "quente"),
        "es": ("un café con leche", "en el café", "al café", "del café", "el café", "caliente"),
        "fr": ("un café crème", "au café", "au café", "du café", "le café", "chaud"),
        "it": ("un cappuccino", "al caffè", "al caffè", "dal caffè", "il caffè", "caldo"),
        "de": ("einen Milchkaffee", "im Café", "ins Café", "aus dem Café", "das Café", "heiß"),
        "ja": ("カフェオレ", "きっさてんで", "きっさてんへ", "きっさてんから", "きっさてん", "あつい"),
        "jr": ("kafeore", "kissaten de", "kissaten e", "kissaten kara", "kissaten", "atsui"),
        "en": ("a milky coffee", "at the café", "to the café", "from the café", "the café", "hot"),
    },
    {
        "focus": "Food and drink",
        "pt": ("uma sopa", "no restaurante", "ao restaurante", "do restaurante", "o restaurante", "fresco"),
        "es": ("una sopa", "en el restaurante", "al restaurante", "del restaurante", "el restaurante", "fresco"),
        "fr": ("une soupe", "au restaurant", "au restaurant", "du restaurant", "le restaurant", "frais"),
        "it": ("una zuppa", "al ristorante", "al ristorante", "dal ristorante", "il ristorante", "fresco"),
        "de": ("eine Suppe", "im Restaurant", "ins Restaurant", "aus dem Restaurant", "das Restaurant", "frisch"),
        "ja": ("スープ", "レストランで", "レストランへ", "レストランから", "レストラン", "しんせん"),
        "jr": ("suupu", "resutoran de", "resutoran e", "resutoran kara", "resutoran", "shinsen"),
        "en": ("a soup", "at the restaurant", "to the restaurant", "from the restaurant", "the restaurant", "fresh"),
    },
    {
        "focus": "Directions",
        "pt": ("o mapa", "na praça", "à praça", "da praça", "a praça", "perto"),
        "es": ("el mapa", "en la plaza", "a la plaza", "de la plaza", "la plaza", "cerca"),
        "fr": ("le plan", "sur la place", "à la place", "de la place", "la place", "près"),
        "it": ("la mappa", "in piazza", "in piazza", "dalla piazza", "la piazza", "vicino"),
        "de": ("die Karte", "auf dem Platz", "zum Platz", "vom Platz", "der Platz", "nah"),
        "ja": ("ちず", "ひろばで", "ひろばへ", "ひろばから", "ひろば", "ちかい"),
        "jr": ("chizu", "hiroba de", "hiroba e", "hiroba kara", "hiroba", "chikai"),
        "en": ("the map", "in the square", "to the square", "from the square", "the square", "near"),
    },
    {
        "focus": "Time",
        "pt": ("o horário", "na estação", "à estação", "da estação", "a estação", "cedo"),
        "es": ("el horario", "en la estación", "a la estación", "de la estación", "la estación", "temprano"),
        "fr": ("l'horaire", "à la gare", "à la gare", "de la gare", "la gare", "tôt"),
        "it": ("l'orario", "alla stazione", "alla stazione", "dalla stazione", "la stazione", "presto"),
        "de": ("der Fahrplan", "am Bahnhof", "zum Bahnhof", "vom Bahnhof", "der Bahnhof", "früh"),
        "ja": ("じかんひょう", "えきで", "えきへ", "えきから", "えき", "はやい"),
        "jr": ("jikanhyou", "eki de", "eki e", "eki kara", "eki", "hayai"),
        "en": ("the timetable", "at the station", "to the station", "from the station", "the station", "early"),
    },
    {
        "focus": "Days of the week",
        "pt": ("a segunda-feira", "no mercado", "ao mercado", "do mercado", "o mercado", "aberto"),
        "es": ("el lunes", "en el mercado", "al mercado", "del mercado", "el mercado", "abierto"),
        "fr": ("lundi", "au marché", "au marché", "du marché", "le marché", "ouvert"),
        "it": ("lunedì", "al mercato", "al mercato", "dal mercato", "il mercato", "aperto"),
        "de": ("der Montag", "auf dem Markt", "zum Markt", "vom Markt", "der Markt", "offen"),
        "ja": ("げつようび", "いちばで", "いちばへ", "いちばから", "いちば", "あいている"),
        "jr": ("getsuyoubi", "ichiba de", "ichiba e", "ichiba kara", "ichiba", "aite iru"),
        "en": ("Monday", "at the market", "to the market", "from the market", "the market", "open"),
    },
    {
        "focus": "At the hotel",
        "pt": ("um quarto", "no hotel", "ao hotel", "do hotel", "o hotel", "livre"),
        "es": ("una habitación", "en el hotel", "al hotel", "del hotel", "el hotel", "libre"),
        "fr": ("une chambre", "à l'hôtel", "à l'hôtel", "de l'hôtel", "l'hôtel", "libre"),
        "it": ("una camera", "in hotel", "in hotel", "dall'hotel", "l'hotel", "libera"),
        "de": ("ein Zimmer", "im Hotel", "ins Hotel", "aus dem Hotel", "das Hotel", "frei"),
        "ja": ("へや", "ホテルで", "ホテルへ", "ホテルから", "ホテル", "あいている"),
        "jr": ("heya", "hoteru de", "hoteru e", "hoteru kara", "hoteru", "aite iru"),
        "en": ("a room", "at the hotel", "to the hotel", "from the hotel", "the hotel", "free"),
    },
    {
        "focus": "Shopping",
        "pt": ("uma camisa", "na loja", "à loja", "da loja", "a loja", "barato"),
        "es": ("una camisa", "en la tienda", "a la tienda", "de la tienda", "la tienda", "barato"),
        "fr": ("une chemise", "au magasin", "au magasin", "du magasin", "le magasin", "bon marché"),
        "it": ("una camicia", "al negozio", "al negozio", "dal negozio", "il negozio", "economico"),
        "de": ("ein Hemd", "im Laden", "in den Laden", "aus dem Laden", "der Laden", "günstig"),
        "ja": ("シャツ", "みせで", "みせへ", "みせから", "みせ", "やすい"),
        "jr": ("shatsu", "mise de", "mise e", "mise kara", "mise", "yasui"),
        "en": ("a shirt", "in the shop", "to the shop", "from the shop", "the shop", "cheap"),
    },
    {
        "focus": "Transport",
        "pt": ("o autocarro", "na paragem", "à paragem", "da paragem", "a paragem", "direto"),
        "es": ("el autobús", "en la parada", "a la parada", "de la parada", "la parada", "directo"),
        "fr": ("le bus", "à l'arrêt", "à l'arrêt", "de l'arrêt", "l'arrêt", "direct"),
        "it": ("l'autobus", "alla fermata", "alla fermata", "dalla fermata", "la fermata", "diretto"),
        "de": ("der Bus", "an der Haltestelle", "zur Haltestelle", "von der Haltestelle", "die Haltestelle", "direkt"),
        "ja": ("バス", "ていりゅうじょで", "ていりゅうじょへ", "ていりゅうじょから", "ていりゅうじょ", "ちょくせつ"),
        "jr": ("basu", "teiryuujo de", "teiryuujo e", "teiryuujo kara", "teiryuujo", "chokusetsu"),
        "en": ("the bus", "at the stop", "to the stop", "from the stop", "the stop", "direct"),
    },
    {
        "focus": "Family",
        "pt": ("a minha irmã", "em casa", "a casa", "de casa", "a casa", "simpática"),
        "es": ("mi hermana", "en casa", "a casa", "de casa", "la casa", "simpática"),
        "fr": ("ma sœur", "à la maison", "à la maison", "de la maison", "la maison", "gentille"),
        "it": ("mia sorella", "a casa", "a casa", "da casa", "la casa", "gentile"),
        "de": ("meine Schwester", "zu Hause", "nach Hause", "von zu Hause", "das Haus", "nett"),
        "ja": ("いもうと", "いえで", "いえへ", "いえから", "いえ", "やさしい"),
        "jr": ("imouto", "ie de", "ie e", "ie kara", "ie", "yasashii"),
        "en": ("my sister", "at home", "home", "from home", "the house", "kind"),
    },
    {
        "focus": "At home",
        "pt": ("a chave", "em casa", "a casa", "de casa", "a cozinha", "limpo"),
        "es": ("la llave", "en casa", "a casa", "de casa", "la cocina", "limpio"),
        "fr": ("la clé", "à la maison", "à la maison", "de la maison", "la cuisine", "propre"),
        "it": ("la chiave", "a casa", "a casa", "da casa", "la cucina", "pulito"),
        "de": ("der Schlüssel", "zu Hause", "nach Hause", "von zu Hause", "die Küche", "sauber"),
        "ja": ("かぎ", "いえで", "いえへ", "いえから", "だいどころ", "きれい"),
        "jr": ("kagi", "ie de", "ie e", "ie kara", "daidokoro", "kirei"),
        "en": ("the key", "at home", "home", "from home", "the kitchen", "clean"),
    },
    {
        "focus": "Weather",
        "pt": ("o casaco", "na praia", "à praia", "da praia", "a praia", "ventoso"),
        "es": ("la chaqueta", "en la playa", "a la playa", "de la playa", "la playa", "ventoso"),
        "fr": ("la veste", "à la plage", "à la plage", "de la plage", "la plage", "venteux"),
        "it": ("la giacca", "in spiaggia", "in spiaggia", "dalla spiaggia", "la spiaggia", "ventoso"),
        "de": ("die Jacke", "am Strand", "zum Strand", "vom Strand", "der Strand", "windig"),
        "ja": ("うわぎ", "うみで", "うみへ", "うみから", "うみ", "かぜがつよい"),
        "jr": ("uwagi", "umi de", "umi e", "umi kara", "umi", "kaze ga tsuyoi"),
        "en": ("the jacket", "at the beach", "to the beach", "from the beach", "the beach", "windy"),
    },
    {
        "focus": "Health",
        "pt": ("a farmácia", "na farmácia", "à farmácia", "da farmácia", "a farmácia", "melhor"),
        "es": ("la farmacia", "en la farmacia", "a la farmacia", "de la farmacia", "la farmacia", "mejor"),
        "fr": ("la pharmacie", "à la pharmacie", "à la pharmacie", "de la pharmacie", "la pharmacie", "mieux"),
        "it": ("la farmacia", "in farmacia", "in farmacia", "dalla farmacia", "la farmacia", "meglio"),
        "de": ("die Apotheke", "in der Apotheke", "zur Apotheke", "aus der Apotheke", "die Apotheke", "besser"),
        "ja": ("くすりや", "くすりやで", "くすりやへ", "くすりやから", "くすりや", "よくなった"),
        "jr": ("kusuriya", "kusuriya de", "kusuriya e", "kusuriya kara", "kusuriya", "yoku natta"),
        "en": ("the pharmacy", "at the pharmacy", "to the pharmacy", "from the pharmacy", "the pharmacy", "better"),
    },
    {
        "focus": "Work",
        "pt": ("a reunião", "no escritório", "ao escritório", "do escritório", "o escritório", "ocupado"),
        "es": ("la reunión", "en la oficina", "a la oficina", "de la oficina", "la oficina", "ocupado"),
        "fr": ("la réunion", "au bureau", "au bureau", "du bureau", "le bureau", "occupé"),
        "it": ("la riunione", "in ufficio", "in ufficio", "dall'ufficio", "l'ufficio", "occupato"),
        "de": ("die Besprechung", "im Büro", "ins Büro", "aus dem Büro", "das Büro", "beschäftigt"),
        "ja": ("かいぎ", "じむしょで", "じむしょへ", "じむしょから", "じむしょ", "いそがしい"),
        "jr": ("kaigi", "jimusho de", "jimusho e", "jimusho kara", "jimusho", "isogashii"),
        "en": ("the meeting", "at the office", "to the office", "from the office", "the office", "busy"),
    },
    {
        "focus": "On the phone",
        "pt": ("o telemóvel", "no hotel", "ao hotel", "do hotel", "a chamada", "claro"),
        "es": ("el móvil", "en el hotel", "al hotel", "del hotel", "la llamada", "claro"),
        "fr": ("le portable", "à l'hôtel", "à l'hôtel", "de l'hôtel", "l'appel", "clair"),
        "it": ("il cellulare", "in hotel", "in hotel", "dall'hotel", "la chiamata", "chiaro"),
        "de": ("das Handy", "im Hotel", "ins Hotel", "aus dem Hotel", "der Anruf", "klar"),
        "ja": ("けいたい", "ホテルで", "ホテルへ", "ホテルから", "でんわ", "はっきり"),
        "jr": ("keitai", "hoteru de", "hoteru e", "hoteru kara", "denwa", "hakkiri"),
        "en": ("the mobile phone", "at the hotel", "to the hotel", "from the hotel", "the call", "clear"),
    },
    {
        "focus": "Clothes",
        "pt": ("os sapatos", "na loja", "à loja", "da loja", "o casaco", "confortável"),
        "es": ("los zapatos", "en la tienda", "a la tienda", "de la tienda", "el abrigo", "cómodo"),
        "fr": ("les chaussures", "au magasin", "au magasin", "du magasin", "le manteau", "confortable"),
        "it": ("le scarpe", "al negozio", "al negozio", "dal negozio", "il cappotto", "comodo"),
        "de": ("die Schuhe", "im Laden", "in den Laden", "aus dem Laden", "der Mantel", "bequem"),
        "ja": ("くつ", "みせで", "みせへ", "みせから", "コート", "らく"),
        "jr": ("kutsu", "mise de", "mise e", "mise kara", "kooto", "raku"),
        "en": ("the shoes", "in the shop", "to the shop", "from the shop", "the coat", "comfortable"),
    },
    {
        "focus": "Money",
        "pt": ("o multibanco", "no banco", "ao banco", "do banco", "o banco", "suficiente"),
        "es": ("el cajero", "en el banco", "al banco", "del banco", "el banco", "suficiente"),
        "fr": ("le distributeur", "à la banque", "à la banque", "de la banque", "la banque", "suffisant"),
        "it": ("il bancomat", "in banca", "in banca", "dalla banca", "la banca", "sufficiente"),
        "de": ("der Geldautomat", "in der Bank", "zur Bank", "aus der Bank", "die Bank", "genug"),
        "ja": ("エーティーエム", "ぎんこうで", "ぎんこうへ", "ぎんこうから", "ぎんこう", "じゅうぶん"),
        "jr": ("ee thii emu", "ginkou de", "ginkou e", "ginkou kara", "ginkou", "juubun"),
        "en": ("the cash machine", "at the bank", "to the bank", "from the bank", "the bank", "enough"),
    },
    {
        "focus": "At the airport",
        "pt": ("o passaporte", "no aeroporto", "ao aeroporto", "do aeroporto", "o aeroporto", "pronto"),
        "es": ("el pasaporte", "en el aeropuerto", "al aeropuerto", "del aeropuerto", "el aeropuerto", "listo"),
        "fr": ("le passeport", "à l'aéroport", "à l'aéroport", "de l'aéroport", "l'aéroport", "prêt"),
        "it": ("il passaporto", "in aeroporto", "in aeroporto", "dall'aeroporto", "l'aeroporto", "pronto"),
        "de": ("der Reisepass", "am Flughafen", "zum Flughafen", "vom Flughafen", "der Flughafen", "bereit"),
        "ja": ("パスポート", "くうこうで", "くうこうへ", "くうこうから", "くうこう", "じゅんびできた"),
        "jr": ("pasupooto", "kuukou de", "kuukou e", "kuukou kara", "kuukou", "junbi dekita"),
        "en": ("the passport", "at the airport", "to the airport", "from the airport", "the airport", "ready"),
    },
    {
        "focus": "Making plans",
        "pt": ("o passeio", "no jardim", "ao jardim", "do jardim", "o jardim", "livre"),
        "es": ("el paseo", "en el jardín", "al jardín", "del jardín", "el jardín", "libre"),
        "fr": ("la promenade", "au jardin", "au jardin", "du jardin", "le jardin", "libre"),
        "it": ("la passeggiata", "al giardino", "al giardino", "dal giardino", "il giardino", "libero"),
        "de": ("der Spaziergang", "im Garten", "in den Garten", "aus dem Garten", "der Garten", "frei"),
        "ja": ("さんぽ", "にわで", "にわへ", "にわから", "にわ", "ひま"),
        "jr": ("sanpo", "niwa de", "niwa e", "niwa kara", "niwa", "hima"),
        "en": ("the walk", "in the garden", "to the garden", "from the garden", "the garden", "free"),
    },
    {
        "focus": "Feelings",
        "pt": ("um descanso", "no parque", "ao parque", "do parque", "o parque", "calmo"),
        "es": ("un descanso", "en el parque", "al parque", "del parque", "el parque", "tranquilo"),
        "fr": ("une pause", "au parc", "au parc", "du parc", "le parc", "calme"),
        "it": ("una pausa", "al parco", "al parco", "dal parco", "il parco", "calmo"),
        "de": ("eine Pause", "im Park", "in den Park", "aus dem Park", "der Park", "ruhig"),
        "ja": ("きゅうけい", "こうえんで", "こうえんへ", "こうえんから", "こうえん", "おちついている"),
        "jr": ("kyuukei", "kouen de", "kouen e", "kouen kara", "kouen", "ochitsuite iru"),
        "en": ("a rest", "in the park", "to the park", "from the park", "the park", "calm"),
    },
    {
        "focus": "Ordering a meal",
        "pt": ("o peixe", "no restaurante", "ao restaurante", "do restaurante", "o restaurante", "bom"),
        "es": ("el pescado", "en el restaurante", "al restaurante", "del restaurante", "el restaurante", "bueno"),
        "fr": ("le poisson", "au restaurant", "au restaurant", "du restaurant", "le restaurant", "bon"),
        "it": ("il pesce", "al ristorante", "al ristorante", "dal ristorante", "il ristorante", "buono"),
        "de": ("der Fisch", "im Restaurant", "ins Restaurant", "aus dem Restaurant", "das Restaurant", "gut"),
        "ja": ("さかな", "レストランで", "レストランへ", "レストランから", "レストラン", "おいしい"),
        "jr": ("sakana", "resutoran de", "resutoran e", "resutoran kara", "menyuu", "oishii"),
        "en": ("the fish", "at the restaurant", "to the restaurant", "from the restaurant", "the restaurant", "good"),
    },
    {
        "focus": "At the market",
        "pt": ("a fruta", "no mercado", "ao mercado", "do mercado", "o mercado", "maduro"),
        "es": ("la fruta", "en el mercado", "al mercado", "del mercado", "el mercado", "maduro"),
        "fr": ("les fruits", "au marché", "au marché", "du marché", "le marché", "mûr"),
        "it": ("la frutta", "al mercato", "al mercato", "dal mercato", "il mercato", "maturo"),
        "de": ("das Obst", "auf dem Markt", "zum Markt", "vom Markt", "der Markt", "reif"),
        "ja": ("くだもの", "いちばで", "いちばへ", "いちばから", "いちば", "じゅくしている"),
        "jr": ("kudamono", "ichiba de", "ichiba e", "ichiba kara", "ichiba", "jukushite iru"),
        "en": ("the fruit", "at the market", "to the market", "from the market", "the market", "ripe"),
    },
    {
        "focus": "Asking for help",
        "pt": ("ajuda", "na rua", "à rua", "da rua", "a rua", "perdido"),
        "es": ("ayuda", "en la calle", "a la calle", "de la calle", "la calle", "perdido"),
        "fr": ("de l'aide", "dans la rue", "dans la rue", "de la rue", "la rue", "perdu"),
        "it": ("aiuto", "in strada", "in strada", "dalla strada", "la strada", "perso"),
        "de": ("Hilfe", "auf der Straße", "auf die Straße", "von der Straße", "die Straße", "verloren"),
        "ja": ("てつだい", "みちで", "みちへ", "みちから", "みち", "まよった"),
        "jr": ("tetsudai", "michi de", "michi e", "michi kara", "michi", "mayotta"),
        "en": ("help", "in the street", "to the street", "from the street", "the street", "lost"),
    },
    {
        "focus": "Travel",
        "pt": ("a mala", "no comboio", "ao comboio", "do comboio", "o comboio", "pontual"),
        "es": ("la maleta", "en el tren", "al tren", "del tren", "el tren", "puntual"),
        "fr": ("la valise", "dans le train", "au train", "du train", "le train", "à l'heure"),
        "it": ("la valigia", "sul treno", "al treno", "dal treno", "il treno", "puntuale"),
        "de": ("der Koffer", "im Zug", "zum Zug", "aus dem Zug", "der Zug", "pünktlich"),
        "ja": ("にもつ", "でんしゃで", "でんしゃへ", "でんしゃから", "でんしゃ", "じかんどおり"),
        "jr": ("nimotsu", "densha de", "densha e", "densha kara", "densha", "jikan doori"),
        "en": ("the suitcase", "on the train", "to the train", "from the train", "the train", "on time"),
    },
    {
        "focus": "Opinions",
        "pt": ("este livro", "na biblioteca", "à biblioteca", "da biblioteca", "a biblioteca", "interessante"),
        "es": ("este libro", "en la biblioteca", "a la biblioteca", "de la biblioteca", "la biblioteca", "interesante"),
        "fr": ("ce livre", "à la bibliothèque", "à la bibliothèque", "de la bibliothèque", "la bibliothèque", "intéressant"),
        "it": ("questo libro", "in biblioteca", "in biblioteca", "dalla biblioteca", "la biblioteca", "interessante"),
        "de": ("dieses Buch", "in der Bibliothek", "zur Bibliothek", "aus der Bibliothek", "die Bibliothek", "interessant"),
        "ja": ("このほん", "としょかんで", "としょかんへ", "としょかんから", "としょかん", "おもしろい"),
        "jr": ("kono hon", "toshokan de", "toshokan e", "toshokan kara", "toshokan", "omoshiroi"),
        "en": ("this book", "at the library", "to the library", "from the library", "the library", "interesting"),
    },
    {
        "focus": "Polite requests",
        "pt": ("a conta", "no café", "ao café", "do café", "o café", "possível"),
        "es": ("la cuenta", "en el café", "al café", "del café", "el café", "posible"),
        "fr": ("l'addition", "au café", "au café", "du café", "le café", "possible"),
        "it": ("il conto", "al caffè", "al caffè", "dal caffè", "il caffè", "possibile"),
        "de": ("die Rechnung", "im Café", "ins Café", "aus dem Café", "das Café", "möglich"),
        "ja": ("おかいけい", "きっさてんで", "きっさてんへ", "きっさてんから", "きっさてん", "できる"),
        "jr": ("okaikei", "kissaten de", "kissaten e", "kissaten kara", "tenin", "dekiru"),
        "en": ("the bill", "at the café", "to the café", "from the café", "the café", "possible"),
    },
    {
        "focus": "A short review",
        "pt": ("esta frase", "na aula", "à aula", "da aula", "a aula", "fácil"),
        "es": ("esta frase", "en la clase", "a la clase", "de la clase", "la clase", "fácil"),
        "fr": ("cette phrase", "en cours", "en cours", "du cours", "le cours", "facile"),
        "it": ("questa frase", "a lezione", "a lezione", "dalla lezione", "la lezione", "facile"),
        "de": ("dieser Satz", "im Unterricht", "zum Unterricht", "vom Unterricht", "der Unterricht", "leicht"),
        "ja": ("このぶん", "じゅぎょうで", "じゅぎょうへ", "じゅぎょうから", "じゅぎょう", "かんたん"),
        "jr": ("kono bun", "jugyou de", "jugyou e", "jugyou kara", "jugyou", "kantan"),
        "en": ("this sentence", "in class", "to class", "from class", "the class", "easy"),
    },
]

# Natural request lines. The generic "I would like {thing}" frame does not fit every topic.
ASKS = {
    "Greetings": {
        "pt": ("Como está?", "How are you?"),
        "es": ("¿Qué tal?", "How are you?"),
        "fr": ("Comment allez-vous ?", "How are you?"),
        "it": ("Come sta?", "How are you?"),
        "de": ("Wie geht es Ihnen?", "How are you?"),
        "ja": ("おげんき です か。", "How are you?", "ogenki desu ka"),
    },
    "Introductions": {
        "pt": ("Chamo-me Ana.", "My name is Ana."),
        "es": ("Me llamo Ana.", "My name is Ana."),
        "fr": ("Je m'appelle Ana.", "My name is Ana."),
        "it": ("Mi chiamo Ana.", "My name is Ana."),
        "de": ("Ich heiße Ana.", "My name is Ana."),
        "ja": ("アナ と もうします。", "My name is Ana.", "ana to moushimasu"),
    },
    "Please and thanks": {
        "pt": ("Pode ajudar-me, por favor?", "Can you help me, please?"),
        "es": ("¿Puede ayudarme, por favor?", "Can you help me, please?"),
        "fr": ("Pouvez-vous m'aider, s'il vous plaît ?", "Can you help me, please?"),
        "it": ("Può aiutarmi, per favore?", "Can you help me, please?"),
        "de": ("Können Sie mir bitte helfen?", "Can you help me, please?"),
        "ja": ("てつだって ください。", "Can you help me, please?", "tetsudatte kudasai"),
    },
    "Numbers": {
        "pt": ("Queria dois bilhetes, por favor.", "I would like two tickets, please."),
        "es": ("Quisiera dos billetes, por favor.", "I would like two tickets, please."),
        "fr": ("Je voudrais deux billets, s'il vous plaît.", "I would like two tickets, please."),
        "it": ("Vorrei due biglietti, per favore.", "I would like two tickets, please."),
        "de": ("Ich möchte zwei Fahrkarten, bitte.", "I would like two tickets, please."),
        "ja": ("きっぷ を にまい ください。", "Two tickets, please.", "kippu o nimai kudasai"),
    },
    "At the café": {
        "pt": ("Queria um galão, por favor.", "I would like a milky coffee, please."),
        "es": ("Quisiera un café con leche, por favor.", "I would like a milky coffee, please."),
        "fr": ("Je voudrais un café crème, s'il vous plaît.", "I would like a milky coffee, please."),
        "it": ("Vorrei un cappuccino, per favore.", "I would like a milky coffee, please."),
        "de": ("Ich möchte einen Milchkaffee, bitte.", "I would like a milky coffee, please."),
        "ja": ("カフェオレ を ください。", "A milky coffee, please.", "kafeore o kudasai"),
    },
    "Food and drink": {
        "pt": ("Queria uma sopa, por favor.", "I would like a soup, please."),
        "es": ("Quisiera una sopa, por favor.", "I would like a soup, please."),
        "fr": ("Je voudrais une soupe, s'il vous plaît.", "I would like a soup, please."),
        "it": ("Vorrei una zuppa, per favore.", "I would like a soup, please."),
        "de": ("Ich möchte eine Suppe, bitte.", "I would like a soup, please."),
        "ja": ("スープ を ください。", "A soup, please.", "suupu o kudasai"),
    },
    "Directions": {
        "pt": ("Onde fica a praça?", "Where is the square?"),
        "es": ("¿Dónde está la plaza?", "Where is the square?"),
        "fr": ("Où est la place ?", "Where is the square?"),
        "it": ("Dov'è la piazza?", "Where is the square?"),
        "de": ("Wo ist der Platz?", "Where is the square?"),
        "ja": ("ひろば は どこ です か。", "Where is the square?", "hiroba wa doko desu ka"),
    },
    "Time": {
        "pt": ("Que horas são?", "What time is it?"),
        "es": ("¿Qué hora es?", "What time is it?"),
        "fr": ("Quelle heure est-il ?", "What time is it?"),
        "it": ("Che ore sono?", "What time is it?"),
        "de": ("Wie viel Uhr ist es?", "What time is it?"),
        "ja": ("いま なんじ です か。", "What time is it?", "ima nanji desu ka"),
    },
    "Days of the week": {
        "pt": ("O mercado abre na segunda-feira.", "The market opens on Monday."),
        "es": ("El mercado abre el lunes.", "The market opens on Monday."),
        "fr": ("Le marché ouvre le lundi.", "The market opens on Monday."),
        "it": ("Il mercato apre il lunedì.", "The market opens on Monday."),
        "de": ("Der Markt öffnet am Montag.", "The market opens on Monday."),
        "ja": ("いちば は げつようび に あきます。", "The market opens on Monday.", "ichiba wa getsuyoubi ni akimasu"),
    },
    "At the hotel": {
        "pt": ("Queria um quarto, por favor.", "I would like a room, please."),
        "es": ("Quisiera una habitación, por favor.", "I would like a room, please."),
        "fr": ("Je voudrais une chambre, s'il vous plaît.", "I would like a room, please."),
        "it": ("Vorrei una camera, per favore.", "I would like a room, please."),
        "de": ("Ich möchte ein Zimmer, bitte.", "I would like a room, please."),
        "ja": ("へや を おねがいします。", "A room, please.", "heya o onegaishimasu"),
    },
    "Shopping": {
        "pt": ("Quanto custa esta camisa?", "How much is this shirt?"),
        "es": ("¿Cuánto cuesta esta camisa?", "How much is this shirt?"),
        "fr": ("Combien coûte cette chemise ?", "How much is this shirt?"),
        "it": ("Quanto costa questa camicia?", "How much is this shirt?"),
        "de": ("Wie viel kostet dieses Hemd?", "How much is this shirt?"),
        "ja": ("この シャツ は いくら です か。", "How much is this shirt?", "kono shatsu wa ikura desu ka"),
    },
    "Transport": {
        "pt": ("Onde passa o autocarro?", "Where does the bus stop?"),
        "es": ("¿Dónde para el autobús?", "Where does the bus stop?"),
        "fr": ("Où s'arrête le bus ?", "Where does the bus stop?"),
        "it": ("Dove ferma l'autobus?", "Where does the bus stop?"),
        "de": ("Wo hält der Bus?", "Where does the bus stop?"),
        "ja": ("バス は どこ に とまります か。", "Where does the bus stop?", "basu wa doko ni tomarimasu ka"),
    },
    "Family": {
        "pt": ("Esta é a minha irmã.", "This is my sister."),
        "es": ("Esta es mi hermana.", "This is my sister."),
        "fr": ("Voici ma sœur.", "This is my sister."),
        "it": ("Questa è mia sorella.", "This is my sister."),
        "de": ("Das ist meine Schwester.", "This is my sister."),
        "ja": ("こちら は いもうと です。", "This is my sister.", "kochira wa imouto desu"),
    },
    "At home": {
        "pt": ("Não encontro a chave.", "I cannot find the key."),
        "es": ("No encuentro la llave.", "I cannot find the key."),
        "fr": ("Je ne trouve pas la clé.", "I cannot find the key."),
        "it": ("Non trovo la chiave.", "I cannot find the key."),
        "de": ("Ich finde den Schlüssel nicht.", "I cannot find the key."),
        "ja": ("かぎ が みつかりません。", "I cannot find the key.", "kagi ga mitsukarimasen"),
    },
    "Weather": {
        "pt": ("Hoje faz vento.", "It is windy today."),
        "es": ("Hoy hace viento.", "It is windy today."),
        "fr": ("Aujourd'hui il y a du vent.", "It is windy today."),
        "it": ("Oggi c'è vento.", "It is windy today."),
        "de": ("Heute ist es windig.", "It is windy today."),
        "ja": ("きょう は かぜ が つよい です。", "It is windy today.", "kyou wa kaze ga tsuyoi desu"),
    },
    "Health": {
        "pt": ("Onde fica a farmácia?", "Where is the pharmacy?"),
        "es": ("¿Dónde está la farmacia?", "Where is the pharmacy?"),
        "fr": ("Où est la pharmacie ?", "Where is the pharmacy?"),
        "it": ("Dov'è la farmacia?", "Where is the pharmacy?"),
        "de": ("Wo ist die Apotheke?", "Where is the pharmacy?"),
        "ja": ("くすりや は どこ です か。", "Where is the pharmacy?", "kusuriya wa doko desu ka"),
    },
    "Work": {
        "pt": ("Tenho uma reunião às dez.", "I have a meeting at ten."),
        "es": ("Tengo una reunión a las diez.", "I have a meeting at ten."),
        "fr": ("J'ai une réunion à dix heures.", "I have a meeting at ten."),
        "it": ("Ho una riunione alle dieci.", "I have a meeting at ten."),
        "de": ("Ich habe um zehn eine Besprechung.", "I have a meeting at ten."),
        "ja": ("じゅうじ に かいぎ が あります。", "I have a meeting at ten.", "juuji ni kaigi ga arimasu"),
    },
    "On the phone": {
        "pt": ("Pode falar mais devagar?", "Can you speak more slowly?"),
        "es": ("¿Puede hablar más despacio?", "Can you speak more slowly?"),
        "fr": ("Pouvez-vous parler plus lentement ?", "Can you speak more slowly?"),
        "it": ("Può parlare più piano?", "Can you speak more slowly?"),
        "de": ("Können Sie langsamer sprechen?", "Can you speak more slowly?"),
        "ja": ("もう すこし ゆっくり おねがいします。", "Can you speak more slowly?", "mou sukoshi yukkuri onegaishimasu"),
    },
    "Clothes": {
        "pt": ("Posso experimentar estes sapatos?", "Can I try these shoes on?"),
        "es": ("¿Puedo probarme estos zapatos?", "Can I try these shoes on?"),
        "fr": ("Je peux essayer ces chaussures ?", "Can I try these shoes on?"),
        "it": ("Posso provare queste scarpe?", "Can I try these shoes on?"),
        "de": ("Kann ich diese Schuhe anprobieren?", "Can I try these shoes on?"),
        "ja": ("この くつ を しちゃく できます か。", "Can I try these shoes on?", "kono kutsu o shichaku dekimasu ka"),
    },
    "Money": {
        "pt": ("Onde há um multibanco?", "Where is there a cash machine?"),
        "es": ("¿Dónde hay un cajero?", "Where is there a cash machine?"),
        "fr": ("Où y a-t-il un distributeur ?", "Where is there a cash machine?"),
        "it": ("Dove c'è un bancomat?", "Where is there a cash machine?"),
        "de": ("Wo gibt es einen Geldautomaten?", "Where is there a cash machine?"),
        "ja": ("エーティーエム は どこ です か。", "Where is the cash machine?", "ee thii emu wa doko desu ka"),
    },
    "At the airport": {
        "pt": ("Aqui está o meu passaporte.", "Here is my passport."),
        "es": ("Aquí está mi pasaporte.", "Here is my passport."),
        "fr": ("Voici mon passeport.", "Here is my passport."),
        "it": ("Ecco il mio passaporto.", "Here is my passport."),
        "de": ("Hier ist mein Reisepass.", "Here is my passport."),
        "ja": ("パスポート を どうぞ。", "Here is my passport.", "pasupooto o douzo"),
    },
    "Making plans": {
        "pt": ("Vamos dar um passeio?", "Shall we go for a walk?"),
        "es": ("¿Damos un paseo?", "Shall we go for a walk?"),
        "fr": ("On fait une promenade ?", "Shall we go for a walk?"),
        "it": ("Facciamo una passeggiata?", "Shall we go for a walk?"),
        "de": ("Machen wir einen Spaziergang?", "Shall we go for a walk?"),
        "ja": ("さんぽ しません か。", "Shall we go for a walk?", "sanpo shimasen ka"),
    },
    "Feelings": {
        "pt": ("Estou um pouco cansado.", "I am a little tired."),
        "es": ("Estoy un poco cansado.", "I am a little tired."),
        "fr": ("Je suis un peu fatigué.", "I am a little tired."),
        "it": ("Sono un po' stanco.", "I am a little tired."),
        "de": ("Ich bin ein wenig müde.", "I am a little tired."),
        "ja": ("すこし つかれました。", "I am a little tired.", "sukoshi tsukaremashita"),
    },
    "Ordering a meal": {
        "pt": ("Queria o peixe, por favor.", "I would like the fish, please."),
        "es": ("Quisiera el pescado, por favor.", "I would like the fish, please."),
        "fr": ("Je voudrais le poisson, s'il vous plaît.", "I would like the fish, please."),
        "it": ("Vorrei il pesce, per favore.", "I would like the fish, please."),
        "de": ("Ich möchte den Fisch, bitte.", "I would like the fish, please."),
        "ja": ("さかな を ください。", "The fish, please.", "sakana o kudasai"),
    },
    "At the market": {
        "pt": ("Quanto custa a fruta?", "How much is the fruit?"),
        "es": ("¿Cuánto cuesta la fruta?", "How much is the fruit?"),
        "fr": ("Combien coûtent les fruits ?", "How much is the fruit?"),
        "it": ("Quanto costa la frutta?", "How much is the fruit?"),
        "de": ("Wie viel kostet das Obst?", "How much is the fruit?"),
        "ja": ("くだもの は いくら です か。", "How much is the fruit?", "kudamono wa ikura desu ka"),
    },
    "Asking for help": {
        "pt": ("Estou perdido. Pode ajudar-me?", "I am lost. Can you help me?"),
        "es": ("Estoy perdido. ¿Puede ayudarme?", "I am lost. Can you help me?"),
        "fr": ("Je suis perdu. Pouvez-vous m'aider ?", "I am lost. Can you help me?"),
        "it": ("Mi sono perso. Può aiutarmi?", "I am lost. Can you help me?"),
        "de": ("Ich habe mich verlaufen. Können Sie mir helfen?", "I am lost. Can you help me?"),
        "ja": ("みち に まよいました。てつだって ください。", "I am lost. Can you help me?", "michi ni mayoimashita. tetsudatte kudasai"),
    },
    "Travel": {
        "pt": ("Onde fica a linha do comboio?", "Where is the train platform?"),
        "es": ("¿Dónde está el andén?", "Where is the train platform?"),
        "fr": ("Où est le quai ?", "Where is the train platform?"),
        "it": ("Dov'è il binario?", "Where is the train platform?"),
        "de": ("Wo ist der Bahnsteig?", "Where is the train platform?"),
        "ja": ("ホーム は どこ です か。", "Where is the train platform?", "hoomu wa doko desu ka"),
    },
    "Opinions": {
        "pt": ("Este livro é interessante.", "This book is interesting."),
        "es": ("Este libro es interesante.", "This book is interesting."),
        "fr": ("Ce livre est intéressant.", "This book is interesting."),
        "it": ("Questo libro è interessante.", "This book is interesting."),
        "de": ("Dieses Buch ist interessant.", "This book is interesting."),
        "ja": ("この ほん は おもしろい です。", "This book is interesting.", "kono hon wa omoshiroi desu"),
    },
    "Polite requests": {
        "pt": ("A conta, por favor.", "The bill, please."),
        "es": ("La cuenta, por favor.", "The bill, please."),
        "fr": ("L'addition, s'il vous plaît.", "The bill, please."),
        "it": ("Il conto, per favore.", "The bill, please."),
        "de": ("Die Rechnung, bitte.", "The bill, please."),
        "ja": ("おかいけい を おねがいします。", "The bill, please.", "okaikei o onegaishimasu"),
    },
    "A short review": {
        "pt": ("Pode repetir esta frase?", "Can you repeat this sentence?"),
        "es": ("¿Puede repetir esta frase?", "Can you repeat this sentence?"),
        "fr": ("Pouvez-vous répéter cette phrase ?", "Can you repeat this sentence?"),
        "it": ("Può ripetere questa frase?", "Can you repeat this sentence?"),
        "de": ("Können Sie diesen Satz wiederholen?", "Can you repeat this sentence?"),
        "ja": ("この ぶん を もう いちど おねがいします。", "Can you repeat this sentence?", "kono bun o mou ichido onegaishimasu"),
    },
}

LANG_KEY = {
    "pt-PT": "pt",
    "es-ES": "es",
    "fr-FR": "fr",
    "it-IT": "it",
    "de-DE": "de",
    "ja-JP": "ja",
}


def pack(topic: dict, lang: str) -> tuple[str, str, str, str, str, str]:
    return topic[LANG_KEY[lang]]


def english(topic: dict) -> tuple[str, str, str, str, str, str]:
    return topic["en"]


def lines_for(lang: str, level: int, topic: dict) -> list[tuple[str, str, str | None]]:
    from original_lines import lines_for_topic

    focus = topic["focus"]
    if lang == "ja-JP":
        ask = ASKS[focus]["ja"]
        return lines_for_topic(lang, level, topic, (ask[0], ask[1], ask[2]))
    ask_target, ask_en = ask_line(lang, focus)
    return lines_for_topic(lang, level, topic, (ask_target, ask_en, None))


def ask_line(lang, focus):
    row = ASKS[focus][LANG_KEY[lang]]
    return row[0], row[1]


def fr_de(thing: str) -> str:
    if thing.startswith(("le ", "la ", "les ", "l'", "un ", "une ", "du ", "de la ", "des ", "mon ", "ma ", "ce ", "cette ")):
        if thing.startswith("le "):
            return "du " + thing[3:]
        if thing.startswith("la "):
            return "de la " + thing[3:]
        if thing.startswith("les "):
            return "des " + thing[4:]
        if thing.startswith("l'"):
            return "de l'" + thing[2:]
        if thing.startswith("un "):
            return "d'un " + thing[3:]
        if thing.startswith("une "):
            return "d'une " + thing[4:]
    if thing[:1].lower() in "aeiouéèêà":
        return "d'" + thing
    return "de " + thing


def pt_lines(level, focus, thing, place_in, place_to, place_from, place, quality, en_thing, en_in, en_to, en_from, en_place, en_quality):
    ask, ask_en = ask_line("pt-PT", focus)
    if level == 1:
        rows = [
            ("Bom dia.", "Good morning."),
            ("Por favor.", "Please."),
            ("Obrigado.", "Thank you."),
            (ask, ask_en),
            (f"Onde fica {place}?", f"Where is {en_place}?"),
            (f"Estou {place_in}.", f"I am {en_in}."),
            (f"Vou {place_to}.", f"I am going {en_to}."),
            ("Não percebo.", "I do not understand."),
            ("Pode repetir?", "Can you repeat?"),
            ("Quanto custa?", "How much does it cost?"),
            ("Não falo muito bem.", "I do not speak very well."),
            ("Até logo.", "See you later."),
            ("Hoje quero praticar.", "Today I want to practise."),
            ("Fala mais devagar, por favor.", "Please speak more slowly."),
            ("A casa de banho, por favor.", "The toilet, please."),
            ("Tenho uma reserva.", "I have a reservation."),
        ]
    elif level == 2:
        rows = [
            (f"Ontem estive {place_in}.", f"Yesterday I was {en_in}."),
            (f"Amanhã vou {place_to}.", f"Tomorrow I am going {en_to}."),
            ("Já cheguei.", "I have already arrived."),
            ("Ainda não terminei.", "I have not finished yet."),
            (f"Voltei {place_from} cedo.", f"I came back {en_from} early."),
            (f"Esperei {place_in}.", f"I waited {en_in}."),
            ("Gostei do sítio.", "I liked the place."),
            ("A porta estava aberta.", "The door was open."),
            ("Cheguei a horas.", "I arrived on time."),
            ("Perdi o bilhete.", "I lost the ticket."),
            ("Vou pagar com cartão.", "I am going to pay by card."),
            ("Pode ajudar-me?", "Can you help me?"),
            ("Procuro a saída.", "I am looking for the exit."),
            ("O pequeno-almoço é às oito.", "Breakfast is at eight."),
            ("O comboio parte às nove.", "The train leaves at nine."),
            ("Foi um bom dia.", "It was a good day."),
        ]
    else:
        rows = later_fallback(level, thing, en_thing, place, en_place)
    return [(a, b, None) for a, b in rows]


def es_lines(level, focus, thing, place_in, place_to, place_from, place, quality, en_thing, en_in, en_to, en_from, en_place, en_quality):
    ask, ask_en = ask_line("es-ES", focus)
    if level == 1:
        rows = [
            ("Buenos días.", "Good morning."),
            ("Por favor.", "Please."),
            ("Gracias.", "Thank you."),
            (ask, ask_en),
            (f"¿Dónde está {place}?", f"Where is {en_place}?"),
            (f"Estoy {place_in}.", f"I am {en_in}."),
            (f"Voy {place_to}.", f"I am going {en_to}."),
            ("No entiendo.", "I do not understand."),
            ("¿Puede repetir?", "Can you repeat?"),
            ("¿Cuánto cuesta?", "How much does it cost?"),
            ("No hablo muy bien.", "I do not speak very well."),
            ("Hasta luego.", "See you later."),
            ("Hoy quiero practicar.", "Today I want to practise."),
            ("Más despacio, por favor.", "More slowly, please."),
            ("El servicio, por favor.", "The toilet, please."),
            ("Tengo una reserva.", "I have a reservation."),
        ]
    elif level == 2:
        rows = [
            (f"Ayer estuve {place_in}.", f"Yesterday I was {en_in}."),
            (f"Mañana voy {place_to}.", f"Tomorrow I am going {en_to}."),
            ("Ya he llegado.", "I have already arrived."),
            ("Todavía no he terminado.", "I have not finished yet."),
            (f"Volví {place_from} temprano.", f"I came back {en_from} early."),
            (f"Esperé {place_in}.", f"I waited {en_in}."),
            ("Me gustó el sitio.", "I liked the place."),
            ("La puerta estaba abierta.", "The door was open."),
            ("Llegué a tiempo.", "I arrived on time."),
            ("Perdí el billete.", "I lost the ticket."),
            ("Voy a pagar con tarjeta.", "I am going to pay by card."),
            ("¿Puede ayudarme?", "Can you help me?"),
            ("Busco la salida.", "I am looking for the exit."),
            ("El desayuno es a las ocho.", "Breakfast is at eight."),
            ("El tren sale a las nueve.", "The train leaves at nine."),
            ("Fue un buen día.", "It was a good day."),
        ]
    elif level == 3:
        rows = [
            ("Creo que es una buena idea.", "I think it is a good idea."),
            ("Prefiero ir andando.", "I prefer to walk."),
            (f"Me parece bien ir {place_to}.", f"Going {en_to} seems fine to me."),
            ("En mi opinión, es una buena idea.", "In my opinion, it is a good idea."),
            ("No estoy seguro.", "I am not sure."),
            ("¿Qué le parece?", "What do you think?"),
            (f"Me interesa {place}.", f"I am interested in {en_place}."),
            ("Estoy de acuerdo.", "I agree."),
            ("No estoy de acuerdo.", "I disagree."),
            (f"Quizá vuelva {place_to} mañana.", f"Maybe I will return {en_to} tomorrow."),
            ("Depende del tiempo.", "It depends on the weather."),
            ("Para mí, es suficiente.", "For me, it is enough."),
            ("Lo siento, no puedo.", "Sorry, I cannot."),
            ("Claro que sí.", "Of course."),
            (f"Recomiendo {place}.", f"I recommend {en_place}."),
            ("Gracias por su opinión.", "Thank you for your opinion."),
        ]
    elif level == 4:
        rows = [
            ("Disculpe, hay un problema.", "Excuse me, there is a problem."),
            ("No funciona.", "It does not work."),
            ("¿Puede cambiar esto?", "Can you change this?"),
            ("He perdido la llave.", "I have lost the key."),
            (f"Necesito volver {place_to}.", f"I need to go back {en_to}."),
            ("¿Hay alguien que hable inglés?", "Is there anyone who speaks English?"),
            ("Me duele la cabeza.", "I have a headache."),
            ("¿Dónde puedo comprar agua?", "Where can I buy water?"),
            ("El pedido no es correcto.", "The order is not correct."),
            (f"Esperaba otra cosa {place_in}.", f"I expected something else {en_in}."),
            ("¿Puede llamar a un taxi?", "Can you call a taxi?"),
            ("Llevo esperando veinte minutos.", "I have been waiting for twenty minutes."),
            ("¿Me puede dar un recibo?", "Can you give me a receipt?"),
            ("No encuentro mi maleta.", "I cannot find my suitcase."),
            ("Por favor, hable más alto.", "Please speak louder."),
            ("Gracias por su ayuda.", "Thank you for your help."),
        ]
    else:
        rows = [
            (f"Si tengo tiempo, iré {place_to}.", f"If I have time, I will go {en_to}."),
            (f"Aunque llueva, quiero ver {place}.", f"Even if it rains, I want to see {en_place}."),
            ("Como era tarde, volví pronto.", "Because it was late, I came back soon."),
            ("Primero como, y después descanso.", "First I eat, and then I rest."),
            ("He venido porque necesito ayuda.", "I have come because I need help."),
            ("¿Me explica cómo llegar?", "Can you explain how to get there?"),
            (f"Cuando llegue {place_to}, le llamo.", f"When I arrive {en_to}, I will call you."),
            ("Prefiero caminar a coger un taxi.", "I prefer to walk rather than take a taxi."),
            (f"Ayer {place} estaba más tranquilo.", f"Yesterday {en_place} was quieter."),
            ("Mañana será un día largo.", "Tomorrow will be a long day."),
            ("Todavía no sé la hora exacta.", "I still do not know the exact time."),
            ("Le escribo para confirmar la hora.", "I am writing to confirm the time."),
            ("Si no es molestia, repita la dirección.", "If it is no trouble, please repeat the address."),
            (f"Volveré {place_from} antes de las seis.", f"I will come back {en_from} before six."),
            ("Ha sido un placer hablar con usted.", "It has been a pleasure to speak with you."),
            ("Que tenga un buen día.", "Have a good day."),
        ]
    return [(a, b, None) for a, b in rows]


def fr_lines(level, focus, thing, place_in, place_to, place_from, place, quality, en_thing, en_in, en_to, en_from, en_place, en_quality):
    ask, ask_en = ask_line("fr-FR", focus)
    if level == 1:
        rows = [
            ("Bonjour.", "Good morning."),
            ("S'il vous plaît.", "Please."),
            ("Merci.", "Thank you."),
            (ask, ask_en),
            (f"Où est {place} ?", f"Where is {en_place}?"),
            (f"Je suis {place_in}.", f"I am {en_in}."),
            (f"Je vais {place_to}.", f"I am going {en_to}."),
            ("Je ne comprends pas.", "I do not understand."),
            ("Pouvez-vous répéter ?", "Can you repeat?"),
            ("Combien ça coûte ?", "How much does it cost?"),
            ("Je ne parle pas très bien.", "I do not speak very well."),
            ("À bientôt.", "See you soon."),
            ("Aujourd'hui je veux pratiquer.", "Today I want to practise."),
            ("Plus lentement, s'il vous plaît.", "More slowly, please."),
            ("Les toilettes, s'il vous plaît.", "The toilet, please."),
            ("J'ai une réservation.", "I have a reservation."),
        ]
    elif level == 2:
        rows = [
            (f"Hier, j'étais {place_in}.", f"Yesterday I was {en_in}."),
            (f"Demain, je vais {place_to}.", f"Tomorrow I am going {en_to}."),
            ("Je suis déjà arrivé.", "I have already arrived."),
            ("Je n'ai pas encore fini.", "I have not finished yet."),
            (f"Je suis revenu {place_from} tôt.", f"I came back {en_from} early."),
            (f"J'ai attendu {place_in}.", f"I waited {en_in}."),
            ("J'ai aimé l'endroit.", "I liked the place."),
            ("La porte était ouverte.", "The door was open."),
            ("Je suis arrivé à l'heure.", "I arrived on time."),
            ("J'ai perdu le billet.", "I lost the ticket."),
            ("Je vais payer par carte.", "I am going to pay by card."),
            ("Pouvez-vous m'aider ?", "Can you help me?"),
            ("Je cherche la sortie.", "I am looking for the exit."),
            ("Le petit-déjeuner est à huit heures.", "Breakfast is at eight."),
            ("Le train part à neuf heures.", "The train leaves at nine."),
            ("C'était une bonne journée.", "It was a good day."),
        ]
    elif level == 3:
        rows = [
            ("Je pense que c'est une bonne idée.", "I think it is a good idea."),
            ("Je préfère marcher.", "I prefer to walk."),
            (f"Aller {place_to} me paraît bien.", f"Going {en_to} seems fine to me."),
            ("À mon avis, c'est une bonne idée.", "In my opinion, it is a good idea."),
            ("Je ne suis pas sûr.", "I am not sure."),
            ("Qu'en pensez-vous ?", "What do you think?"),
            (f"{place.capitalize()} m'intéresse.", f"{en_place.capitalize()} interests me."),
            ("Je suis d'accord.", "I agree."),
            ("Je ne suis pas d'accord.", "I disagree."),
            (f"Peut-être que je reviendrai {place_to} demain.", f"Maybe I will return {en_to} tomorrow."),
            ("Cela dépend du temps.", "It depends on the weather."),
            ("Pour moi, cela suffit.", "For me, it is enough."),
            ("Désolé, je ne peux pas.", "Sorry, I cannot."),
            ("Bien sûr.", "Of course."),
            (f"Je recommande {place}.", f"I recommend {en_place}."),
            ("Merci pour votre avis.", "Thank you for your opinion."),
        ]
    elif level == 4:
        rows = [
            ("Pardon, il y a un problème.", "Excuse me, there is a problem."),
            ("Cela ne marche pas.", "It does not work."),
            ("Pouvez-vous changer ceci ?", "Can you change this?"),
            ("J'ai perdu la clé.", "I have lost the key."),
            (f"Je dois retourner {place_to}.", f"I need to go back {en_to}."),
            ("Y a-t-il quelqu'un qui parle anglais ?", "Is there anyone who speaks English?"),
            ("J'ai mal à la tête.", "I have a headache."),
            ("Où puis-je acheter de l'eau ?", "Where can I buy water?"),
            ("La commande n'est pas correcte.", "The order is not correct."),
            (f"J'attendais autre chose {place_in}.", f"I expected something else {en_in}."),
            ("Pouvez-vous appeler un taxi ?", "Can you call a taxi?"),
            ("J'attends depuis vingt minutes.", "I have been waiting for twenty minutes."),
            ("Pouvez-vous me donner un reçu ?", "Can you give me a receipt?"),
            ("Je ne trouve pas ma valise.", "I cannot find my suitcase."),
            ("Parlez plus fort, s'il vous plaît.", "Please speak louder."),
            ("Merci pour votre aide.", "Thank you for your help."),
        ]
    else:
        rows = [
            (f"Si j'ai le temps, j'irai {place_to}.", f"If I have time, I will go {en_to}."),
            (f"Même s'il pleut, je veux voir {place}.", f"Even if it rains, I want to see {en_place}."),
            ("Comme il était tard, je suis rentré tôt.", "Because it was late, I came back soon."),
            ("D'abord je mange, ensuite je me repose.", "First I eat, and then I rest."),
            ("Je suis venu parce que j'ai besoin d'aide.", "I have come because I need help."),
            ("Pouvez-vous m'expliquer le chemin ?", "Can you explain the way?"),
            (f"Quand j'arriverai {place_to}, je vous appellerai.", f"When I arrive {en_to}, I will call you."),
            ("Je préfère marcher plutôt que prendre un taxi.", "I prefer to walk rather than take a taxi."),
            (f"Hier, {place} était plus calme.", f"Yesterday {en_place} was quieter."),
            ("Demain sera une longue journée.", "Tomorrow will be a long day."),
            ("Je ne connais pas encore l'heure exacte.", "I still do not know the exact time."),
            ("Je vous écris pour confirmer l'heure.", "I am writing to confirm the time."),
            ("Si ce n'est pas un dérangement, répétez l'adresse.", "If it is no trouble, please repeat the address."),
            (f"Je reviendrai {place_from} avant six heures.", f"I will come back {en_from} before six."),
            ("Ce fut un plaisir de parler avec vous.", "It was a pleasure to speak with you."),
            ("Bonne journée.", "Have a good day."),
        ]
    return [(a, b, None) for a, b in rows]


def it_lines(level, focus, thing, place_in, place_to, place_from, place, quality, en_thing, en_in, en_to, en_from, en_place, en_quality):
    ask, ask_en = ask_line("it-IT", focus)
    if level == 1:
        rows = [
            ("Buongiorno.", "Good morning."),
            ("Per favore.", "Please."),
            ("Grazie.", "Thank you."),
            (ask, ask_en),
            (f"Dov'è {place}?", f"Where is {en_place}?"),
            (f"Sono {place_in}.", f"I am {en_in}."),
            (f"Vado {place_to}.", f"I am going {en_to}."),
            ("Non capisco.", "I do not understand."),
            ("Può ripetere?", "Can you repeat?"),
            ("Quanto costa?", "How much does it cost?"),
            ("Non parlo molto bene.", "I do not speak very well."),
            ("A dopo.", "See you later."),
            ("Oggi voglio esercitarmi.", "Today I want to practise."),
            ("Più piano, per favore.", "More slowly, please."),
            ("Il bagno, per favore.", "The toilet, please."),
            ("Ho una prenotazione.", "I have a reservation."),
        ]
    elif level == 2:
        rows = [
            (f"Ieri ero {place_in}.", f"Yesterday I was {en_in}."),
            (f"Domani vado {place_to}.", f"Tomorrow I am going {en_to}."),
            ("Sono già arrivato.", "I have already arrived."),
            ("Non ho ancora finito.", "I have not finished yet."),
            (f"Sono tornato {place_from} presto.", f"I came back {en_from} early."),
            (f"Ho aspettato {place_in}.", f"I waited {en_in}."),
            ("Mi è piaciuto il posto.", "I liked the place."),
            ("La porta era aperta.", "The door was open."),
            ("Sono arrivato in orario.", "I arrived on time."),
            ("Ho perso il biglietto.", "I lost the ticket."),
            ("Pago con la carta.", "I am going to pay by card."),
            ("Può aiutarmi?", "Can you help me?"),
            ("Cerco l'uscita.", "I am looking for the exit."),
            ("La colazione è alle otto.", "Breakfast is at eight."),
            ("Il treno parte alle nove.", "The train leaves at nine."),
            ("È stata una bella giornata.", "It was a good day."),
        ]
    elif level == 3:
        rows = [
            ("Penso che sia una buona idea.", "I think it is a good idea."),
            ("Preferisco andare a piedi.", "I prefer to walk."),
            (f"Andare {place_to} mi sembra una buona idea.", f"Going {en_to} seems like a good idea."),
            ("Secondo me, è una buona idea.", "In my opinion, it is a good idea."),
            ("Non sono sicuro.", "I am not sure."),
            ("Lei cosa ne pensa?", "What do you think?"),
            (f"Mi interessa {place}.", f"I am interested in {en_place}."),
            ("Sono d'accordo.", "I agree."),
            ("Non sono d'accordo.", "I disagree."),
            (f"Forse torno {place_to} domani.", f"Maybe I will return {en_to} tomorrow."),
            ("Dipende dal tempo.", "It depends on the weather."),
            ("Per me, basta così.", "For me, it is enough."),
            ("Mi dispiace, non posso.", "Sorry, I cannot."),
            ("Certo.", "Of course."),
            (f"Consiglio {place}.", f"I recommend {en_place}."),
            ("Grazie per il suo parere.", "Thank you for your opinion."),
        ]
    else:
        rows = [
            ("Mi scusi, c'è un problema.", "Excuse me, there is a problem."),
            ("Non funziona.", "It does not work."),
            ("Può cambiare questo?", "Can you change this?"),
            ("Ho perso la chiave.", "I have lost the key."),
            (f"Devo tornare {place_to}.", f"I need to go back {en_to}."),
            ("C'è qualcuno che parla inglese?", "Is there anyone who speaks English?"),
            ("Ho mal di testa.", "I have a headache."),
            ("Dove posso comprare dell'acqua?", "Where can I buy water?"),
            ("L'ordine non è corretto.", "The order is not correct."),
            (f"Mi aspettavo altro {place_in}.", f"I expected something else {en_in}."),
            ("Può chiamare un taxi?", "Can you call a taxi?"),
            ("Aspetto da venti minuti.", "I have been waiting for twenty minutes."),
            ("Può darmi una ricevuta?", "Can you give me a receipt?"),
            ("Non trovo la valigia.", "I cannot find my suitcase."),
            ("Parli più forte, per favore.", "Please speak louder."),
            ("Grazie per l'aiuto.", "Thank you for your help."),
        ]
    return [(a, b, None) for a, b in rows]


def de_lines(level, focus, thing, place_in, place_to, place_from, place, quality, en_thing, en_in, en_to, en_from, en_place, en_quality):
    ask, ask_en = ask_line("de-DE", focus)
    if level == 1:
        rows = [
            ("Guten Morgen.", "Good morning."),
            ("Bitte.", "Please."),
            ("Danke.", "Thank you."),
            (ask, ask_en),
            (f"Wo ist {place}?", f"Where is {en_place}?"),
            (f"Ich bin {place_in}.", f"I am {en_in}."),
            (f"Ich gehe {place_to}.", f"I am going {en_to}."),
            ("Ich verstehe nicht.", "I do not understand."),
            ("Können Sie das wiederholen?", "Can you repeat?"),
            ("Wie viel kostet das?", "How much does it cost?"),
            ("Ich spreche nicht sehr gut.", "I do not speak very well."),
            ("Bis später.", "See you later."),
            ("Heute möchte ich üben.", "Today I want to practise."),
            ("Bitte sprechen Sie langsamer.", "Please speak more slowly."),
            ("Die Toilette, bitte.", "The toilet, please."),
            ("Ich habe eine Reservierung.", "I have a reservation."),
        ]
    elif level == 2:
        rows = [
            (f"Gestern war ich {place_in}.", f"Yesterday I was {en_in}."),
            (f"Morgen gehe ich {place_to}.", f"Tomorrow I am going {en_to}."),
            ("Ich bin schon angekommen.", "I have already arrived."),
            ("Ich bin noch nicht fertig.", "I have not finished yet."),
            (f"Ich bin früh {place_from} zurückgekommen.", f"I came back {en_from} early."),
            (f"Ich habe {place_in} gewartet.", f"I waited {en_in}."),
            ("Das hat mir gefallen.", "I liked that."),
            ("Die Tür war offen.", "The door was open."),
            ("Ich bin pünktlich angekommen.", "I arrived on time."),
            ("Ich habe die Fahrkarte verloren.", "I lost the ticket."),
            ("Ich zahle mit Karte.", "I am going to pay by card."),
            ("Können Sie mir helfen?", "Can you help me?"),
            ("Ich suche den Ausgang.", "I am looking for the exit."),
            ("Das Frühstück ist um acht.", "Breakfast is at eight."),
            ("Der Zug fährt um neun.", "The train leaves at nine."),
            ("Es war ein guter Tag.", "It was a good day."),
        ]
    elif level == 3:
        rows = [
            ("Ich glaube, das ist eine gute Idee.", "I think it is a good idea."),
            ("Ich gehe lieber zu Fuß.", "I prefer to walk."),
            (f"{place_to.capitalize()} zu gehen, finde ich gut.", f"Going {en_to} seems fine to me."),
            ("Meiner Meinung nach ist das eine gute Idee.", "In my opinion, it is a good idea."),
            ("Ich bin nicht sicher.", "I am not sure."),
            ("Was meinen Sie?", "What do you think?"),
            (f"{place.capitalize()} interessiert mich.", f"{en_place.capitalize()} interests me."),
            ("Ich stimme zu.", "I agree."),
            ("Ich stimme nicht zu.", "I disagree."),
            (f"Vielleicht komme ich morgen {place_to} zurück.", f"Maybe I will return {en_to} tomorrow."),
            ("Das hängt vom Wetter ab.", "It depends on the weather."),
            ("Für mich reicht das.", "For me, it is enough."),
            ("Entschuldigung, ich kann nicht.", "Sorry, I cannot."),
            ("Natürlich.", "Of course."),
            (f"Ich empfehle {place}.", f"I recommend {en_place}."),
            ("Danke für Ihre Meinung.", "Thank you for your opinion."),
        ]
    else:
        rows = [
            (f"Entschuldigung, es gibt ein Problem {place_in}.", f"Excuse me, there is a problem {en_in}."),
            ("Das funktioniert nicht.", "It does not work."),
            ("Können Sie das umtauschen?", "Can you change this?"),
            ("Ich habe den Schlüssel verloren.", "I have lost the key."),
            (f"Ich muss {place_to} zurückgehen.", f"I need to go back {en_to}."),
            ("Spricht hier jemand Englisch?", "Is there anyone who speaks English?"),
            ("Ich habe Kopfschmerzen.", "I have a headache."),
            ("Wo kann ich Wasser kaufen?", "Where can I buy water?"),
            ("Die Bestellung ist nicht richtig.", "The order is not correct."),
            (f"Ich habe {place_in} etwas anderes erwartet.", f"I expected something else {en_in}."),
            ("Können Sie ein Taxi rufen?", "Can you call a taxi?"),
            ("Ich warte seit zwanzig Minuten.", "I have been waiting for twenty minutes."),
            ("Können Sie mir eine Quittung geben?", "Can you give me a receipt?"),
            ("Ich finde meinen Koffer nicht.", "I cannot find my suitcase."),
            ("Bitte sprechen Sie lauter.", "Please speak louder."),
            ("Danke für Ihre Hilfe.", "Thank you for your help."),
        ]
    return [(a, b, None) for a, b in rows]


def japanese_lines(level: int, topic: dict) -> list[tuple[str, str, str | None]]:
    thing, place_in, place_to, place_from, place, quality = topic["ja"]
    r_thing, r_in, r_to, r_from, r_place, r_quality = topic["jr"]
    en_thing, en_in, en_to, en_from, en_place, en_quality = topic["en"]
    ask, ask_en, ask_ro = ASKS[topic["focus"]]["ja"]
    if level == 1:
        rows = [
            ("おはようございます。", "Good morning.", "ohayou gozaimasu"),
            ("おねがいします。", "Please.", "onegaishimasu"),
            ("ありがとう ございます。", "Thank you.", "arigatou gozaimasu"),
            (ask, ask_en, ask_ro),
            (f"{place} は どこ です か。", f"Where is {en_place}?", f"{r_place} wa doko desu ka"),
            (f"{place} に います。", f"I am {en_in}.", f"{r_place} ni imasu"),
            (f"{place_to} いきます。", f"I am going {en_to}.", f"{r_to} ikimasu"),
            ("わかりません。", "I do not understand.", "wakarimasen"),
            ("もう いちど おねがいします。", "Can you repeat?", "mou ichido onegaishimasu"),
            ("いくら です か。", "How much does it cost?", "ikura desu ka"),
            ("にほんご が まだ じょうず では ありません。", "I do not speak very well.", "nihongo ga mada jouzu dewa arimasen"),
            ("また あとで。", "See you later.", "mata atode"),
            ("きょう は いい てんき です。", "The weather is good today.", "kyou wa ii tenki desu"),
            ("ゆっくり はなして ください。", "Please speak more slowly.", "yukkuri hanashite kudasai"),
            ("トイレ は どこ です か。", "Where is the toilet?", "toire wa doko desu ka"),
            ("よやく が あります。", "I have a reservation.", "yoyaku ga arimasu"),
        ]
    elif level == 2:
        rows = [
            (f"きのう {place_in} いました。", f"Yesterday I was {en_in}.", f"kinou {r_in} imashita"),
            (f"あした {place_to} いきます。", f"Tomorrow I am going {en_to}.", f"ashita {r_to} ikimasu"),
            ("もう つきました。", "I have already arrived.", "mou tsukimashita"),
            ("まだ おわっていません。", "I have not finished yet.", "mada owatte imasen"),
            (f"{place_from} はやく かえりました。", f"I came back {en_from} early.", f"{r_from} hayaku kaerimashita"),
            (f"{place_in} まちました。", f"I waited {en_in}.", f"{r_in} machimashita"),
            ("その ばしょ が すき でした。", "I liked the place.", "sono basho ga suki deshita"),
            (f"{place} は あいていました。", f"{en_place.capitalize()} was open.", f"{r_place} wa aite imashita"),
            ("じかん どおり に つきました。", "I arrived on time.", "jikan doori ni tsukimashita"),
            ("きっぷ を なくしました。", "I lost the ticket.", "kippu o nakushimashita"),
            ("カード で はらいます。", "I am going to pay by card.", "kaado de haraimasu"),
            ("てつだって ください。", "Can you help me?", "tetsudatte kudasai"),
            ("でぐち を さがしています。", "I am looking for the exit.", "deguchi o sagashite imasu"),
            ("あさごはん は はちじ です。", "Breakfast is at eight.", "asagohan wa hachiji desu"),
            ("でんしゃ は くじ に でます。", "The train leaves at nine.", "densha wa kuji ni demasu"),
            ("いい いちにち でした。", "It was a good day.", "ii ichinichi deshita"),
        ]
    elif level == 3:
        rows = [
            ("いい アイデア だと おもいます。", "I think it is a good idea.", "ii aidea da to omoimasu"),
            ("あるいて いく ほう が いい です。", "I prefer to walk.", "aruite iku hou ga ii desu"),
            (f"{place_to} いく の は いい と おもいます。", f"Going {en_to} seems fine to me.", f"{r_to} iku no wa ii to omoimasu"),
            ("わたし の いけん です。", "In my opinion, it is a good idea.", "watashi no iken desu"),
            ("よく わかりません。", "I am not sure.", "yoku wakarimasen"),
            ("どう おもいます か。", "What do you think?", "dou omoimasu ka"),
            (f"{place} に きょうみ が あります。", f"I am interested in {en_place}.", f"{r_place} ni kyoumi ga arimasu"),
            ("さんせい です。", "I agree.", "sansei desu"),
            ("さんせい では ありません。", "I disagree.", "sansei dewa arimasen"),
            (f"たぶん あした {place_to} もどります。", f"Maybe I will return {en_to} tomorrow.", f"tabun ashita {r_to} modorimasu"),
            ("てんき に よります。", "It depends on the weather.", "tenki ni yorimasu"),
            ("これ で じゅうぶん です。", "For me, it is enough.", "kore de juubun desu"),
            ("すみません、できません。", "Sorry, I cannot.", "sumimasen, dekimasen"),
            ("もちろん です。", "Of course.", "mochiron desu"),
            (f"{place} を おすすめ します。", f"I recommend {en_place}.", f"{r_place} o osusume shimasu"),
            ("いけん を ありがとう ございます。", "Thank you for your opinion.", "iken o arigatou gozaimasu"),
        ]
    elif level == 4:
        rows = [
            ("すみません、もんだい が あります。", "Excuse me, there is a problem.", "sumimasen, mondai ga arimasu"),
            ("うごきません。", "It does not work.", "ugokimasen"),
            ("これ を かえて ください。", "Can you change this?", "kore o kaete kudasai"),
            ("かぎ を なくしました。", "I have lost the key.", "kagi o nakushimashita"),
            (f"{place_to} もどる ひつよう が あります。", f"I need to go back {en_to}.", f"{r_to} modoru hitsuyou ga arimasu"),
            ("えいご を はなせる ひと は います か。", "Is there anyone who speaks English?", "eigo o hanaseru hito wa imasu ka"),
            ("あたま が いたい です。", "I have a headache.", "atama ga itai desu"),
            ("みず は どこ で かえます か。", "Where can I buy water?", "mizu wa doko de kaemasu ka"),
            ("ちゅうもん が ちがいます。", "The order is not correct.", "chuumon ga chigaimasu"),
            (f"{place_in} べつの もの を きたい していました。", f"I expected something else {en_in}.", f"{r_in} betsu no mono o kitai shite imashita"),
            ("タクシー を よんで ください。", "Can you call a taxi?", "takushii o yonde kudasai"),
            ("にじゅっぷん まっています。", "I have been waiting for twenty minutes.", "nijuppun matte imasu"),
            ("レシート を ください。", "Can you give me a receipt?", "reshiito o kudasai"),
            ("にもつ が みつかりません。", "I cannot find my suitcase.", "nimotsu ga mitsukarimasen"),
            ("もう すこし おおきい こえ で おねがいします。", "Please speak louder.", "mou sukoshi ookii koe de onegaishimasu"),
            ("てつだい を ありがとう ございます。", "Thank you for your help.", "tetsudai o arigatou gozaimasu"),
        ]
    else:
        rows = [
            (f"じかん が あれば {place_to} いきます。", f"If I have time, I will go {en_to}.", f"jikan ga areba {r_to} ikimasu"),
            (f"あめ でも {place} を みたい です。", f"Even if it rains, I want to see {en_place}.", f"ame demo {r_place} o mitai desu"),
            ("おそかった ので、はやく かえりました。", "Because it was late, I came back soon.", "osokatta node, hayaku kaerimashita"),
            ("はじめに たべて、そのあと やすみます。", "First I eat, and then I rest.", "hajime ni tabete, sono ato yasumimasu"),
            ("てつだい が ひつよう なので きました。", "I have come because I need help.", "tetsudai ga hitsuyou nanode kimashita"),
            ("いきかた を おしえて ください。", "Can you explain the way?", "ikikata o oshiete kudasai"),
            (f"{place_to} ついたら でんわ します。", f"When I arrive {en_to}, I will call you.", f"{r_to} tsuitara denwa shimasu"),
            ("タクシー より あるく ほう が いい です。", "I prefer to walk rather than take a taxi.", "takushii yori aruku hou ga ii desu"),
            (f"きのう {place} は もっと しずか でした。", f"Yesterday {en_place} was quieter.", f"kinou {r_place} wa motto shizuka deshita"),
            ("あした は ながい いちにち に なります。", "Tomorrow will be a long day.", "ashita wa nagai ichinichi ni narimasu"),
            ("ただしい じかん が まだ わかりません。", "I still do not know the exact time.", "tadashii jikan ga mada wakarimasen"),
            ("じかん を かくにん する ために かきます。", "I am writing to confirm the time.", "jikan o kakunin suru tame ni kakimasu"),
            ("よろしければ、じゅうしょ を もう いちど おねがいします。", "If it is no trouble, please repeat the address.", "yoroshikereba, juusho o mou ichido onegaishimasu"),
            (f"ろくじ まえ に {place_from} かえります。", f"I will come back {en_from} before six.", f"rokuji mae ni {r_from} kaerimasu"),
            ("おはなし できて うれしい です。", "It was a pleasure to speak with you.", "ohanashi dekite ureshii desu"),
            ("よい いちにち を。", "Have a good day.", "yoi ichinichi o"),
        ]
    return rows


def later_fallback(level, thing, en_thing, place, en_place):
    raise RuntimeError(f"Portuguese only has levels 1 and 2, not {level}")


def unique_rows(rows: list[tuple[str, str, str | None]]) -> list[tuple[str, str, str | None]]:
    seen_target = set()
    seen_en = set()
    kept = []
    for target, en, romaji in rows:
        key_t = target.strip().lower()
        key_e = en.strip().lower()
        if not target.strip() or not en.strip():
            raise RuntimeError(f"Empty phrase: {target!r} {en!r}")
        if key_t in seen_target or key_e in seen_en:
            continue
        seen_target.add(key_t)
        seen_en.add(key_e)
        kept.append((target, en, romaji))
    if len(kept) < 12:
        raise RuntimeError(f"Only {len(kept)} unique phrases")
    return kept


def lesson_record(lang: str, level: int, index: int) -> dict:
    topic = TOPICS[index]
    rows = unique_rows(lines_for(lang, level, topic))
    items = []
    reading = []
    for offset, (target, en, romaji) in enumerate(rows[:16], start=1):
        phrase = {
            "id": f"{lang}-{level}-{index + 1}-{offset if offset <= 12 else 'r' + str(offset - 12)}",
            "target": target,
            "en": en,
        }
        if romaji:
            phrase["romaji"] = romaji
        if offset <= 12:
            items.append(phrase)
        else:
            reading.append(phrase)
    return {
        "n": index + 1,
        "kind": "full",
        "focus": f"{topic['focus']}. Level {level} spoken practice.",
        "items": items,
        "reading": reading,
    }


def build_language(lang: str) -> dict:
    levels = {}
    for level in LEVELS[lang]:
        levels[str(level)] = {"lessons": [lesson_record(lang, level, index) for index in range(30)]}
    return levels


def main() -> None:
    core = {lang: build_language(lang) for lang in ("pt-PT", "es-ES", "ja-JP", "fr-FR")}
    extra = {lang: build_language(lang) for lang in ("it-IT", "de-DE")}
    (ROOT / "src/data/curriculum.json").write_text(json.dumps(core, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (ROOT / "src/data/curriculum-it-de.json").write_text(json.dumps(extra, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("wrote original curriculum")


if __name__ == "__main__":
    main()
