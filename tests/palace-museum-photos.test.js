import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { majorBuildings } from '../src/palace-museum/landmarks.js';
import { palacePhotos } from '../src/palace-museum/photos.js';

test('主要建筑与内金水桥各有独立本地实景照片及对应来源', () => {
  const subjects = [
    ...majorBuildings.map(({ viewId, name }) => [viewId, name]),
    ['jinshui', '内金水桥'],
  ];
  const sources = new Set();
  for (const [id, name] of subjects) {
    const photo = palacePhotos[id];
    assert.ok(photo, `${name} has a photo`);
    assert.ok(photo.alt.includes(name), `${name} photo identifies its subject`);
    assert.ok(photo.caption && photo.author && photo.license);
    assert.equal(new URL(photo.sourceUrl).protocol, 'https:');
    assert.equal(new URL(photo.licenseUrl).protocol, 'https:');
    const image = readFileSync(new URL(photo.src));
    assert.equal(image.readUInt16BE(0), 0xffd8, `${name} is a JPEG image`);
    sources.add(photo.src);
  }
  assert.equal(sources.size, subjects.length, 'each subject uses its own photograph');
});
