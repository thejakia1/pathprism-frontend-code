// Shared wording for O*NET data shown in the app.

export const ONET_VERSION = '31.0';

// O*NET Job Zones: how much preparation an occupation usually needs.
export const JOB_ZONES = {
  1: 'Little or no preparation',
  2: 'Some preparation',
  3: 'Medium preparation',
  4: 'Considerable preparation',
  5: 'Extensive preparation',
};

export const onetLink = (code) => `https://www.onetonline.org/link/summary/${code}`;
