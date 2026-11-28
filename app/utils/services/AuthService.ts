import {authProviders} from "~/utils/providers/AuthProviders";

/** Ce que l'on fait au retour du fournisseur : ouvrir une session, ou lier le compte à celui déjà connecté. */
export type AuthIntent = 'login' | 'link';

const INTENT_KEY = 'auth:intent';

export function useAuthService() {
    function signIn(providerId: string, intent: AuthIntent = 'login') {
        const provider = authProviders.find(p => p.id === providerId)

        if (!provider) {
            throw new Error(`Unknown auth provider: ${providerId}`)
        }

        // Le fournisseur renvoie sur la même page de retour dans les deux cas : on s'en souvient ici.
        try {
            sessionStorage.setItem(INTENT_KEY, intent);
        } catch {
            // stockage indisponible : la connexion reste le comportement par défaut
        }

        navigateTo(provider.getAuthUrl(), { external: true })
    }

    /** Lit puis oublie l'intention posée avant le départ chez le fournisseur. */
    function takeIntent(): AuthIntent {
        try {
            const intent = sessionStorage.getItem(INTENT_KEY);
            sessionStorage.removeItem(INTENT_KEY);

            return intent === 'link' ? 'link' : 'login';
        } catch {
            return 'login';
        }
    }

    return {
        signIn,
        takeIntent,
        providers: authProviders
    }
}
