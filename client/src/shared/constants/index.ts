export const API_BASE_URL = 'http://localhost:8080';

export const ACCESS_TOKEN = 'accessToken';

export const OAUTH2_REDIRECT_URI = 'http://localhost:3000/auth/callback'

export const GOOGLE_AUTH_URL = API_BASE_URL + '/api/v1/oauth2/authorize/google?redirect_uri=' + OAUTH2_REDIRECT_URI;
