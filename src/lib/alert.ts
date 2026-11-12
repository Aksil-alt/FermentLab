import { Alert, type AlertButton, Platform } from 'react-native';

/**
 * Alert.alert qui marche aussi sur le web (react-native-web ne l'affiche pas).
 * Web : un message simple utilise window.alert ; avec plusieurs choix, chaque
 * action est proposée tour à tour via window.confirm jusqu'à ce que l'une soit acceptée.
 */
export function showAlert(title: string, message?: string, buttons?: AlertButton[]) {
  if (Platform.OS !== 'web') {
    Alert.alert(title, message, buttons);
    return;
  }

  const actions = (buttons ?? []).filter((b) => b.style !== 'cancel' && b.onPress);
  const body = message ? `${title}\n\n${message}` : title;

  if (!actions.length) {
    window.alert(body);
    (buttons ?? []).find((b) => b.onPress)?.onPress?.();
    return;
  }

  for (const action of actions) {
    const question = actions.length === 1 ? body : `${body}\n\n→ ${action.text} ?`;
    if (window.confirm(question)) {
      action.onPress?.();
      return;
    }
  }
  buttons?.find((b) => b.style === 'cancel')?.onPress?.();
}
