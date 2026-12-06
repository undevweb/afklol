/**
 * Politique de confidentialité d'Afklol. Le texte vit ici (et non dans les fichiers de traduction) parce qu'il est long
 * et structuré ; le français fait foi, l'anglais le suit, les autres langues retombent sur le français.
 *
 * À relire à chaque fois que l'application traite une donnée de plus (nouvel outil de mesure, publicité, nouveau
 * fournisseur, nouvelle durée de conservation) : la page doit toujours dire ce que le code fait réellement.
 * Durées d'infra citées (journaux 14 j, sauvegardes 30 j) : tableau « Durées de conservation » de `infra/README.md`.
 */
import {pickLegalDocument, type LegalDocument, type LegalLocale} from "~/utils/legal/legalDocument";

/** Date de la dernière mise à jour du texte (ISO) ; la page l'affiche dans la langue du visiteur. */
export const PRIVACY_UPDATED_AT = '2026-12-06';

const fr: LegalDocument = {
    title: 'Politique de confidentialité',
    updatedLabel: 'Dernière mise à jour :',
    intro: [
        'Afklol est un site d’information sur League of Legends : fiches de champions, apparences, historique de parties. Cette page explique quelles données personnelles nous traitons, pourquoi, combien de temps nous les gardons et comment vous gardez la main dessus.',
        'Vous pouvez consulter tout le site sans créer de compte. Nous ne revendons aucune donnée et nous ne faisons pas de profilage.',
    ],
    sections: [
        {
            id: 'responsable',
            title: 'Qui est responsable de vos données ?',
            paragraphs: [
                'Le responsable du traitement est l’éditeur d’Afklol, identifié dans les mentions légales, où figure aussi l’adresse de contact pour toute question ou demande sur vos données.',
            ],
        },
        {
            id: 'donnees',
            title: 'Les données que nous traitons',
            paragraphs: ['Seulement ce qui sert à faire fonctionner le site :'],
            items: [
                'Votre compte, si vous en créez un : pseudo, adresse e-mail, mot de passe (jamais conservé en clair : seule une empreinte illisible est enregistrée), préférences d’affichage.',
                'Les e-mails que le site vous envoie (confirmation d’adresse, réinitialisation du mot de passe) et ceux que vous nous écrivez.',
                'Des informations techniques de connexion (adresse IP, date, page demandée, navigateur) enregistrées par nos serveurs pour assurer la sécurité et diagnostiquer les pannes.',
                'Les recherches de parties : l’identifiant Riot (nom#tag) que vous saisissez et la région choisie, que votre navigateur retient pour vous les reproposer (voir « Stockage sur votre appareil »). Un pseudo saisi sans tag est complété par le tag courant de la région choisie.',
                'Les comptes Riot retrouvés par ces recherches (pseudo, tag, région, niveau, icône), conservés pour proposer des suggestions de pseudos pendant la saisie.',
            ],
        },
        {
            id: 'riot',
            title: 'Les données de jeu issues de Riot Games',
            paragraphs: [
                'Quand vous recherchez un joueur, le site interroge l’API officielle de Riot Games et affiche les informations de ses parties : champion joué, objets, statistiques, déroulé et positions au fil de la partie. Ces informations sont publiques dans le jeu ; elles concernent le joueur recherché, qui n’est pas forcément vous.',
                'Pour limiter les appels à Riot et accélérer l’affichage, nous gardons une copie de ces réponses (compte Riot retrouvé, liste de parties, parties et déroulés) sur nos serveurs. Les parties et leur déroulé ne changent plus une fois terminées : cette copie n’a pas de date d’expiration fixe, alors que la liste récente de parties est conservée environ 2 minutes et l’identité du compte 24 heures.',
                'Pour vous proposer des suggestions pendant la saisie d’un pseudo (recherche par pseudo seul, autocomplétion), nous enregistrons aussi chaque compte Riot que le site a retrouvé : pseudo, tag, région, niveau et icône de profil. Cette liste sert uniquement à la recherche et à l’autocomplétion ; elle est visible de tous les visiteurs du site (sous forme de suggestions de pseudos) et n’est jamais croisée avec des données de comptes Afklol. Un compte qui n’a plus été recherché depuis 12 mois est effacé automatiquement.',
                'Si vous êtes un joueur concerné et souhaitez que vos données de parties ou votre pseudo soient retirés de nos copies et de cette liste, écrivez-nous : nous les supprimerons.',
            ],
        },
        {
            id: 'stockage',
            title: 'Stockage sur votre appareil, cookies et mesure d’audience',
            paragraphs: [
                'Le site utilise le stockage local de votre navigateur pour garder votre session de connexion et votre dernière recherche de parties. Ces données restent sur votre appareil et servent uniquement au fonctionnement du site ; elles ne nécessitent pas de consentement.',
                'À ce jour, le site n’utilise aucun traceur publicitaire ni outil de mesure d’audience. Si de la publicité ou une mesure d’audience devait être ajoutée, nous demanderions votre accord avant tout dépôt de traceur et cette politique serait mise à jour au préalable.',
            ],
        },
        {
            id: 'bases',
            title: 'Pourquoi nous traitons ces données',
            items: [
                'Fournir le site et votre compte : exécution du service que vous demandez.',
                'Retrouver un joueur plus facilement par son pseudo (suggestions pendant la saisie) : intérêt légitime, les données conservées étant limitées à des identifiants de jeu déjà publics.',
                'Sécurité, prévention des abus et diagnostic des pannes (journaux, limitation des appels) : intérêt légitime.',
                'Répondre à vos messages et à vos demandes sur vos données : intérêt légitime et obligation légale.',
            ],
        },
        {
            id: 'destinataires',
            title: 'Qui reçoit ces données ?',
            items: [
                'Notre hébergeur, OVH, qui héberge les serveurs en Europe.',
                'Notre prestataire d’envoi d’e-mails, pour la confirmation d’adresse et la réinitialisation du mot de passe.',
                'Riot Games, qui reçoit l’identifiant Riot que vous recherchez pour renvoyer les données de jeu (Riot Games est établi hors de l’Union européenne, aux États-Unis).',
                'YouTube (Google), lorsque vous lisez une vidéo intégrée à une fiche : le lecteur est chargé depuis YouTube, qui peut alors recevoir votre adresse IP et déposer ses propres traceurs selon sa politique.',
            ],
            paragraphs: ['Nous ne vendons ni ne louons vos données à personne.'],
        },
        {
            id: 'duree',
            title: 'Combien de temps nous les gardons',
            items: [
                'Votre compte et ses données : jusqu’à ce que vous le supprimiez.',
                'Journaux techniques des serveurs, adresses IP comprises : 14 jours.',
                'Sauvegardes de la base de données : 30 jours. Un compte supprimé peut donc subsister dans les sauvegardes jusqu’à 30 jours, puis disparaît.',
                'Copie des données de parties Riot : voir la section dédiée ci-dessus.',
                'Comptes Riot retrouvés (pseudo, tag, région, niveau, icône) : 12 mois après la dernière recherche du joueur, puis effacement automatique.',
            ],
        },
        {
            id: 'droits',
            title: 'Vos droits',
            paragraphs: [
                'Vous pouvez à tout moment accéder à vos données, les corriger, les faire supprimer, vous opposer à un traitement, demander la limitation d’un traitement ou la portabilité de vos données. Pour exercer ces droits, ou faire supprimer votre compte, écrivez-nous à l’adresse indiquée dans les mentions légales.',
                'Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir la CNIL (cnil.fr).',
            ],
        },
        {
            id: 'securite',
            title: 'Sécurité',
            paragraphs: [
                'Les échanges avec le site sont chiffrés (HTTPS), les mots de passe sont stockés sous forme d’empreinte et l’accès aux serveurs est restreint. Aucun système n’étant infaillible, nous vous préviendrions en cas de violation susceptible de vous nuire.',
            ],
        },
        {
            id: 'modifications',
            title: 'Modifications de cette politique',
            paragraphs: [
                'Nous mettons ce texte à jour quand le site traite une donnée de plus. La date de dernière mise à jour figure en haut de la page.',
            ],
        },
    ],
};

