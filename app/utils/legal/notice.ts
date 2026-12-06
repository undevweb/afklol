/**
 * Mentions légales d'Afklol (LCEN, art. 6 III). L'identité de l'éditeur n'est pas écrite dans le code : elle vient de la
 * configuration publique du site (`NUXT_PUBLIC_LEGAL_*`, posée au build, commune à la flotte : `setup-github.sh --legal`),
 * pour qu'elle ne soit jamais publiée dans le dépôt. Un champ vide n'est tout simplement pas affiché.
 */
import {pickLegalDocument, type LegalDocument, type LegalLocale, type LegalSection} from "~/utils/legal/legalDocument";

/** Qui édite le site, tel que la configuration le donne. */
export interface LegalPublisher {
    name: string;
    /** Statut : « Entrepreneur individuel », « SAS au capital de … », etc. */
    status: string;
    address: string;
    /** SIRET ou numéro d'immatriculation. */
    registration: string;
    /** Adresse de contact pour toute question ou demande sur les données. */
    email: string;
}

/** Lit l'éditeur dans la configuration publique ; tout ce qui manque est une chaîne vide. */
export function publisherFromConfig(config: Partial<Record<string, unknown>>): LegalPublisher {
    const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

    return {
        name: text(config.legalName),
        status: text(config.legalStatus),
        address: text(config.legalAddress),
        registration: text(config.legalRegistration),
        email: text(config.legalContactEmail),
    };
}

/** L'éditeur est assez identifié pour être publié : un nom, une adresse et un contact. */
export function isPublisherComplete(publisher: LegalPublisher): boolean {
    return publisher.name !== '' && publisher.address !== '' && publisher.email !== '';
}

const HOST = {name: 'OVH SAS', address: '2 rue Kellermann, 59100 Roubaix, France', site: 'ovhcloud.com'};

interface Labels {
    title: string;
    intro: string[];
    publisher: {title: string; name: string; status: string; address: string; registration: string; email: string; none: string};
    director: {title: string; text: (name: string) => string};
    host: {title: string; text: string};
    ip: {title: string; text: string};
    riot: {title: string; text: string};
    data: {title: string; text: string};
    reporting: {title: string; text: string};
}

const LABELS: Record<LegalLocale, Labels> = {
    fr_FR: {
        title: 'Mentions légales',
        intro: ['Conformément à la loi pour la confiance dans l’économie numérique (LCEN), voici qui édite et héberge Afklol.'],
        publisher: {
            title: 'Éditeur du site',
            name: 'Nom ou raison sociale',
            status: 'Statut',
            address: 'Adresse',
            registration: 'Immatriculation',
            email: 'Contact',
            none: 'Les informations de l’éditeur ne sont pas encore renseignées sur ce site.',
        },
        director: {title: 'Directeur de la publication', text: (name) => `Le directeur de la publication est ${name}.`},
        host: {title: 'Hébergeur', text: `Le site et ses données sont hébergés par ${HOST.name}, ${HOST.address} (${HOST.site}).`},
        ip: {
            title: 'Propriété intellectuelle',
            text: 'Hors contenus de Riot Games et de tiers, l’organisation du site, son code, ses textes et son identité visuelle sont protégés par le droit d’auteur. Toute reproduction ou réutilisation sans autorisation écrite est interdite, sauf usage privé dans les limites prévues par la loi.',
        },
        riot: {
            title: 'Riot Games',
            text: 'Afklol n’est ni approuvé ni parrainé par Riot Games et ne reflète pas les opinions de Riot Games ni de toute personne impliquée dans la production ou la gestion de ses propriétés. Riot Games, League of Legends et tous les contenus associés sont des marques ou des marques déposées de Riot Games, Inc.',
        },
        data: {title: 'Données personnelles et cookies', text: 'Le traitement de vos données personnelles, le stockage sur votre appareil et vos droits sont expliqués dans la politique de confidentialité.'},
        reporting: {title: 'Signaler un contenu', text: 'Pour signaler un contenu illicite ou une atteinte à vos droits, écrivez à l’adresse de contact de l’éditeur en décrivant le contenu et en indiquant où le trouver.'},
    },
    en_EN: {
        title: 'Legal notice',
        intro: ['In accordance with the French law on trust in the digital economy (LCEN), here is who publishes and hosts Afklol.'],
        publisher: {
            title: 'Publisher',
            name: 'Name or company name',
            status: 'Status',
            address: 'Address',
            registration: 'Registration',
            email: 'Contact',
            none: 'The publisher’s details have not been filled in on this site yet.',
        },
        director: {title: 'Publication director', text: (name) => `The publication director is ${name}.`},
        host: {title: 'Host', text: `The site and its data are hosted by ${HOST.name}, ${HOST.address} (${HOST.site}).`},
        ip: {
            title: 'Intellectual property',
            text: 'Apart from content belonging to Riot Games and third parties, the site’s organisation, code, texts and visual identity are protected by copyright. Any reproduction or reuse without written permission is forbidden, except private use within the limits set by law.',
        },
        riot: {
            title: 'Riot Games',
            text: 'Afklol isn’t endorsed by Riot Games and doesn’t reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, League of Legends and all associated properties are trademarks or registered trademarks of Riot Games, Inc.',
        },
        data: {title: 'Personal data and cookies', text: 'How your personal data is processed, storage on your device and your rights are explained in the privacy policy.'},
        reporting: {title: 'Reporting content', text: 'To report illegal content or an infringement of your rights, write to the publisher’s contact address, describing the content and where to find it.'},
    },
};

function publisherSection(labels: Labels, publisher: LegalPublisher): LegalSection {
    const rows: Array<[string, string]> = [
        [labels.publisher.name, publisher.name],
        [labels.publisher.status, publisher.status],
        [labels.publisher.address, publisher.address],
        [labels.publisher.registration, publisher.registration],
        [labels.publisher.email, publisher.email],
    ];

    return {
        id: 'editeur',
        title: labels.publisher.title,
        ...(publisher.name === '' ? {paragraphs: [labels.publisher.none]} : {}),
        items: rows.filter(([, value]) => value !== '').map(([label, value]) => `${label} : ${value}`),
    };
}

/** Les mentions légales dans la langue du visiteur, avec l'éditeur de la configuration. */
export function noticeDocument(locale: string, publisher: LegalPublisher): LegalDocument {
    const labels = pickLegalDocument(LABELS, locale);
    const sections: LegalSection[] = [publisherSection(labels, publisher)];

    if (publisher.name !== '') {
        sections.push({id: 'directeur', title: labels.director.title, paragraphs: [labels.director.text(publisher.name)]});
    }

    sections.push(
        {id: 'hebergeur', title: labels.host.title, paragraphs: [labels.host.text]},
        {id: 'propriete', title: labels.ip.title, paragraphs: [labels.ip.text]},
        {id: 'riot', title: labels.riot.title, paragraphs: [labels.riot.text]},
        {id: 'donnees', title: labels.data.title, paragraphs: [labels.data.text]},
        {id: 'signalement', title: labels.reporting.title, paragraphs: [labels.reporting.text]},
    );

    return {title: labels.title, updatedLabel: '', intro: labels.intro, sections};
}
