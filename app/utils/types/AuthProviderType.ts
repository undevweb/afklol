export type AuthProvider = {
    id: string
    label: string
    icon?: string
    color?: string
    getAuthUrl: () => string
}
