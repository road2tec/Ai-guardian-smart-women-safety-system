import fs from 'node:fs';
import path from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';

function findLocalMongodBinary(): string | undefined {
  if (process.env.MONGOMS_SYSTEM_BINARY && fs.existsSync(process.env.MONGOMS_SYSTEM_BINARY)) {
    return process.env.MONGOMS_SYSTEM_BINARY;
  }

  if (process.platform !== 'win32') {
    return undefined;
  }

  const baseDir = 'C:\\Program Files\\MongoDB\\Server';
  if (!fs.existsSync(baseDir)) {
    return undefined;
  }

  const versions = fs
    .readdirSync(baseDir)
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));

  for (const version of versions) {
    const candidate = path.join(baseDir, version, 'bin', 'mongod.exe');
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return undefined;
}

export async function startTestMongo(): Promise<MongoMemoryServer> {
  const systemBinary = findLocalMongodBinary();
  if (systemBinary) {
    return MongoMemoryServer.create({ binary: { systemBinary } });
  }
  return MongoMemoryServer.create();
}
