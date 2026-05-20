import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './common/entities/user.entity';
import { Agent } from './common/entities/agent.entity';
import { Property } from './common/entities/property.entity';
import { PropertyStats } from './common/entities/property-stats.entity';
import { AgentStats } from './common/entities/agent-stats.entity';
import { Contract } from './common/entities/contract.entity';
import { Notification } from './common/entities/notification.entity';

const ds = new DataSource({
  type: 'sqlite',
  database: 'samsar.db',
  entities: [User, Agent, Property, PropertyStats, AgentStats, Contract, Notification],
  synchronize: true,
});

async function seed() {
  await ds.initialize();

  // Reset everything (TypeORM refuse delete({}) => on utilise createQueryBuilder)
  await ds.getRepository(Notification).createQueryBuilder().delete().execute();
  await ds.getRepository(Contract).createQueryBuilder().delete().execute();
  await ds.getRepository(PropertyStats).createQueryBuilder().delete().execute();
  await ds.getRepository(AgentStats).createQueryBuilder().delete().execute();
  await ds.getRepository(Property).createQueryBuilder().delete().execute();
  await ds.getRepository(Agent).createQueryBuilder().delete().execute();

  // Keep only admin users (then we ensure admin exists)
  await ds.getRepository(User)
    .createQueryBuilder()
    .delete()
    .where('role != :role', { role: 'admin' })
    .execute();

  // Ensure admin exists for first run
  const adminEmail = 'admin@samsar.ma';
  const adminPassword = 'admin123';
  const adminRole = 'admin';

  const userRepo = ds.getRepository(User);
  const existingAdmin = await userRepo.findOne({ where: { email: adminEmail } });

  const hashed = await bcrypt.hash(adminPassword, 10);

  if (!existingAdmin) {
    await userRepo.save(
      userRepo.create({
        email: adminEmail,
        password: hashed,
        role: adminRole,
      }),
    );
  } else {
    // Update password/role just in case
    await userRepo.update({ id: existingAdmin.id }, { password: hashed, role: adminRole });
  }

  console.log(`\n✅ DB initialisée : uniquement l'admin (${adminEmail}).\n`);
  await ds.destroy();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});

