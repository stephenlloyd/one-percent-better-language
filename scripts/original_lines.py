"""Topic-specific spoken lines for the original curriculum."""

from __future__ import annotations

# Short opener for each everyday topic. Lesson 1 stays a greeting lesson.
OPENERS = {
    "Greetings": {
        "pt-PT": ("Bom dia.", "Good morning.", None),
        "es-ES": ("Buenos días.", "Good morning.", None),
        "fr-FR": ("Bonjour.", "Good morning.", None),
        "it-IT": ("Buongiorno.", "Good morning.", None),
        "de-DE": ("Guten Morgen.", "Good morning.", None),
        "ja-JP": ("おはようございます。", "Good morning.", "ohayou gozaimasu"),
    },
    "Introductions": {
        "pt-PT": ("Muito prazer.", "Pleased to meet you.", None),
        "es-ES": ("Mucho gusto.", "Pleased to meet you.", None),
        "fr-FR": ("Enchanté.", "Pleased to meet you.", None),
        "it-IT": ("Piacere.", "Pleased to meet you.", None),
        "de-DE": ("Freut mich.", "Pleased to meet you.", None),
        "ja-JP": ("はじめまして。", "Pleased to meet you.", "hajimemashite"),
    },
    "Please and thanks": {
        "pt-PT": ("Com licença.", "Excuse me.", None),
        "es-ES": ("Con permiso.", "Excuse me.", None),
        "fr-FR": ("Pardon.", "Excuse me.", None),
        "it-IT": ("Permesso.", "Excuse me.", None),
        "de-DE": ("Entschuldigung.", "Excuse me.", None),
        "ja-JP": ("すみません。", "Excuse me.", "sumimasen"),
    },
    "Numbers": {
        "pt-PT": ("Um bilhete, por favor.", "One ticket, please.", None),
        "es-ES": ("Un billete, por favor.", "One ticket, please.", None),
        "fr-FR": ("Un billet, s'il vous plaît.", "One ticket, please.", None),
        "it-IT": ("Un biglietto, per favore.", "One ticket, please.", None),
        "de-DE": ("Eine Fahrkarte, bitte.", "One ticket, please.", None),
        "ja-JP": ("きっぷ を いちまい ください。", "One ticket, please.", "kippu o ichimai kudasai"),
    },
    "At the café": {
        "pt-PT": ("A ementa, por favor.", "The menu, please.", None),
        "es-ES": ("La carta, por favor.", "The menu, please.", None),
        "fr-FR": ("La carte, s'il vous plaît.", "The menu, please.", None),
        "it-IT": ("Il menu, per favore.", "The menu, please.", None),
        "de-DE": ("Die Speisekarte, bitte.", "The menu, please.", None),
        "ja-JP": ("メニュー を ください。", "The menu, please.", "menyuu o kudasai"),
    },
    "Food and drink": {
        "pt-PT": ("A sopa, por favor.", "The soup, please.", None),
        "es-ES": ("La sopa, por favor.", "The soup, please.", None),
        "fr-FR": ("La soupe, s'il vous plaît.", "The soup, please.", None),
        "it-IT": ("La zuppa, per favore.", "The soup, please.", None),
        "de-DE": ("Die Suppe, bitte.", "The soup, please.", None),
        "ja-JP": ("スープ を ください。", "The soup, please.", "suupu o kudasai"),
    },
    "Directions": {
        "pt-PT": ("Siga em frente.", "Go straight ahead.", None),
        "es-ES": ("Siga recto.", "Go straight ahead.", None),
        "fr-FR": ("Continuez tout droit.", "Go straight ahead.", None),
        "it-IT": ("Vada sempre dritto.", "Go straight ahead.", None),
        "de-DE": ("Gehen Sie geradeaus.", "Go straight ahead.", None),
        "ja-JP": ("まっすぐ いって ください。", "Go straight ahead.", "massugu itte kudasai"),
    },
    "Time": {
        "pt-PT": ("Que horas são?", "What time is it?", None),
        "es-ES": ("¿Qué hora es?", "What time is it?", None),
        "fr-FR": ("Quelle heure est-il ?", "What time is it?", None),
        "it-IT": ("Che ore sono?", "What time is it?", None),
        "de-DE": ("Wie spät ist es?", "What time is it?", None),
        "ja-JP": ("なんじ です か。", "What time is it?", "nanji desu ka"),
    },
    "Days of the week": {
        "pt-PT": ("Hoje é segunda-feira.", "Today is Monday.", None),
        "es-ES": ("Hoy es lunes.", "Today is Monday.", None),
        "fr-FR": ("Aujourd'hui, c'est lundi.", "Today is Monday.", None),
        "it-IT": ("Oggi è lunedì.", "Today is Monday.", None),
        "de-DE": ("Heute ist Montag.", "Today is Monday.", None),
        "ja-JP": ("きょう は げつようび です。", "Today is Monday.", "kyou wa getsuyoubi desu"),
    },
    "At the hotel": {
        "pt-PT": ("Tenho uma reserva.", "I have a reservation.", None),
        "es-ES": ("Tengo una reserva.", "I have a reservation.", None),
        "fr-FR": ("J'ai une réservation.", "I have a reservation.", None),
        "it-IT": ("Ho una prenotazione.", "I have a reservation.", None),
        "de-DE": ("Ich habe eine Reservierung.", "I have a reservation.", None),
        "ja-JP": ("よやく が あります。", "I have a reservation.", "yoyaku ga arimasu"),
    },
    "Shopping": {
        "pt-PT": ("Quanto custa esta camisa?", "How much is this shirt?", None),
        "es-ES": ("¿Cuánto cuesta esta camisa?", "How much is this shirt?", None),
        "fr-FR": ("Combien coûte cette chemise ?", "How much is this shirt?", None),
        "it-IT": ("Quanto costa questa camicia?", "How much is this shirt?", None),
        "de-DE": ("Was kostet dieses Hemd?", "How much is this shirt?", None),
        "ja-JP": ("この シャツ は いくら です か。", "How much is this shirt?", "kono shatsu wa ikura desu ka"),
    },
    "Transport": {
        "pt-PT": ("O autocarro está atrasado.", "The bus is late.", None),
        "es-ES": ("El autobús llega tarde.", "The bus is late.", None),
        "fr-FR": ("Le bus est en retard.", "The bus is late.", None),
        "it-IT": ("L'autobus è in ritardo.", "The bus is late.", None),
        "de-DE": ("Der Bus hat Verspätung.", "The bus is late.", None),
        "ja-JP": ("バス が おくれて います。", "The bus is late.", "basu ga okurete imasu"),
    },
    "Family": {
        "pt-PT": ("Esta é a minha irmã.", "This is my sister.", None),
        "es-ES": ("Esta es mi hermana.", "This is my sister.", None),
        "fr-FR": ("Voici ma sœur.", "This is my sister.", None),
        "it-IT": ("Questa è mia sorella.", "This is my sister.", None),
        "de-DE": ("Das ist meine Schwester.", "This is my sister.", None),
        "ja-JP": ("こちら は いもうと です。", "This is my sister.", "kochira wa imouto desu"),
    },
    "At home": {
        "pt-PT": ("Não encontro a chave.", "I cannot find the key.", None),
        "es-ES": ("No encuentro la llave.", "I cannot find the key.", None),
        "fr-FR": ("Je ne trouve pas la clé.", "I cannot find the key.", None),
        "it-IT": ("Non trovo la chiave.", "I cannot find the key.", None),
        "de-DE": ("Ich finde den Schlüssel nicht.", "I cannot find the key.", None),
        "ja-JP": ("かぎ が みつかりません。", "I cannot find the key.", "kagi ga mitsukarimasen"),
    },
    "Weather": {
        "pt-PT": ("Hoje há vento.", "It is windy today.", None),
        "es-ES": ("Hoy hace viento.", "It is windy today.", None),
        "fr-FR": ("Il y a du vent aujourd'hui.", "It is windy today.", None),
        "it-IT": ("Oggi c'è vento.", "It is windy today.", None),
        "de-DE": ("Heute ist es windig.", "It is windy today.", None),
        "ja-JP": ("きょう は かぜ が つよい です。", "It is windy today.", "kyou wa kaze ga tsuyoi desu"),
    },
    "Health": {
        "pt-PT": ("Preciso de uma farmácia.", "I need a pharmacy.", None),
        "es-ES": ("Necesito una farmacia.", "I need a pharmacy.", None),
        "fr-FR": ("J'ai besoin d'une pharmacie.", "I need a pharmacy.", None),
        "it-IT": ("Ho bisogno di una farmacia.", "I need a pharmacy.", None),
        "de-DE": ("Ich brauche eine Apotheke.", "I need a pharmacy.", None),
        "ja-JP": ("くすりや を さがして います。", "I am looking for a pharmacy.", "kusuriya o sagashite imasu"),
    },
    "Work": {
        "pt-PT": ("A reunião começa agora.", "The meeting starts now.", None),
        "es-ES": ("La reunión empieza ahora.", "The meeting starts now.", None),
        "fr-FR": ("La réunion commence maintenant.", "The meeting starts now.", None),
        "it-IT": ("La riunione comincia adesso.", "The meeting starts now.", None),
        "de-DE": ("Die Besprechung beginnt jetzt.", "The meeting starts now.", None),
        "ja-JP": ("かいぎ は いま はじまります。", "The meeting starts now.", "kaigi wa ima hajimarimasu"),
    },
    "On the phone": {
        "pt-PT": ("Estou a ligar do hotel.", "I am calling from the hotel.", None),
        "es-ES": ("Llamo desde el hotel.", "I am calling from the hotel.", None),
        "fr-FR": ("J'appelle de l'hôtel.", "I am calling from the hotel.", None),
        "it-IT": ("Chiamo dall'hotel.", "I am calling from the hotel.", None),
        "de-DE": ("Ich rufe vom Hotel an.", "I am calling from the hotel.", None),
        "ja-JP": ("ホテル から でんわ して います。", "I am calling from the hotel.", "hoteru kara denwa shite imasu"),
    },
    "Clothes": {
        "pt-PT": ("Estes sapatos são confortáveis.", "These shoes are comfortable.", None),
        "es-ES": ("Estos zapatos son cómodos.", "These shoes are comfortable.", None),
        "fr-FR": ("Ces chaussures sont confortables.", "These shoes are comfortable.", None),
        "it-IT": ("Queste scarpe sono comode.", "These shoes are comfortable.", None),
        "de-DE": ("Diese Schuhe sind bequem.", "These shoes are comfortable.", None),
        "ja-JP": ("この くつ は らく です。", "These shoes are comfortable.", "kono kutsu wa raku desu"),
    },
    "Money": {
        "pt-PT": ("Posso pagar com cartão?", "Can I pay by card?", None),
        "es-ES": ("¿Puedo pagar con tarjeta?", "Can I pay by card?", None),
        "fr-FR": ("Je peux payer par carte ?", "Can I pay by card?", None),
        "it-IT": ("Posso pagare con la carta?", "Can I pay by card?", None),
        "de-DE": ("Kann ich mit Karte zahlen?", "Can I pay by card?", None),
        "ja-JP": ("カード で はらえます か。", "Can I pay by card?", "kaado de haraemasu ka"),
    },
    "At the airport": {
        "pt-PT": ("Aqui está o meu passaporte.", "Here is my passport.", None),
        "es-ES": ("Aquí está mi pasaporte.", "Here is my passport.", None),
        "fr-FR": ("Voici mon passeport.", "Here is my passport.", None),
        "it-IT": ("Ecco il mio passaporto.", "Here is my passport.", None),
        "de-DE": ("Hier ist mein Reisepass.", "Here is my passport.", None),
        "ja-JP": ("パスポート を どうぞ。", "Here is my passport.", "pasupooto o douzo"),
    },
    "Making plans": {
        "pt-PT": ("Vamos dar um passeio?", "Shall we go for a walk?", None),
        "es-ES": ("¿Damos un paseo?", "Shall we go for a walk?", None),
        "fr-FR": ("On fait une promenade ?", "Shall we go for a walk?", None),
        "it-IT": ("Facciamo una passeggiata?", "Shall we go for a walk?", None),
        "de-DE": ("Machen wir einen Spaziergang?", "Shall we go for a walk?", None),
        "ja-JP": ("さんぽ しません か。", "Shall we go for a walk?", "sanpo shimasen ka"),
    },
    "Feelings": {
        "pt-PT": ("Preciso de um descanso.", "I need a rest.", None),
        "es-ES": ("Necesito un descanso.", "I need a rest.", None),
        "fr-FR": ("J'ai besoin d'une pause.", "I need a rest.", None),
        "it-IT": ("Ho bisogno di una pausa.", "I need a rest.", None),
        "de-DE": ("Ich brauche eine Pause.", "I need a rest.", None),
        "ja-JP": ("すこし やすみたい です。", "I need a rest.", "sukoshi yasumitai desu"),
    },
    "Ordering a meal": {
        "pt-PT": ("Queria o peixe, por favor.", "I would like the fish, please.", None),
        "es-ES": ("Quisiera el pescado, por favor.", "I would like the fish, please.", None),
        "fr-FR": ("Je voudrais le poisson, s'il vous plaît.", "I would like the fish, please.", None),
        "it-IT": ("Vorrei il pesce, per favore.", "I would like the fish, please.", None),
        "de-DE": ("Ich möchte den Fisch, bitte.", "I would like the fish, please.", None),
        "ja-JP": ("さかな を ください。", "The fish, please.", "sakana o kudasai"),
    },
    "At the market": {
        "pt-PT": ("A fruta parece fresca.", "The fruit looks fresh.", None),
        "es-ES": ("La fruta parece fresca.", "The fruit looks fresh.", None),
        "fr-FR": ("Les fruits ont l'air frais.", "The fruit looks fresh.", None),
        "it-IT": ("La frutta sembra fresca.", "The fruit looks fresh.", None),
        "de-DE": ("Das Obst sieht frisch aus.", "The fruit looks fresh.", None),
        "ja-JP": ("くだもの が しんせん です。", "The fruit looks fresh.", "kudamono ga shinsen desu"),
    },
    "Asking for help": {
        "pt-PT": ("Estou perdido.", "I am lost.", None),
        "es-ES": ("Estoy perdido.", "I am lost.", None),
        "fr-FR": ("Je suis perdu.", "I am lost.", None),
        "it-IT": ("Mi sono perso.", "I am lost.", None),
        "de-DE": ("Ich habe mich verlaufen.", "I am lost.", None),
        "ja-JP": ("みち に まよいました。", "I am lost.", "michi ni mayoimashita"),
    },
    "Travel": {
        "pt-PT": ("O comboio já chegou.", "The train has already arrived.", None),
        "es-ES": ("El tren ya ha llegado.", "The train has already arrived.", None),
        "fr-FR": ("Le train est déjà arrivé.", "The train has already arrived.", None),
        "it-IT": ("Il treno è già arrivato.", "The train has already arrived.", None),
        "de-DE": ("Der Zug ist schon angekommen.", "The train has already arrived.", None),
        "ja-JP": ("でんしゃ は もう つきました。", "The train has already arrived.", "densha wa mou tsukimashita"),
    },
    "Opinions": {
        "pt-PT": ("Este livro é interessante.", "This book is interesting.", None),
        "es-ES": ("Este libro es interesante.", "This book is interesting.", None),
        "fr-FR": ("Ce livre est intéressant.", "This book is interesting.", None),
        "it-IT": ("Questo libro è interessante.", "This book is interesting.", None),
        "de-DE": ("Dieses Buch ist interessant.", "This book is interesting.", None),
        "ja-JP": ("この ほん は おもしろい です。", "This book is interesting.", "kono hon wa omoshiroi desu"),
    },
    "Polite requests": {
        "pt-PT": ("A conta, por favor.", "The bill, please.", None),
        "es-ES": ("La cuenta, por favor.", "The bill, please.", None),
        "fr-FR": ("L'addition, s'il vous plaît.", "The bill, please.", None),
        "it-IT": ("Il conto, per favore.", "The bill, please.", None),
        "de-DE": ("Die Rechnung, bitte.", "The bill, please.", None),
        "ja-JP": ("おかいけい を おねがいします。", "The bill, please.", "okaikei o onegaishimasu"),
    },
    "A short review": {
        "pt-PT": ("Vamos rever esta frase.", "Let us review this sentence.", None),
        "es-ES": ("Vamos a repasar esta frase.", "Let us review this sentence.", None),
        "fr-FR": ("Revoyons cette phrase.", "Let us review this sentence.", None),
        "it-IT": ("Ripassiamo questa frase.", "Let us review this sentence.", None),
        "de-DE": ("Wiederholen wir diesen Satz.", "Let us review this sentence.", None),
        "ja-JP": ("この ぶん を ふくしゅう します。", "Let us review this sentence.", "kono bun o fukushuu shimasu"),
    },
}


