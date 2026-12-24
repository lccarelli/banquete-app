import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const APP = join(ROOT, 'src', 'app');
const MAX_LINES = 130;
const SHARED_KERNEL = 'shared';
const COMPOSITION_ROOT = 'shell';
const ALIASES = {
  '@shared/': join(APP, 'shared'),
  '@identity/': join(APP, 'identity'),
  '@recipes/': join(APP, 'recipes'),
  '@comments/': join(APP, 'comments'),
  '@notifications/': join(APP, 'notifications'),
  '@environments/': join(ROOT, 'src', 'environments'),
};

const ALLOWED_LAYERS = {
  domain: { own: ['domain'], shared: ['domain'], packages: [] },
  application: { own: ['domain', 'application'], shared: ['domain'], packages: ['@angular/core'] },
  infrastructure: {
    own: ['domain', 'application', 'infrastructure'],
    shared: ['domain', 'infrastructure'],
    packages: '*',
  },
  presentation: {
    own: ['domain', 'application', 'presentation'],
    shared: ['domain', 'presentation'],
    packages: '*',
  },
  testing: { own: '*', shared: '*', packages: '*' },
};

const filesUnder = (folder) =>
  readdirSync(folder, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));

const importsOf = (source) =>
  [...source.matchAll(/(?:from\s+|import\s*\(\s*)['"]([^'"]+)['"]/g)].map((match) => match[1]);

const resolveImport = (file, specifier) => {
  if (specifier.startsWith('.')) {
    return resolve(dirname(file), specifier);
  }
  const alias = Object.keys(ALIASES).find((prefix) => specifier.startsWith(prefix));
  return alias ? join(ALIASES[alias], specifier.slice(alias.length)) : null;
};

const locate = (path) => {
  const [context, layer] = relative(APP, path).split(sep);
  return { context, layer };
};

const allows = (rule, value) => rule === '*' || rule.includes(value);

const isPackageAllowed = (rule, specifier) =>
  rule === '*' || rule.some((name) => specifier === name || specifier.startsWith(`${name}/`));

function architectureViolations(file) {
  const origin = locate(file);
  if (origin.context === COMPOSITION_ROOT || origin.layer === undefined) {
    return [];
  }
  const rules = ALLOWED_LAYERS[origin.layer];
  if (!rules) {
    return [`unknown layer ${origin.layer}`];
  }
  const isSpec = file.endsWith('.spec.ts');
  return importsOf(readFileSync(file, 'utf8')).flatMap((specifier) => {
    const target = resolveImport(file, specifier);
    if (target === null) {
      return isSpec || isPackageAllowed(rules.packages, specifier)
        ? []
        : [`${origin.layer} cannot depend on package ${specifier}`];
    }
    if (!target.startsWith(APP)) {
      return [`only the composition root may import ${specifier}`];
    }
    const destination = locate(target);
    if (destination.context === SHARED_KERNEL) {
      return allows(rules.shared, destination.layer)
        ? []
        : [`${origin.layer} cannot depend on shared/${destination.layer}`];
    }
    if (destination.context !== origin.context) {
      return [`context ${origin.context} cannot depend on context ${destination.context}`];
    }
    const testingFromSpec = isSpec && destination.layer === 'testing';
    return testingFromSpec || allows(rules.own, destination.layer)
      ? []
      : [`${origin.layer} cannot depend on ${destination.layer}`];
  });
}

const COMMENT_PATTERNS = {
  '.ts': /^\s*(\/\/|\/\*|\*)/,
  '.mjs': /^\s*(\/\/|\/\*|\*)/,
  '.scss': /^\s*(\/\/|\/\*|\*)/,
  '.css': /^\s*(\/\/|\/\*|\*)/,
  '.html': /<!--/,
};

function styleViolations(file) {
  const extension = Object.keys(COMMENT_PATTERNS).find((ext) => file.endsWith(ext));
  if (!extension) {
    return [];
  }
  const lines = readFileSync(file, 'utf8').trimEnd().split('\n');
  const violations = lines.length > MAX_LINES ? [`${lines.length} lines (max ${MAX_LINES})`] : [];
  const commented = lines.findIndex((line) => COMMENT_PATTERNS[extension].test(line));
  return commented >= 0 ? [...violations, `comment at line ${commented + 1}`] : violations;
}

const files = ['src', 'scripts', 'firebase'].flatMap((folder) => filesUnder(join(ROOT, folder)));
const report = files.flatMap((file) =>
  [
    ...(file.startsWith(APP) && file.endsWith('.ts') ? architectureViolations(file) : []),
    ...styleViolations(file),
  ].map((violation) => `${relative(ROOT, file)}: ${violation}`),
);

if (report.length > 0) {
  console.error(report.join('\n'));
  process.exit(1);
}
console.log(`Architecture and style OK (${files.length} files)`);
