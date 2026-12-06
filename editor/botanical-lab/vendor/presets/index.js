import ashSmall from './ash_small.json.js';
import ashMedium from './ash_medium.json.js';
import ashLarge from './ash_large.json.js';
import aspenSmall from './aspen_small.json.js';
import aspenMedium from './aspen_medium.json.js';
import aspenLarge from './aspen_large.json.js';
import bush1 from './bush_1.json.js';
import bush2 from './bush_2.json.js';
import bush3 from './bush_3.json.js';
import oakSmall from './oak_small.json.js';
import oakMedium from './oak_medium.json.js';
import oakLarge from './oak_large.json.js';
import pineSmall from './pine_small.json.js';
import pineMedium from './pine_medium.json.js';
import pineLarge from './pine_large.json.js';
import trellis from './trellis.json.js';
import TreeOptions from '../options.js';

export const TreePreset = {
  'Ash Small': ashSmall,
  'Ash Medium': ashMedium,
  'Ash Large': ashLarge,
  'Aspen Small': aspenSmall,
  'Aspen Medium': aspenMedium,
  'Aspen Large': aspenLarge,
  'Bush 1': bush1,
  'Bush 2': bush2,
  'Bush 3': bush3,
  'Oak Small': oakSmall,
  'Oak Medium': oakMedium,
  'Oak Large': oakLarge,
  'Pine Small': pineSmall,
  'Pine Medium': pineMedium,
  'Pine Large': pineLarge,
  'Trellis': trellis,
};

/**
 * @param {string} name The name of the preset to load
 * @returns {TreeOptions}
 */
export function loadPreset(name) {
  const preset = TreePreset[name];
  return preset ? structuredClone(preset) : new TreeOptions();
}