export interface UserInterface {
    id?: string;
    displayName?: string;
    discriminator?: string;
    username?: string;
    slug?: string;
    email?: string;
    emailVerified?: boolean;
    avatar?: string;
    preferences?: any[];
    roles?:string[];
    socialNetworks?:string[];
}