def _cap(text: str) -> str:
    return text[:1].upper() + text[1:] if text else text


def lines_for_topic(lang: str, level: int, topic: dict, ask: tuple[str, str, str | None]) -> list[tuple[str, str, str | None]]:
    focus = topic["focus"]
    opener = OPENERS[focus][lang]
    ask_target, ask_en, ask_ro = ask
    if lang == "ja-JP":
        place_in, place_to, place_from, place = topic["ja"][1], topic["ja"][2], topic["ja"][3], topic["ja"][4]
        r_in, r_to, r_from, r_place = topic["jr"][1], topic["jr"][2], topic["jr"][3], topic["jr"][4]
    else:
        key = {"pt-PT": "pt", "es-ES": "es", "fr-FR": "fr", "it-IT": "it", "de-DE": "de"}[lang]
        place_in, place_to, place_from, place = topic[key][1], topic[key][2], topic[key][3], topic[key][4]
        r_in = r_to = r_from = r_place = ""
    en_in, en_to, en_from, en_place = topic["en"][1], topic["en"][2], topic["en"][3], topic["en"][4]

    if lang == "pt-PT":
        frames = _pt(level, place, place_in, place_to, place_from, en_place, en_in, en_to, en_from)
    elif lang == "es-ES":
        frames = _es(level, place, place_in, place_to, place_from, en_place, en_in, en_to, en_from)
    elif lang == "fr-FR":
        frames = _fr(level, place, place_in, place_to, place_from, en_place, en_in, en_to, en_from)
    elif lang == "it-IT":
        frames = _it(level, place, place_in, place_to, place_from, en_place, en_in, en_to, en_from)
    elif lang == "de-DE":
        frames = _de(level, place, place_in, place_to, place_from, en_place, en_in, en_to, en_from)
    else:
        frames = _ja(level, place, place_in, place_to, place_from, r_place, r_in, r_to, r_from, en_place, en_in, en_to, en_from)

    rows = [opener, (ask_target, ask_en, ask_ro), *frames, *SPARES[lang]]
    return rows


