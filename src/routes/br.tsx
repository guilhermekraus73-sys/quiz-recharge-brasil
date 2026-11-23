import { createFileRoute, Outlet } from '@tanstack/react-router';
export const Route = createFileRoute('/br')({
  head: () => ({ links: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700&family=Rajdhani:wght@400;500;600;700&display=swap' }] }),
  component: () => <Outlet />,
});