const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const miniRoot = path.join(root, 'miniprogram');
const errors = [];

function read(file) {
  return fs.readFileSync(file, 'utf8');
}

function collect(dir, output = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const target = path.join(dir, entry.name);
    if (entry.isDirectory()) collect(target, output);
    else output.push(target);
  }
  return output;
}

for (const file of collect(miniRoot).filter(file => file.endsWith('.json'))) {
  try {
    JSON.parse(read(file));
  } catch (error) {
    errors.push(`${path.relative(root, file)} JSON 无法解析：${error.message}`);
  }
}

const appJson = JSON.parse(read(path.join(miniRoot, 'app.json')));
for (const page of appJson.pages) {
  for (const extension of ['ts', 'wxml', 'wxss', 'json']) {
    const file = path.join(miniRoot, `${page}.${extension}`);
    if (!fs.existsSync(file)) errors.push(`页面文件缺失：${path.relative(root, file)}`);
  }
}

for (const file of collect(miniRoot).filter(file => file.endsWith('.wxml'))) {
  const source = read(file);
  const stack = [];
  const tagPattern = /<\/?([a-z][\w-]*)\b[^>]*>/gi;
  let match;
  while ((match = tagPattern.exec(source))) {
    const full = match[0];
    const tag = match[1];
    if (full.startsWith('</')) {
      const current = stack.pop();
      if (current !== tag) {
        errors.push(`${path.relative(root, file)} 标签不匹配：期待 </${current || '?'}>，得到 </${tag}>`);
        break;
      }
    } else if (!full.endsWith('/>')) {
      stack.push(tag);
    }
  }
  if (stack.length) {
    errors.push(`${path.relative(root, file)} 存在未闭合标签：${stack.join(', ')}`);
  }

  for (const asset of source.matchAll(/src="(\/assets\/[^"]+)"/g)) {
    const target = path.join(miniRoot, asset[1].slice(1));
    if (!fs.existsSync(target)) {
      errors.push(`${path.relative(root, file)} 引用了不存在的资源：${asset[1]}`);
    }
  }
}

const allText = collect(miniRoot)
  .filter(file => /\.(ts|wxml|wxss|json)$/.test(file))
  .map(read)
  .join('\n');

if (allText.includes('体验身份')) {
  errors.push('客户端仍包含“体验身份”文字');
}

if (errors.length) {
  console.error(errors.map(item => `- ${item}`).join('\n'));
  process.exit(1);
}

console.log(`检查通过：${appJson.pages.length} 个页面、JSON、WXML 标签和本地资源均完整。`);