SPARES = {
    "pt-PT": [
        ("Preciso de ajuda.", "I need help.", None),
        ("Pode falar mais alto?", "Can you speak louder?", None),
        ("Está bem, obrigado.", "All right, thank you.", None),
    ],
    "es-ES": [
        ("Necesito ayuda.", "I need help.", None),
        ("¿Puede hablar más alto?", "Can you speak louder?", None),
        ("De acuerdo, gracias.", "All right, thank you.", None),
    ],
    "fr-FR": [
        ("J'ai besoin d'aide.", "I need help.", None),
        ("Pouvez-vous parler plus fort ?", "Can you speak louder?", None),
        ("D'accord, merci.", "All right, thank you.", None),
    ],
    "it-IT": [
        ("Ho bisogno di aiuto.", "I need help.", None),
        ("Può parlare più forte?", "Can you speak louder?", None),
        ("Va bene, grazie.", "All right, thank you.", None),
    ],
    "de-DE": [
        ("Ich brauche Hilfe.", "I need help.", None),
        ("Können Sie lauter sprechen?", "Can you speak louder?", None),
        ("In Ordnung, danke.", "All right, thank you.", None),
    ],
    "ja-JP": [
        ("てつだい が ひつよう です。", "I need help.", "tetsudai ga hitsuyou desu"),
        ("もっと おおきい こえ で おねがいします。", "Can you speak louder?", "motto ookii koe de onegaishimasu"),
        ("わかりました、ありがとう。", "All right, thank you.", "wakarimashita arigatou"),
    ],
}


