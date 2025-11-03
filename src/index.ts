import express from 'express';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import prescriptionsRoutes from './routes/prescriptions';
import usersRoutes from './routes/users';

dotenv.config();
const app = express();
const prisma = new PrismaClient();

app.use(express.json());

app.use('/users', usersRoutes);
app.use('/prescriptions', prescriptionsRoutes);

app.listen(process.env.PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${process.env.PORT}`);
});
