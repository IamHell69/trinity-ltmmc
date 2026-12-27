export interface RouteMetadata {
  path: string;
  world: 'home' | 'arena' | 'atlas' | 'tedx';
  ogFile: string;
  kicker: string;
  title: string;
  posterHeadline: string;
  subtitle: string;
  description: string;
}

export const SITE_ORIGIN: string;
export function getAllRoutesMetadata(): RouteMetadata[];