def _pt(level, place, place_in, place_to, place_from, en_place, en_in, en_to, en_from):
    if level == 1:
        rows = [
            (f"Onde fica {place}?", f"Where is {en_place}?"),
            (f"Estou {place_in}.", f"I am {en_in}."),
            (f"Vou {place_to}.", f"I am going {en_to}."),
            (f"Venho {place_from}.", f"I am coming {en_from}."),
            (f"Procuro {place}.", f"I am looking for {en_place}."),
            (f"Gosto de ir {place_to}.", f"I like going {en_to}."),
            (f"Podemos ir {place_to}?", f"Can we go {en_to}?"),
            (f"Encontramo-nos {place_in}.", f"Let us meet {en_in}."),
            ("Não percebo.", "I do not understand."),
            ("Pode repetir?", "Can you repeat?"),
            (f"Fico {place_in} mais um pouco.", f"I will stay {en_in} a little longer."),
            ("Até logo.", "See you later."),
            ("Fala mais devagar, por favor.", "Please speak more slowly."),
            (f"Hoje pratico {place_in}.", f"Today I am practising {en_in}."),
        ]
    elif level == 2:
        rows = [
            (f"Ontem estive {place_in}.", f"Yesterday I was {en_in}."),
            (f"Amanhã vou {place_to}.", f"Tomorrow I am going {en_to}."),
            (f"Voltei {place_from} cedo.", f"I came back {en_from} early."),
            (f"Esperei {place_in}.", f"I waited {en_in}."),
            (f"Gostei de estar {place_in}.", f"I liked being {en_in}."),
            ("Já cheguei.", "I have already arrived."),
            ("Ainda não terminei.", "I have not finished yet."),
            ("Cheguei a horas.", "I arrived on time."),
            ("Pode ajudar-me?", "Can you help me?"),
            (f"Procurei {place} ontem.", f"I looked for {en_place} yesterday."),
            ("Vou pagar com cartão.", "I am going to pay by card."),
            (f"Saí {place_from} às seis.", f"I left {en_from} at six."),
            (f"Chegar {place_to} foi fácil.", f"Getting {en_to} was easy."),
            ("Foi um bom dia.", "It was a good day."),
        ]
    else:
        raise RuntimeError(f"Portuguese has no level {level}")
    return [(a, b, None) for a, b in rows]


