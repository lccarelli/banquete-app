export interface UpdateMyProfileCommand {
  readonly displayName: string;
  readonly bio: string;
  readonly avatar: Blob | null;
}
