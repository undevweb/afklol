/**
 * Conditions d'utilisation d'Afklol. Le français fait foi, l'anglais le suit, les autres langues retombent sur le
 * français. Vouvoiement uniquement dans les textes juridiques (le reste de l'interface tutoie).
 */
import {pickLegalDocument, type LegalDocument, type LegalLocale} from "~/utils/legal/legalDocument";

/** Date de la dernière mise à jour du texte (ISO). */
export const TERMS_UPDATED_AT = '2026-12-06';

const fr: LegalDocument = {
    title: 'Conditions d’utilisation',
    updatedLabel: 'Dernière mise à jour :',
    intro: ['En utilisant Afklol, vous acceptez les conditions ci-dessous. Si elles ne vous conviennent pas, n’utilisez pas le site.'],
    sections: [
        {
            id: 'objet',
            title: 'Ce qu’est Afklol',
            paragraphs: [
                'Afklol est un site gratuit d’information et d’outils pour League of Legends : fiches de champions, apparences, historique et déroulé de parties. Il est destiné à un usage personnel et non commercial.',
            ],
        },
        {
            id: 'riot',
            title: 'Aucun lien avec Riot Games',
            paragraphs: [
                'Afklol n’est ni approuvé ni parrainé par Riot Games et ne reflète pas les opinions de Riot Games ni de toute personne impliquée dans la production ou la gestion de ses propriétés. Riot Games, League of Legends et tous les contenus associés sont des marques ou des marques déposées de Riot Games, Inc.',
                'Les noms, illustrations, textes et données de jeu affichés sur le site appartiennent à Riot Games. Ils sont utilisés dans le cadre de la politique d’utilisation de contenu de Riot Games (« Legal Jibber Jabber »).',
            ],
        },
        {
            id: 'compte',
            title: 'Votre compte',
            paragraphs: [
                'Un compte est facultatif. Vous êtes responsable de la confidentialité de votre mot de passe et de ce qui est fait depuis votre compte. Fournissez une adresse e-mail dont vous êtes titulaire. Vous pouvez demander la suppression de votre compte à tout moment (voir la politique de confidentialité).',
            ],
        },
        {
            id: 'usage',
            title: 'Ce que vous vous engagez à ne pas faire',
            items: [
                'Perturber le site ou ses serveurs, ou tenter d’y accéder sans autorisation.',
                'Envoyer des requêtes automatisées massives (robots, extraction en masse) ou contourner les limitations d’usage.',
                'Utiliser le site pour harceler un joueur, ou détourner les informations de parties pour nuire à quelqu’un.',
                'Réutiliser les contenus du site à des fins commerciales sans autorisation écrite.',
            ],
        },
        {
            id: 'exactitude',
            title: 'Exactitude des informations',
            paragraphs: [
                'Les données viennent de Riot Games et peuvent être en retard sur le jeu ou contenir des erreurs. Les valeurs calculées par le site (statistiques estimées, prix, outils de simulation) sont indicatives et ne constituent pas une information officielle. Vérifiez dans le jeu avant toute décision.',
            ],
        },
        {
            id: 'tiers',
            title: 'Contenus et services de tiers',
            paragraphs: [
                'Certaines fiches intègrent des vidéos hébergées par YouTube ou publiées par des créateurs indépendants. Ces contenus appartiennent à leurs auteurs et restent soumis aux conditions de YouTube. Le site peut aussi contenir des liens vers d’autres sites dont nous ne contrôlons pas le contenu.',
            ],
        },
        {
            id: 'disponibilite',
            title: 'Disponibilité et responsabilité',
            paragraphs: [
                'Le site est fourni « en l’état », sans garantie de disponibilité continue. Nous pouvons le modifier, l’interrompre ou en retirer des fonctions. Dans la limite permise par la loi, nous ne sommes pas responsables des dommages indirects liés à son utilisation, ni d’une indisponibilité de l’API de Riot Games.',
            ],
        },
        {
            id: 'propriete',
            title: 'Propriété intellectuelle',
            paragraphs: [
                'Hors contenus de Riot Games et de tiers, l’organisation du site, son code, ses textes et son identité visuelle sont protégés par le droit d’auteur. Toute reproduction sans autorisation écrite est interdite, sauf usage privé dans les limites de la loi.',
            ],
        },
        {
            id: 'suspension',
            title: 'Suspension d’un compte',
            paragraphs: ['Nous pouvons suspendre ou supprimer un compte qui ne respecte pas ces conditions, après l’avoir averti lorsque c’est possible.'],
        },
        {
            id: 'droit',
            title: 'Droit applicable et modifications',
            paragraphs: [
                'Ces conditions sont soumises au droit français. Nous pouvons les modifier ; la date de dernière mise à jour figure en haut de la page, et continuer à utiliser le site après une modification vaut acceptation. En cas de litige, vous pouvez recourir à un médiateur de la consommation ou saisir les tribunaux compétents.',
            ],
        },
    ],
};