def _es(level, place, place_in, place_to, place_from, en_place, en_in, en_to, en_from):
    if level == 1:
        rows = [
            (f"¿Dónde está {place}?", f"Where is {en_place}?"),
            (f"Estoy {place_in}.", f"I am {en_in}."),
            (f"Voy {place_to}.", f"I am going {en_to}."),
            (f"Vengo {place_from}.", f"I am coming {en_from}."),
            (f"Busco {place}.", f"I am looking for {en_place}."),
            (f"Me gusta ir {place_to}.", f"I like going {en_to}."),
            (f"¿Podemos ir {place_to}?", f"Can we go {en_to}?"),
            (f"Quedamos {place_in}.", f"Let us meet {en_in}."),
            ("No entiendo.", "I do not understand."),
            ("¿Puede repetir?", "Can you repeat?"),
            (f"Me quedo {place_in} un rato.", f"I will stay {en_in} for a while."),
            ("Hasta luego.", "See you later."),
            ("Más despacio, por favor.", "More slowly, please."),
            (f"Hoy practico {place_in}.", f"Today I am practising {en_in}."),
        ]
    elif level == 2:
        rows = [
            (f"Ayer estuve {place_in}.", f"Yesterday I was {en_in}."),
            (f"Mañana voy {place_to}.", f"Tomorrow I am going {en_to}."),
            (f"Volví {place_from} temprano.", f"I came back {en_from} early."),
            (f"Esperé {place_in}.", f"I waited {en_in}."),
            (f"Me gustó estar {place_in}.", f"I liked being {en_in}."),
            ("Ya he llegado.", "I have already arrived."),
            ("Todavía no he terminado.", "I have not finished yet."),
            ("Llegué a tiempo.", "I arrived on time."),
            ("¿Puede ayudarme?", "Can you help me?"),
            (f"Busqué {place} ayer.", f"I looked for {en_place} yesterday."),
            ("Voy a pagar con tarjeta.", "I am going to pay by card."),
            (f"Salí {place_from} a las seis.", f"I left {en_from} at six."),
            (f"Llegar {place_to} fue fácil.", f"Getting {en_to} was easy."),
            ("Fue un buen día.", "It was a good day."),
        ]
    elif level == 3:
        rows = [
            (f"Creo que ir {place_to} es una buena idea.", f"I think going {en_to} is a good idea."),
            ("Prefiero ir andando.", "I prefer to walk."),
            (f"Me parece bien ir {place_to}.", f"Going {en_to} seems fine to me."),
            (f"En mi opinión, vale la pena ir {place_to}.", f"In my opinion, going {en_to} is worth it."),
            ("No estoy seguro.", "I am not sure."),
            ("¿Qué le parece?", "What do you think?"),
            (f"Me interesa {place}.", f"I am interested in {en_place}."),
            ("Estoy de acuerdo.", "I agree."),
            ("No estoy de acuerdo.", "I disagree."),
            (f"Quizá vuelva {place_to} mañana.", f"Maybe I will return {en_to} tomorrow."),
            ("Depende del tiempo.", "It depends on the weather."),
            (f"Para mí, {place} es suficiente.", f"For me, {en_place} is enough."),
            ("Lo siento, no puedo.", "Sorry, I cannot."),
            (f"Recomiendo {place}.", f"I recommend {en_place}."),
        ]
    elif level == 4:
        rows = [
            ("Disculpe, hay un problema.", "Excuse me, there is a problem."),
            (f"No encuentro {place}.", f"I cannot find {en_place}."),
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
            (f"Ayer volví {place_to}.", f"Yesterday I went back {en_to}."),
            ("Mañana será un día largo.", "Tomorrow will be a long day."),
            ("Todavía no sé la hora exacta.", "I still do not know the exact time."),
            ("Le escribo para confirmar la hora.", "I am writing to confirm the time."),
            (f"Volveré {place_from} antes de las seis.", f"I will come back {en_from} before six."),
            ("Que tenga un buen día.", "Have a good day."),
        ]
    return [(a, b, None) for a, b in rows]


def _fr(level, place, place_in, place_to, place_from, en_place, en_in, en_to, en_from):
    if level == 1:
        rows = [
            (f"Où est {place} ?", f"Where is {en_place}?"),
            (f"Je suis {place_in}.", f"I am {en_in}."),
            (f"Je vais {place_to}.", f"I am going {en_to}."),
            (f"Je viens {place_from}.", f"I am coming {en_from}."),
            (f"Je cherche {place}.", f"I am looking for {en_place}."),
            (f"J'aime aller {place_to}.", f"I like going {en_to}."),
            (f"On peut aller {place_to} ?", f"Can we go {en_to}?"),
            (f"On se retrouve {place_in}.", f"Let us meet {en_in}."),
            ("Je ne comprends pas.", "I do not understand."),
            ("Pouvez-vous répéter ?", "Can you repeat?"),
            (f"Je reste {place_in} un moment.", f"I will stay {en_in} for a while."),
            ("À bientôt.", "See you soon."),
            ("Plus lentement, s'il vous plaît.", "More slowly, please."),
            (f"Aujourd'hui je m'exerce {place_in}.", f"Today I am practising {en_in}."),
        ]
    elif level == 2:
        rows = [
            (f"Hier, j'étais {place_in}.", f"Yesterday I was {en_in}."),
            (f"Demain, je vais {place_to}.", f"Tomorrow I am going {en_to}."),
            (f"Je suis revenu {place_from} tôt.", f"I came back {en_from} early."),
            (f"J'ai attendu {place_in}.", f"I waited {en_in}."),
            (f"J'ai aimé être {place_in}.", f"I liked being {en_in}."),
            ("Je suis déjà arrivé.", "I have already arrived."),
            ("Je n'ai pas encore fini.", "I have not finished yet."),
            ("Je suis arrivé à l'heure.", "I arrived on time."),
            ("Pouvez-vous m'aider ?", "Can you help me?"),
            (f"J'ai cherché {place} hier.", f"I looked for {en_place} yesterday."),
            ("Je vais payer par carte.", "I am going to pay by card."),
            (f"Je suis parti {place_from} à six heures.", f"I left {en_from} at six."),
            (f"Arriver {place_to} était facile.", f"Getting {en_to} was easy."),
            ("C'était une bonne journée.", "It was a good day."),
        ]
    elif level == 3:
        rows = [
            (f"Je pense qu'aller {place_to} est une bonne idée.", f"I think going {en_to} is a good idea."),
            ("Je préfère marcher.", "I prefer to walk."),
            (f"Aller {place_to} me paraît bien.", f"Going {en_to} seems fine to me."),
            (f"À mon avis, aller {place_to} vaut le détour.", f"In my opinion, going {en_to} is worth it."),
            ("Je ne suis pas sûr.", "I am not sure."),
            ("Qu'en pensez-vous ?", "What do you think?"),
            (f"{_cap(place)} m'intéresse.", f"{_cap(en_place)} interests me."),
            ("Je suis d'accord.", "I agree."),
            ("Je ne suis pas d'accord.", "I disagree."),
            (f"Peut-être que je reviendrai {place_to} demain.", f"Maybe I will return {en_to} tomorrow."),
            ("Cela dépend du temps.", "It depends on the weather."),
            (f"Pour moi, {place} suffit.", f"For me, {en_place} is enough."),
            ("Désolé, je ne peux pas.", "Sorry, I cannot."),
            (f"Je recommande {place}.", f"I recommend {en_place}."),
        ]
    elif level == 4:
        rows = [
            ("Pardon, il y a un problème.", "Excuse me, there is a problem."),
            (f"Je ne trouve pas {place}.", f"I cannot find {en_place}."),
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
            (f"Hier, je suis retourné {place_to}.", f"Yesterday I went back {en_to}."),
            ("Demain sera une longue journée.", "Tomorrow will be a long day."),
            ("Je ne connais pas encore l'heure exacte.", "I still do not know the exact time."),
            ("Je vous écris pour confirmer l'heure.", "I am writing to confirm the time."),
            (f"Je reviendrai {place_from} avant six heures.", f"I will come back {en_from} before six."),
            ("Bonne journée.", "Have a good day."),
        ]
    return [(a, b, None) for a, b in rows]


