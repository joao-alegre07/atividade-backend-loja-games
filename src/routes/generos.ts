import { Router, Request, Response } from 'express';
import prisma from '../prisma';

const router = Router();

// ============= POST /generos =============
// Cadastrar um novo gênero
router.post('/', async (req: Request, res: Response) => {
  try {
    const { nome } = req.body;

    if (!nome || typeof nome !== 'string' || nome.trim() === '') {
      return res.status(400).json({ error: 'Campo "nome" é obrigatório e deve ser uma string não vazia' });
    }

    const genero = await prisma.genero.create({
      data: {
        nome: nome.trim(),
      },
    });

    res.status(201).json(genero);
  } catch (error) {
    console.error('Erro ao criar gênero:', error);
    res.status(500).json({ error: 'Erro ao criar gênero' });
  }
});

// ============= GET /generos =============
// Listar todos os gêneros com seus jogos
router.get('/', async (req: Request, res: Response) => {
  try {
    const generos = await prisma.genero.findMany({
      include: {
        jogos: true,
      },
    });

    res.json(generos);
  } catch (error) {
    console.error('Erro ao listar gêneros:', error);
    res.status(500).json({ error: 'Erro ao listar gêneros' });
  }
});

// ============= DELETE /generos/:id =============
// Deletar um gênero
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    // Verifica se o gênero existe e se possui jogos vinculados
    const generoExiste = await prisma.genero.findUnique({
      where: { id },
      include: {
        _count: { select: { jogos: true } }
      }
    });

    if (!generoExiste) {
      return res.status(404).json({ error: 'Gênero não encontrado' });
    }

    if (generoExiste._count.jogos > 0) {
      return res.status(400).json({ error: 'Não é possível excluir este gênero, pois existem jogos vinculados a ele.' });
    }

    await prisma.genero.delete({ where: { id } });
    res.json({ message: 'Gênero deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar gênero:', error);
    res.status(500).json({ error: 'Erro ao deletar gênero' });
  }
});

export default router;
