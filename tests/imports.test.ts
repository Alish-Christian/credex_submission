import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
describe('deployment', () => {
  it('uses .js extensions on server imports so Vercel can load them', () => {
    const bad = ['api','server','shared'].flatMap(dir => readdirSync(dir).flatMap(file =>
      [...readFileSync(`${dir}/${file}`,'utf8').matchAll(/from\s+'(\.[^']+)'/g)].filter(m=>!m[1]!.endsWith('.js')).map(m=>`${dir}/${file}: ${m[1]}`)));
    expect(bad).toEqual([]);
  });
});
