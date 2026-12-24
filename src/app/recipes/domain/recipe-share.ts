import { InvalidShare } from './invalid-share';

export const MAX_RECIPIENTS = 20;

export function toShareRecipients(senderId: string, recipientIds: readonly string[]): string[] {
  const recipients = [...new Set(recipientIds)];
  if (recipients.length === 0) {
    throw new InvalidShare('Elegí al menos una persona.');
  }
  if (recipients.includes(senderId)) {
    throw new InvalidShare('No podés compartir una publicación con vos.');
  }
  if (recipients.length > MAX_RECIPIENTS) {
    throw new InvalidShare(`Podés elegir hasta ${MAX_RECIPIENTS} personas por vez.`);
  }
  return recipients;
}