def _it(level, place, place_in, place_to, place_from, en_place, en_in, en_to, en_from):
    if level == 1:
        rows = [
            (f"Dov'è {place}?", f"Where is {en_place}?"),
            (f"Sono {place_in}.", f"I am {en_in}."),
            (f"Vado {place_to}.", f"I am going {en_to}."),
            (f"Vengo {place_from}.", f"I am coming {en_from}."),
            (f"Cerco {place}.", f"I am looking for {en_place}."),
            (f"Mi piace andare {place_to}.", f"I like going {en_to}."),
            (f"Possiamo andare {place_to}?", f"Can we go {en_to}?"),
            (f"Ci vediamo {place_in}.", f"Let us meet {en_in}."),
            ("Non capisco.", "I do not understand."),
            ("Può ripetere?", "Can you repeat?"),
            (f"Resto {place_in} un momento.", f"I will stay {en_in} for a while."),
            ("A dopo.", "See you later."),
            ("Più piano, per favore.", "More slowly, please."),
            (f"Oggi mi esercito {place_in}.", f"Today I am practising {en_in}."),
        ]
    elif level == 2:
        rows = [
            (f"Ieri ero {place_in}.", f"Yesterday I was {en_in}."),
            (f"Domani vado {place_to}.", f"Tomorrow I am going {en_to}."),
            (f"Sono tornato {place_from} presto.", f"I came back {en_from} early."),
            (f"Ho aspettato {place_in}.", f"I waited {en_in}."),
            (f"Mi è piaciuto stare {place_in}.", f"I liked being {en_in}."),
            ("Sono già arrivato.", "I have already arrived."),
            ("Non ho ancora finito.", "I have not finished yet."),
            ("Sono arrivato in orario.", "I arrived on time."),
            ("Può aiutarmi?", "Can you help me?"),
            (f"Ho cercato {place} ieri.", f"I looked for {en_place} yesterday."),
            ("Pago con la carta.", "I am going to pay by card."),
            (f"Sono partito {place_from} alle sei.", f"I left {en_from} at six."),
            (f"Arrivare {place_to} è stato facile.", f"Getting {en_to} was easy."),
            ("È stata una bella giornata.", "It was a good day."),
        ]
    elif level == 3:
        rows = [
            (f"Penso che andare {place_to} sia una buona idea.", f"I think going {en_to} is a good idea."),
            ("Preferisco andare a piedi.", "I prefer to walk."),
            (f"Andare {place_to} mi sembra bene.", f"Going {en_to} seems fine to me."),
            (f"Secondo me, vale la pena andare {place_to}.", f"In my opinion, going {en_to} is worth it."),
            ("Non sono sicuro.", "I am not sure."),
            ("Lei che ne pensa?", "What do you think?"),
            (f"Mi interessa {place}.", f"I am interested in {en_place}."),
            ("Sono d'accordo.", "I agree."),
            ("Non sono d'accordo.", "I disagree."),
            (f"Forse torno {place_to} domani.", f"Maybe I will return {en_to} tomorrow."),
            ("Dipende dal tempo.", "It depends on the weather."),
            (f"Per me, {place} basta.", f"For me, {en_place} is enough."),
            ("Mi dispiace, non posso.", "Sorry, I cannot."),
            (f"Consiglio {place}.", f"I recommend {en_place}."),
        ]
    else:
        rows = [
            ("Mi scusi, c'è un problema.", "Excuse me, there is a problem."),
            (f"Non trovo {place}.", f"I cannot find {en_place}."),
            ("Può cambiare questo?", "Can you change this?"),
            ("Ho perso la chiave.", "I have lost the key."),
            (f"Devo tornare {place_to}.", f"I need to go back {en_to}."),
            ("C'è qualcuno che parla inglese?", "Is there anyone who speaks English?"),
            ("Mi fa male la testa.", "I have a headache."),
            ("Dove posso comprare dell'acqua?", "Where can I buy water?"),
            ("L'ordine non è corretto.", "The order is not correct."),
            (f"Mi aspettavo altro {place_in}.", f"I expected something else {en_in}."),
            ("Può chiamare un taxi?", "Can you call a taxi?"),
            ("Aspetto da venti minuti.", "I have been waiting for twenty minutes."),
            ("Può darmi una ricevuta?", "Can you give me a receipt?"),
            ("Grazie per l'aiuto.", "Thank you for your help."),
        ]
    return [(a, b, None) for a, b in rows]


