import { PrismaClient } from '@prisma/client';
import express from 'express';

const app = express();
const prisma = new PrismaClient();


const router = express.Router();
app.post('/users/register', async (req, res) => { 
  const { isCaregiver,name, birthDate, emergencyContact, shareMedicationHistory, prescription } = req.body;
  try {
    const user = await prisma.user.create({ data: {isCaregiver, name, birthDate, emergencyContact, shareMedicationHistory, prescription } });
    res.status(201).json(user);
  }catch (error: any) {
    console.error('Erro ao criar usuário:', error);
    res.status(400).json({ error: error.message });
  }
});


app.get('/users', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (error: any) {
    console.error('Erro ao listar usuários:', error);
    res.status(500).json({ error: 'Erro ao buscar usuários.' });
  }
});

// 🔍 Buscar usuário por ID
app.get('/users/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }

    res.json(user);
  } catch (error: any) {
    console.error('Erro ao buscar usuário:', error);
    res.status(500).json({ error: 'Erro ao buscar usuário.' });
  }
});

export default router;