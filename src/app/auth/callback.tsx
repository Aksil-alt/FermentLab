import { Redirect } from 'expo-router';

/** Point de retour des redirections OAuth / emails : la session est gérée par le store. */
export default function AuthCallback() {
  return <Redirect href="/" />;
}
