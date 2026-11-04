import dotenv from 'dotenv';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const configDirectory = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(configDirectory, '..', '..');

dotenv.config({ path: join(projectRoot, '.env') });
dotenv.config({ path: join(projectRoot, 'env.env') });
