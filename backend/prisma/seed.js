import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Upsert means: "Update it if it exists, Insert it if it doesn't."
  const outerCamera = await prisma.cameraConfiguration.upsert({
    where: { location: 'OUTER' },
    update: {},
    create: { location: 'OUTER', videoSource: '0', gateRole: 'OUTER_GATE' },
  });
  
  const innerCamera = await prisma.cameraConfiguration.upsert({
    where: { location: 'INNER' },
    update: {},
    create: { location: 'INNER', videoSource: '1', gateRole: 'INNER_GATE' },
  });

  console.log(outerCamera);
  console.log(innerCamera);
}

main()
  .catch((e) => {
    console.error('[SEED ERROR]', e);
    process.exit(1);
  })
  .finally(async () => {
    // Always close the database connection when finished
    await prisma.$disconnect();
  });