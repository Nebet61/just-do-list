// Gives the built Windows .exe its icon, name and version details, and copies it
// to dist/Just-do-list.exe. Run after `neu build --release --embed-resources`.
const fs = require('fs');
const path = require('path');
const ResEdit = require('resedit');
const PELibrary = require('pe-library');

const root = path.resolve(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'neutralino.config.json'), 'utf8'));
const src = path.join(root, 'dist', cfg.cli.binaryName, `${cfg.cli.binaryName}-win_x64.exe`);
const out = path.join(root, 'dist', 'Just-do-list.exe');

const exe = PELibrary.NtExecutable.from(fs.readFileSync(src), { ignoreCert: true });
const res = PELibrary.NtExecutableResource.from(exe);

const ico = ResEdit.Data.IconFile.from(fs.readFileSync(path.join(root, 'build', 'icon.ico')));
const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
const groupId = groups.length ? groups[0].id : 1;
const lang = groups.length ? groups[0].lang : 1033;
ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, groupId, lang, ico.icons.map(i => i.data));

const [v1, v2, v3] = cfg.version.split('.').map(Number);
const vers = ResEdit.Resource.VersionInfo.fromEntries(res.entries);
const vi = vers.length ? vers[0] : ResEdit.Resource.VersionInfo.createEmpty();
vi.setFileVersion(v1, v2, v3, 0, 1033);
vi.setProductVersion(v1, v2, v3, 0, 1033);
const strings = {
  ProductName: cfg.applicationName,
  FileDescription: cfg.applicationName,
  CompanyName: cfg.author,
  LegalCopyright: cfg.copyright,
  OriginalFilename: 'Just-do-list.exe',
  InternalName: 'Just-do list',
  FileVersion: cfg.version,
  ProductVersion: cfg.version
};
const langs = vi.getAllLanguagesForStringValues();
for (const l of (langs.length ? langs : [{ lang: 1033, codepage: 1200 }])) vi.setStringValues(l, strings);
vi.outputToResourceEntries(res.entries);

res.outputResource(exe);
fs.writeFileSync(out, Buffer.from(exe.generate()));
console.log('wrote', out, (fs.statSync(out).size / 1048576).toFixed(1) + ' MB');
