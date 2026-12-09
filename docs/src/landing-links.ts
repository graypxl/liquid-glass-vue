import { repository } from '../../packages/vue/package.json';
import { npmPackageUrl } from './install-command';

export const landingLinks = {
  github: repository.url.replace(/^git\+/, '').replace(/\.git$/, ''),
  npm: npmPackageUrl,
  support: import.meta.env.VITE_LANDING_SUPPORT?.trim() || undefined,
};