const en: LegalDocument = {
    title: 'Privacy policy',
    updatedLabel: 'Last updated:',
    intro: [
        'Afklol is an information site about League of Legends: champion pages, skins, match history. This page explains which personal data we process, why, how long we keep it and how you stay in control of it.',
        'You can browse the whole site without an account. We do not sell any data and we do not profile visitors.',
    ],
    sections: [
        {
            id: 'responsable',
            title: 'Who is responsible for your data?',
            paragraphs: [
                'The data controller is the publisher of Afklol, identified in the legal notice, which also gives the contact address for any question or request about your data.',
            ],
        },
        {
            id: 'donnees',
            title: 'The data we process',
            paragraphs: ['Only what is needed to run the site:'],
            items: [
                'Your account, if you create one: username, e-mail address, password (never stored in clear: only an unreadable hash is kept), display preferences.',
                'The e-mails the site sends you (address confirmation, password reset) and those you write to us.',
                'Technical connection information (IP address, date, requested page, browser) recorded by our servers for security and to diagnose outages.',
                'Match searches: the Riot ID (name#tag) you type and the region you choose, which your browser remembers to offer them again (see “Storage on your device”). A name typed without a tag is completed with the usual tag of the chosen region.',
                'The Riot accounts found by these searches (name, tag, region, level, icon), kept to offer name suggestions while you type.',
            ],
        },
        {
            id: 'riot',
            title: 'Game data from Riot Games',
            paragraphs: [
                'When you search for a player, the site queries the official Riot Games API and shows information about their matches: champion played, items, statistics, match flow and positions over time. This information is public in the game; it concerns the player you searched for, who is not necessarily you.',
                'To limit calls to Riot and speed up display, we keep a copy of these responses (account lookup, match list, matches and timelines) on our servers. Finished matches and their timelines no longer change: this copy has no fixed expiry date, whereas the recent match list is kept for about 2 minutes and the account lookup for 24 hours.',
                'To offer suggestions while you type a name (search by name only, autocomplete), we also record every Riot account the site has found: name, tag, region, level and profile icon. This list is used only for search and autocomplete; it is visible to all visitors of the site (as name suggestions) and is never combined with Afklol account data. An account that has not been searched for in 12 months is deleted automatically.',
                'If you are a player concerned and want your match data or your name removed from our copies and from this list, write to us and we will delete it.',
            ],
        },
        {
            id: 'stockage',
            title: 'Storage on your device, cookies and audience measurement',
            paragraphs: [
                'The site uses your browser’s local storage to keep your login session and your last match search. This data stays on your device and is only used to run the site; it does not require consent.',
                'At this time the site uses no advertising tracker and no audience measurement tool. If advertising or audience measurement were added, we would ask for your consent before setting any tracker and this policy would be updated beforehand.',
            ],
        },
        {
            id: 'bases',
            title: 'Why we process this data',
            items: [
                'Providing the site and your account: performance of the service you request.',
                'Making it easier to find a player by name (suggestions while typing): legitimate interest, the data kept being limited to game identifiers that are already public.',
                'Security, abuse prevention and outage diagnosis (logs, rate limiting): legitimate interest.',
                'Answering your messages and your requests about your data: legitimate interest and legal obligation.',
            ],
        },
        {
            id: 'destinataires',
            title: 'Who receives this data?',
            items: [
                'Our host, OVH, which runs the servers in Europe.',
                'Our e-mail provider, for address confirmation and password reset.',
                'Riot Games, which receives the Riot ID you search for in order to return game data (Riot Games is established outside the European Union, in the United States).',
                'YouTube (Google), when you play a video embedded in a page: the player is loaded from YouTube, which may then receive your IP address and set its own trackers according to its policy.',
            ],
            paragraphs: ['We never sell or rent your data to anyone.'],
        },
        {
            id: 'duree',
            title: 'How long we keep it',
            items: [
                'Your account and its data: until you delete it.',
                'Technical server logs, IP addresses included: 14 days.',
                'Database backups: 30 days. A deleted account may therefore remain in backups for up to 30 days, then disappears.',
                'Copy of Riot match data: see the dedicated section above.',
                'Riot accounts found (name, tag, region, level, icon): 12 months after the player was last searched for, then deleted automatically.',
            ],
        },
        {
            id: 'droits',
            title: 'Your rights',
            paragraphs: [
                'You can at any time access, correct or delete your data, object to a processing, ask for a processing to be restricted or ask for your data to be portable. To exercise these rights, or to have your account deleted, write to us at the address given in the legal notice.',
                'If you believe your rights are not respected, you can lodge a complaint with the CNIL (cnil.fr), the French data protection authority.',
            ],
        },
        {
            id: 'securite',
            title: 'Security',
            paragraphs: [
                'Exchanges with the site are encrypted (HTTPS), passwords are stored as hashes and access to the servers is restricted. As no system is infallible, we would notify you of any breach likely to harm you.',
            ],
        },
        {
            id: 'modifications',
            title: 'Changes to this policy',
            paragraphs: [
                'We update this text whenever the site processes one more kind of data. The date of the last update is shown at the top of the page.',
            ],
        },
    ],
};

const DOCUMENTS: Record<LegalLocale, LegalDocument> = {fr_FR: fr, en_EN: en};

/** La politique de confidentialité dans la langue du visiteur. */
export function privacyDocument(locale: string): LegalDocument {
    return pickLegalDocument(DOCUMENTS, locale);
}