const en: LegalDocument = {
    title: 'Terms of use',
    updatedLabel: 'Last updated:',
    intro: ['By using Afklol you accept the terms below. If they do not suit you, do not use the site.'],
    sections: [
        {
            id: 'objet',
            title: 'What Afklol is',
            paragraphs: [
                'Afklol is a free information and tools site for League of Legends: champion pages, skins, match history and match timelines. It is intended for personal, non-commercial use.',
            ],
        },
        {
            id: 'riot',
            title: 'No affiliation with Riot Games',
            paragraphs: [
                'Afklol isn’t endorsed by Riot Games and doesn’t reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, League of Legends and all associated properties are trademarks or registered trademarks of Riot Games, Inc.',
                'The names, illustrations, texts and game data shown on the site belong to Riot Games. They are used under Riot Games’ content usage policy (“Legal Jibber Jabber”).',
            ],
        },
        {
            id: 'compte',
            title: 'Your account',
            paragraphs: [
                'An account is optional. You are responsible for keeping your password confidential and for what is done from your account. Provide an e-mail address you own. You can ask for your account to be deleted at any time (see the privacy policy).',
            ],
        },
        {
            id: 'usage',
            title: 'What you agree not to do',
            items: [
                'Disrupt the site or its servers, or try to access them without authorisation.',
                'Send massive automated requests (bots, bulk extraction) or bypass usage limits.',
                'Use the site to harass a player, or misuse match information to harm someone.',
                'Reuse the site’s content for commercial purposes without written permission.',
            ],
        },
        {
            id: 'exactitude',
            title: 'Accuracy of information',
            paragraphs: [
                'Data comes from Riot Games and may lag behind the game or contain errors. Values computed by the site (estimated statistics, prices, simulation tools) are indicative and are not official information. Check in the game before any decision.',
            ],
        },
        {
            id: 'tiers',
            title: 'Third-party content and services',
            paragraphs: [
                'Some pages embed videos hosted by YouTube or published by independent creators. This content belongs to its authors and remains subject to YouTube’s terms. The site may also link to other sites whose content we do not control.',
            ],
        },
        {
            id: 'disponibilite',
            title: 'Availability and liability',
            paragraphs: [
                'The site is provided “as is”, with no guarantee of continuous availability. We may change it, interrupt it or remove features. To the extent permitted by law, we are not liable for indirect damages related to its use, nor for any unavailability of the Riot Games API.',
            ],
        },
        {
            id: 'propriete',
            title: 'Intellectual property',
            paragraphs: [
                'Apart from content belonging to Riot Games and third parties, the site’s organisation, code, texts and visual identity are protected by copyright. Any reproduction without written permission is forbidden, except private use within the limits of the law.',
            ],
        },
        {
            id: 'suspension',
            title: 'Account suspension',
            paragraphs: ['We may suspend or delete an account that does not respect these terms, after warning its owner where possible.'],
        },
        {
            id: 'droit',
            title: 'Governing law and changes',
            paragraphs: [
                'These terms are governed by French law. We may change them; the date of the last update is shown at the top of the page, and continuing to use the site after a change means you accept it. In case of dispute, you may use a consumer mediator or go to the competent courts.',
            ],
        },
    ],
};

const DOCUMENTS: Record<LegalLocale, LegalDocument> = {fr_FR: fr, en_EN: en};

/** Les conditions d'utilisation dans la langue du visiteur. */
export function termsDocument(locale: string): LegalDocument {
    return pickLegalDocument(DOCUMENTS, locale);
}
