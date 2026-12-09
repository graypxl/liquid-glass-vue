import { id } from '../../packages/uni-app/package.json';
import { name, repository } from '../../packages/vue/package.json';

export const installCommand = `npm install ${name}`;
export const npmPackageUrl = `https://www.npmjs.com/package/${name}`;
export const uniInstallCommand = 'npm ci && npm run build:uni-app';
export const uniModulePath = `dist/uni_modules/${id}`;
export const sourceUrl = repository.url.replace(/^git\+/, '').replace(/\.git$/, '');