def _de(level, place, place_in, place_to, place_from, en_place, en_in, en_to, en_from):
    if level == 1:
        rows = [
            (f"Wo ist {place}?", f"Where is {en_place}?"),
            (f"Ich bin {place_in}.", f"I am {en_in}."),
            (f"Ich gehe {place_to}.", f"I am going {en_to}."),
            (f"Ich komme {place_from}.", f"I am coming {en_from}."),
            (f"Ich suche {place}.", f"I am looking for {en_place}."),
            (f"Ich gehe gern {place_to}.", f"I like going {en_to}."),
            (f"Können wir {place_to} gehen?", f"Can we go {en_to}?"),
            (f"Wir treffen uns {place_in}.", f"Let us meet {en_in}."),
            ("Ich verstehe nicht.", "I do not understand."),
            ("Können Sie das wiederholen?", "Can you repeat?"),
            (f"Ich bleibe noch {place_in}.", f"I will stay {en_in} for a while."),
            ("Bis später.", "See you later."),
            ("Bitte sprechen Sie langsamer.", "Please speak more slowly."),
            (f"Heute übe ich {place_in}.", f"Today I am practising {en_in}."),
        ]
    elif level == 2:
        rows = [
            (f"Gestern war ich {place_in}.", f"Yesterday I was {en_in}."),
            (f"Morgen gehe ich {place_to}.", f"Tomorrow I am going {en_to}."),
            (f"Ich kam früh {place_from} zurück.", f"I came back {en_from} early."),
            (f"Ich habe {place_in} gewartet.", f"I waited {en_in}."),
            (f"Es hat mir gefallen, {place_in} zu sein.", f"I liked being {en_in}."),
            ("Ich bin schon angekommen.", "I have already arrived."),
            ("Ich bin noch nicht fertig.", "I have not finished yet."),
            ("Ich bin pünktlich angekommen.", "I arrived on time."),
            ("Können Sie mir helfen?", "Can you help me?"),
            (f"Ich habe {place} gestern gesucht.", f"I looked for {en_place} yesterday."),
            ("Ich zahle mit Karte.", "I am going to pay by card."),
            (f"Ich bin um sechs {place_from} gegangen.", f"I left {en_from} at six."),
            (f"Der Weg {place_to} war einfach.", f"The way {en_to} was easy."),
            ("Es war ein guter Tag.", "It was a good day."),
        ]
    elif level == 3:
        rows = [
            (f"Ich glaube, {place_to} zu gehen ist eine gute Idee.", f"I think going {en_to} is a good idea."),
            ("Ich gehe lieber zu Fuß.", "I prefer to walk."),
            (f"{_cap(place_to)} zu gehen, finde ich gut.", f"Going {en_to} seems fine to me."),
            (f"Meiner Meinung nach lohnt es sich, {place_to} zu gehen.", f"In my opinion, going {en_to} is worth it."),
            ("Ich bin nicht sicher.", "I am not sure."),
            ("Was meinen Sie?", "What do you think?"),
            (f"{_cap(place)} interessiert mich.", f"{_cap(en_place)} interests me."),
            ("Ich stimme zu.", "I agree."),
            ("Ich stimme nicht zu.", "I disagree."),
            (f"Vielleicht komme ich morgen {place_to} zurück.", f"Maybe I will return {en_to} tomorrow."),
            ("Das hängt vom Wetter ab.", "It depends on the weather."),
            (f"Für mich reicht {place}.", f"For me, {en_place} is enough."),
            ("Es tut mir leid, ich kann nicht.", "Sorry, I cannot."),
            (f"Ich empfehle {place}.", f"I recommend {en_place}."),
        ]
    else:
        rows = [
            ("Entschuldigung, es gibt ein Problem.", "Excuse me, there is a problem."),
            (f"Ich finde {place} nicht.", f"I cannot find {en_place}."),
            ("Können Sie das ändern?", "Can you change this?"),
            ("Ich habe den Schlüssel verloren.", "I have lost the key."),
            (f"Ich muss {place_to} zurück.", f"I need to go back {en_to}."),
            ("Gibt es jemanden, der Englisch spricht?", "Is there anyone who speaks English?"),
            ("Ich habe Kopfschmerzen.", "I have a headache."),
            ("Wo kann ich Wasser kaufen?", "Where can I buy water?"),
            ("Die Bestellung ist nicht richtig.", "The order is not correct."),
            (f"Ich habe {place_in} etwas anderes erwartet.", f"I expected something else {en_in}."),
            ("Können Sie ein Taxi rufen?", "Can you call a taxi?"),
            ("Ich warte seit zwanzig Minuten.", "I have been waiting for twenty minutes."),
            ("Können Sie mir eine Quittung geben?", "Can you give me a receipt?"),
            ("Danke für Ihre Hilfe.", "Thank you for your help."),
        ]
    return [(a, b, None) for a, b in rows]


