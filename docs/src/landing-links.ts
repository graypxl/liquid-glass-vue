import { name, repository } from '../../package.json';

export const landingLinks = {
  github: repository.url.replace(/^git\+/, '').replace(/\.git$/, ''),
  npm: import.meta.env.VITE_LANDING_NPM || undefined,
  support: import.meta.env.VITE_LANDING_SUPPORT || undefined,
};

export const registryInstallCommand = landingLinks.npm ? `npm install ${name}` : undefined;
