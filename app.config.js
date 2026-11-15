// Surcouche d'app.json : permet de publier la version web dans un sous-dossier
// (ex. EXPO_BASE_URL=/app pour site/app/) sans toucher au serveur de dev.
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...(config.experiments ?? {}),
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
