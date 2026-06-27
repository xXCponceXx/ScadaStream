import { PrismaClient } from '@prisma/client';
import { scrypt, randomBytes } from 'crypto';
import { promisify } from 'util';

const prisma = new PrismaClient();
const scryptAsync = promisify(scrypt);

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${derivedKey.toString('hex')}.${salt}`;
}

async function main(): Promise<void> {
  console.log('[Seed] 🌱 Iniciando seed de la base de datos ScadaStream...');

  // Evitar duplicados si ya existe el usuario
  const existingUser = await prisma.user.findUnique({
    where: { email: 'christopher@scadastream.com' },
  });

  if (existingUser) {
    console.log('[Seed] ⚠️  El usuario administrador ya existe. Se omite la creación.');
    return;
  }

  const hashedPassword = await hashPassword('Control123*');

  const user = await prisma.user.create({
    data: {
      email: 'christopher@scadastream.com',
      password: hashedPassword,
      name: 'Christopher Gomez',
      role: 'ADMIN',
    },
  });

  console.log(`[Seed] ✅ Usuario creado: ${user.name} (${user.email}) — Role: ${user.role}`);

  const device1 = await prisma.device.create({
    data: {
      name: 'Sensor Caudal Línea 1',
      serialNumber: 'ST-FLOW-001',
      type: 'FlowMeter',
      status: 'ONLINE',
      location: 'Planta Central',
      userId: user.id,
    },
  });

  console.log(`[Seed] ✅ Dispositivo creado: ${device1.name} [${device1.serialNumber}] — ${device1.type}`);

  const device2 = await prisma.device.create({
    data: {
      name: 'Sensor Temperatura Caldera',
      serialNumber: 'ST-TEMP-002',
      type: 'TempSensor',
      status: 'ONLINE',
      location: 'Zona Embarque',
      userId: user.id,
    },
  });

  console.log(`[Seed] ✅ Dispositivo creado: ${device2.name} [${device2.serialNumber}] — ${device2.type}`);

  console.log('[Seed] 🎉 Seed completado exitosamente.');
  console.log('');
  console.log('  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  CREDENCIALES DE ACCESO (desarrollo)');
  console.log('  Email:    christopher@scadastream.com');
  console.log('  Password: Control123*');
  console.log('  Role:     ADMIN');
  console.log('  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

main()
  .catch((error) => {
    console.error('[Seed] ❌ Error durante el seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