def _ja(level, place, place_in, place_to, place_from, r_place, r_in, r_to, r_from, en_place, en_in, en_to, en_from):
    if level == 1:
        rows = [
            (f"{place} は どこ です か。", f"Where is {en_place}?", f"{r_place} wa doko desu ka"),
            (f"{place_in[:-1] if place_in.endswith('で') else place} に います。", f"I am {en_in}.", f"{(r_in[:-3] if r_in.endswith(' de') else r_place)} ni imasu"),
            (f"{place_to} いきます。", f"I am going {en_to}.", f"{r_to} ikimasu"),
            (f"{place_from} きました。", f"I am coming {en_from}.", f"{r_from} kimashita"),
            (f"{place} を さがして います。", f"I am looking for {en_place}.", f"{r_place} o sagashite imasu"),
            (f"{place_to} いく の が すき です。", f"I like going {en_to}.", f"{r_to} iku no ga suki desu"),
            (f"{place_to} いけます か。", f"Can we go {en_to}?", f"{r_to} ikemasu ka"),
            (f"{place_in} あいましょう。", f"Let us meet {en_in}.", f"{r_in} aimashou"),
            ("わかりません。", "I do not understand.", "wakarimasen"),
            ("もう いちど おねがいします。", "Can you repeat?", "mou ichido onegaishimasu"),
            (f"{place_in} すこし まちます。", f"I will wait {en_in} for a while.", f"{r_in} sukoshi machimasu"),
            (f"ありがとう。 また {place_in}。", f"Thank you, see you {en_in}.", f"arigatou mata {r_in}"),
            ("ゆっくり はなして ください。", "Please speak more slowly.", "yukkuri hanashite kudasai"),
            (f"きょう は {place_in} れんしゅう します。", f"Today I am practising {en_in}.", f"kyou wa {r_in} renshuu shimasu"),
        ]
    elif level == 2:
        rows = [
            (f"きのう {place_in} いました。", f"Yesterday I was {en_in}.", f"kinou {r_in} imashita"),
            (f"あした {place_to} いきます。", f"Tomorrow I am going {en_to}.", f"ashita {r_to} ikimasu"),
            (f"{place_from} はやく かえりました。", f"I came back {en_from} early.", f"{r_from} hayaku kaerimashita"),
            (f"{place_in} まちました。", f"I waited {en_in}.", f"{r_in} machimashita"),
            (f"{place_in} いて よかった です。", f"I liked being {en_in}.", f"{r_in} ite yokatta desu"),
            ("もう つきました。", "I have already arrived.", "mou tsukimashita"),
            ("まだ おわっていません。", "I have not finished yet.", "mada owatte imasen"),
            ("じかん どおり に つきました。", "I arrived on time.", "jikan doori ni tsukimashita"),
            ("てつだって ください。", "Can you help me?", "tetsudatte kudasai"),
            (f"きのう {place} を さがしました。", f"I looked for {en_place} yesterday.", f"kinou {r_place} o sagashimashita"),
            ("カード で はらいます。", "I am going to pay by card.", "kaado de haraimasu"),
            (f"ろくじ に {place_from} でました。", f"I left {en_from} at six.", f"rokuji ni {r_from} demashita"),
            (f"{place_to} の みち は かんたん でした。", f"The way {en_to} was easy.", f"{r_to} no michi wa kantan deshita"),
            ("いい いちにち でした。", "It was a good day.", "ii ichinichi deshita"),
        ]
    elif level == 3:
        rows = [
            (f"{place_to} いく の は いい アイデア です。", f"I think going {en_to} is a good idea.", f"{r_to} iku no wa ii aidea desu"),
            ("あるいて いく ほう が いい です。", "I prefer to walk.", "aruite iku hou ga ii desu"),
            (f"{place_to} いく の は いい と おもいます。", f"Going {en_to} seems fine to me.", f"{r_to} iku no wa ii to omoimasu"),
            (f"わたし は {place} が いい と おもいます。", f"In my opinion, {en_place} is worth it.", f"watashi wa {r_place} ga ii to omoimasu"),
            ("よく わかりません。", "I am not sure.", "yoku wakarimasen"),
            ("どう おもいます か。", "What do you think?", "dou omoimasu ka"),
            (f"{place} に きょうみ が あります。", f"I am interested in {en_place}.", f"{r_place} ni kyoumi ga arimasu"),
            ("さんせい です。", "I agree.", "sansei desu"),
            ("さんせい では ありません。", "I disagree.", "sansei dewa arimasen"),
            (f"たぶん あした {place_to} もどります。", f"Maybe I will return {en_to} tomorrow.", f"tabun ashita {r_to} modorimasu"),
            ("てんき に よります。", "It depends on the weather.", "tenki ni yorimasu"),
            (f"わたし には {place} で じゅうぶん です。", f"For me, {en_place} is enough.", f"watashi ni wa {r_place} de juubun desu"),
            ("すみません、できません。", "Sorry, I cannot.", "sumimasen dekimasen"),
            (f"{place} を おすすめ します。", f"I recommend {en_place}.", f"{r_place} o osusume shimasu"),
        ]
    elif level == 4:
        rows = [
            ("すみません、もんだい が あります。", "Excuse me, there is a problem.", "sumimasen mondai ga arimasu"),
            (f"{place} が みつかりません。", f"I cannot find {en_place}.", f"{r_place} ga mitsukarimasen"),
            ("これ を かえて ください。", "Can you change this?", "kore o kaete kudasai"),
            ("かぎ を なくしました。", "I have lost the key.", "kagi o nakushimashita"),
            (f"{place_to} もどる ひつよう が あります。", f"I need to go back {en_to}.", f"{r_to} modoru hitsuyou ga arimasu"),
            ("えいご が わかる ひと は います か。", "Is there anyone who speaks English?", "eigo ga wakaru hito wa imasu ka"),
            ("あたま が いたい です。", "I have a headache.", "atama ga itai desu"),
            ("みず は どこ で かえます か。", "Where can I buy water?", "mizu wa doko de kaemasu ka"),
            ("ちゅうもん が ちがいます。", "The order is not correct.", "chuumon ga chigaimasu"),
            (f"{place_in} べつ の もの を きたい して いました。", f"I expected something else {en_in}.", f"{r_in} betsu no mono o kitai shite imashita"),
            ("タクシー を よんで ください。", "Can you call a taxi?", "takushii o yonde kudasai"),
            ("にじゅっぷん まって います。", "I have been waiting for twenty minutes.", "nijuppun matte imasu"),
            ("レシート を ください。", "Can you give me a receipt?", "reshiito o kudasai"),
            ("てつだって くれて ありがとう。", "Thank you for your help.", "tetsudatte kurete arigatou"),
        ]
    else:
        rows = [
            (f"じかん が あれば {place_to} いきます。", f"If I have time, I will go {en_to}.", f"jikan ga areba {r_to} ikimasu"),
            (f"あめ でも {place} を みたい です。", f"Even if it rains, I want to see {en_place}.", f"ame demo {r_place} o mitai desu"),
            ("おそかった ので、はやく かえりました。", "Because it was late, I came back soon.", "osokatta node hayaku kaerimashita"),
            ("はじめに たべて、そのあと やすみます。", "First I eat, and then I rest.", "hajime ni tabete sonoato yasumimasu"),
            ("てつだい が ひつよう で きました。", "I have come because I need help.", "tetsudai ga hitsuyou de kimashita"),
            ("いきかた を おしえて ください。", "Can you explain how to get there?", "ikikata o oshiete kudasai"),
            (f"{place_to} ついたら でんわ します。", f"When I arrive {en_to}, I will call you.", f"{r_to} tsuitara denwa shimasu"),
            ("タクシー より あるく ほう が いい です。", "I prefer to walk rather than take a taxi.", "takushii yori aruku hou ga ii desu"),
            (f"きのう {place} は もっと しずか でした。", f"Yesterday {en_place} was quieter.", f"kinou {r_place} wa motto shizuka deshita"),
            ("あした は ながい いちにち に なります。", "Tomorrow will be a long day.", "ashita wa nagai ichinichi ni narimasu"),
            ("ただしい じかん が まだ わかりません。", "I still do not know the exact time.", "tadashii jikan ga mada wakarimasen"),
            ("じかん を かくにん する ために かきます。", "I am writing to confirm the time.", "jikan o kakunin suru tame ni kakimasu"),
            (f"ろくじ まえ に {place_from} かえります。", f"I will come back {en_from} before six.", f"rokuji mae ni {r_from} kaerimasu"),
            ("よい いちにち を。", "Have a good day.", "yoi ichinichi o"),
        ]
    return rows
