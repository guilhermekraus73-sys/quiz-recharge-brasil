const PROJECT_HOST = 'project--0775c19b-fc98-4b25-a85f-fbf0470081d3';
const PUBLIC_HOSTS = ['blackopspoints.online', 'www.blackopspoints.online', 'quiz-recharge-brasil.lovable.app', `${PROJECT_HOST}.lovable.app`];

/** Payment providers only accept a public https URL; previews use the stable dev host. */
export function publicWebhookUrl(requestHost: string, path: string) {
  const host = PUBLIC_HOSTS.includes(requestHost.toLowerCase()) ? PROJECT_HOST : `${PROJECT_HOST}-dev`;
  return `https://${host}.lovable.app${path}`;
}
