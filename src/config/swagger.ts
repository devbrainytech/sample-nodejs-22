import YAML from 'js-yaml';
import fs from 'fs';
import path from 'path';
import { config } from './env';
import { logger } from './logger';

// Load YAML files
/**
 * Load and parse a YAML configuration file
 * @param {string} filePath - Relative path to the YAML file to load
 * @returns {Record<string, unknown>} Parsed YAML file contents as an object
 */
const loadYamlFile = (filePath: string): Record<string, unknown> => {
  try {
    const fileContents = fs.readFileSync(path.resolve(__dirname, filePath), 'utf8');
    return YAML.load(fileContents) as Record<string, unknown>;
  } catch (error) {
    logger.error(`Error loading YAML file ${filePath}:`, error);
    return {};
  }
};

// Load main OpenAPI spec
const openApiSpec = loadYamlFile('../swagger/openapi.yaml');

// Load all module specs
const authSpec = loadYamlFile('../swagger/auth.yaml');
const artistsSpec = loadYamlFile('../swagger/artists.yaml');
const bookingsSpec = loadYamlFile('../swagger/bookings.yaml');

// Merge all paths
const allPaths: Record<string, unknown> = {
  ...authSpec,
  ...artistsSpec,
  ...bookingsSpec,
};

// Create final spec
const specs: Record<string, unknown> = {
  openapi: openApiSpec.openapi || '3.0.0',
  info: openApiSpec.info,
  servers: [
    {
      url: `http://localhost:${config.PORT || 3000}`,
      description: 'Local Server',
    },
    {
      url: process.env.DEVELOPMENT_URL || 'https://dev.mehndiartists.com',
      description: 'Development Server',
    },
    {
      url: process.env.PRODUCTION_URL || 'https://mehndiartists.com',
      description: 'Production Server',
    },
  ],
  components: openApiSpec.components,
  security: openApiSpec.security,
  tags: openApiSpec.tags || [],
  paths: allPaths,
};

logger.info('✅ Swagger documentation loaded successfully');

export default specs;
