/** Un texte juridique (confidentialité, conditions d'utilisation, mentions légales) : des sections numérotées. */

export interface LegalSection {
    /** Ancre de la section (`/privacy#donnees`) ; identique dans toutes les langues. */
    id: string;
    title: string;
    paragraphs?: string[];
    /** Liste à puces, après les paragraphes. */
    items?: string[];
}

export interface LegalDocument {
    title: string;
    updatedLabel: string;
    intro: string[];
    sections: LegalSection[];
}

/** Les langues dans lesquelles les textes juridiques sont rédigés ; les autres retombent sur le français. */
export const LEGAL_LOCALES = ['fr_FR', 'en_EN'] as const;
export type LegalLocale = (typeof LEGAL_LOCALES)[number];

/** Choisit le texte de la langue du visiteur, ou le français à défaut. */
export function pickLegalDocument<T>(documents: Record<LegalLocale, T>, locale: string): T {
    return documents[locale as LegalLocale] ?? documents.fr_FR;
}

/** Une date ISO écrite dans la langue du visiteur (« 6 décembre 2026 »). */
export function formatLegalDate(iso: string, locale: string): string {
    return new Date(`${iso}T12:00:00Z`).toLocaleDateString(locale.replace('_', '-'), {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    });
}
