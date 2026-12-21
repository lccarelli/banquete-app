import { AlertController } from '@ionic/angular';
import { Recipe } from '../domain/recipe';

export async function confirmRemoval(alerts: AlertController, recipe: Recipe): Promise<boolean> {
  const alert = await alerts.create({
    header: '¿Borrar la receta?',
    message: `"${recipe.content.title}" deja de verse en Banquete.`,
    buttons: [
      { text: 'Cancelar', role: 'cancel' },
      { text: 'Borrar', role: 'destructive' },
    ],
  });
  await alert.present();
  const { role } = await alert.onDidDismiss();
  return role === 'destructive';
}
