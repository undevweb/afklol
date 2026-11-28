/** Un compte tel que la liste d'administration (`GET users`) le renvoie. */
export interface AdminUserInterface {
  id: string;
  username: string;
  displayName?: string;
  email?: string;
  emailVerified?: boolean;
  roles?: Array<{ id?: string; label: string }>;
}
