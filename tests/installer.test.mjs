import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PassThrough } from 'node:stream';
import { parseArgs, resolveNativeChoice, isCompatibleDshVersion, askDisableNative, DSH_COMPATIBLE_RANGE, HARNESS_VERSION } from '../scripts/install.mjs';
import { commandSpec } from '../scripts/process.mjs';

test('installer options reject path traversal and unsupported options', () => {
  assert.equal(parseArgs([]).profile, 'SourceFerry');
  assert.deepEqual(parseArgs(['--profile','web','--keep-native']), {profile:'web',keepNative:true,disableNative:false,verify:false,help:false});
  assert.equal(parseArgs(['--disable-native']).disableNative, true);
  for (const args of [['--profile','../other'],['--profile','web/other'],['--profile'],['--token','secret'],['--unknown']]) assert.throws(()=>parseArgs(args));
  assert.throws(()=>parseArgs(['--keep-native','--disable-native']), /not both/);
});

test('native web prompt defaults to keeping native tools and requires an unattended choice', async () => {
  const undecided = { keepNative: false, disableNative: false };
  assert.equal(await resolveNativeChoice(undecided, { interactive: true, ask: async () => false }), true);
  assert.equal(await resolveNativeChoice(undecided, { interactive: true, ask: async () => true }), false);
  assert.equal(await resolveNativeChoice({ ...undecided, disableNative: true }, { interactive: false }), false);
  assert.equal(await resolveNativeChoice({ ...undecided, keepNative: true }, { interactive: false }), true);
  await assert.rejects(resolveNativeChoice(undecided, { interactive: false }), /--disable-native/);
  await assert.rejects(resolveNativeChoice({ keepNative: true, disableNative: true }), /not both/);
});

test('native web prompt reads empty input as No and retries invalid answers', async () => {
  async function ask(lines, previousKeepNative) {
    const stdin = new PassThrough(), stdout = new PassThrough();
    let output = '';
    stdout.on('data', chunk => { output += chunk; });
    const answer = askDisableNative({ input: stdin, output: stdout, previousKeepNative });
    for (const line of lines) {
      await new Promise(resolve => setTimeout(resolve, 10));
      stdin.write(line);
    }
    stdin.end();
    return { answer: await answer, output };
  }
  const empty = await ask(['\n']);
  assert.equal(empty.answer, false);
  assert.match(empty.output, /\[y\/N\]/);
  const invalid = await ask(['maybe\n', 'y\n'], false);
  assert.equal(invalid.answer, true);
  assert.match(invalid.output, /currently disabled by SourceFerry/);
  assert.match(invalid.output, /Please answer yes or no/);
  assert.equal((await ask(['no\n'], true)).answer, false);
});

test('DSH version compatibility matches the declared engines.dsh range', () => {
  for (const plugin of ['local-web-search', 'local-web-fetch']) {
    const manifest = JSON.parse(readFileSync(new URL(`../plugins/${plugin}/package.json`, import.meta.url), 'utf8'));
    assert.equal(DSH_COMPATIBLE_RANGE, manifest.engines.dsh);
  }
  assert.equal(isCompatibleDshVersion(HARNESS_VERSION), true);
  for (const version of ['0.3.0-rc.3', '0.3.0-rc.4', '0.3.0', '0.3.1', '0.3.9']) assert.equal(isCompatibleDshVersion(version), true, version);
  for (const version of ['0.3.0-alpha.9', '0.3.0-rc.2', '0.3.1-rc.1', '0.4.0', '1.0.0', 'not-a-version']) assert.equal(isCompatibleDshVersion(version), false, version);
});

test('Windows shim arguments are quoted literally, including shell metacharacters', () => {
  const spec = commandSpec('C:\\Path with spaces\\dsh.cmd', ['--profile', "quote' & $value ; name", '--no-open'], 'win32');
  assert.equal(spec.command,'powershell.exe');
  const decoded = Buffer.from(spec.args.at(-1),'base64').toString('utf16le');
  assert.match(decoded, /'quote'' & \$value ; name'/);
  assert.deepEqual(commandSpec('/bin/dsh',['--no-open'],'linux'), {command:'/bin/dsh',args:['--no-open']});
});
